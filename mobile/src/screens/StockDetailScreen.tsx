import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStockHistory } from '../hooks/useStockHistory';
import { useColors } from '../hooks/useColors';
import { Button } from '../components/Button';
import { AppColors, font, radius, shadow, spacing } from '../theme';
import { StocksStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<StocksStackParamList, 'StockDetail'>;

export function StockDetailScreen({ route, navigation }: Props) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { symbol } = route.params;
  const { points, isLoading } = useStockHistory(symbol);

  const chartData = points.map((p) => ({ value: p.price }));
  const prices = points.map((p) => p.price);
  const min = prices.length ? Math.min(...prices) : 0;
  const max = prices.length ? Math.max(...prices) : 0;
  const pad = max - min > 0 ? (max - min) * 0.35 : Math.max(max * 0.002, 0.5);
  const yOffset = min - pad;
  const yMax = max + pad - yOffset;
  const current = points.length ? points[points.length - 1].price : null;
  const first = points.length ? points[0].price : null;
  const change = current !== null && first !== null ? current - first : 0;
  const percent =
    current !== null && first ? ((change / first) * 100).toFixed(2) : '0.00';
  const positive = change >= 0;
  const lineColor = positive ? colors.positive : colors.negative;
  const chartWidth =
    Dimensions.get('window').width - spacing.lg * 2 - spacing.md * 2;

  const goToCreateAlert = () => {
    navigation
      .getParent()
      ?.navigate('AlertsTab', { screen: 'CreateAlert', params: { symbol } });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.symbol}>{symbol}</Text>
      {current !== null ? (
        <>
          <Text style={styles.price}>${current.toFixed(2)}</Text>
          <Text style={[styles.change, { color: lineColor }]}>
            {positive ? '+' : ''}
            {change.toFixed(2)} ({positive ? '+' : ''}
            {percent}%) en sesión
          </Text>
        </>
      ) : (
        <Text style={styles.muted}>Esperando datos en vivo…</Text>
      )}

      <View style={styles.chart}>
        {isLoading && chartData.length === 0 ? (
          <ActivityIndicator color={colors.primary} />
        ) : chartData.length > 1 ? (
          <LineChart
            data={chartData}
            color={colors.primary}
            thickness={2}
            hideDataPoints
            areaChart
            startFillColor={colors.primary}
            startOpacity={0.25}
            endOpacity={0}
            yAxisThickness={0}
            xAxisThickness={0}
            hideYAxisText
            hideRules
            initialSpacing={0}
            endSpacing={0}
            yAxisOffset={yOffset}
            maxValue={yMax}
            width={chartWidth}
            height={220}
            adjustToWidth
            isAnimated
          />
        ) : (
          <Text style={styles.muted}>
            Acumulando puntos de la serie temporal…
          </Text>
        )}
      </View>

      <Button title="Crear alerta de precio" onPress={goToCreateAlert} />
    </ScrollView>
  );
}

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, paddingTop: spacing.xl },
    symbol: { color: colors.textMuted, fontSize: font.body, fontWeight: '700' },
    price: {
      color: colors.text,
      fontSize: font.hero,
      fontWeight: '800',
      marginTop: spacing.xs,
      letterSpacing: -1,
      fontVariant: ['tabular-nums'],
    },
    change: { fontSize: font.body, fontWeight: '600', marginTop: spacing.xs },
    muted: { color: colors.textMuted, textAlign: 'center', padding: spacing.xl },
    chart: {
      minHeight: 220,
      justifyContent: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.md,
      marginVertical: spacing.xl,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadow,
    },
  });
