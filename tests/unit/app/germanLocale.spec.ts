import { afterEach, describe, expect, it } from 'vitest'
import { applyUiLanguage, translate } from '../../../src/app/renderer/i18n'
import { en } from '../../../src/app/renderer/i18n/locales/en'
import { de } from '../../../src/app/renderer/i18n/locales/de'
import {
  UI_LANGUAGES,
  UI_LANGUAGE_NATIVE_LABEL,
  normalizeAgentSettings,
} from '../../../src/contexts/settings/domain/agentSettings'

type Leaf = { path: string; value: string }

function leaves(node: unknown, prefix = ''): Leaf[] {
  if (typeof node === 'string') {
    return [{ path: prefix, value: node }]
  }
  return Object.entries(node as Record<string, unknown>).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  )
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g)].map(match => match[1]).sort()
}

describe('German UI language', () => {
  afterEach(async () => {
    await applyUiLanguage('en')
  })

  it('is a selectable, persistable language with its native name', () => {
    expect(UI_LANGUAGES).toContain('de')
    expect(normalizeAgentSettings({ language: 'de' }).language).toBe('de')
    expect(UI_LANGUAGE_NATIVE_LABEL.de).toBe('Deutsch')
  })

  it('keeps every interpolation placeholder of the English source', () => {
    const german = new Map(leaves(de).map(leaf => [leaf.path, leaf.value]))
    const mismatches = leaves(en)
      .filter(leaf => {
        const translated = german.get(leaf.path)
        return (
          translated === undefined ||
          placeholders(translated).join(',') !== placeholders(leaf.value).join(',')
        )
      })
      .map(leaf => leaf.path)

    expect(mismatches).toEqual([])
  })

  it('translates through the active language, plurals included', async () => {
    await applyUiLanguage('de')

    expect(translate('settingsPanel.title')).toBe('Einstellungen')
    expect(translate('sidebar.agents', { count: 1 })).toBe('1 Agent')
    expect(translate('sidebar.agents', { count: 3 })).toBe('3 Agents')
  })

  it('names settings destinations the way the German navigation labels them', () => {
    const connections = de.settingsPanel.nav.workerConnections
    const quickActions = de.settingsPanel.nav.tasksShortcuts

    expect(de.addProjectWizard.noRemoteWorkersHint).toContain(`Einstellungen → ${connections}`)
    expect(de.voice.settings.shortcutHelp).toContain(`Einstellungen > ${quickActions}`)
  })
})
