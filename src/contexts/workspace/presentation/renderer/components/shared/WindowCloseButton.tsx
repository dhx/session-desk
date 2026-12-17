import type React from 'react'
import { CloseIcon } from '@app/renderer/components/ui/pixelIcons'
import { IconButton } from '@app/renderer/components/ui/IconButton'

/**
 * The close control every window header ends with. Callers name it for what it does
 * (close, delete) and keep their own close guard in onClose.
 */
export function WindowCloseButton({
  label,
  onClose,
  className,
  onPointerDown,
  'data-testid': testId,
}: {
  label: string
  onClose: () => void
  className?: string
  onPointerDown?: (event: React.PointerEvent<HTMLButtonElement>) => void
  'data-testid'?: string
}): React.JSX.Element {
  return (
    <IconButton
      label={label}
      size="xs"
      className={['cove-window-control nodrag', className].filter(Boolean).join(' ')}
      data-testid={testId}
      onPointerDown={event => {
        event.stopPropagation()
        onPointerDown?.(event)
      }}
      onClick={event => {
        event.stopPropagation()
        onClose()
      }}
    >
      <CloseIcon />
    </IconButton>
  )
}

/**
 * A small icon button for a window header's actions, the way the close control is made: it does not start a
 * drag and does not reach the window behind it. `pressed` marks a toggle that is on.
 */
export function WindowIconButton({
  label,
  pressed,
  disabled,
  onClick,
  className,
  children,
  'data-testid': testId,
  'data-shown': shown,
}: {
  label: string
  pressed?: boolean
  disabled?: boolean
  onClick: () => void
  className?: string
  children: React.ReactNode
  'data-testid'?: string
  'data-shown'?: string
}): React.JSX.Element {
  return (
    <IconButton
      label={label}
      size="xs"
      className={['nodrag', className].filter(Boolean).join(' ')}
      data-testid={testId}
      data-shown={shown}
      aria-pressed={pressed}
      disabled={disabled}
      onPointerDown={event => event.stopPropagation()}
      onClick={event => {
        event.stopPropagation()
        onClick()
      }}
    >
      {children}
    </IconButton>
  )
}
