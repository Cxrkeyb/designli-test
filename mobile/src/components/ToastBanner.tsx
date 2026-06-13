import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell } from 'lucide-react-native';
import { useToastStore } from '../store/toast.store';
import { useColors } from '../hooks/useColors';
import { AppColors, font, radius, shadow, spacing } from '../theme';

const HIDDEN = -220;
const VISIBLE_MS = 4000;

/**
 * Banner de notificación in-app (toast) animado, con el diseño de la app.
 * Reemplaza el diálogo nativo cuando llega un push de alerta en primer plano.
 */
export function ToastBanner() {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const message = useToastStore((s) => s.message);
  const hide = useToastStore((s) => s.hide);
  const translateY = useRef(new Animated.Value(HIDDEN)).current;

  useEffect(() => {
    if (!message) return;
    translateY.setValue(HIDDEN);
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 8,
    }).start();
    const timer = setTimeout(() => {
      Animated.timing(translateY, {
        toValue: HIDDEN,
        duration: 250,
        useNativeDriver: true,
      }).start(() => hide());
    }, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message, translateY, hide]);

  if (!message) return null;

  return (
    <Animated.View
      style={[
        styles.wrap,
        { top: insets.top + spacing.sm, transform: [{ translateY }] },
      ]}>
      <Pressable style={styles.card} onPress={hide}>
        <View style={styles.iconWrap}>
          <Bell color={colors.primary} size={20} />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {message.title}
          </Text>
          <Text style={styles.body} numberOfLines={2}>
            {message.body}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      position: 'absolute',
      left: spacing.md,
      right: spacing.md,
      zIndex: 1000,
      elevation: 1000,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.primary,
      padding: spacing.md,
      ...shadow,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: radius.pill,
      backgroundColor: colors.primary + '22',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    textWrap: { flex: 1 },
    title: { color: colors.text, fontSize: font.body, fontWeight: '800' },
    body: { color: colors.textMuted, fontSize: font.small, marginTop: 2 },
  });
