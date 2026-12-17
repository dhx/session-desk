/// <reference types="vitest/config" />
import './scripts/lib/isolateHostEnvironment.mjs'
import { realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { availableParallelism } from 'node:os'
import { defineConfig } from 'vitest/config'

const maxVitestWorkers = Math.max(1, Math.min(4, availableParallelism()))
const reactPath = realpathSync.native(resolve(__dirname, 'node_modules/react'))
const reactDomPath = realpathSync.native(resolve(__dirname, 'node_modules/react-dom'))

// electron-vite resolves `?asset` imports to a file path at build time; do the same in tests.
const ASSET_PREFIX = '\0electron-vite-asset:'
const electronViteAssetPlugin = {
  name: 'test:electron-vite-asset',
  enforce: 'pre' as const,
  resolveId(id: string, importer?: string) {
    if (!id.endsWith('?asset') || !importer) {
      return null
    }
    return ASSET_PREFIX + resolve(dirname(importer), id.slice(0, -'?asset'.length))
  },
  load(id: string) {
    return id.startsWith(ASSET_PREFIX)
      ? `export default ${JSON.stringify(id.slice(ASSET_PREFIX.length))}`
      : null
  },
}

export default defineConfig({
  plugins: [electronViteAssetPlugin],
  test: {
    // React 测试环境
    environment: 'happy-dom',

    // 全局 API（describe, it, expect 等无需手动导入）
    globals: true,

    esbuild: {
      jsx: 'automatic',
    },

    // Vitest 5 defaults to true; keep the Vitest 4 behaviour (history survives beforeAll and setup files).
    clearMocks: false,

    // 自动加载 setup 文件
    setupFiles: ['./tests/support/vitest.setup.ts'],
    // Build once before workers, including direct spec and coverage invocations.
    globalSetup: ['./tests/support/buildCli.globalSetup.ts'],

    // Cap worker fan-out to avoid flaky fork startup timeouts on local and CI runs.
    maxWorkers: maxVitestWorkers,

    server: {
      deps: {
        inline: [/^react($|\/)/, /^react-dom($|\/)/, /^@testing-library\/react$/],
      },
    },

    deps: {
      optimizer: {
        client: {
          include: ['react', 'react-dom', '@testing-library/react'],
        },
      },
    },

    // 包含的测试文件
    include: [
      'src/**/*.{test,spec}.{ts,tsx}',
      'tests/unit/**/*.{test,spec}.{ts,tsx}',
      'tests/contract/**/*.{test,spec}.{ts,tsx}',
      'tests/integration/**/*.{test,spec}.{ts,tsx}',
    ],

    // 排除目录
    exclude: [
      'node_modules',
      'dist',
      'tests/e2e',
      'tests/contract/worker-cli/**',
      // Session Desk runs its own workflows (.github/workflows/ci.yml, dhx-*.yml) and has no
      // nightly.yml or release.yml. These upstream specs check upstream's workflow files; they
      // come back when ci.yml follows upstream's layout (docs/dhx/RELEASES.md).
      'tests/unit/scripts/ci-e2e-budget.spec.ts',
      'tests/unit/scripts/ci-main-flow.spec.ts',
      'tests/unit/scripts/ci-platform-vitest.spec.ts',
      'tests/unit/scripts/ci-repo-checks.spec.ts',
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
      // Reads upstream's release.yml, which this fork removed with the desktop release.
      'tests/unit/scripts/macos-adhoc-signing.spec.ts',
      // Reads the macOS requirement of the desktop app from README.md and README_ZH.md; Session
      // Desk ships no desktop app and has its own README.
      'tests/unit/scripts/mac-minimum-system-version.spec.ts',
    ],

    // 覆盖率配置
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',

      // 覆盖率目标: keep a modest floor until the suite is expanded.
      thresholds: {
        lines: 50,
        branches: 40,
        functions: 50,
        statements: 50,
      },

      // 排除不需要统计覆盖率的文件
      exclude: [
        'node_modules/**',
        'dist/**',
        'tests/**',
        '**/*.d.ts',
        '**/*.config.{ts,js}',
        '**/types/**',
        'src/app/main/**', // Electron 主进程代码通过 E2E 测试覆盖
      ],
    },

    // CSS 处理
    css: {
      modules: {
        classNameStrategy: 'non-scoped',
      },
    },
  },

  // 路径别名（与项目 tsconfig 保持一致）
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      react: reactPath,
      'react-dom': reactDomPath,
      '@xterm/addon-ligatures': resolve(
        __dirname,
        'node_modules/@xterm/addon-ligatures/lib/addon-ligatures.mjs',
      ),
      '@': '/src',
      '@app': '/src/app',
      '@contexts': '/src/contexts',
      '@platform': '/src/platform',
      '@shared': '/src/shared',
    },
  },
})
