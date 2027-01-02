import React from 'react'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppHeader } from '../../../src/app/renderer/shell/components/AppHeader'

const originalApi = window.opencoveApi

function renderHeader(runtime: 'browser' | 'electron'): void {
  window.opencoveApi = {
    meta: { runtime, platform: 'linux' },
  } as unknown as Window['opencoveApi']
  const noop = (): void => undefined
  render(
    <AppHeader
      activeWorkspaceName="Workspace"
      activeWorkspacePath="/tmp/workspace"
      isControlCenterOpen={false}
      isCommandCenterOpen={false}
      isPerformanceMonitorEnabled={false}
      isPerformanceMonitorOpen={false}
      isIssueReportOpen={false}
      commandCenterShortcutHint="—"
      updateState={null}
      controlCenterButtonRef={null}
      onToggleControlCenter={noop}
      onToggleCommandCenter={noop}
      onTogglePerformanceMonitor={noop}
      onClosePerformanceMonitor={noop}
      onToggleIssueReport={noop}
      onCloseIssueReport={noop}
      onCheckForUpdates={noop}
      onDownloadUpdate={noop}
      onInstallUpdate={noop}
    />,
  )
}

afterEach(() => {
  window.opencoveApi = originalApi
})

// Session Desk: the Web UI cannot prepare an issue report (browserOpenCoveApi.ts).
describe('AppHeader issue report', () => {
  it('offers no issue report in the Web UI', () => {
    renderHeader('browser')
    expect(screen.getByTestId('app-header-control-center')).toBeVisible()
    expect(screen.queryByTestId('app-header-report-issue')).toBeNull()
  })

  it('offers it in the desktop app, which can prepare one', () => {
    renderHeader('electron')
    expect(screen.getByTestId('app-header-report-issue')).toBeVisible()
  })
})
