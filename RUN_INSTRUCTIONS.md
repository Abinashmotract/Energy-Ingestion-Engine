# 🚀 Project Start Karne Ke Liye Step-by-Step Instructions

## Option 1: Local PostgreSQL Ke Saath (Recommended - Aapke Paas Already Hai)

### Step 1: Database Create Karein
```bash
# PostgreSQL ko start karein (agar running nahi hai)
sudo service postgresql start

# Database create karein
psql -U postgres -c "CREATE DATABASE energy_ingestion;"
```

### Step 2: Environment Variables Check Karein
`.env` file mein ye values honi chahiye:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=energy_ingestion
PORT=3000
NODE_ENV=development
```

### Step 3: Dependencies Install Karein (Agar Pehle Se Nahi Kiya)
```bash
npm install
```

### Step 4: Application Start Karein
```bash
npm run start:dev
```

### Step 5: Verify Karein
- Application `http://localhost:3000` par chalega
- Console mein "🚀 Energy Ingestion Engine running on port 3000" dikhega

---

## Option 2: Docker Compose Ke Saath (Full Stack)

### Step 1: Docker Compose Se Sab Kuch Start Karein
```bash
docker-compose up -d
```

### Step 2: Logs Check Karein
```bash
# Application logs
docker-compose logs -f app

# Database logs
docker-compose logs -f postgres
```

### Step 3: Stop Karne Ke Liye
```bash
docker-compose down
```

---

## 🧪 Testing

### Test Script Run Karein
```bash
chmod +x scripts/test-api.sh
./scripts/test-api.sh
```

### Ya Manually Test Karein:

**1. Correlation Create Karein:**
```bash
curl -X POST http://localhost:3000/v1/analytics/correlation \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "meter-001",
    "vehicleId": "vehicle-001"
  }'
```

**2. Meter Data Ingest Karein:**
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

**3. Vehicle Data Ingest Karein:**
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

**4. Analytics Get Karein:**
```bash
curl http://localhost:3000/v1/analytics/performance/vehicle-001
```

---

## 🔧 Troubleshooting

### Port Already In Use Error
```bash
# Port 3000 check karein
lsof -i :3000

# Agar koi process hai, to kill karein
kill -9 <PID>
```

### Database Connection Error
```bash
# PostgreSQL service check karein
sudo service postgresql status

# Agar running nahi hai, to start karein
sudo service postgresql start

# Database connection test karein
psql -U postgres -d energy_ingestion -c "SELECT 1;"
```

### Module Not Found Error
```bash
# Dependencies reinstall karein
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 Important Notes

1. **First Time Run**: Database tables automatically create ho jayengi (TypeORM synchronize enabled hai development mode mein)

2. **Production**: Production mein `synchronize: false` karein aur migrations use karein

3. **Data Persistence**: Docker use kar rahe ho to data `postgres_data` volume mein store hoga

4. **Logs**: Development mode mein database queries console mein dikhengi
