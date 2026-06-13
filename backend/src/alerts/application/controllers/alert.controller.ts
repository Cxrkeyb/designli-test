import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { AlertService } from '../../domain/services/alert.service';
import { CreateAlertDto } from '../dto/create-alert.dto';
import {
  CurrentUser,
  AuthenticatedUser,
} from '../../../common/decorators/current-user.decorator';
import {
  AlertControllerDocs,
  listAlertsDocs,
  createAlertDocs,
  deleteAlertDocs,
} from '../../../common/decorators/swagger/alert.decorator';

@AlertControllerDocs()
@Controller('api/alerts')
export class AlertController {
  constructor(private readonly alertService: AlertService) {}

  @Get()
  @listAlertsDocs()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.alertService.findByUser(user.id);
  }

  @Post()
  @createAlertDocs()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAlertDto) {
    return this.alertService.create(user.id, {
      symbol: dto.symbol,
      targetPrice: dto.targetPrice,
      direction: dto.direction ?? 'above',
    });
  }

  @Delete(':id')
  @HttpCode(204)
  @deleteAlertDocs()
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.alertService.delete(id, user.id);
  }
}
