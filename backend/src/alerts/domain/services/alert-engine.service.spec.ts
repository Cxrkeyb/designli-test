import { AlertEngineService } from './alert-engine.service';
import { PriceAboveEvaluator } from './evaluators/price-above.evaluator';
import { PriceBelowEvaluator } from './evaluators/price-below.evaluator';
import { AlertRepositoryPort } from '../ports/alert.repository.port';
import { MarketStreamService } from '../../../stocks/domain/services/market-stream.service';
import { NotificationService } from '../../../notifications/domain/services/notification.service';
import { AlertsGateway } from '../../application/gateways/alerts.gateway';
import { Alert } from '../entities/alert.entity';
import { PriceTick } from '../../../stocks/domain/entities/price-tick.entity';

const buildAlert = (overrides: Partial<Alert> = {}): Alert =>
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

describe('AlertEngineService', () => {
  let engine: AlertEngineService;
  let alertRepo: jest.Mocked<AlertRepositoryPort>;
  let notificationService: jest.Mocked<NotificationService>;
  let alertsGateway: jest.Mocked<AlertsGateway>;

  beforeEach(() => {
    alertRepo = {
      findByUser: jest.fn(),
      findByIdForUser: jest.fn(),
      findActiveBySymbol: jest.fn(),
      save: jest.fn(),
      triggerIfActive: jest.fn(),
      delete: jest.fn(),
    };

    notificationService = {
      notifyUser: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<NotificationService>;

    alertsGateway = {
      emitTriggered: jest.fn(),
    } as unknown as jest.Mocked<AlertsGateway>;

    engine = new AlertEngineService(
      alertRepo,
      {} as MarketStreamService,
      notificationService,
      alertsGateway,
      new PriceAboveEvaluator(),
      new PriceBelowEvaluator(),
    );
  });

  it('dispara la alerta (atómico), notifica y emite cuando se cruza', async () => {
    const alert = buildAlert({ targetPrice: 200 });
    alertRepo.findActiveBySymbol.mockResolvedValue([alert]);
    alertRepo.triggerIfActive.mockResolvedValue({
      ...alert,
      status: 'triggered',
    });

    await engine.evaluate(tick(205));

    expect(alertRepo.triggerIfActive).toHaveBeenCalledWith('a1');
    expect(notificationService.notifyUser).toHaveBeenCalledWith(
      'u1',
      expect.objectContaining({ title: expect.stringContaining('AAPL') }),
    );
    expect(alertsGateway.emitTriggered).toHaveBeenCalledTimes(1);
  });

  it('no notifica si otro tick/instancia ya disparó la alerta (triggerIfActive null)', async () => {
    alertRepo.findActiveBySymbol.mockResolvedValue([
      buildAlert({ targetPrice: 200 }),
    ]);
    alertRepo.triggerIfActive.mockResolvedValue(null); // perdió la carrera

    await engine.evaluate(tick(205));

    expect(alertRepo.triggerIfActive).toHaveBeenCalledWith('a1');
    expect(notificationService.notifyUser).not.toHaveBeenCalled();
    expect(alertsGateway.emitTriggered).not.toHaveBeenCalled();
  });

  it('no dispara cuando el precio no cruza el objetivo', async () => {
    alertRepo.findActiveBySymbol.mockResolvedValue([
      buildAlert({ targetPrice: 200 }),
    ]);

    await engine.evaluate(tick(199));

    expect(alertRepo.triggerIfActive).not.toHaveBeenCalled();
    expect(notificationService.notifyUser).not.toHaveBeenCalled();
  });

  it('no procesa cuando no hay alertas activas', async () => {
    alertRepo.findActiveBySymbol.mockResolvedValue([]);

    await engine.evaluate(tick(999));

    expect(notificationService.notifyUser).not.toHaveBeenCalled();
    expect(alertsGateway.emitTriggered).not.toHaveBeenCalled();
  });
});
