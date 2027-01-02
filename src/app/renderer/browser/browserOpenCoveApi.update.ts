import type { AppUpdateState } from '@shared/contracts/dto'
import { getRuntimeBuildIdentity } from '@shared/runtime/runtimeBuildIdentity'
import type { RuntimeBuildIdentity } from '@shared/contracts/runtimeBuild'
import { createUnsupportedUpdateState } from './browserOpenCoveApi.helpers'
import type { BrowserWorkerProbe } from './browserWorkerProbe'

/**
 * A Web tab installs nothing: its update is the page the Worker serves now. When the Worker runs
 * another build than the one this page was loaded from, the update is ready and a reload takes it.
 */
export function createBrowserUpdateApi(options: {
  probeWorker: () => Promise<BrowserWorkerProbe>
  pageBuild?: RuntimeBuildIdentity | null
  reload?: () => void
}) {
  const pageBuild = options.pageBuild === undefined ? getRuntimeBuildIdentity() : options.pageBuild
  const reload = options.reload ?? (() => window.location.reload())
  const listeners = new Set<(state: AppUpdateState) => void>()
  let state = createUnsupportedUpdateState()

  const checkWorkerBuild = async (): Promise<void> => {
    // A development build changes with every edited file; hot reload already covers it.
    if (!pageBuild || pageBuild.channel === 'dev') {
      return
    }
    const probe = await options.probeWorker()
    if (probe.kind !== 'reachable' || !probe.build) {
      return
    }
    const latestVersion = probe.build.buildId === pageBuild.buildId ? null : probe.build.appVersion
    if (latestVersion === state.latestVersion) {
      return
    }
    state =
      latestVersion === null
        ? createUnsupportedUpdateState()
        : {
            ...createUnsupportedUpdateState(),
            currentVersion: pageBuild.appVersion,
            status: 'downloaded',
            latestVersion,
            message: null,
          }
    listeners.forEach(listener => listener(state))
  }

  return {
    checkWorkerBuild,
    api: {
      getState: async () => state,
      configure: async () => state,
      checkForUpdates: async () => {
        await checkWorkerBuild()
        return state
      },
      downloadUpdate: async () => state,
      installUpdate: async () => reload(),
      onState: (listener: (state: AppUpdateState) => void): (() => void) => {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
    },
  }
}
