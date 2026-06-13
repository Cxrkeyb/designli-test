import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { symbolColor } from '../utils/symbolColor';

/**
 * Badge circular de la empresa: muestra el logo real (llenando el círculo y
 * recortado a redondo, así su propio fondo —blanco/negro/rojo— se vuelve el círculo).
 * Si no hay logo, cae a las iniciales con color de marca.
 */
export function SymbolBadge({
  symbol,
  size = 44,
  logo,
}: {
  symbol: string;
  size?: number;
  logo?: string;
}) {
  const dim = { width: size, height: size, borderRadius: size / 2 };

  if (logo) {
    return (
      <View style={[styles.badge, dim]}>
        <Image source={{ uri: logo }} style={styles.logoFill} resizeMode="cover" />
      </View>
    );
  }

  const color = symbolColor(symbol);
  return (
    <View
      style={[
        styles.badge,
        dim,
        { backgroundColor: color + '24', borderColor: color + '55' },
      ]}>
      <Text style={[styles.text, { color }]}>{symbol.slice(0, 2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  logoFill: { width: '100%', height: '100%' },
  text: { fontSize: 14, fontWeight: '800' },
});
