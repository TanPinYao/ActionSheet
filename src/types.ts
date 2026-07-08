export type ButtonStyle = 'default' | 'destructive' | 'cancel'

export interface ActionSheetButton {
  title: string
  style?: ButtonStyle
  action?: () => Promise<any>   // optional for 'cancel' style; required for 'default'/'destructive'
}

export interface ActionSheetTheme {
  background?: string
  titleColor?: string
  descriptionColor?: string
  defaultButtonBg?: string
  defaultButtonText?: string
  destructiveColor?: string
  cancelButtonBg?: string
  successColor?: string
  errorColor?: string
  borderRadius?: number
  backdropColor?: string
}

export interface ResolvedTheme {
  background: string
  titleColor: string
  descriptionColor: string
  defaultButtonBg: string
  defaultButtonText: string
  destructiveColor: string
  cancelButtonBg: string
  successColor: string
  errorColor: string
  borderRadius: number
  backdropColor: string
  dividerColor: string
}

export interface ActionSheetProps {
  visible: boolean
  onDismiss: () => void
  title: string
  description?: string
  buttons: ActionSheetButton[]
  showCancel?: boolean
  bottomInset?: number
  theme?: Partial<ActionSheetTheme>
}
