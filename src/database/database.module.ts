import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeterHistory } from '../entities/meter-history.entity';
import { VehicleHistory } from '../entities/vehicle-history.entity';
import { MeterStatus } from '../entities/meter-status.entity';
import { VehicleStatus } from '../entities/vehicle-status.entity';
import { MeterVehicleCorrelation } from '../entities/meter-vehicle-correlation.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'energy_ingestion',
      entities: [
        MeterHistory,
        VehicleHistory,
        MeterStatus,
        VehicleStatus,
        MeterVehicleCorrelation,
      ],
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
    }),
    TypeOrmModule.forFeature([
      MeterHistory,
      VehicleHistory,
      MeterStatus,
      VehicleStatus,
      MeterVehicleCorrelation,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
