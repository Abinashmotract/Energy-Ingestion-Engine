# ⚡ Quick Start Guide

## 🎯 Sabse Aasan Tarika - Docker Compose Use Karein

### Step 1: Docker Compose Se Start Karein
```bash
docker-compose up -d
```

Ye command:
- PostgreSQL database start karega
- Application build aur start karega
- Sab kuch automatically setup ho jayega

### Step 2: Logs Check Karein
```bash
# Application logs dekhne ke liye
docker-compose logs -f app
```

Agar sab theek hai, to aapko dikhega:
```
🚀 Energy Ingestion Engine running on port 3000
```

### Step 3: Test Karein
```bash
# Test script run karein
./scripts/test-api.sh
```

---

## 🔧 Agar Local PostgreSQL Use Karna Hai

### Step 1: Database Create Karein
```bash
# Option A: Agar aap postgres user se directly connect kar sakte ho
createdb -U postgres energy_ingestion

# Option B: Agar sudo chahiye
sudo -u postgres createdb energy_ingestion

# Option C: psql se manually
sudo -u postgres psql -c "CREATE DATABASE energy_ingestion;"
```

### Step 2: Application Start Karein
```bash
npm run start:dev
```

---

## ✅ Verification

Browser ya curl se check karein:
```bash
curl http://localhost:3000
```

Agar response aaye to sab theek hai! 🎉
