import { Controller, Get } from '@nestjs/common';
import { Public } from '../decorators/public.decorator';
import {
  HealthControllerDocs,
  healthCheckDocs,
} from '../decorators/swagger/health.decorator';

@HealthControllerDocs()
@Controller('health')
export class HealthController {
  @Get()
  @Public()
  @healthCheckDocs()
  check() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
