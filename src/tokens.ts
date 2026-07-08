import type { ActionSheetTheme, ResolvedTheme } from './types'

export const BUTTON_HEIGHT = 56
export const SUCCESS_DELAY_MS = 700

const DEFAULTS: ResolvedTheme = {
  background:        '#FFFFFF',
  titleColor:        '#6D6D72',
  descriptionColor:  '#6D6D72',
  defaultButtonBg:   'transparent',
  defaultButtonText: '#007AFF',
  destructiveColor:  '#FF3B30',
  cancelButtonBg:    'rgba(0,0,0,0.04)',
  successColor:      '#34C759',
  errorColor:        '#FF3B30',
  borderRadius:      14,
  backdropColor:     'rgba(0,0,0,0.40)',
  dividerColor:      'rgba(60,60,67,0.36)',
}

export function resolveTheme(override?: Partial<ActionSheetTheme>): ResolvedTheme {
  if (!override) return DEFAULTS
  return { ...DEFAULTS, ...override }
}
