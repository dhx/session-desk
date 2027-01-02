import {
  parseRuntimeBuildIdentity,
  type RuntimeBuildIdentity,
} from '@shared/contracts/runtimeBuild'
import { fetchInvokeResponse } from './browserControlSurface'

export type BrowserWorkerProbe =
  | { kind: 'reachable'; build: RuntimeBuildIdentity | null }
  /** The Worker, or the gate in front of it, no longer knows this tab's session. */
  | { kind: 'signed_out' }
  | { kind: 'unreachable' }

/** Asks what an EventSource cannot tell: why the Worker refuses, and which build it runs. */
export async function probeBrowserWorker(): Promise<BrowserWorkerProbe> {
  try {
    const { raw, status } = await fetchInvokeResponse({
      kind: 'query',
      id: 'system.capabilities',
      payload: {},
    })
    if (status === 401) {
      return { kind: 'signed_out' }
    }
    const result = JSON.parse(raw) as { ok?: unknown; value?: { runtimeBuild?: unknown } } | null
    return result?.ok === true
      ? { kind: 'reachable', build: parseRuntimeBuildIdentity(result.value?.runtimeBuild) }
      : { kind: 'unreachable' }
  } catch {
    return { kind: 'unreachable' }
  }
}
