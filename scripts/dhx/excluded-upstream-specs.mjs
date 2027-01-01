// Session Desk runs its own workflows (.github/workflows/ci.yml, dhx-*.yml) and has no nightly.yml
// or release.yml. These upstream specs check upstream's workflow files or its desktop release;
// vitest.config.ts excludes them, and tests/unit/scripts/vitest-projects.spec.ts expects them gone.
// They come back when ci.yml follows upstream's layout (docs/dhx/RELEASES.md).
export const EXCLUDED_UPSTREAM_SPECS = [
  'tests/unit/scripts/ci-e2e-budget.spec.ts',
  'tests/unit/scripts/ci-main-flow.spec.ts',
  'tests/unit/scripts/ci-platform-vitest.spec.ts',
  'tests/unit/scripts/ci-repo-checks.guard.spec.ts',
  'tests/unit/scripts/ci-web-suites.spec.ts',
  'tests/unit/scripts/ci-worker-ownership-native.spec.ts',
  'tests/unit/scripts/windowsNativeArgumentsCi.spec.ts',
  'tests/unit/scripts/ci-capacity-workflows.spec.ts',
  'tests/unit/scripts/ci-required-check.spec.ts',
  'tests/unit/scripts/ci-unit-shards.spec.ts',
  'tests/unit/scripts/ci-windows-install.spec.ts',
  'tests/unit/scripts/coverage-timeout.spec.ts',
  'tests/unit/scripts/pnpm-toolchain.spec.ts',
  'tests/unit/scripts/e2e-workers.spec.ts',
  'tests/unit/scripts/macos-platform-e2e.spec.ts',
  // Reads upstream's release.yml, which this fork removed with the desktop release.
  'tests/unit/scripts/macos-adhoc-signing.spec.ts',
  // Reads the macOS requirement of the desktop app from README.md and README_ZH.md; Session Desk
  // ships no desktop app and has its own README.
  'tests/unit/scripts/mac-minimum-system-version.spec.ts',
]
