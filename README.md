# ⚡ High-Scale Energy Ingestion Engine (NestJS + PostgreSQL)

A high-scale ingestion and analytics service built with **NestJS (TypeScript)** and **PostgreSQL**.  
It ingests telemetry from **Smart Meters** and **EV Vehicles** every 60 seconds, stores both **live operational state** and **historical audit trail**, correlates meter ↔ vehicle, and provides fast analytical insights.

---

## 📌 Problem Summary

Fleet platforms receive two independent data streams:

### 1) Smart Meter Stream (Grid Side)
Tracks AC energy pulled from the utility grid:
```json
{ "meterId": "meter-001", "kwhConsumedAc": 150.5, "voltage": 240.0, "timestamp": "..." }
```

### 2) Vehicle Stream (EV Side)
Tracks DC energy delivered to battery:
```json
{ "vehicleId": "vehicle-001", "soc": 85.5, "kwhDeliveredDc": 120.3, "batteryTemp": 28.5, "timestamp": "..." }
```

### Efficiency Thesis
AC consumed is always higher than DC delivered due to conversion loss.

Efficiency Ratio:
```
efficiency = totalDcDelivered / totalAcConsumed
```

A drop in efficiency can indicate leakage, hardware fault, or conversion loss.

---

## 🏗️ Architecture Overview

The system uses a **dual-store strategy** optimized for:
- **write-heavy ingestion**
- **read-heavy analytics**

### 🔥 Operational Store (Hot)
Stores the *latest state* of each meter and vehicle:
- `meter_status`
- `vehicle_status`

This supports fast dashboards without scanning millions of rows.

### 🧊 Historical Store (Cold)
Stores every reading append-only for audit + reporting:
- `meter_history`
- `vehicle_history`

### 🔗 Correlation Table
Links meterId ↔ vehicleId:
- `meter_vehicle_correlation`

---

## 🗃️ Database Tables

### History Tables (Append Only)
- `meter_history`
- `vehicle_history`

Used for analytics queries (24 hour rollups).

### Status Tables (Upsert / Live State)
- `meter_status`
- `vehicle_status`

Always contains **one row per device** (latest telemetry).

### Correlation
- `meter_vehicle_correlation`

---

## 🔄 Insert vs Upsert Strategy

### History Path
Every telemetry heartbeat is inserted:
- ✅ full audit trail
- ✅ time-series analytics possible
- ❌ not suitable for "current status"

### Live Path
Current device state is upserted:
- ✅ fast reads for dashboards
- ✅ avoids scanning history table
- ensures last-known status is always available

---

## 🚀 Running the Project (Docker Compose)

### 1) Start Everything
```bash
docker compose up -d
```

### 2) Check Containers
```bash
docker ps
```

Expected:
- `energy_ingestion_app`
- `energy_ingestion_db`

### 3) View Logs
```bash
docker compose logs -f app
```

You should see:
```
🚀 Energy Ingestion Engine running on port 3000
```

---

## 🧪 API Testing (Step-by-Step)

### ✅ 1) Create Correlation (Meter ↔ Vehicle)
```bash
curl -X POST http://localhost:3000/v1/analytics/correlation   -H "Content-Type: application/json"   -d '{
    "meterId": "meter-001",
    "vehicleId": "vehicle-001"
  }'
```

---

### ✅ 2) Ingest Meter Telemetry
```bash
curl -X POST http://localhost:3000/v1/ingestion/meter   -H "Content-Type: application/json"   -d '{
    "meterId": "meter-001",
    "kwhConsumedAc": 150.5,
    "voltage": 240.0,
    "timestamp": "2026-02-08T16:40:00Z"
  }'
```

---

### ✅ 3) Ingest Vehicle Telemetry
```bash
curl -X POST http://localhost:3000/v1/ingestion/vehicle   -H "Content-Type: application/json"   -d '{
    "vehicleId": "vehicle-001",
    "soc": 85.5,
    "kwhDeliveredDc": 120.3,
    "batteryTemp": 28.5,
    "timestamp": "2026-02-08T16:40:00Z"
  }'
```

---

### ✅ 4) Fetch Analytics (24-hour Summary)
```bash
curl -i http://localhost:3000/v1/analytics/performance/vehicle-001
```

Expected response:
```json
{
  "vehicleId": "vehicle-001",
  "period": "24 hours",
  "totalKwhConsumedAc": 150.5,
  "totalKwhDeliveredDc": 120.3,
  "efficiencyRatio": 0.7993,
  "averageBatteryTemp": 28.5,
  "recordCount": 1
}
```

---

## 🐘 Verify Data in PostgreSQL

### 1) Enter DB Container
```bash
docker exec -it energy_ingestion_db psql -U postgres
```

### 2) Switch Database
```sql
\c energy_ingestion
```

### 3) List Tables
```sql
\dt
```

### 4) Query Sample Data
```sql
SELECT * FROM meter_vehicle_correlation;
SELECT * FROM meter_history;
SELECT * FROM vehicle_history;
SELECT * FROM meter_status;
SELECT * FROM vehicle_status;
```

---

## ⚙️ Performance Notes (Handling 14.4 Million Records Daily)

With 10,000 devices sending data every 60 seconds:

```
10,000 devices * 1440 minutes/day = 14.4 million rows/day per stream
```

To handle this scale:

### ✅ Strategy Used
- Writes go to history tables as append-only (fast inserts)
- Current status tables use upsert (constant-time lookup)
- Analytics query uses timestamp + indexed filtering (24 hour window)
- Composite indexes prevent full table scan

### Indexing
Indexes are created on:
- `(deviceId, timestamp)`
- `timestamp`

This ensures analytics query only scans recent 24-hour data.

---

## 🧹 Stopping / Resetting

### Stop Containers
```bash
docker compose down
```

### Stop and Remove Volumes (full DB reset)
```bash
docker compose down -v
```

---

## 🔧 Troubleshooting

### Port 5432 already in use
If local PostgreSQL is running, it can block Docker DB binding.

Check:
```bash
sudo lsof -i :5432
```

Stop local postgres:
```bash
sudo systemctl stop postgresql
```

---

## 📌 Tech Stack
- NestJS (TypeScript)
- PostgreSQL
- TypeORM
- Docker Compose

---

## ✅ Deliverables Completed
- Polymorphic ingestion endpoints (meter + vehicle)
- Hot + Cold data storage strategy
- Insert vs Upsert implemented
- Correlation storage
- Analytics endpoint: `/v1/analytics/performance/:vehicleId`
- Docker-compose environment
- README documentation