/** Color de marca aproximado por símbolo (para los badges circulares). */
const BRAND: Record<string, string> = {
  AAPL: '#5AC8FA',
  MSFT: '#00A4EF',
  GOOGL: '#EA4335',
  AMZN: '#FF9900',
  TSLA: '#E82127',
  META: '#0866FF',
  NVDA: '#76B900',
};

const FALLBACK = [
  '#2F6BFF',
  '#16C784',
  '#F6465D',
  '#FF9900',
  '#A855F7',
  '#06B6D4',
];

export function symbolColor(symbol: string): string {
  const known = BRAND[symbol.toUpperCase()];
  if (known) return known;
  let hash = 0;
  for (let i = 0; i < symbol.length; i++) {
    hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK[Math.abs(hash) % FALLBACK.length];
}
