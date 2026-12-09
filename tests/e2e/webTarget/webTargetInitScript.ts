// Runs in the page before the Web UI boots. The Web UI installs `window.opencoveApi` itself
// (src/app/renderer/browser/browserOpenCoveApi.ts); this wraps that assignment so the page reports
// what Electron's preload reports under `NODE_ENV=test` (src/app/preload/opencoveMeta.ts), and so the
// workspace picker answers like the desktop test stub does (OPENCOVE_TEST_WORKSPACE), and so the
// specs can seed their scene (the test-only raw state write).

export interface WebTargetInitScriptArgs {
  meta: Record<string, unknown>
  testWorkspacePath: string | null
}

export function resolveWebTargetInitScriptArgs(
  env: Record<string, string>,
): WebTargetInitScriptArgs {
  const isTest = env['NODE_ENV'] === 'test'
  return {
    meta: {
      isTest,
      allowWhatsNewInTests: env['OPENCOVE_TEST_WHATS_NEW'] === '1',
      enableTerminalDiagnostics: env['OPENCOVE_TERMINAL_DIAGNOSTICS'] === '1',
      enableTerminalInputDiagnostics: env['OPENCOVE_TERMINAL_INPUT_DIAGNOSTICS'] === '1',
      enableTerminalTestApi: env['OPENCOVE_TERMINAL_TEST_API'] === '1',
      disableTerminalTranscriptMirror: env['OPENCOVE_DISABLE_TERMINAL_TRANSCRIPT_MIRROR'] === '1',
      enableUiGallery: isTest && env['OPENCOVE_TEST_UI_GALLERY'] === '1',
    },
    testWorkspacePath: isTest ? (env['OPENCOVE_TEST_WORKSPACE'] ?? null) : null,
  }
}

export function webTargetInitScript(args: WebTargetInitScriptArgs): void {
  const target = window as unknown as Record<string, unknown>
  let installedApi: unknown = undefined

  const adapt = (api: unknown): unknown => {
    if (!api || typeof api !== 'object') {
      return api
    }

    const record = api as {
      meta?: Record<string, unknown>
      workspace?: Record<string, unknown>
      persistence?: Record<string, unknown>
    }
    if (record.meta) {
      Object.assign(record.meta, args.meta)
    }

    // The raw state write is test-only: upstream removed it from the Web UI's API (#908), and
    // Electron's preload has it only under the test gate. The specs seed their scene with it, so
    // the test page gets it back here. The page was not reloaded since, so the Web UI's snapshot
    // cache is stale until the spec reloads, as every seeding helper does.
    if (args.meta['isTest'] === true && record.persistence) {
      record.persistence.writeWorkspaceStateRaw = async (payload: { raw: string }) => {
        const failure = (debugMessage: string) => ({
          ok: false as const,
          reason: 'unknown',
          outcome: 'unknown',
          error: { code: 'persistence.io_failed', debugMessage },
        })
        try {
          const response = await fetch('/invoke', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              kind: 'command',
              id: 'sync.writeWorkspaceStateRaw',
              payload,
            }),
          })
          const envelope = (await response.json()) as {
            ok?: boolean
            value?: unknown
            error?: { code?: string; debugMessage?: string }
          }
          if (envelope.ok === true) {
            return envelope.value
          }
          return {
            ...failure(envelope.error?.debugMessage ?? `HTTP ${response.status}`),
            ...(envelope.error?.code ? { error: envelope.error, outcome: 'rejected' } : {}),
          }
        } catch (error) {
          return failure(error instanceof Error ? error.message : String(error))
        }
      }
    }

    const testWorkspacePath = args.testWorkspacePath
    if (record.workspace && testWorkspacePath) {
      const segments = testWorkspacePath.split(/[\\/]+/).filter(segment => segment.length > 0)
      record.workspace.selectDirectory = async () => ({
        id: crypto.randomUUID(),
        name: segments[segments.length - 1] ?? testWorkspacePath,
        path: testWorkspacePath,
      })
    }

    return api
  }

  Object.defineProperty(target, 'opencoveApi', {
    configurable: true,
    enumerable: true,
    get: () => installedApi,
    set: value => {
      installedApi = adapt(value)
    },
  })
}
