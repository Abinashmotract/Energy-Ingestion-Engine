import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { IngestionService } from '../services/ingestion.service';
import { MeterTelemetryDto } from '../dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from '../dto/vehicle-telemetry.dto';

@Controller('v1/ingestion')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post('meter')
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async ingestMeterData(@Body() dto: MeterTelemetryDto): Promise<{
    message: string;
    meterId: string;
  }> {
    await this.ingestionService.ingestMeterData(dto);
    return {
      message: 'Meter data ingested successfully',
      meterId: dto.meterId,
    };
  }

  @Post('vehicle')
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async ingestVehicleData(@Body() dto: VehicleTelemetryDto): Promise<{
    message: string;
    vehicleId: string;
  }> {
    await this.ingestionService.ingestVehicleData(dto);
    return {
      message: 'Vehicle data ingested successfully',
      vehicleId: dto.vehicleId,
    };
  }
}
