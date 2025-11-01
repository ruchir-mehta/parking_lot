// Parking Spot Model
// In production, this would be a database model

const parkingSpots = [];

class ParkingSpot {
  constructor(floor, spotNumber, size) {
    this.id = parkingSpots.length + 1;
    this.floor = floor;
    this.spotNumber = spotNumber;
    this.size = size; // 'motorcycle', 'car', 'bus'
    this.status = 'available'; // 'available', 'occupied', 'reserved'
    this.vehicleId = null;
    this.occupiedAt = null;
  }

  static create(floor, spotNumber, size) {
    const spot = new ParkingSpot(floor, spotNumber, size);
    parkingSpots.push(spot);
    return spot;
  }

  static findById(id) {
    return parkingSpots.find(spot => spot.id === id) || null;
  }

  static findByVehicleId(vehicleId) {
    return parkingSpots.find(spot => spot.vehicleId === vehicleId) || null;
  }

  static findAvailable(size) {
    // Find available spots that can accommodate the vehicle size
    // Priority: exact match > larger spot
    const exactMatch = parkingSpots.find(spot => 
      spot.status === 'available' && spot.size === size
    );
    
    if (exactMatch) return exactMatch;

    // If no exact match, find smallest suitable spot
    const sizeOrder = { 'motorcycle': 1, 'car': 2, 'bus': 3 };
    const requiredSize = sizeOrder[size];
    
    const suitableSpots = parkingSpots
      .filter(spot => 
        spot.status === 'available' && 
        sizeOrder[spot.size] >= requiredSize
      )
      .sort((a, b) => sizeOrder[a.size] - sizeOrder[b.size]); // Prefer smaller spots

    return suitableSpots[0] || null;
  }

  static getAll() {
    return parkingSpots;
  }

  static getAvailableCount() {
    return parkingSpots.filter(spot => spot.status === 'available').length;
  }

  static getOccupiedCount() {
    return parkingSpots.filter(spot => spot.status === 'occupied').length;
  }

  static initializeParkingLot(floors = 3, spotsPerFloor = 50) {
    // Clear existing spots
    parkingSpots.length = 0;

    // Distribution: 20% motorcycle, 70% car, 10% bus per floor
    const motorcycleSpots = Math.floor(spotsPerFloor * 0.2);
    const carSpots = Math.floor(spotsPerFloor * 0.7);
    const busSpots = spotsPerFloor - motorcycleSpots - carSpots;

    for (let floor = 1; floor <= floors; floor++) {
      let spotNumber = 1;
      
      // Create motorcycle spots
      for (let i = 0; i < motorcycleSpots; i++) {
        ParkingSpot.create(floor, spotNumber++, 'motorcycle');
      }
      
      // Create car spots
      for (let i = 0; i < carSpots; i++) {
        ParkingSpot.create(floor, spotNumber++, 'car');
      }
      
      // Create bus spots
      for (let i = 0; i < busSpots; i++) {
        ParkingSpot.create(floor, spotNumber++, 'bus');
      }
    }

    return parkingSpots.length;
  }

  // Instance methods
  occupy(vehicleId) {
    if (this.status !== 'available') {
      throw new Error('Spot is not available');
    }
    this.status = 'occupied';
    this.vehicleId = vehicleId;
    this.occupiedAt = new Date();
  }

  vacate() {
    this.status = 'available';
    this.vehicleId = null;
    this.occupiedAt = null;
  }

  toJSON() {
    return {
      id: this.id,
      floor: this.floor,
      spotNumber: this.spotNumber,
      size: this.size,
      status: this.status,
      vehicleId: this.vehicleId
    };
  }
}

module.exports = ParkingSpot;
