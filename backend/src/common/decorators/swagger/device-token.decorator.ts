import { applyDecorators } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

export const DeviceTokenControllerDocs = () =>
  applyDecorators(ApiTags('Notifications'), ApiBearerAuth());

export const registerTokenDocs = () =>
  applyDecorators(
    ApiOperation({
      summary: 'Registrar el device token FCM del usuario autenticado',
    }),
  );
