---
"@reaatech/otel-cost-exporter-core": minor
"@reaatech/otel-cost-exporter-pricing": minor
"@reaatech/otel-cost-exporter-calculator": minor
"@reaatech/otel-cost-exporter": minor
"@reaatech/otel-cost-exporter-cli": minor
---

Modernize all packages to Node 22.18+, pnpm 12.30.1, TypeScript 7, Vitest 5, tsup 9, and current dependencies. Standardize CI, strict audit, Trivy, CodeQL, pricing validation, Tinybench benchmarks, packed-package verification, Docker verification, OIDC npm publishing with provenance, and GitHub Packages mirroring.

Reject malformed, negative, fractional, non-finite, and unsafe token counts at ingestion and in both calculator APIs. Disable production debug endpoints by default. Add the CLI's declared side-effect-free library entrypoint and export health-server options.
