import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  HttpException,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AnalyticsService } from '../services/analytics.service';
import { AnalyticsResponseDto } from '../dto/analytics-response.dto';
import { CreateCorrelationDto } from '../dto/create-correlation.dto';

@Controller('v1/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('correlation')
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async createCorrelation(@Body() dto: CreateCorrelationDto) {
    const correlation = await this.analyticsService.createCorrelation(
      dto.meterId,
      dto.vehicleId,
    );
    return {
      message: 'Correlation created successfully',
      correlation: {
        meterId: correlation.meterId,
        vehicleId: correlation.vehicleId,
      },
    };
  }

  @Get('performance/:vehicleId')
  @HttpCode(HttpStatus.OK)
  async getVehiclePerformance(
    @Param('vehicleId') vehicleId: string,
  ): Promise<AnalyticsResponseDto> {
    try {
      return await this.analyticsService.getVehiclePerformance(vehicleId);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
