# @reaatech/otel-cost-exporter-cli

## 0.2.0

### Minor Changes

- [#119](https://github.com/reaatech/otel-cost-exporter/pull/119) [`9db0c22`](https://github.com/reaatech/otel-cost-exporter/commit/9db0c224d8e560337bc739c08a4ae33a7760ff38) Thanks [@reaatech](https://github.com/reaatech)! - Modernize all packages to Node 22.18+, pnpm 12.30.1, TypeScript 7, Vitest 5, tsup 9, and current dependencies. Standardize CI, strict audit, Trivy, CodeQL, pricing validation, Tinybench benchmarks, packed-package verification, Docker verification, OIDC npm publishing with provenance, and GitHub Packages mirroring.

  Reject malformed, negative, fractional, non-finite, and unsafe token counts at ingestion and in both calculator APIs. Disable production debug endpoints by default. Add the CLI's declared side-effect-free library entrypoint and export health-server options.

### Patch Changes

- [#121](https://github.com/reaatech/otel-cost-exporter/pull/121) [`843ce43`](https://github.com/reaatech/otel-cost-exporter/commit/843ce4350d6fc2ff53ddcf9e382f8119c0c801ac) Thanks [@dependabot](https://github.com/apps/dependabot)! - Upgrade the OpenTelemetry SDK together so all runtime packages use compatible API, metrics, and exporter versions.
- Updated dependencies [[`9db0c22`](https://github.com/reaatech/otel-cost-exporter/commit/9db0c224d8e560337bc739c08a4ae33a7760ff38), [`843ce43`](https://github.com/reaatech/otel-cost-exporter/commit/843ce4350d6fc2ff53ddcf9e382f8119c0c801ac)]:
  - @reaatech/otel-cost-exporter-core@0.2.0
  - @reaatech/otel-cost-exporter-pricing@0.2.0
  - @reaatech/otel-cost-exporter@0.2.0
