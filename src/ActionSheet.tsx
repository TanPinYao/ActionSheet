// src/ActionSheet.tsx
import React, { useEffect, useMemo, useState } from 'react'
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { resolveTheme } from './tokens'
import { ActionButton } from './ActionButton'
import type { ActionSheetButton, ActionSheetProps } from './types'

export function ActionSheet({
  visible,
  onDismiss,
  title,
  description,
  buttons,
  showCancel,
  bottomInset = 0,
  theme,
}: ActionSheetProps) {
  const resolved = useMemo(() => resolveTheme(theme), [theme])
  const [locked, setLocked] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const errorOpacity = useSharedValue(0)
  const errorStyle   = useAnimatedStyle(() => ({ opacity: errorOpacity.value }))

  // Reset all sheet-level state when the sheet closes
  useEffect(() => {
    if (!visible) {
      setLocked(false)
      setErrorMessage('')
      errorOpacity.value = 0
    }
  }, [visible])

  const allButtons: ActionSheetButton[] = showCancel
    ? [...buttons, { title: 'Cancel', style: 'cancel' }]
    : buttons

  const hasHeader = !!(title || description)

  function handleStart() {
    errorOpacity.value = withTiming(0, { duration: 100 })
    setLocked(true)
  }

  function handleSuccess() {
    setLocked(false)
    onDismiss()
  }

  function handleError(message: string) {
    setLocked(false)
    setErrorMessage(message)
    errorOpacity.value = withTiming(1, { duration: 200 })
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => { if (!locked) onDismiss() }}
    >
      <View style={styles.overlay}>
        {/* Backdrop — locked during action */}
        <TouchableOpacity
          style={[StyleSheet.absoluteFill, { backgroundColor: resolved.backdropColor }]}
          activeOpacity={1}
          onPress={locked ? undefined : onDismiss}
        />

        <View style={[styles.container, { paddingBottom: bottomInset + 8 }]}>
          {/* Card */}
          <View
            style={[
              styles.card,
              { backgroundColor: resolved.background, borderRadius: resolved.borderRadius },
            ]}
          >
            {hasHeader && (
              <View style={styles.header}>
                <Text style={[styles.title, { color: resolved.titleColor }]}>
                  {title}
                </Text>
                {description ? (
                  <Text style={[styles.description, { color: resolved.descriptionColor }]}>
                    {description}
                  </Text>
                ) : null}
              </View>
            )}

            {allButtons.map((btn, index) => (
              <ActionButton
                key={`${btn.title}-${index}`}
                button={btn}
                visible={visible}
                locked={locked}
                onStart={handleStart}
                onSuccess={handleSuccess}
                onError={handleError}
                onCancel={onDismiss}
                resolvedTheme={resolved}
                showDivider={index > 0 || hasHeader}
              />
            ))}
          </View>

          {/* Sheet-level error — always mounted, opacity-animated to avoid layout jump */}
          <Animated.Text
            style={[styles.errorText, { color: resolved.errorColor }, errorStyle]}
          >
            {errorMessage}
          </Animated.Text>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  container: {
    paddingHorizontal: 8,
  },
  card: {
    overflow: 'hidden',
  },
  header: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 18,
  },
  errorText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    minHeight: 18,
  },
})
