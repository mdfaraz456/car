# Car Inventory Management API - cURL Commands

Base URL: `http://localhost:3000`

## Car Management Endpoints

### 1. Get All Cars
```bash
# Get all cars
curl -X GET http://localhost:3000/api/cars

# Get cars filtered by city
curl -X GET "http://localhost:3000/api/cars?city=Mumbai"

# Get cars filtered by location
curl -X GET "http://localhost:3000/api/cars?location=Airport"

# Get cars filtered by status
curl -X GET "http://localhost:3000/api/cars?status=available"

# Get cars with multiple filters
curl -X GET "http://localhost:3000/api/cars?city=Mumbai&status=available&location=Airport"
```

### 2. Get Car by ID
```bash
curl -X GET http://localhost:3000/api/cars/car_1234567890_abc123
```

### 3. Create New Car
```bash
curl -X POST http://localhost:3000/api/cars \
  -H "Content-Type: application/json" \
  -d '{
    "make": "Toyota",
    "model": "Camry",
    "year": 2023,
    "registrationNumber": "MH01AB1234",
    "city": "Mumbai",
    "location": "Airport",
    "status": "available",
    "color": "White"
  }'
```

### 4. Update Car
```bash
curl -X PUT http://localhost:3000/api/cars/car_1234567890_abc123 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "booked",
    "color": "Black"
  }'
```

### 5. Delete Car
```bash
curl -X DELETE http://localhost:3000/api/cars/car_1234567890_abc123
```

## Availability Calendar Endpoints

### 1. Get All Availability Entries
```bash
# Get all availability entries
curl -X GET http://localhost:3000/api/availability

# Filter by carId
curl -X GET "http://localhost:3000/api/availability?carId=car_1234567890_abc123"

# Filter by date
curl -X GET "http://localhost:3000/api/availability?date=2024-01-15"

# Filter by status
curl -X GET "http://localhost:3000/api/availability?status=booked"

# Filter by city
curl -X GET "http://localhost:3000/api/availability?city=Mumbai"

# Filter by location
curl -X GET "http://localhost:3000/api/availability?location=Airport"

# Filter by date range
curl -X GET "http://localhost:3000/api/availability?startDate=2024-01-01&endDate=2024-01-31"

# Multiple filters
curl -X GET "http://localhost:3000/api/availability?city=Mumbai&status=available&startDate=2024-01-01&endDate=2024-01-31"
```

### 2. Get Calendar for Specific Car
```bash
# Get full calendar for a car
curl -X GET http://localhost:3000/api/availability/calendar/car_1234567890_abc123

# Get calendar with date range
curl -X GET "http://localhost:3000/api/availability/calendar/car_1234567890_abc123?startDate=2024-01-01&endDate=2024-01-31"
```

### 3. Get Availability Entry by ID
```bash
curl -X GET http://localhost:3000/api/availability/avail_1234567890_xyz789
```

### 4. Create Availability Entry (Single Date)
```bash
curl -X POST http://localhost:3000/api/availability \
  -H "Content-Type: application/json" \
  -d '{
    "carId": "car_1234567890_abc123",
    "date": "2024-01-15",
    "status": "available"
  }'
```

### 5. Create Availability Entry (Date Range)
```bash
curl -X POST http://localhost:3000/api/availability \
  -H "Content-Type: application/json" \
  -d '{
    "carId": "car_1234567890_abc123",
    "startDate": "2024-01-01",
    "endDate": "2024-01-31",
    "status": "available"
  }'
```

### 6. Create Availability Entry (Multiple Dates)
```bash
curl -X POST http://localhost:3000/api/availability \
  -H "Content-Type: application/json" \
  -d '{
    "carId": "car_1234567890_abc123",
    "dates": ["2024-01-15", "2024-01-16", "2024-01-17"],
    "status": "booked",
    "bookingId": "booking_123"
  }'
```

### 7. Update Availability Entry
```bash
curl -X PUT http://localhost:3000/api/availability/avail_1234567890_xyz789 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "under_maintenance",
    "bookingId": null
  }'
```

### 8. Delete Availability Entry
```bash
curl -X DELETE http://localhost:3000/api/availability/avail_1234567890_xyz789
```

## Health Check

### Health Check Endpoint
```bash
curl -X GET http://localhost:3000/api/health
```

### Root Endpoint
```bash
curl -X GET http://localhost:3000/
```

## Example Workflow

### Complete Workflow: Create Car and Set Availability

```bash
# Step 1: Create a car
CAR_RESPONSE=$(curl -s -X POST http://localhost:3000/api/cars \
  -H "Content-Type: application/json" \
  -d '{
    "make": "Honda",
    "model": "Civic",
    "year": 2024,
    "registrationNumber": "DL01XY5678",
    "city": "Delhi",
    "location": "City Center",
    "status": "available",
    "color": "Silver"
  }')

# Extract car ID (adjust based on your shell)
CAR_ID=$(echo $CAR_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Step 2: Set availability for the car (date range)
curl -X POST http://localhost:3000/api/availability \
  -H "Content-Type: application/json" \
  -d "{
    \"carId\": \"$CAR_ID\",
    \"startDate\": \"2024-01-01\",
    \"endDate\": \"2024-01-31\",
    \"status\": \"available\"
  }"

# Step 3: Book the car for specific dates
curl -X POST http://localhost:3000/api/availability \
  -H "Content-Type: application/json" \
  -d "{
    \"carId\": \"$CAR_ID\",
    \"dates\": [\"2024-01-10\", \"2024-01-11\", \"2024-01-12\"],
    \"status\": \"booked\",
    \"bookingId\": \"booking_001\"
  }"

# Step 4: Check car availability calendar
curl -X GET "http://localhost:3000/api/availability/calendar/$CAR_ID?startDate=2024-01-01&endDate=2024-01-31"

# Step 5: Get all available cars in Delhi
curl -X GET "http://localhost:3000/api/cars?city=Delhi&status=available"
```

## Status Values

Valid status values:
- `available` - Car is available for booking
- `booked` - Car is currently booked
- `under_maintenance` - Car is under maintenance

## Notes

- All dates must be in `YYYY-MM-DD` format (ISO 8601)
- Registration numbers must be unique
- Car ID and Availability ID are auto-generated
- All JSON requests require `Content-Type: application/json` header
- Replace `car_1234567890_abc123` and `avail_1234567890_xyz789` with actual IDs from your responses
