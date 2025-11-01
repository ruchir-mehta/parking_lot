# Smart Parking Lot Management System

A backend system for managing a multi-floor parking lot with automatic spot allocation, fee calculation, and real-time availability tracking.

## Project Overview

This system efficiently manages a parking lot by:
- **Automatically allocating parking spots** based on vehicle size (motorcycle, car, bus)
- **Tracking vehicle entry and exit** with precise timestamps
- **Calculating parking fees** based on duration and vehicle type
- **Providing real-time availability** updates
- **Handling concurrent operations** safely with lock mechanisms

## Features

✅ **Automatic Spot Allocation**: Intelligent algorithm assigns the best available spot based on vehicle size
✅ **Check-In/Check-Out Management**: Complete vehicle lifecycle tracking
✅ **Dynamic Fee Calculation**: Fees calculated based on duration and vehicle type
✅ **Real-Time Availability**: Live status updates for all parking spots
✅ **Concurrency Handling**: Thread-safe operations for simultaneous entries/exits
✅ **Multi-Floor Support**: Manage parking across multiple floors
✅ **Transaction History**: Complete audit trail of all parking transactions

## Installation Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

### Setup Steps

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Configure Environment Variables**

   Create a `.env` file in the root directory:

   ```env
   PORT=3000
   PARKING_LOT_FLOORS=3
   SPOTS_PER_FLOOR=50
   ```

   **Configuration Options:**
   - `PORT`: Server port (default: 3000)
   - `PARKING_LOT_FLOORS`: Number of floors in the parking lot (default: 3)
   - `SPOTS_PER_FLOOR`: Number of parking spots per floor (default: 50)

3. **Start the Server**

   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

   The server will start on `http://localhost:3000` and automatically initialize the parking lot.

## API Endpoint Documentation

### Base URL
```
http://localhost:3000/api/parking
```

---

### Check-In Vehicle

**POST** `/check-in`

Check in a vehicle and automatically allocate a parking spot.

**Request Body:**
```json
{
  "licensePlate": "ABC123",
  "vehicleType": "car"
}
```

**Vehicle Types:**
- `motorcycle` - Motorcycles and scooters
- `car` - Standard cars and SUVs
- `bus` - Buses and large vehicles

**Response (201 Created):**
```json
{
  "message": "Vehicle checked in successfully",
  "vehicle": {
    "id": 1,
    "licensePlate": "ABC123",
    "type": "car",
    "checkInTime": "2024-01-01T10:00:00.000Z",
    "checkOutTime": null,
    "spotId": 25
  },
  "spot": {
    "id": 25,
    "floor": 1,
    "spotNumber": 25,
    "size": "car",
    "status": "occupied",
    "vehicleId": 1
  },
  "transaction": {
    "id": 1,
    "entryTime": "2024-01-01T10:00:00.000Z",
    "status": "active"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input or vehicle already checked in
- `503 Service Unavailable`: No available parking spots
- `500 Internal Server Error`: Server error

---

### Check-Out Vehicle

**POST** `/check-out`

Check out a vehicle and calculate parking fee.

**Request Body:**
```json
{
  "licensePlate": "ABC123"
}
```

**Response (200 OK):**
```json
{
  "message": "Vehicle checked out successfully",
  "vehicle": {
    "id": 1,
    "licensePlate": "ABC123",
    "type": "car",
    "checkInTime": "2024-01-01T10:00:00.000Z",
    "checkOutTime": "2024-01-01T12:30:00.000Z",
    "spotId": null
  },
  "spot": {
    "id": 25,
    "floor": 1,
    "spotNumber": 25,
    "size": "car",
    "status": "available",
    "vehicleId": null
  },
  "transaction": {
    "id": 1,
    "vehicleId": 1,
    "spotId": 25,
    "entryTime": "2024-01-01T10:00:00.000Z",
    "exitTime": "2024-01-01T12:30:00.000Z",
    "fee": 30,
    "status": "completed",
    "createdAt": "2024-01-01T10:00:00.000Z"
  },
  "billing": {
    "entryTime": "2024-01-01T10:00:00.000Z",
    "exitTime": "2024-01-01T12:30:00.000Z",
    "durationHours": 2.50,
    "fee": 30,
    "currency": "USD"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input or vehicle not checked in
- `404 Not Found`: Vehicle not found
- `500 Internal Server Error`: Server error

---

### Get Parking Availability

**GET** `/availability`

Get real-time availability of parking spots.

**Response (200 OK):**
```json
{
  "message": "Parking availability retrieved successfully",
  "availability": {
    "total": 150,
    "available": 120,
    "occupied": 30,
    "byType": {
      "motorcycle": {
        "total": 30,
        "available": 25,
        "occupied": 5
      },
      "car": {
        "total": 105,
        "available": 85,
        "occupied": 20
      },
      "bus": {
        "total": 15,
        "available": 10,
        "occupied": 5
      }
    },
    "byFloor": {
      "1": {
        "total": 50,
        "available": 40,
        "occupied": 10
      },
      "2": {
        "total": 50,
        "available": 42,
        "occupied": 8
      },
      "3": {
        "total": 50,
        "available": 38,
        "occupied": 12
      }
    }
  }
}
```

---

### Get Vehicle Status

**GET** `/status/:licensePlate`

Get the current status of a specific vehicle.

**Example:**
```
GET /api/parking/status/ABC123
```

**Response (200 OK):**
```json
{
  "message": "Vehicle status retrieved successfully",
  "vehicle": {
    "id": 1,
    "licensePlate": "ABC123",
    "type": "car",
    "checkInTime": "2024-01-01T10:00:00.000Z",
    "checkOutTime": null,
    "spotId": 25
  },
  "spot": {
    "id": 25,
    "floor": 1,
    "spotNumber": 25,
    "size": "car",
    "status": "occupied",
    "vehicleId": 1
  },
  "transaction": {
    "id": 1,
    "vehicleId": 1,
    "spotId": 25,
    "entryTime": "2024-01-01T10:00:00.000Z",
    "exitTime": null,
    "fee": 0,
    "status": "active",
    "createdAt": "2024-01-01T10:00:00.000Z"
  },
  "currentFeeEstimate": {
    "estimatedFee": 15,
    "currency": "USD",
    "note": "Fee estimate based on current duration"
  }
}
```

**Error Responses:**
- `404 Not Found`: Vehicle not found
- `500 Internal Server Error`: Server error

---

### Get Parking Rates

**GET** `/rates`

Get information about parking rates for all vehicle types.

**Response (200 OK):**
```json
{
  "message": "Parking rates retrieved successfully",
  "rates": {
    "motorcycle": {
      "hourlyRate": 5,
      "minimumCharge": 2,
      "vehicleType": "motorcycle"
    },
    "car": {
      "hourlyRate": 10,
      "minimumCharge": 5,
      "vehicleType": "car"
    },
    "bus": {
      "hourlyRate": 20,
      "minimumCharge": 10,
      "vehicleType": "bus"
    }
  }
}
```

---

## Design Architecture

### Data Model

#### ParkingSpot
- `id`: Unique spot identifier
- `floor`: Floor number
- `spotNumber`: Spot number on the floor
- `size`: Spot size (`motorcycle`, `car`, `bus`)
- `status`: Current status (`available`, `occupied`, `reserved`)
- `vehicleId`: Currently parked vehicle ID (if occupied)
- `occupiedAt`: Timestamp when spot was occupied

#### Vehicle
- `id`: Unique vehicle identifier
- `licensePlate`: Vehicle license plate number
- `type`: Vehicle type (`motorcycle`, `car`, `bus`)
- `checkInTime`: Entry timestamp
- `checkOutTime`: Exit timestamp
- `spotId`: Assigned parking spot ID

#### Transaction
- `id`: Unique transaction identifier
- `vehicleId`: Associated vehicle ID
- `spotId`: Used parking spot ID
- `entryTime`: Entry timestamp
- `exitTime`: Exit timestamp
- `fee`: Calculated parking fee
- `status`: Transaction status (`active`, `completed`)
- `createdAt`: Transaction creation timestamp

### Spot Allocation Algorithm

The system uses an efficient allocation algorithm:

1. **Exact Match Priority**: First tries to find a spot of the exact same size as the vehicle
2. **Size Compatibility**: If no exact match, finds the smallest suitable larger spot
3. **Concurrency Safety**: Uses locking mechanism to prevent race conditions
4. **Real-Time Updates**: Immediately updates spot availability after allocation

**Example:**
- Motorcycle → Prefers motorcycle spot, can use car or bus spot if needed
- Car → Prefers car spot, can use bus spot if needed
- Bus → Requires bus spot only

### Fee Calculation Logic

Fees are calculated based on:
- **Duration**: Time between entry and exit (rounded up to nearest hour)
- **Vehicle Type**: Different rates for motorcycle, car, and bus
- **Minimum Charge**: Guaranteed minimum fee for stays under 1 hour

**Current Rates:**
- Motorcycle: $5/hour (minimum $2)
- Car: $10/hour (minimum $5)
- Bus: $20/hour (minimum $10)

**Example Calculation:**
- Car parked for 2 hours 15 minutes = 3 billed hours × $10 = **$30**
- Motorcycle parked for 45 minutes = Minimum charge = **$2**

### Concurrency Handling

The system implements lock-based concurrency control:

1. **Spot Locking**: Each spot allocation acquires a lock before assignment
2. **Atomic Operations**: Check-in and check-out operations are atomic
3. **Retry Mechanism**: Failed allocations retry with alternative spots
4. **Timeout Protection**: Locks automatically expire to prevent deadlocks

This ensures that:
- Multiple vehicles cannot be assigned the same spot
- Spot availability updates are consistent
- Race conditions are prevented

## Project Structure

```
parking_lot/
├── server.js                      # Main server file
├── package.json                   # Dependencies and scripts
├── .env                          # Environment variables (create this)
├── .gitignore                    # Git ignore file
├── README.md                     # This file
├── models/
│   ├── ParkingSpot.js           # Parking spot data model
│   ├── Vehicle.js               # Vehicle data model
│   └── Transaction.js           # Transaction data model
├── services/
│   ├── SpotAllocationService.js  # Spot allocation algorithm
│   └── FeeCalculationService.js # Fee calculation logic
├── routes/
│   └── parking.js               # API routes
└── utils/
    └── validation.js            # Input validation utilities
```

## Testing the API

You can test the API using tools like Postman, cURL, or Thunder Client.

### Example cURL Commands

**Check-In a Vehicle:**
```bash
curl -X POST http://localhost:3000/api/parking/check-in \
  -H "Content-Type: application/json" \
  -d '{"licensePlate":"ABC123","vehicleType":"car"}'
```

**Check-Out a Vehicle:**
```bash
curl -X POST http://localhost:3000/api/parking/check-out \
  -H "Content-Type: application/json" \
  -d '{"licensePlate":"ABC123"}'
```

**Get Availability:**
```bash
curl -X GET http://localhost:3000/api/parking/availability
```

**Get Vehicle Status:**
```bash
curl -X GET http://localhost:3000/api/parking/status/ABC123
```

**Get Rates:**
```bash
curl -X GET http://localhost:3000/api/parking/rates
```

### Example Workflow

1. **Initialize System** (automatic on server start)
   - Parking lot is created with configured floors and spots

2. **Check-In Vehicles**
   ```bash
   # Check in a car
   POST /api/parking/check-in
   {"licensePlate": "CAR001", "vehicleType": "car"}
   
   # Check in a motorcycle
   POST /api/parking/check-in
   {"licensePlate": "BIKE001", "vehicleType": "motorcycle"}
   ```

3. **Check Availability**
   ```bash
   GET /api/parking/availability
   ```

4. **Check Vehicle Status**
   ```bash
   GET /api/parking/status/CAR001
   ```

5. **Check-Out Vehicle**
   ```bash
   POST /api/parking/check-out
   {"licensePlate": "CAR001"}
   ```

## Error Handling

The API implements comprehensive error handling:

- **Validation Errors**: Invalid input data returns 400 with detailed error messages
- **Not Found Errors**: Missing vehicles/spots return 404
- **Conflict Errors**: Duplicate operations return 400/409
- **Availability Errors**: Full parking lot returns 503
- **Server Errors**: Unexpected errors return 500

All error responses follow a consistent format:
```json
{
  "error": "Error Type",
  "message": "Human-readable error message",
  "details": []  // Optional: Additional error details
}
```

## Parking Lot Configuration

The parking lot is automatically initialized on server start with:
- **Spot Distribution** (per floor):
  - 20% Motorcycle spots
  - 70% Car spots
  - 10% Bus spots

**Default Configuration:**
- 3 floors
- 50 spots per floor
- Total: 150 spots
  - 30 motorcycle spots
  - 105 car spots
  - 15 bus spots

## Future Enhancements

Potential improvements for production:
- Database integration (MongoDB, PostgreSQL)
- User authentication and authorization
- Payment processing integration
- Reservation system
- Real-time notifications
- Analytics and reporting
- Admin dashboard
- Mobile app API support

## Notes

- This project uses an in-memory data store for demonstration purposes
- In production, replace with a persistent database (MongoDB, PostgreSQL)
- The locking mechanism is simplified; production systems should use database transactions or Redis locks
- Fee calculation is basic; production systems may need tiered pricing, discounts, and promotions
- License plate validation is basic; production systems should validate against government databases

## License

ISC
