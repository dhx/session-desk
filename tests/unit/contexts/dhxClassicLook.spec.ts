import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  DEFAULT_AGENT_SETTINGS,
  normalizeAgentSettings,
} from '../../../src/contexts/settings/domain/agentSettings'
import { normalizePluginThemes } from '../../../src/contexts/plugins/domain/pluginHostExtensionValidation'

/**
 * This fork has one look, the plain one (docs/dhx/RELEASES.md). These are the settings-level
 * guarantees an upstream merge must keep: no pixel effect can be switched on by any stored value,
 * and what people had selected while Classic was a plugin still loads.
 */
const off = {
  canvasBackgroundStyle: 'off',
  canvasBackgroundTwinkleEnabled: false,
  nodeCreationPixelEffectEnabled: false,
  nodeClosePixelEffectEnabled: false,
  agentWorkingPixelEffectEnabled: false,
}

describe('Session Desk has no pixel look', () => {
  it.each([
    undefined,
    {},
    { uiTheme: 'pixel' },
    { canvasBackgroundStyle: 'pixel', canvasBackgroundTwinkleEnabled: true },
    { canvasPixelBackgroundEnabled: true },
    {
      nodeCreationPixelEffectEnabled: true,
      nodeClosePixelEffectEnabled: true,
      agentWorkingPixelEffectEnabled: true,
    },
  ])('keeps every pixel effect off, whatever was stored: %j', stored => {
    expect(normalizeAgentSettings(stored)).toMatchObject(off)
  })

  it('starts with the effects off and the built-in dark theme', () => {
    expect(DEFAULT_AGENT_SETTINGS).toMatchObject({ ...off, uiTheme: 'dark' })
  })

  it.each([
    ['plugin:session-desk-classic:dark', 'dark'],
    ['plugin:session-desk-classic:light', 'light'],
    ['pixel', 'dark'],
    ['pixel-light', 'light'],
    ['light', 'light'],
    ['system', 'system'],
    ['plugin:other:theme', 'plugin:other:theme'],
  ])('loads the stored theme %s as %s', (stored, applied) => {
    expect(normalizeAgentSettings({ uiTheme: stored }).uiTheme).toBe(applied)
  })

  it('accepts a theme written for the retired icon option, without the option', () => {
    const [theme] = normalizePluginThemes([
      { id: 'night', title: 'Night', appearance: 'dark', extends: 'dark', icons: 'pixel' },
    ])
    expect(theme).not.toHaveProperty('icons')
  })

  it('gives a light terminal a selection that stands out from its plate', () => {
    const styles = resolve(__dirname, '../../../src/app/renderer/styles')
    const fork = readFileSync(resolve(styles, 'themes/dhx-classic.css'), 'utf8')
    const generated = readFileSync(resolve(styles, 'themes/generated/cove.css'), 'utf8')
    const lightRoot = ":root[data-cove-family='cove'][data-cove-theme='light'] {"
    const block = (css: string): string => {
      const start = css.indexOf(lightRoot)
      expect(start).toBeGreaterThanOrEqual(0)
      return css.slice(start, css.indexOf('}', start))
    }

    const selection = /--cove-terminal-selection:\s*rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/.exec(
      block(fork),
    )
    const plate = /--cove-neutral-1:\s*#([0-9a-f]{6});/i.exec(block(generated))
    expect(selection).not.toBeNull()
    expect(plate).not.toBeNull()

    const plateRgb = [0, 2, 4].map(i => Number.parseInt(plate![1].slice(i, i + 2), 16))
    const alpha = Number(selection![4])
    const selected = [1, 2, 3].map(
      (group, i) => alpha * Number(selection![group]) + (1 - alpha) * plateRgb[i],
    )
    const luminance = (rgb: number[]): number => {
      const [r, g, b] = rgb.map(value => {
        const c = value / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const contrast = (luminance(plateRgb) + 0.05) / (luminance(selected) + 0.05)
    // Dark's selection stands out by about 1.75; upstream's light one, 1.3, was hard to see.
    expect(contrast).toBeGreaterThanOrEqual(1.6)
  })

  it('loads the fork stylesheet last in the app layer, after the styles it replaces', () => {
    const styles = readFileSync(resolve(__dirname, '../../../src/app/renderer/styles.css'), 'utf8')
    const layered = [...styles.matchAll(/@import '(.+?)' layer\(opencove\);/g)].map(m => m[1])
    expect(layered.at(-1)).toBe('./styles/themes/dhx-classic.css')
  })
})
