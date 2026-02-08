# Energy Ingestion Engine

A high-scale energy ingestion engine built with NestJS and PostgreSQL, designed to handle telemetry data from 10,000+ Smart Meters and EV Fleets with 14.4 million records daily.

## 🏗️ Architecture Overview

### System Design

The system implements a **dual-store architecture** optimized for both write-heavy ingestion and read-heavy analytics:

1. **Operational Store (Hot Data)**: Fast access tables for current device status
   - `meter_status`: Current meter readings (UPSERT strategy)
   - `vehicle_status`: Current vehicle state (UPSERT strategy)

2. **Historical Store (Cold Data)**: Append-only tables for audit trail
   - `meter_history`: All meter telemetry records (INSERT only)
   - `vehicle_history`: All vehicle telemetry records (INSERT only)

3. **Correlation Store**: Links meters to vehicles for analytics
   - `meter_vehicle_correlation`: Maps which meter charges which vehicle

### Data Flow

```
Telemetry Stream (60s intervals)
    ↓
Polymorphic Ingestion Layer
    ↓
    ├─→ Historical Store (INSERT) → Audit Trail
    └─→ Operational Store (UPSERT) → Current Status
```

## 📊 Database Schema

### Historical Tables (Append-Only)

**meter_history**
- `id` (UUID, Primary Key)
- `meterId` (VARCHAR, Indexed)
- `kwhConsumedAc` (DECIMAL)
- `voltage` (DECIMAL)
- `timestamp` (TIMESTAMP, Indexed)
- `createdAt` (TIMESTAMP)

**vehicle_history**
- `id` (UUID, Primary Key)
- `vehicleId` (VARCHAR, Indexed)
- `soc` (DECIMAL) - State of Charge (%)
- `kwhDeliveredDc` (DECIMAL)
- `batteryTemp` (DECIMAL)
- `timestamp` (TIMESTAMP, Indexed)
- `createdAt` (TIMESTAMP)

### Operational Tables (UPSERT)

**meter_status**
- `meterId` (VARCHAR, Primary Key)
- `kwhConsumedAc` (DECIMAL)
- `voltage` (DECIMAL)
- `timestamp` (TIMESTAMP)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

**vehicle_status**
- `vehicleId` (VARCHAR, Primary Key)
- `soc` (DECIMAL)
- `kwhDeliveredDc` (DECIMAL)
- `batteryTemp` (DECIMAL)
- `timestamp` (TIMESTAMP)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

### Correlation Table

**meter_vehicle_correlation**
- `id` (UUID, Primary Key)
- `meterId` (VARCHAR, Indexed)
- `vehicleId` (VARCHAR, Indexed)
- `createdAt` (TIMESTAMP)

## 🚀 Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)

### Quick Start with Docker

1. **Clone and navigate to the project**
   ```bash
   cd "Energy Ingestion Engine"
   ```

2. **Start the services**
   ```bash
   docker-compose up -d
   ```

3. **The application will be available at**
   - API: http://localhost:3000
   - PostgreSQL: localhost:5432

### Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables** (create `.env` file)
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_NAME=energy_ingestion
   PORT=3000
   NODE_ENV=development
   ```

3. **Start PostgreSQL** (if not using Docker)
   ```bash
   docker-compose up -d postgres
   ```

4. **Run the application**
   ```bash
   npm run start:dev
   ```

## 📡 API Endpoints

### Ingestion Endpoints

#### POST `/v1/ingestion/meter`
Ingest meter telemetry data.

**Request Body:**
```json
{
  "meterId": "meter-001",
  "kwhConsumedAc": 150.5,
  "voltage": 240.0,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Response:** `202 Accepted`
```json
{
  "message": "Meter data ingested successfully",
  "meterId": "meter-001"
}
```

#### POST `/v1/ingestion/vehicle`
Ingest vehicle telemetry data.

**Request Body:**
```json
{
  "vehicleId": "vehicle-001",
  "soc": 85.5,
  "kwhDeliveredDc": 120.3,
  "batteryTemp": 28.5,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Response:** `202 Accepted`
```json
{
  "message": "Vehicle data ingested successfully",
  "vehicleId": "vehicle-001"
}
```

### Analytics Endpoints

#### POST `/v1/analytics/correlation`
Create a correlation between a meter and vehicle (required before analytics).

**Request Body:**
```json
{
  "meterId": "meter-001",
  "vehicleId": "vehicle-001"
}
```

**Response:** `201 Created`
```json
{
  "message": "Correlation created successfully",
  "correlation": {
    "meterId": "meter-001",
    "vehicleId": "vehicle-001"
  }
}
```

#### GET `/v1/analytics/performance/:vehicleId`
Get 24-hour performance summary for a vehicle.

**Response:** `200 OK`
```json
{
  "vehicleId": "vehicle-001",
  "period": "24 hours",
  "totalKwhConsumedAc": 1500.500,
  "totalKwhDeliveredDc": 1300.250,
  "efficiencyRatio": 0.8665,
  "averageBatteryTemp": 28.75,
  "recordCount": 1440
}
```

## 🔍 Performance Optimizations

### Handling 14.4 Million Records Daily

**Daily Volume Calculation:**
- 10,000 devices × 2 streams (meter + vehicle) × 1,440 minutes/day = **28.8 million records/day**
- With proper indexing and partitioning, the system can handle this scale

### Key Optimizations

1. **Indexed Queries**: All analytical queries use indexed columns (`meterId`, `vehicleId`, `timestamp`) to avoid full table scans
2. **Dual-Store Pattern**: Separates hot (operational) and cold (historical) data for optimal read/write performance
3. **UPSERT Strategy**: Operational tables use atomic UPSERT operations to avoid scanning millions of rows for current status
4. **Query Optimization**: Analytics queries use indexed timestamp ranges with composite indexes on `(deviceId, timestamp)`

### Database Indexes

```sql
-- Historical tables have composite indexes for efficient time-range queries
CREATE INDEX idx_meter_history_meter_timestamp ON meter_history(meterId, timestamp);
CREATE INDEX idx_vehicle_history_vehicle_timestamp ON vehicle_history(vehicleId, timestamp);

-- Correlation table has composite index for fast lookups
CREATE INDEX idx_correlation_meter_vehicle ON meter_vehicle_correlation(meterId, vehicleId);
```

## 🔄 Data Correlation Strategy

The system correlates meter and vehicle data through the `meter_vehicle_correlation` table:

1. **Setup**: Before analytics, establish which meter charges which vehicle
2. **Analytics Query**: 
   - Lookup vehicle's associated meter via correlation table
   - Query both vehicle and meter history within the 24-hour window
   - Calculate efficiency ratio: `DC Delivered / AC Consumed`
   - Normal efficiency: ~85-95% (conversion losses are expected)

## 🧪 Testing

### Example Test Requests

**Ingest Meter Data:**
```bash
curl -X POST http://localhost:3000/v1/ingestion/meter \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "meter-001",
    "kwhConsumedAc": 150.5,
    "voltage": 240.0,
    "timestamp": "2024-01-15T10:30:00Z"
  }'
```

**Ingest Vehicle Data:**
```bash
curl -X POST http://localhost:3000/v1/ingestion/vehicle \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleId": "vehicle-001",
    "soc": 85.5,
    "kwhDeliveredDc": 120.3,
    "batteryTemp": 28.5,
    "timestamp": "2024-01-15T10:30:00Z"
  }'
```

**Create Correlation (required before analytics):**
```bash
curl -X POST http://localhost:3000/v1/analytics/correlation \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "meter-001",
    "vehicleId": "vehicle-001"
  }'
```

**Get Analytics:**
```bash
curl http://localhost:3000/v1/analytics/performance/vehicle-001
```

## 📝 Architectural Decisions

### Why Dual-Store Pattern?

1. **Operational Store (UPSERT)**: 
   - Enables O(1) lookups for current device status
   - Avoids scanning millions of historical records
   - Perfect for real-time dashboards

2. **Historical Store (INSERT)**:
   - Maintains complete audit trail
   - Enables time-series analytics
   - Supports compliance and reporting requirements

### Why PostgreSQL?

- **ACID Compliance**: Ensures data integrity at scale
- **Advanced Indexing**: B-tree, GIN, GiST indexes for complex queries
- **Partitioning Support**: Can partition historical tables by time for better performance
- **JSON Support**: Can extend schema with flexible JSON columns if needed

### Polymorphic Ingestion

The ingestion layer uses DTOs with class-validator to:
- Validate incoming telemetry data
- Ensure type safety
- Reject malformed data early
- Support future stream types without code changes

## 🔐 Production Considerations

1. **Connection Pooling**: Configure TypeORM connection pool for high concurrency
2. **Table Partitioning**: Partition historical tables by month/year for better query performance
3. **Read Replicas**: Use read replicas for analytics queries
4. **Caching**: Implement Redis cache for frequently accessed operational data
5. **Monitoring**: Add Prometheus metrics for ingestion rate, query latency, and error rates
6. **Rate Limiting**: Implement rate limiting to prevent abuse

## 📦 Project Structure

```
src/
├── controllers/          # API endpoints
│   ├── ingestion.controller.ts
│   └── analytics.controller.ts
├── services/            # Business logic
│   ├── ingestion.service.ts
│   └── analytics.service.ts
├── entities/            # Database entities
│   ├── meter-history.entity.ts
│   ├── vehicle-history.entity.ts
│   ├── meter-status.entity.ts
│   ├── vehicle-status.entity.ts
│   └── meter-vehicle-correlation.entity.ts
├── dto/                 # Data transfer objects
│   ├── meter-telemetry.dto.ts
│   ├── vehicle-telemetry.dto.ts
│   └── analytics-response.dto.ts
├── database/            # Database configuration
│   └── database.module.ts
├── app.module.ts        # Root module
└── main.ts             # Application entry point
```

## 📄 License

MIT
# Energy-Ingestion-Engine
