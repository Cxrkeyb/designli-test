import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Delete } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button } from '../components/Button';
import { SymbolBadge } from '../components/SymbolBadge';
import { useStocks } from '../hooks/useStocks';
import { useProfiles } from '../hooks/useProfiles';
import { useCreateAlert } from '../hooks/useAlerts';
import { useColors } from '../hooks/useColors';
import { companyName } from '../utils/companyName';
import { AppColors, font, radius, spacing } from '../theme';
import { AlertDirection } from '../types';
import { AlertsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AlertsStackParamList, 'CreateAlert'>;

const KEYS: string[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back'],
];

export function CreateAlertScreen({ route, navigation }: Props) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const { quotes } = useStocks();
  const profiles = useProfiles();
  const createAlert = useCreateAlert();

  const [symbol, setSymbol] = useState(
    route.params?.symbol ?? quotes[0]?.symbol ?? '',
  );
  const [direction, setDirection] = useState<AlertDirection>('above');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  const current = quotes.find((q) => q.symbol === symbol)?.current ?? null;

  const onKey = (key: string) => {
    setError(null);
    setAmount((prev) => {
      if (key === 'back') return prev.slice(0, -1);
      if (key === '.') {
        if (prev.includes('.')) return prev;
        return prev === '' ? '0.' : prev + '.';
      }
      if (prev.includes('.')) {
        const decimals = prev.split('.')[1] ?? '';
        if (decimals.length >= 2) return prev;
      }
      if (prev.replace('.', '').length >= 9) return prev;
      return prev + key;
    });
  };

  const submit = async () => {
    const value = parseFloat(amount);
    if (!symbol) return setError('Selecciona un símbolo');
    if (!value || value <= 0) return setError('Ingresa un precio válido');
    try {
      await createAlert.mutateAsync({ symbol, targetPrice: value, direction });
      navigation.goBack();
    } catch {
      setError('No se pudo crear la alerta. Intenta de nuevo.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        {/* Segmented: dirección (estilo Buy/Sell) */}
        <View style={styles.segment}>
          <Pressable
            onPress={() => setDirection('above')}
            style={[
              styles.segBtn,
              direction === 'above' && { backgroundColor: colors.positive },
            ]}>
            <Text
              style={[
                styles.segText,
                direction === 'above' && styles.segTextActive,
              ]}>
              Sube por encima
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setDirection('below')}
            style={[
              styles.segBtn,
              direction === 'below' && { backgroundColor: colors.negative },
            ]}>
            <Text
              style={[
                styles.segText,
                direction === 'below' && styles.segTextActive,
              ]}>
              Baja por debajo
            </Text>
          </Pressable>
        </View>

        {/* Selector de símbolo */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}>
          {quotes.map((q) => {
            const active = symbol === q.symbol;
            return (
              <Pressable
                key={q.symbol}
                onPress={() => setSymbol(q.symbol)}
                style={[styles.chip, active && styles.chipActive]}>
                <SymbolBadge
                  symbol={q.symbol}
                  size={22}
                  logo={profiles[q.symbol]?.logo}
                />
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {q.symbol}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Contexto: precio actual */}
        <Text style={styles.context}>
          {symbol
            ? `${companyName(symbol)} · actual $${current?.toFixed(2) ?? '—'}`
            : 'Selecciona un símbolo'}
        </Text>

        {/* Precio objetivo en grande */}
        <Text style={styles.amountLabel}>PRECIO OBJETIVO</Text>
        <Text style={styles.amount}>${amount || '0'}</Text>

        {!!amount && current != null && (
          <Text style={styles.hint}>
            Te avisaremos cuando {symbol}{' '}
            {direction === 'above' ? 'supere' : 'baje de'} ${amount}
          </Text>
        )}
        {!!error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      {/* Teclado numérico propio */}
      <View style={styles.keypad}>
        {KEYS.map((row, ri) => (
          <View key={ri} style={styles.keyRow}>
            {row.map((key) => (
              <Pressable
                key={key}
                onPress={() => onKey(key)}
                style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}>
                {key === 'back' ? (
                  <Delete color={colors.text} size={24} />
                ) : (
                  <Text style={styles.keyText}>{key}</Text>
                )}
              </Pressable>
            ))}
          </View>
        ))}
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button
          title={symbol ? `Crear alerta de ${symbol}` : 'Crear alerta'}
          onPress={submit}
          loading={createAlert.isPending}
        />
      </View>
    </View>
  );
}

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg },
    segment: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.pill,
      padding: 4,
      gap: 4,
    },
    segBtn: {
      flex: 1,
      paddingVertical: spacing.sm + 2,
      alignItems: 'center',
      borderRadius: radius.pill,
    },
    segText: { color: colors.textMuted, fontWeight: '700', fontSize: font.small },
    segTextActive: { color: colors.onPrimary },
    chips: { gap: spacing.sm, paddingVertical: spacing.lg },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.pill,
      paddingLeft: spacing.sm,
      paddingRight: spacing.md,
      paddingVertical: spacing.sm,
    },
    chipActive: { backgroundColor: colors.primary },
    chipText: { color: colors.textMuted, fontWeight: '700' },
    chipTextActive: { color: colors.onPrimary },
    context: { color: colors.textMuted, fontSize: font.small },
    amountLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
      marginTop: spacing.lg,
    },
    amount: {
      color: colors.text,
      fontSize: 52,
      fontWeight: '800',
      letterSpacing: -1,
      fontVariant: ['tabular-nums'],
      marginTop: spacing.xs,
    },
    hint: { color: colors.textMuted, fontSize: font.small, marginTop: spacing.sm },
    error: { color: colors.negative, marginTop: spacing.sm },
    keypad: { paddingHorizontal: spacing.md },
    keyRow: { flexDirection: 'row' },
    key: {
      flex: 1,
      height: 58,
      alignItems: 'center',
      justifyContent: 'center',
      margin: 4,
      borderRadius: radius.md,
    },
    keyPressed: { backgroundColor: colors.surface },
    keyText: {
      color: colors.text,
      fontSize: font.title,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  });
