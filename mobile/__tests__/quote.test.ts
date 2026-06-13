import { applyLivePrice } from '../src/utils/quote';
import { Quote } from '../src/types';

const baseQuote: Quote = {
  symbol: 'AAPL',
  current: 100,
  high: 110,
  low: 90,
  open: 95,
  previousClose: 100,
  change: 0,
  percentChange: 0,
  timestamp: 0,
};

describe('applyLivePrice', () => {
  it('recalcula cambio y porcentaje al subir el precio', () => {
    const result = applyLivePrice(baseQuote, 110);
    expect(result.current).toBe(110);
    expect(result.change).toBe(10);
    expect(result.percentChange).toBeCloseTo(10);
  });

  it('maneja precios a la baja con cambio negativo', () => {
    const result = applyLivePrice(baseQuote, 90);
    expect(result.change).toBe(-10);
    expect(result.percentChange).toBeCloseTo(-10);
  });

  it('no divide por cero si previousClose es 0', () => {
    const result = applyLivePrice(
      { ...baseQuote, previousClose: 0, percentChange: 5 },
      120,
    );
    expect(result.current).toBe(120);
    expect(result.percentChange).toBe(5);
  });
});
