import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Rect, Path } from 'react-native-svg';

/**
 * Logo-mark propio: squircle azul con barras ascendentes y flecha de tendencia.
 */
export function Logo({ size = 76 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3B82F6" />
          <Stop offset="1" stopColor="#22D3EE" />
        </LinearGradient>
      </Defs>

      <Rect x="0" y="0" width="100" height="100" rx="26" fill="url(#logoBg)" />

      <Rect x="24" y="56" width="13" height="22" rx="4" fill="#FFFFFF" opacity={0.5} />
      <Rect x="43.5" y="44" width="13" height="34" rx="4" fill="#FFFFFF" opacity={0.75} />
      <Rect x="63" y="30" width="13" height="48" rx="4" fill="#FFFFFF" />

      <Path
        d="M26 50 L46 38 L60 46 L78 26"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M68 26 L78 26 L78 36"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
