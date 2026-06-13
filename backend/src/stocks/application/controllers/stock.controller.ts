import { Controller, Get, Param } from '@nestjs/common';
import { StockService } from '../../domain/services/stock.service';
import {
  StockControllerDocs,
  listStocksDocs,
  listSymbolsDocs,
  listProfilesDocs,
  getQuoteDocs,
  getHistoryDocs,
} from '../../../common/decorators/swagger/stock.decorator';

@StockControllerDocs()
@Controller('api/stocks')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @listStocksDocs()
  list() {
    return this.stockService.getStocks();
  }

  @Get('symbols')
  @listSymbolsDocs()
  symbols() {
    return this.stockService.getSymbols();
  }

  @Get('profiles')
  @listProfilesDocs()
  profiles() {
    return this.stockService.getProfiles();
  }

  @Get(':symbol/quote')
  @getQuoteDocs()
  quote(@Param('symbol') symbol: string) {
    return this.stockService.getQuote(symbol);
  }

  @Get(':symbol/history')
  @getHistoryDocs()
  history(@Param('symbol') symbol: string) {
    return this.stockService.getHistory(symbol);
  }
}
