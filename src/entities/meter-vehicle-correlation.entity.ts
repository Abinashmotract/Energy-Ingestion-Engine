import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  CreateDateColumn,
} from 'typeorm';

@Entity('meter_vehicle_correlation')
@Index(['meterId', 'vehicleId'])
export class MeterVehicleCorrelation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  meterId: string;

  @Column({ type: 'varchar', length: 100 })
  vehicleId: string;

  @CreateDateColumn()
  createdAt: Date;
}
