import { AlertService } from './alert.service';
import { AlertRepositoryPort } from '../ports/alert.repository.port';
import { Alert } from '../entities/alert.entity';
import {
  BusinessRuleException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exceptions';

describe('AlertService', () => {
  let service: AlertService;
  let repo: jest.Mocked<AlertRepositoryPort>;

  beforeEach(() => {
    repo = {
      findByUser: jest.fn(),
      findByIdForUser: jest.fn(),
      findActiveBySymbol: jest.fn(),
      save: jest.fn(),
      triggerIfActive: jest.fn(),
      delete: jest.fn(),
    };
    service = new AlertService(repo);
  });

  it('crea una alerta normalizando el símbolo a mayúsculas', async () => {
    repo.save.mockImplementation((a) => Promise.resolve(a));

    const alert = await service.create('u1', {
      symbol: 'aapl',
      targetPrice: 200,
      direction: 'above',
    });

    expect(alert.symbol).toBe('AAPL');
    expect(alert.status).toBe('active');
    expect(alert.userId).toBe('u1');
  });

  it('rechaza targetPrice <= 0', async () => {
    await expect(
      service.create('u1', {
        symbol: 'AAPL',
        targetPrice: 0,
        direction: 'above',
      }),
    ).rejects.toBeInstanceOf(BusinessRuleException);
  });

  it('findOne lanza EntityNotFoundException si no existe', async () => {
    repo.findByIdForUser.mockResolvedValue(null);
    await expect(service.findOne('x', 'u1')).rejects.toBeInstanceOf(
      EntityNotFoundException,
    );
  });

  it('delete verifica pertenencia antes de borrar', async () => {
    repo.findByIdForUser.mockResolvedValue({ id: 'a1' } as Alert);
    repo.delete.mockResolvedValue(undefined);

    await service.delete('a1', 'u1');

    expect(repo.findByIdForUser).toHaveBeenCalledWith('a1', 'u1');
    expect(repo.delete).toHaveBeenCalledWith('a1');
  });
});
