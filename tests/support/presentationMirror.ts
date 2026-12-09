import type { Terminal } from '@xterm/xterm'

/**
 * Session Desk: a presentation session keeps its screen in an engine (xterm or libghostty), where
 * upstream holds an xterm Terminal directly. Upstream's tests read that Terminal; this returns the
 * one inside the xterm engine.
 */
export function xtermOfMirror(session: unknown): Terminal {
  const engine = (session as { terminal?: { kind?: string; terminal?: Terminal } }).terminal
  if (engine?.kind !== 'xterm' || !engine.terminal) {
    throw new Error('The presentation session does not run the xterm engine')
  }
  return engine.terminal
}
