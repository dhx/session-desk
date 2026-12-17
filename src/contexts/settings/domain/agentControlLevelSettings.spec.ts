import { expect, it } from 'vitest'
import { DEFAULT_AGENT_SETTINGS, normalizeAgentSettings } from './agentSettings'

// Session Desk: collaborator, where upstream starts at operator (docs/dhx/RELEASES.md).
it('starts a new install at collaborator, with Worker management off', () => {
  expect(DEFAULT_AGENT_SETTINGS.agentControlLevel).toBe('collaborator')
  expect(DEFAULT_AGENT_SETTINGS.agentWorkerAccess).toBe(false)
  for (const value of [undefined, null, {}]) {
    expect(normalizeAgentSettings(value).agentControlLevel).toBe('collaborator')
    expect(normalizeAgentSettings(value).agentWorkerAccess).toBe(false)
  }
})

it('resolves saved settings from before the keys to the same', () => {
  expect(normalizeAgentSettings({ language: 'en' }).agentControlLevel).toBe('collaborator')
  expect(normalizeAgentSettings({ language: 'en' }).agentWorkerAccess).toBe(false)
})

it.each([{ agentControlLevel: 'admin' }, { agentControlLevel: true }, { agentControlLevel: null }])(
  'never widens authority for an invalid value %j',
  value => {
    expect(normalizeAgentSettings(value).agentControlLevel).toBe('collaborator')
  },
)

it.each(['operator', 'collaborator'] as const)('keeps an explicit %s choice', level => {
  expect(normalizeAgentSettings({ agentControlLevel: level }).agentControlLevel).toBe(level)
})
