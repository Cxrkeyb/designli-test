import React, { useMemo } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { useColors } from '../hooks/useColors';
import { SymbolBadge } from './SymbolBadge';
import { PriceChange } from './PriceChange';
import { companyName } from '../utils/companyName';
import { AppColors, font, radius, shadow, spacing } from '../theme';
import { Quote } from '../types';

const CARD_INNER_WIDTH =
  Dimensions.get('window').width - spacing.md * 2 - spacing.md * 2;

/**
 * Tarjeta destacada (hero) del mayor movimiento del día, con gráfico de área azul.
 * Inspirada en la card "Trending" de la referencia.
 */
function FeaturedCardBase({
  quote,
  spark,
  logo,
  onPress,
}: {
  quote: Quote;
  spark: number[];
  logo?: string;
  onPress: () => void;
}) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const series =
    spark.length > 1 ? spark : [quote.previousClose, quote.open, quote.current];
  const data = series.filter((n) => n > 0).map((value) => ({ value }));
  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = max - min > 0 ? (max - min) * 0.4 : Math.max(max * 0.002, 0.5);
  const yOffset = min - pad;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Text style={styles.label}>DESTACADO DEL DÍA</Text>
      <View style={styles.headerRow}>
        <SymbolBadge symbol={quote.symbol} size={40} logo={logo} />
        <View style={styles.titleCol}>
          <Text style={styles.symbol}>{quote.symbol}</Text>
          <Text style={styles.name} numberOfLines={1}>
            {companyName(quote.symbol)}
          </Text>
        </View>
        <View style={styles.priceCol}>
          <Text style={styles.price}>${quote.current.toFixed(2)}</Text>
          <PriceChange
            change={quote.change}
            percentChange={quote.percentChange}
          />
        </View>
      </View>

      {data.length > 1 && (
        <View style={styles.chart}>
          <LineChart
            data={data}
            color={colors.primary}
            thickness={2}
            areaChart
            startFillColor={colors.primary}
            startOpacity={0.3}
            endOpacity={0}
            hideDataPoints
            hideRules
            hideYAxisText
            yAxisThickness={0}
            xAxisThickness={0}
            initialSpacing={0}
            endSpacing={0}
            yAxisOffset={yOffset}
            maxValue={max + pad - yOffset}
            height={90}
            width={CARD_INNER_WIDTH}
            adjustToWidth
            disableScroll
          />
        </View>
      )}
    </Pressable>
  );
}

export const FeaturedCard = React.memo(FeaturedCardBase);

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.lg,
      ...shadow,
    },
    pressed: { opacity: 0.9 },
    label: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
      marginBottom: spacing.sm,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center' },
    titleCol: { flex: 1, marginLeft: spacing.md },
    symbol: { color: colors.text, fontSize: font.large, fontWeight: '800' },
    name: { color: colors.textMuted, fontSize: font.small, marginTop: 1 },
    priceCol: { alignItems: 'flex-end' },
    price: {
      color: colors.text,
      fontSize: font.body,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    chart: { marginTop: spacing.md, height: 90 },
  });
