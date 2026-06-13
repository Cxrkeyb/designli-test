import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { font } from '../theme';
import { useColors } from '../hooks/useColors';

interface Props {
  change: number;
  percentChange: number;
  showAbsolute?: boolean;
}

export function PriceChange({ change, percentChange, showAbsolute }: Props) {
  const colors = useColors();
  const positive = change >= 0;
  const sign = positive ? '+' : '';
  const color = positive ? colors.positive : colors.negative;
  return (
    <Text style={[styles.text, { color }]}>
      {showAbsolute ? `${sign}${change.toFixed(2)}  ` : ''}
      {sign}
      {percentChange.toFixed(2)}%
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: font.small, fontWeight: '600' },
});
