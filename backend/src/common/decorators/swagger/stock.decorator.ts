import { applyDecorators } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';

export const StockControllerDocs = () =>
  applyDecorators(ApiTags('Stocks'), ApiBearerAuth());

export const listStocksDocs = () =>
  applyDecorators(
    ApiOperation({
      summary: 'Lista de acciones vigiladas con su cotización actual',
    }),
  );

export const listSymbolsDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Símbolos vigilados por el backend' }),
  );

export const listProfilesDocs = () =>
  applyDecorators(
    ApiOperation({
      summary: 'Perfiles (logo, nombre, capitalización) de las acciones',
    }),
  );

export const getQuoteDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Cotización actual de un símbolo' }),
    ApiParam({ name: 'symbol', example: 'AAPL' }),
  );

export const getHistoryDocs = () =>
  applyDecorators(
    ApiOperation({
      summary: 'Serie temporal en memoria de un símbolo (para el gráfico)',
    }),
    ApiParam({ name: 'symbol', example: 'AAPL' }),
  );
