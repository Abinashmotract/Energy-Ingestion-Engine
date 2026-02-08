import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MeterHistory } from '../entities/meter-history.entity';
import { VehicleHistory } from '../entities/vehicle-history.entity';
import { MeterStatus } from '../entities/meter-status.entity';
import { VehicleStatus } from '../entities/vehicle-status.entity';
import { MeterTelemetryDto } from '../dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from '../dto/vehicle-telemetry.dto';

@Injectable()
export class IngestionService {
  constructor(
    @InjectRepository(MeterHistory)
    private meterHistoryRepository: Repository<MeterHistory>,
    @InjectRepository(VehicleHistory)
    private vehicleHistoryRepository: Repository<VehicleHistory>,
    @InjectRepository(MeterStatus)
    private meterStatusRepository: Repository<MeterStatus>,
    @InjectRepository(VehicleStatus)
    private vehicleStatusRepository: Repository<VehicleStatus>,
  ) {}

  async ingestMeterData(dto: MeterTelemetryDto): Promise<void> {
    const timestamp = new Date(dto.timestamp);

    // Historical Store: INSERT (append-only)
    const historyRecord = this.meterHistoryRepository.create({
      meterId: dto.meterId,
      kwhConsumedAc: dto.kwhConsumedAc,
      voltage: dto.voltage,
      timestamp: timestamp,
    });
    await this.meterHistoryRepository.save(historyRecord);

    // Operational Store: UPSERT (atomic update)
    await this.meterStatusRepository.upsert(
      {
        meterId: dto.meterId,
        kwhConsumedAc: dto.kwhConsumedAc,
        voltage: dto.voltage,
        timestamp: timestamp,
      },
      ['meterId'],
    );
  }

  async ingestVehicleData(dto: VehicleTelemetryDto): Promise<void> {
    const timestamp = new Date(dto.timestamp);

    // Historical Store: INSERT (append-only)
    const historyRecord = this.vehicleHistoryRepository.create({
      vehicleId: dto.vehicleId,
      soc: dto.soc,
      kwhDeliveredDc: dto.kwhDeliveredDc,
      batteryTemp: dto.batteryTemp,
      timestamp: timestamp,
    });
    await this.vehicleHistoryRepository.save(historyRecord);

    // Operational Store: UPSERT (atomic update)
    await this.vehicleStatusRepository.upsert(
      {
        vehicleId: dto.vehicleId,
        soc: dto.soc,
        kwhDeliveredDc: dto.kwhDeliveredDc,
        batteryTemp: dto.batteryTemp,
        timestamp: timestamp,
      },
      ['vehicleId'],
    );
  }
}
