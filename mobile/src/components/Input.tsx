import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { AppColors, font, radius, spacing } from '../theme';
import { useColors } from '../hooks/useColors';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function Input({
  label,
  error,
  leftIcon,
  rightSlot,
  style,
  ...rest
}: Props) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.container}>
      {!!label && <Text style={styles.label}>{label.toUpperCase()}</Text>}
      <View style={[styles.field, !!error && styles.fieldError]}>
        {leftIcon}
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[styles.input, style]}
          {...rest}
        />
        {rightSlot}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { marginBottom: spacing.md },
    label: {
      color: colors.textMuted,
      marginBottom: spacing.sm,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      height: 56,
    },
    fieldError: { borderColor: colors.negative },
    input: { flex: 1, color: colors.text, fontSize: font.body, padding: 0 },
    error: {
      color: colors.negative,
      marginTop: spacing.xs,
      marginLeft: spacing.md,
      fontSize: font.small,
    },
  });
