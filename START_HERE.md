# 🚀 Project Start Karne Ke Liye - Simple Steps

## ✅ Step-by-Step Commands

### Step 1: Database Create Karein
Terminal mein ye command run karein:
```bash
sudo -u postgres psql -c "CREATE DATABASE energy_ingestion;"
```
*(Agar database already hai to error aayega, wo theek hai - skip kar do)*

### Step 2: Application Start Karein
```bash
npm run start:dev
```

### Step 3: Wait Karein
Application start hone mein 10-15 seconds lagenge. Jab aapko console mein ye dikhe:
```
🚀 Energy Ingestion Engine running on port 3000
```
Tab sab ready hai! ✅

### Step 4: Test Karein
Nayi terminal window khol kar:
```bash
curl http://localhost:3000
```

Ya browser mein open karein: `http://localhost:3000`

---

## 🧪 API Test Karne Ke Liye

### Test Script Run Karein:
```bash
./scripts/test-api.sh
```

### Ya Manually:

**1. Pehle Correlation Create Karein (Important!):**
```bash
curl -X POST http://localhost:3000/v1/analytics/correlation \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "meter-001",
    "vehicleId": "vehicle-001"
  }'
```

**2. Meter Data Send Karein:**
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

**3. Vehicle Data Send Karein:**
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

## 🛑 Stop Karne Ke Liye
Terminal mein `Ctrl + C` press karein

---

## ❌ Agar Error Aaye

### Database Connection Error:
```bash
# PostgreSQL service check karein
sudo service postgresql status

# Agar running nahi hai
sudo service postgresql start
```

### Port Already In Use:
```bash
# Port 3000 check karein
lsof -i :3000

# Process kill karein (agar chahiye)
kill -9 <PID>
```

### Module Not Found:
```bash
npm install
```
