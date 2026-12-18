// Boundary adapter for the desk windows (dhx): the two things TerminalNodeDeskWindows needs from
// `window.opencoveApi` — whether the native website view exists, and the control surface's node commands.

/** The desktop app has a native website view; there the desk's windows are not offered. */
export function isNativeWebsiteWindowAvailable(): boolean {
  return typeof window.opencoveApi?.websiteWindow?.activate === 'function'
}

/** Runs a control-surface node command (node.create, node.delete) for the renderer. */
export async function invokeNodeCommand(
  id: 'node.create' | 'node.delete',
  payload: unknown,
): Promise<unknown> {
  const api = window.opencoveApi?.controlSurface
  if (!api) {
    throw new Error('control surface unavailable')
  }
  return await api.invoke({ kind: 'command', id, payload } as Parameters<typeof api.invoke>[0])
}
