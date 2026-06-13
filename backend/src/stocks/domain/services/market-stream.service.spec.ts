import { MarketStreamService } from './market-stream.service';
import { PriceTick } from '../entities/price-tick.entity';

const tick = (price: number, ts = 1): PriceTick =>
  Object.assign(new PriceTick(), { symbol: 'AAPL', price, timestamp: ts });

describe('MarketStreamService', () => {
  let service: MarketStreamService;

  beforeEach(() => {
    service = new MarketStreamService();
  });

  it('guarda el último precio y la serie temporal', () => {
    service.publish(tick(100, 1));
    service.publish(tick(101, 2));

    expect(service.getLatest('AAPL')?.price).toBe(101);
    expect(service.getHistory('AAPL')).toEqual([
      { timestamp: 1, price: 100 },
      { timestamp: 2, price: 101 },
    ]);
  });

  it('emite los ticks publicados por el stream', (done) => {
    service.stream$.subscribe((t) => {
      expect(t.price).toBe(123);
      done();
    });
    service.publish(tick(123));
  });

  it('retorna null/[] para símbolos desconocidos', () => {
    expect(service.getLatest('TSLA')).toBeNull();
    expect(service.getHistory('TSLA')).toEqual([]);
  });
});
