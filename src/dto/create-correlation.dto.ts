import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCorrelationDto {
  @IsString()
  @IsNotEmpty()
  meterId: string;

  @IsString()
  @IsNotEmpty()
  vehicleId: string;
}
