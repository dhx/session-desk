import { installDesktopOpenCoveApi } from './installDesktopOpenCoveApi'

// This module must evaluate before the app graph, including consumers with module-level reads.
export const desktopApiInstallationFailed = (() => {
  try {
    installDesktopOpenCoveApi()
    return false
  } catch {
    return true
  }
})()

export function renderDesktopStartupFailure(): void {
  const root = document.getElementById('root')
  if (!root) {
    return
  }
  const browserLanguage = navigator.language.toLowerCase()
  const text = browserLanguage.startsWith('zh')
    ? {
        message: 'OpenCove 无法启动。请重新加载窗口；如果问题仍然存在，请重启应用。',
        reload: '重新加载',
      }
    : browserLanguage.startsWith('de')
      ? {
          message:
            'OpenCove konnte nicht starten. Lade dieses Fenster neu. Besteht das Problem weiter, starte die App neu.',
          reload: 'Fenster neu laden',
        }
      : {
          message:
            'OpenCove could not start. Reload this window. If the problem continues, restart the app.',
          reload: 'Reload window',
        }
  root.setAttribute('role', 'alert')
  root.textContent = text.message
  const button = document.createElement('button')
  button.textContent = text.reload
  button.addEventListener('click', () => window.location.reload())
  root.append(document.createElement('br'), button)
}
