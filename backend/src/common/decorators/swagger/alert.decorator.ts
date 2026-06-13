import { applyDecorators } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';

export const AlertControllerDocs = () =>
  applyDecorators(ApiTags('Alerts'), ApiBearerAuth());

export const listAlertsDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Listar las alertas del usuario autenticado' }),
  );

export const createAlertDocs = () =>
  applyDecorators(ApiOperation({ summary: 'Crear una alerta de precio' }));

export const deleteAlertDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Eliminar una alerta' }),
    ApiParam({ name: 'id', format: 'uuid' }),
  );
