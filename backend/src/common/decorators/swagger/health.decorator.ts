import { applyDecorators } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

export const HealthControllerDocs = () => applyDecorators(ApiTags('Health'));

export const healthCheckDocs = () =>
  applyDecorators(ApiOperation({ summary: 'Health check' }));
