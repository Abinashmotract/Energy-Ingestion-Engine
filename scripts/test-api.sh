#!/bin/bash

# Test script for Energy Ingestion Engine API
# Make sure the service is running on http://localhost:3000

BASE_URL="http://localhost:3000"

echo "🚀 Testing Energy Ingestion Engine API"
echo "========================================"
echo ""

# 1. Create correlation
echo "1. Creating meter-vehicle correlation..."
curl -X POST ${BASE_URL}/v1/analytics/correlation \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "meter-001",
    "vehicleId": "vehicle-001"
  }'
echo ""
echo ""

# 2. Ingest meter data
echo "2. Ingesting meter telemetry..."
curl -X POST ${BASE_URL}/v1/ingestion/meter \
  -H "Content-Type: application/json" \
  -d '{
    "meterId": "meter-001",
    "kwhConsumedAc": 150.5,
    "voltage": 240.0,
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }'
echo ""
echo ""

# 3. Ingest vehicle data
echo "3. Ingesting vehicle telemetry..."
curl -X POST ${BASE_URL}/v1/ingestion/vehicle \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleId": "vehicle-001",
    "soc": 85.5,
    "kwhDeliveredDc": 120.3,
    "batteryTemp": 28.5,
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }'
echo ""
echo ""

# 4. Get analytics
echo "4. Fetching vehicle performance analytics..."
curl ${BASE_URL}/v1/analytics/performance/vehicle-001
echo ""
echo ""

echo "✅ Test completed!"
