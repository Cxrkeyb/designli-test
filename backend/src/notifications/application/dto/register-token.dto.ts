import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DevicePlatform } from '../../domain/entities/device-token.entity';

export class RegisterTokenDto {
  @ApiProperty({ description: 'Token de registro FCM del dispositivo' })
  @IsString()
  @MaxLength(512)
  token: string;

  @ApiPropertyOptional({
    enum: ['android', 'ios', 'web'],
    default: 'android',
  })
  @IsOptional()
  @IsIn(['android', 'ios', 'web'])
  platform?: DevicePlatform = 'android';
}
