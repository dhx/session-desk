import type { PluginInstallationManager } from '@contexts/plugins/application'
import { normalizePluginNodeHeaderState } from '@contexts/plugins/domain'
import { normalizePersistedAppState } from '../../../../platform/persistence/sqlite/normalize'
import type { PersistenceStore } from '../../../../platform/persistence/sqlite/PersistenceStore'
import { createAppError } from '../../../../shared/errors/appError'
import type { ControlSurface } from '../controlSurface'
import { registerOperation } from '../registerOperation'
import { pluginNodeHeaderStateOperation } from '../../../../shared/contracts/controlSurface/operations/domains/pluginNodeHeader'

/** Asks a plugin which windows of a project its header button links, and where to. */
export function registerPluginNodeHeaderHandlers(
  control: ControlSurface,
  deps: { plugins: PluginInstallationManager; getPersistenceStore(): Promise<PersistenceStore> },
): void {
  const fail = (cause: unknown): never => {
    const reason = (cause instanceof Error ? cause.message : String(cause)).slice(0, 2000)
    throw createAppError('plugin.operation_failed', { params: { reason }, debugMessage: reason })
  }
  // The schema (pluginNodeHeaderStateOperation) trims the fields and names the one it refuses.
  registerOperation(control, pluginNodeHeaderStateOperation, {
    handle: async (_ctx, input) => {
      try {
        const current = async () => {
          const plugin = (await deps.plugins.list()).find(item => item.id === input.pluginId)
          if (
            !plugin ||
            plugin.enabled === false ||
            plugin.status !== 'ready' ||
            plugin.revision !== input.expectedRevision ||
            plugin.runtimeGeneration !== input.expectedRuntimeGeneration
          ) {
            throw new Error('Plugin changed. Ask for the window header state again.')
          }
          const store = await deps.getPersistenceStore()
          const state = normalizePersistedAppState(await store.readAppState())
          if (!state?.workspaces.some(project => project.id === input.projectId)) {
            throw new Error('Window header project is no longer available.')
          }
          return plugin
        }
        const plugin = await current()
        const button = plugin.nodeHeader?.find(item => item.id === input.buttonId)
        if (!button) {
          throw new Error('Plugin window header button is not declared.')
        }
        const value = await deps.plugins.runCommand(
          input.pluginId,
          button.stateCommand,
          { projectId: input.projectId },
          { context: { surface: 'canvas', projectId: input.projectId } },
          plugin,
        )
        await current()
        return { nodes: normalizePluginNodeHeaderState(value) }
      } catch (cause) {
        return fail(cause)
      }
    },
    defaultErrorCode: 'plugin.operation_failed',
  })
}
