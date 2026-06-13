import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertDirection } from '../../domain/entities/alert.entity';

export class CreateAlertDto {
  @ApiProperty({ example: 'AAPL' })
  @IsString()
  @MaxLength(20)
  symbol: string;

  @ApiProperty({ example: 200.5, minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0.0001)
  targetPrice: number;

  @ApiPropertyOptional({
    enum: ['above', 'below'],
    default: 'above',
    description: 'Disparar cuando el precio suba por encima / baje por debajo',
  })
  @IsOptional()
  @IsIn(['above', 'below'])
  direction?: AlertDirection = 'above';
}
