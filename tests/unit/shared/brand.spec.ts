import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { translate } from '../../../src/app/renderer/i18n'
import { toErrorMessage as shellErrorMessage } from '../../../src/app/renderer/shell/utils/format'
import { pluginErrorMessage } from '../../../src/contexts/plugins/presentation/renderer/pluginErrorMessage'
import { toErrorMessage as canvasErrorMessage } from '../../../src/contexts/workspace/presentation/renderer/components/workspaceCanvas/helpers'
import { createAppError } from '../../../src/shared/errors/appError'
import {
  FAVICON_DATA_URI,
  NOT_OFFICIAL_NOTE,
  PRODUCT_NAME,
  brandErrorText,
  brandText,
} from '../../../src/shared/brand/brand'

const rootDir = resolve(import.meta.dirname, '../../..')

// OpenCove's TRADEMARKS.md asks a modified build to use its own name and say it is not official.
describe('brand', () => {
  it('names this fork wherever interface text names OpenCove, but leaves the CLI name', () => {
    expect(brandText('Choose how OpenCove looks.')).toBe('Choose how Session Desk looks.')
    expect(brandText('Read opencove plugin guide')).toBe('Read opencove plugin guide')
  })

  it('applies to translated interface text', () => {
    expect(translate('settingsPanel.general.uiThemeHelp')).toBe(`Choose how ${PRODUCT_NAME} looks.`)
  })

  it('names this fork in error texts from the worker, but leaves quoted paths and links alone', () => {
    expect(brandErrorText('Open it in OpenCove. No window shows this OpenCove terminal.')).toBe(
      'Open it in Session Desk. No window shows this Session Desk terminal.',
    )
    expect(brandErrorText('Run it inside an OpenCove terminal.')).toBe(
      'Run it inside a Session Desk terminal.',
    )
    for (const quoted of [
      '/home/me/OpenCove/notes',
      'C:\\OpenCove\\bin',
      'x.com/OpenCove',
      'opencove',
    ]) {
      expect(brandErrorText(`Could not read ${quoted}`)).toBe(`Could not read ${quoted}`)
    }
  })

  it('names this fork in the errors the Web UI shows', () => {
    const error = createAppError('plugin.operation_failed', {
      debugMessage: 'Plugin board requires OpenCove ^9.0.0.',
    })
    expect(pluginErrorMessage(error)).toBe('Plugin board requires Session Desk ^9.0.0.')
    const plain = new Error('Restart OpenCove and try again.')
    expect(shellErrorMessage(plain)).toBe('Restart Session Desk and try again.')
    expect(canvasErrorMessage(plain)).toBe('Restart Session Desk and try again.')
  })

  it('says that this is not an official OpenCove build', () => {
    expect(NOT_OFFICIAL_NOTE).toContain('not an official OpenCove build')
  })

  it('gives the Web UI page its name and icon', async () => {
    const html = await readFile(resolve(rootDir, 'src/app/renderer/web.html'), 'utf8')
    expect(html).toContain(`<title>${PRODUCT_NAME}</title>`)
    expect(html).toContain(`href="${FAVICON_DATA_URI}"`)
  })
})
