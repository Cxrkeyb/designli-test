/**
 * Sistema de diseño (dark). spacing / radius / font son constantes.
 */
export const darkColors = {
  background: '#131722', // dark navy (no negro puro)
  surface: '#1E222D',
  surfaceAlt: '#2A2F3C',
  primary: '#2F6BFF', // acento de marca (azul)
  text: '#FFFFFF',
  textMuted: '#868E9E',
  positive: '#16C784',
  negative: '#F6465D',
  border: '#2A2F3C',
  onPrimary: '#FFFFFF',
};

export type AppColors = typeof darkColors;

/** Paleta de la app. */
export const colors = darkColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

export const font = {
  hero: 40,
  title: 26,
  large: 20,
  body: 16,
  small: 13,
};

/** Sombra/elevación reutilizable para tarjetas. */
export const shadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.25,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;
