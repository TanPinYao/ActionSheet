import { resolveTheme } from '../src/tokens'

describe('resolveTheme', () => {
  it('returns defaults when no override is provided', () => {
    const t = resolveTheme()
    expect(t.background).toBe('#FFFFFF')
    expect(t.successColor).toBe('#34C759')
    expect(t.borderRadius).toBe(14)
    expect(t.dividerColor).toBe('rgba(60,60,67,0.36)')
  })

  it('overrides only the specified keys, leaving others at default', () => {
    const t = resolveTheme({ background: '#000000', borderRadius: 20 })
    expect(t.background).toBe('#000000')
    expect(t.borderRadius).toBe(20)
    expect(t.successColor).toBe('#34C759')
    expect(t.defaultButtonText).toBe('#007AFF')
  })

  it('produces all required keys', () => {
    const t = resolveTheme()
    const keys: (keyof typeof t)[] = [
      'background', 'titleColor', 'descriptionColor', 'defaultButtonBg',
      'defaultButtonText', 'destructiveColor', 'cancelButtonBg', 'successColor',
      'errorColor', 'borderRadius', 'backdropColor', 'dividerColor',
    ]
    keys.forEach(k => expect(t[k]).toBeDefined())
  })
})
