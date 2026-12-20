import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scratch = process.env.RUNNER_TEMP ?? path.resolve(root, '..', '.work');
await mkdir(scratch, { recursive: true });
const temporary = await mkdtemp(path.join(scratch, 'otel-cost-packed-'));
const packages = [
  '@reaatech/otel-cost-exporter-core',
  '@reaatech/otel-cost-exporter-pricing',
  '@reaatech/otel-cost-exporter-calculator',
  '@reaatech/otel-cost-exporter',
  '@reaatech/otel-cost-exporter-cli',
];
const run = (command, args, options = {}) =>
  execFileSync(command, args, { encoding: 'utf8', ...options });

try {
  for (const name of packages) {
    run('pnpm', ['--filter', name, 'pack', '--pack-destination', temporary], {
      cwd: root,
      stdio: 'inherit',
    });
  }
  const archives = (await readdir(temporary))
    .filter((file) => file.endsWith('.tgz'))
    .map((file) => path.join(temporary, file));
  assert.equal(archives.length, packages.length);

  const consumer = path.join(temporary, 'consumer');
  await mkdir(consumer);
  await writeFile(
    path.join(consumer, 'package.json'),
    JSON.stringify({ private: true, type: 'module' }),
  );
  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...archives], {
    cwd: consumer,
    stdio: 'inherit',
  });

  await writeFile(
    path.join(consumer, 'esm.mjs'),
    `import assert from 'node:assert/strict';
const names = ${JSON.stringify(packages)};
const modules = await Promise.all(names.map((name) => import(name)));
assert.equal(modules.length, 5);
for (const module of modules) assert.equal(Object.keys(module).length > 0, true);
const pricing = await modules[1].loadPricingData();
assert.equal(pricing.providers.size > 0, true);
assert.equal(typeof modules[2].calculateCost, 'function');
assert.equal(typeof modules[3].createHealthServer, 'function');
console.log('esm and pricing assets ok');
`,
  );
  run('node', ['esm.mjs'], { cwd: consumer, stdio: 'inherit' });

  await writeFile(
    path.join(consumer, 'cjs.cjs'),
    `const assert = require('node:assert/strict');
const names = ${JSON.stringify(packages)};
const modules = names.map((name) => require(name));
assert.equal(modules.length, 5);
for (const module of modules) assert.equal(Object.keys(module).length > 0, true);
modules[1].loadPricingData().then((pricing) => {
  assert.equal(pricing.providers.size > 0, true);
  console.log('cjs and pricing assets ok');
});
`,
  );
  run('node', ['cjs.cjs'], { cwd: consumer, stdio: 'inherit' });

  const cliHelp = run(path.join(consumer, 'node_modules/.bin/otel-cost-exporter'), ['--help']);
  assert.match(cliHelp, /Usage:/i);
  console.log('CLI ok');

  const typesFile = path.join(consumer, 'types.ts');
  await writeFile(
    typesFile,
    `import { type PriceEntry, type CostSpan } from '@reaatech/otel-cost-exporter-core';
import { loadPricingData, type PricingTableData } from '@reaatech/otel-cost-exporter-pricing';
import { calculateCost, createCostCalculator, type CostResult } from '@reaatech/otel-cost-exporter-calculator';
import { createHealthServer, type HealthServerOptions } from '@reaatech/otel-cost-exporter';
import { serveCommand } from '@reaatech/otel-cost-exporter-cli';
const entry = {} as PriceEntry;
const span = {} as CostSpan;
const pricing = {} as PricingTableData;
const result = {} as CostResult;
const options: HealthServerOptions = { debug: false };
void entry;
void span;
void pricing;
void result;
void options;
void loadPricingData;
void calculateCost;
void createCostCalculator;
void createHealthServer;
void serveCommand;
`,
  );
  run(
    'pnpm',
    [
      'exec',
      'tsc',
      '--ignoreConfig',
      '--noEmit',
      '--strict',
      '--skipLibCheck',
      '--module',
      'nodenext',
      '--moduleResolution',
      'nodenext',
      '--target',
      'es2022',
      typesFile,
    ],
    { cwd: root, stdio: 'inherit' },
  );
  console.log('types ok');
  console.log('Packed packages verified.');
} finally {
  await rm(temporary, { recursive: true, force: true });
}
