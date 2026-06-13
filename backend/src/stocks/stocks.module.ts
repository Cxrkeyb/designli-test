import { Module } from '@nestjs/common';
import { MarketDataProviderPort } from './domain/ports/market-data.provider.port';
import { FinnhubClient } from './infrastructure/finnhub/finnhub.client';
import { FinnhubConsumerService } from './infrastructure/finnhub/finnhub-consumer.service';
import { MarketSimulatorService } from './infrastructure/finnhub/market-simulator.service';
import { MarketStreamService } from './domain/services/market-stream.service';
import { StockService } from './domain/services/stock.service';
import { StockController } from './application/controllers/stock.controller';
import { StocksGateway } from './application/gateways/stocks.gateway';

@Module({
  controllers: [StockController],
  providers: [
    StockService,
    MarketStreamService,
    StocksGateway,
    FinnhubConsumerService,
    MarketSimulatorService,
    { provide: MarketDataProviderPort, useClass: FinnhubClient },
  ],
  // MarketStreamService se exporta para que el motor de alertas se suscriba al stream.
  exports: [MarketStreamService, StockService],
})
export class StocksModule {}
