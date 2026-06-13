import { Body, Controller, Post } from '@nestjs/common';
import { NotificationService } from '../../domain/services/notification.service';
import { RegisterTokenDto } from '../dto/register-token.dto';
import {
  CurrentUser,
  AuthenticatedUser,
} from '../../../common/decorators/current-user.decorator';
import {
  DeviceTokenControllerDocs,
  registerTokenDocs,
} from '../../../common/decorators/swagger/device-token.decorator';

@DeviceTokenControllerDocs()
@Controller('api/device-tokens')
export class DeviceTokenController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @registerTokenDocs()
  async register(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RegisterTokenDto,
  ) {
    const deviceToken = await this.notificationService.registerToken({
      userId: user.id,
      token: dto.token,
      platform: dto.platform ?? 'android',
    });
    return { id: deviceToken.id, platform: deviceToken.platform };
  }
}
