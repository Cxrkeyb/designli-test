import { PriceAboveEvaluator } from './price-above.evaluator';
import { PriceBelowEvaluator } from './price-below.evaluator';
import { Alert } from '../../entities/alert.entity';
import { PriceTick } from '../../../../stocks/domain/entities/price-tick.entity';

const alert = (overrides: Partial<Alert> = {}): Alert =>
  Object.assign(new Alert(), {
    id: 'a1',
    userId: 'u1',
    symbol: 'AAPL',
    targetPrice: 200,
    direction: 'above',
    status: 'active',
    triggeredAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

const tick = (price: number): PriceTick =>
  Object.assign(new PriceTick(), { symbol: 'AAPL', price, timestamp: 1 });

describe('PriceAboveEvaluator', () => {
  const evaluator = new PriceAboveEvaluator();

  it('expone dirección "above"', () => {
    expect(evaluator.direction).toBe('above');
  });

  it('dispara cuando el precio supera el objetivo', () => {
    expect(evaluator.isCrossed(alert({ targetPrice: 200 }), tick(201))).toBe(
      true,
    );
  });

  it('dispara cuando el precio iguala el objetivo', () => {
    expect(evaluator.isCrossed(alert({ targetPrice: 200 }), tick(200))).toBe(
      true,
    );
  });

  it('no dispara cuando el precio está por debajo', () => {
    expect(evaluator.isCrossed(alert({ targetPrice: 200 }), tick(199))).toBe(
      false,
    );
  });
});

describe('PriceBelowEvaluator', () => {
  const evaluator = new PriceBelowEvaluator();

  it('dispara cuando el precio cae por debajo del objetivo', () => {
    expect(
      evaluator.isCrossed(
        alert({ direction: 'below', targetPrice: 150 }),
        tick(149),
      ),
    ).toBe(true);
  });

  it('no dispara cuando el precio está por encima', () => {
    expect(
      evaluator.isCrossed(
        alert({ direction: 'below', targetPrice: 150 }),
        tick(151),
      ),
    ).toBe(false);
  });
});
