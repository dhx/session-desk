import { SerializeAddon } from '@xterm/addon-serialize'
import { Terminal } from '@xterm/xterm'
import { serializeTerminalState } from './serializeTerminalState'
import type { TerminalWindowsPty } from '../../../shared/contracts/dto'
import {
  activateTerminalParserAddons,
  createTerminalParserOptions,
  syncTerminalWindowsPty,
} from '../../../shared/terminal/xtermParser'
import type {
  TerminalPresentationBufferKind,
  TerminalPresentationEngine,
  TerminalPresentationEngineOptions,
} from './TerminalPresentationEngine'

export class XtermPresentationEngine implements TerminalPresentationEngine {
  public readonly kind = 'xterm' as const
  private readonly terminal: Terminal
  private readonly serializeAddon: SerializeAddon

  public constructor(options: TerminalPresentationEngineOptions) {
    // The parser options are upstream's one definition, shared with the renderer's terminal.
    this.terminal = new Terminal({
      ...createTerminalParserOptions({ windowsPty: options.windowsPty }),
      cols: options.cols,
      rows: options.rows,
      scrollback: options.scrollback,
    })
    activateTerminalParserAddons(this.terminal)
    this.serializeAddon = new SerializeAddon()
    this.terminal.loadAddon(this.serializeAddon)
  }

  public get cols(): number {
    return this.terminal.cols
  }

  public get rows(): number {
    return this.terminal.rows
  }

  public write(data: string): Promise<void> {
    return new Promise(resolve => {
      this.terminal.write(data, resolve)
    })
  }

  public resize(cols: number, rows: number): void {
    this.terminal.resize(cols, rows)
  }

  public bufferKind(): TerminalPresentationBufferKind {
    return this.terminal.buffer.active.type ?? 'unknown'
  }

  public cursor(): { x: number; y: number } {
    return { x: this.terminal.buffer.active.cursorX, y: this.terminal.buffer.active.cursorY }
  }

  public serialize(): string {
    // Cells of both buffers plus mouse encoding, cursor visibility, scroll margins and origin.
    return serializeTerminalState(this.terminal, this.serializeAddon)
  }

  public onTitleChange(listener: (title: string) => void): void {
    this.terminal.onTitleChange(listener)
  }

  public setWindowsPty(windowsPty: TerminalWindowsPty | null): void {
    syncTerminalWindowsPty(this.terminal, windowsPty)
  }

  public dispose(): void {
    this.terminal.dispose()
  }
}
