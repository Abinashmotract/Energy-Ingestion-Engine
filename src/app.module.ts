import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { IngestionController } from './controllers/ingestion.controller';
import { AnalyticsController } from './controllers/analytics.controller';
import { IngestionService } from './services/ingestion.service';
import { AnalyticsService } from './services/analytics.service';

@Module({
  imports: [DatabaseModule],
  controllers: [IngestionController, AnalyticsController],
  providers: [IngestionService, AnalyticsService],
})
export class AppModule {}
