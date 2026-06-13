import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { Logo } from '../components/Logo';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAuthStore } from '../store/auth.store';
import { useColors } from '../hooks/useColors';
import { getDeviceInfo, DeviceInfo } from '../services/native-app-info';
import { AppColors, font, radius, spacing } from '../theme';

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type FormValues = z.infer<typeof schema>;

export function LoginScreen() {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const login = useAuthStore((s) => s.login);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [device, setDevice] = useState<DeviceInfo | null>(null);

  // Lee info del dispositivo desde el módulo nativo Kotlin (AppInfo).
  useEffect(() => {
    void getDeviceInfo().then(setDevice);
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const doLogin = async (email: string, password: string) => {
    setSubmitting(true);
    setServerError(null);
    try {
      await login(email, password);
    } catch {
      setServerError('Credenciales inválidas. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.brand}>
          <Logo size={72} />
          <Text style={styles.title}>Inicia sesión</Text>
          <Text style={styles.subtitle}>
            Tus alertas de precio en tiempo real
          </Text>
        </View>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              leftIcon={<Mail color={colors.textMuted} size={18} />}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Email"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              leftIcon={<Lock color={colors.textMuted} size={18} />}
              secureTextEntry={!showPassword}
              placeholder="Contraseña"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.password?.message}
              rightSlot={
                <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                  {showPassword ? (
                    <EyeOff color={colors.textMuted} size={18} />
                  ) : (
                    <Eye color={colors.textMuted} size={18} />
                  )}
                </Pressable>
              }
            />
          )}
        />

        {!!serverError && <Text style={styles.error}>{serverError}</Text>}

        <Button
          title="Iniciar sesión"
          onPress={handleSubmit((v) => doLogin(v.email, v.password))}
          loading={submitting}
          style={styles.cta}
        />

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>o</Text>
          <View style={styles.line} />
        </View>

        <Pressable
          onPress={() => doLogin('demo@designli.co', 'password123')}
          style={({ pressed }) => [styles.demoBtn, pressed && styles.pressed]}>
          <Text style={styles.demoText}>Entrar con la cuenta demo</Text>
        </Pressable>

        <Text style={styles.footer}>demo@designli.co · password123</Text>
        {device && (
          <Text style={styles.device}>
            {device.model} · Android {device.systemVersion} · v{device.appVersion}
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    scroll: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
    },
    brand: { alignItems: 'center', marginBottom: spacing.xl },
    title: {
      fontSize: font.title,
      fontWeight: '800',
      color: colors.text,
      marginTop: spacing.lg,
      letterSpacing: -0.5,
    },
    subtitle: {
      color: colors.textMuted,
      marginTop: spacing.xs,
      fontSize: font.body,
      textAlign: 'center',
    },
    error: { color: colors.negative, marginBottom: spacing.md },
    cta: { marginTop: spacing.sm },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: spacing.lg,
      gap: spacing.md,
    },
    line: { flex: 1, height: 1, backgroundColor: colors.border },
    dividerText: { color: colors.textMuted, fontSize: font.small },
    demoBtn: {
      height: 54,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    pressed: { opacity: 0.85 },
    demoText: { color: colors.text, fontWeight: '700', fontSize: font.body },
    footer: {
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: spacing.lg,
      fontSize: font.small,
    },
    device: {
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: spacing.xs,
      fontSize: 11,
      opacity: 0.7,
    },
  });
