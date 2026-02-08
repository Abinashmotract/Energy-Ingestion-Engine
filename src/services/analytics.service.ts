import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleHistory } from '../entities/vehicle-history.entity';
import { MeterVehicleCorrelation } from '../entities/meter-vehicle-correlation.entity';
import { MeterHistory } from '../entities/meter-history.entity';
import { AnalyticsResponseDto } from '../dto/analytics-response.dto';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(VehicleHistory)
    private vehicleHistoryRepository: Repository<VehicleHistory>,
    @InjectRepository(MeterHistory)
    private meterHistoryRepository: Repository<MeterHistory>,
    @InjectRepository(MeterVehicleCorrelation)
    private correlationRepository: Repository<MeterVehicleCorrelation>,
  ) {}

  async createCorrelation(
    meterId: string,
    vehicleId: string,
  ): Promise<MeterVehicleCorrelation> {
    // Check if correlation already exists
    const existing = await this.correlationRepository.findOne({
      where: { meterId, vehicleId },
    });

    if (existing) {
      return existing;
    }

    const correlation = this.correlationRepository.create({
      meterId,
      vehicleId,
    });

    return await this.correlationRepository.save(correlation);
  }

  async getVehiclePerformance(
    vehicleId: string,
  ): Promise<AnalyticsResponseDto> {
    // Get correlation to find associated meter
    const correlation = await this.correlationRepository.findOne({
      where: { vehicleId },
    });

    if (!correlation) {
      throw new NotFoundException(
        `No correlation found for vehicle ${vehicleId}. Please create a correlation first.`,
      );
    }

    const meterId = correlation.meterId;

    // Calculate 24-hour window
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Query vehicle history with indexed timestamp (no full table scan)
    const vehicleRecords = await this.vehicleHistoryRepository
      .createQueryBuilder('vh')
      .where('vh.vehicleId = :vehicleId', { vehicleId })
      .andWhere('vh.timestamp >= :startTime', { startTime: twentyFourHoursAgo })
      .andWhere('vh.timestamp <= :endTime', { endTime: now })
      .orderBy('vh.timestamp', 'ASC')
      .getMany();

    // Query meter history with indexed timestamp (no full table scan)
    const meterRecords = await this.meterHistoryRepository
      .createQueryBuilder('mh')
      .where('mh.meterId = :meterId', { meterId })
      .andWhere('mh.timestamp >= :startTime', { startTime: twentyFourHoursAgo })
      .andWhere('mh.timestamp <= :endTime', { endTime: now })
      .orderBy('mh.timestamp', 'ASC')
      .getMany();

    if (vehicleRecords.length === 0) {
      throw new NotFoundException(
        `No data found for vehicle ${vehicleId} in the last 24 hours`,
      );
    }

    // Calculate totals
    const totalKwhDeliveredDc = vehicleRecords.reduce(
      (sum, record) => sum + Number(record.kwhDeliveredDc),
      0,
    );

    const totalKwhConsumedAc = meterRecords.reduce(
      (sum, record) => sum + Number(record.kwhConsumedAc),
      0,
    );

    // Calculate average battery temperature
    const averageBatteryTemp =
      vehicleRecords.reduce(
        (sum, record) => sum + Number(record.batteryTemp),
        0,
      ) / vehicleRecords.length;

    // Calculate efficiency ratio (DC/AC)
    const efficiencyRatio =
      totalKwhConsumedAc > 0
        ? totalKwhDeliveredDc / totalKwhConsumedAc
        : 0;

    return {
      vehicleId,
      period: '24 hours',
      totalKwhConsumedAc: Number(totalKwhConsumedAc.toFixed(3)),
      totalKwhDeliveredDc: Number(totalKwhDeliveredDc.toFixed(3)),
      efficiencyRatio: Number(efficiencyRatio.toFixed(4)),
      averageBatteryTemp: Number(averageBatteryTemp.toFixed(2)),
      recordCount: vehicleRecords.length,
    };
  }
}
