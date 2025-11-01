const express = require('express');
const dotenv = require('dotenv');
const ParkingSpot = require('./models/ParkingSpot');
const parkingRoutes = require('./routes/parking');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Initialize parking lot
const floors = parseInt(process.env.PARKING_LOT_FLOORS) || 3;
const spotsPerFloor = parseInt(process.env.SPOTS_PER_FLOOR) || 50;

console.log('Initializing parking lot...');
const totalSpots = ParkingSpot.initializeParkingLot(floors, spotsPerFloor);
console.log(`Parking lot initialized: ${floors} floors, ${totalSpots} total spots`);

// Routes
app.use('/api/parking', parkingRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Smart Parking Lot API is running',
    parkingLot: {
      floors,
      totalSpots,
      available: ParkingSpot.getAvailableCount(),
      occupied: ParkingSpot.getOccupiedCount()
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message || 'An unexpected error occurred'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

app.listen(PORT, () => {
  console.log(`Smart Parking Lot API server is running on port ${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/api/parking`);
});
