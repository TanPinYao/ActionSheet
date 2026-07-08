// src/ActionButton.tsx
import React, { useState } from 'react'
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { BUTTON_HEIGHT, SUCCESS_DELAY_MS } from './tokens'
import type { ActionSheetButton, ResolvedTheme } from './types'

type Phase = 'idle' | 'loading' | 'success' | 'error'

interface Props {
  button: ActionSheetButton
  locked: boolean
  onStart: () => void
  onSuccess: () => void
  onError: (message: string) => void
  onCancel: () => void
  resolvedTheme: ResolvedTheme
  showDivider: boolean
}

export function ActionButton({
  button, locked, onStart, onSuccess, onError, onCancel, resolvedTheme, showDivider,
}: Props) {
  const [phase, setPhase] = useState<Phase>('idle')

  const successProgress  = useSharedValue(0)
  const checkmarkScale   = useSharedValue(0)
  const checkmarkOpacity = useSharedValue(0)
  const textOpacity      = useSharedValue(1)
  const shakeX           = useSharedValue(0)

  const isCancel      = button.style === 'cancel'
  const isDestructive = button.style === 'destructive'
  const isLoading     = phase === 'loading'

  const bgStyle = useAnimatedStyle(() => ({
    backgroundColor: isCancel
      ? resolvedTheme.cancelButtonBg
      : interpolateColor(
          successProgress.value,
          [0, 1],
          [resolvedTheme.defaultButtonBg, resolvedTheme.successColor],
        ),
  }))

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }))

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }))

  const checkmarkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkmarkScale.value }],
    opacity: checkmarkOpacity.value,
  }))

  const textColor: string     = isDestructive ? resolvedTheme.destructiveColor : resolvedTheme.defaultButtonText
  const fontWeight: '400' | '600' = isCancel ? '600' : '400'
  // Active (loading) button stays full opacity; all others dim when sheet is locked
  const buttonOpacity = locked && !isLoading ? 0.4 : 1

  async function handlePress() {
    if (isCancel) {
      onCancel()
      return
    }
    if (!button.action || locked || phase !== 'idle') return

    onStart()
    setPhase('loading')
    textOpacity.value = withTiming(0, { duration: 100 })

    try {
      await button.action()

      successProgress.value  = withTiming(1, { duration: 250 })
      checkmarkScale.value   = withSpring(1, { damping: 12, stiffness: 180 })
      checkmarkOpacity.value = withTiming(1, { duration: 150 })
      setPhase('success')
      setTimeout(onSuccess, SUCCESS_DELAY_MS)
    } catch (err: unknown) {
      shakeX.value = withSequence(
        withTiming(-8, { duration: 50 }),
        withTiming( 8, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming( 6, { duration: 50 }),
        withTiming(-3, { duration: 50 }),
        withTiming( 3, { duration: 50 }),
        withTiming( 0, { duration: 50 }),
      )
      textOpacity.value = withTiming(1, { duration: 100 })
      setPhase('idle')
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Something went wrong. Please try again.'
      onError(message)
    }
  }

  return (
    <>
      {showDivider && (
        <View style={[styles.divider, { backgroundColor: resolvedTheme.dividerColor }]} />
      )}
      <Animated.View style={[shakeStyle, { opacity: buttonOpacity }]}>
        <TouchableOpacity
          onPress={handlePress}
          disabled={locked && !isLoading}
          activeOpacity={0.6}
        >
          <Animated.View style={[styles.button, bgStyle]}>
            {/* Label — fades out when loading or success */}
            <Animated.Text style={[styles.label, { color: textColor, fontWeight }, textStyle]}>
              {button.title}
            </Animated.Text>

            {/* Spinner — mounted only during loading */}
            {isLoading && (
              <View style={[StyleSheet.absoluteFill, styles.center]}>
                <ActivityIndicator color={textColor} />
              </View>
            )}

            {/* Checkmark — always mounted, animated in on success */}
            <Animated.View
              style={[StyleSheet.absoluteFill, styles.center, checkmarkStyle]}
              pointerEvents="none"
            >
              <Text style={styles.checkmark}>✓</Text>
            </Animated.View>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </>
  )
}

const styles = StyleSheet.create({
  divider:   { height: StyleSheet.hairlineWidth },
  button:    { height: BUTTON_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  label:     { fontSize: 17 },
  checkmark: { fontSize: 20, color: '#FFFFFF' },
  center:    { alignItems: 'center', justifyContent: 'center' },
})
