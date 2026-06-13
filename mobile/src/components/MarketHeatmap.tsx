import React, { useMemo } from 'react';
import { Dimensions, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '../hooks/useColors';
import { AppColors, radius, spacing } from '../theme';
import { Quote, StockProfile } from '../types';

const GRID_WIDTH = Dimensions.get('window').width - spacing.md * 2;
const GRID_HEIGHT = 300;
const GAP = 3;

// Capitalización aproximada (fallback si el perfil no la trae).
const FALLBACK_CAP: Record<string, number> = {
  AAPL: 3400,
  MSFT: 3100,
  NVDA: 3000,
  GOOGL: 2200,
  AMZN: 2100,
  META: 1400,
  TSLA: 800,
};

interface TileRect {
  quote: Quote;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Node {
  quote: Quote;
  value: number;
}

// Treemap por bisección recursiva (sin slivers, simple para pocos items).
function treemap(
  items: Node[],
  x: number,
  y: number,
  w: number,
  h: number,
  out: TileRect[],
): void {
  if (items.length === 0) return;
  if (items.length === 1) {
    out.push({ quote: items[0].quote, x, y, w, h });
    return;
  }
  const total = items.reduce((s, it) => s + it.value, 0);
  let acc = 0;
  let i = 0;
  while (i < items.length - 1 && acc + items[i].value <= total / 2) {
    acc += items[i].value;
    i++;
  }
  if (i === 0) i = 1;
  const a = items.slice(0, i);
  const b = items.slice(i);
  const frac = a.reduce((s, it) => s + it.value, 0) / total;

  if (w >= h) {
    const aw = w * frac;
    treemap(a, x, y, aw, h, out);
    treemap(b, x + aw, y, w - aw, h, out);
  } else {
    const ah = h * frac;
    treemap(a, x, y, w, ah, out);
    treemap(b, x, y + ah, w, h - ah, out);
  }
}

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

function shade(positive: boolean, ratio: number): string {
  const t = 0.3 + 0.7 * Math.min(1, ratio);
  const dark = positive ? [13, 46, 33] : [56, 20, 29];
  const bright = positive ? [22, 199, 132] : [246, 70, 93];
  return `rgb(${lerp(dark[0], bright[0], t)},${lerp(dark[1], bright[1], t)},${lerp(
    dark[2],
    bright[2],
    t,
  )})`;
}

/**
 * Mapa de calor (treemap) del mercado: tamaño por capitalización, color sólido por
 * variación diaria, con el logo real de la empresa.
 */
export function MarketHeatmap({
  quotes,
  profiles,
  onPressSymbol,
}: {
  quotes: Quote[];
  profiles: Record<string, StockProfile>;
  onPressSymbol: (symbol: string) => void;
}) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const tiles = useMemo(() => {
    const nodes: Node[] = quotes
      .map((q) => ({
        quote: q,
        value:
          profiles[q.symbol]?.marketCap || FALLBACK_CAP[q.symbol] || 500,
      }))
      .sort((a, b) => b.value - a.value);
    const out: TileRect[] = [];
    treemap(nodes, 0, 0, GRID_WIDTH, GRID_HEIGHT, out);
    return out;
  }, [quotes, profiles]);

  const maxAbs = Math.max(0.5, ...quotes.map((q) => Math.abs(q.percentChange)));

  return (
    <View style={[styles.grid, { width: GRID_WIDTH, height: GRID_HEIGHT }]}>
      {tiles.map((t) => {
        const pct = t.quote.percentChange;
        const positive = pct >= 0;
        const ratio = Math.abs(pct) / maxAbs;
        const small = Math.min(t.w, t.h);
        const symbolSize = Math.max(11, Math.min(20, small / 4.5));
        const logo = profiles[t.quote.symbol]?.logo;
        const showLogo = !!logo && small > 78;
        const logoSize = Math.min(40, small / 2.6);

        return (
          <Pressable
            key={t.quote.symbol}
            onPress={() => onPressSymbol(t.quote.symbol)}
            style={({ pressed }) => [
              styles.tile,
              {
                left: t.x + GAP / 2,
                top: t.y + GAP / 2,
                width: t.w - GAP,
                height: t.h - GAP,
                backgroundColor: shade(positive, ratio),
              },
              pressed && styles.pressed,
            ]}>
            {showLogo && (
              <View
                style={[
                  styles.logoWrap,
                  { width: logoSize, height: logoSize, borderRadius: logoSize / 2 },
                ]}>
                <Image
                  source={{ uri: logo }}
                  style={styles.logoFill}
                  resizeMode="cover"
                />
              </View>
            )}
            <Text style={[styles.symbol, { fontSize: symbolSize }]}>
              {t.quote.symbol}
            </Text>
            {t.h > 44 && (
              <Text style={[styles.pct, { fontSize: symbolSize * 0.72 }]}>
                {positive ? '+' : ''}
                {pct.toFixed(2)}%
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (_colors: AppColors) =>
  StyleSheet.create({
    grid: { position: 'relative' },
    tile: {
      position: 'absolute',
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 2,
    },
    pressed: { opacity: 0.85 },
    logoWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
      overflow: 'hidden',
    },
    logoFill: { width: '100%', height: '100%' },
    symbol: { color: '#FFFFFF', fontWeight: '800' },
    pct: {
      color: 'rgba(255,255,255,0.92)',
      fontWeight: '700',
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
  });
