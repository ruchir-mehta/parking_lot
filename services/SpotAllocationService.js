// Spot Allocation Service
// Handles parking spot allocation with concurrency support

const ParkingSpot = require('../models/ParkingSpot');

// Simple lock mechanism for concurrency control
const locks = new Map();

class SpotAllocationService {
  /**
   * Acquire a lock for a spot to prevent race conditions
   * @param {number} spotId - Spot ID to lock
   * @returns {boolean} True if lock acquired, false otherwise
   */
  static acquireLock(spotId) {
    if (locks.has(spotId)) {
      return false; // Spot is already locked
    }
    locks.set(spotId, Date.now());
    return true;
  }

  /**
   * Release a lock for a spot
   * @param {number} spotId - Spot ID to unlock
   */
  static releaseLock(spotId) {
    locks.delete(spotId);
  }

  /**
   * Allocate a parking spot for a vehicle
   * Uses efficient algorithm: exact match first, then smallest suitable spot
   * @param {string} vehicleType - Type of vehicle ('motorcycle', 'car', 'bus')
   * @returns {object|null} Allocated spot or null if no spot available
   */
  static allocateSpot(vehicleType) {
    if (!['motorcycle', 'car', 'bus'].includes(vehicleType)) {
      throw new Error(`Invalid vehicle type: ${vehicleType}`);
    }

    // Find available spot
    const spot = ParkingSpot.findAvailable(vehicleType);
    
    if (!spot) {
      return null;
    }

    // Try to acquire lock
    const maxAttempts = 10;
    let attempts = 0;
    
    while (!this.acquireLock(spot.id) && attempts < maxAttempts) {
      attempts++;
      // Brief delay to allow other operations to complete
      const start = Date.now();
      while (Date.now() - start < 10) {} // 10ms spin wait
      
      // Try finding another spot if this one is locked
      const newSpot = ParkingSpot.findAvailable(vehicleType);
      if (newSpot && newSpot.id !== spot.id) {
        // Release previous attempt lock if acquired
        this.releaseLock(spot.id);
        return this.allocateSpot(vehicleType); // Retry with new spot
      }
    }

    if (attempts >= maxAttempts) {
      throw new Error('Failed to acquire spot lock after multiple attempts');
    }

    return spot;
  }

  /**
   * Allocate and reserve a spot for a vehicle
   * @param {number} vehicleId - Vehicle ID
   * @param {string} vehicleType - Type of vehicle
   * @returns {object} Allocated spot information
   */
  static allocateAndReserve(vehicleId, vehicleType) {
    const spot = this.allocateSpot(vehicleType);
    
    if (!spot) {
      throw new Error('No available parking spot for vehicle type: ' + vehicleType);
    }

    try {
      spot.occupy(vehicleId);
      return spot;
    } catch (error) {
      this.releaseLock(spot.id);
      throw error;
    } finally {
      // Release lock after a short delay to ensure transaction is complete
      setTimeout(() => {
        this.releaseLock(spot.id);
      }, 100);
    }
  }

  /**
   * Release a parking spot
   * @param {number} spotId - Spot ID to release
   */
  static releaseSpot(spotId) {
    const spot = ParkingSpot.findById(spotId);
    
    if (!spot) {
      throw new Error('Parking spot not found');
    }

    if (this.acquireLock(spotId)) {
      try {
        spot.vacate();
      } finally {
        this.releaseLock(spotId);
      }
    } else {
      throw new Error('Failed to acquire lock for spot release');
    }
  }

  /**
   * Get parking availability summary
   * @returns {object} Availability information
   */
  static getAvailability() {
    const allSpots = ParkingSpot.getAll();
    
    const availability = {
      total: allSpots.length,
      available: ParkingSpot.getAvailableCount(),
      occupied: ParkingSpot.getOccupiedCount(),
      byType: {
        motorcycle: { total: 0, available: 0, occupied: 0 },
        car: { total: 0, available: 0, occupied: 0 },
        bus: { total: 0, available: 0, occupied: 0 }
      },
      byFloor: {}
    };

    // Calculate by type
    allSpots.forEach(spot => {
      const typeStats = availability.byType[spot.size];
      if (typeStats) {
        typeStats.total++;
        if (spot.status === 'available') {
          typeStats.available++;
        } else {
          typeStats.occupied++;
        }
      }

      // Calculate by floor
      if (!availability.byFloor[spot.floor]) {
        availability.byFloor[spot.floor] = { total: 0, available: 0, occupied: 0 };
      }
      availability.byFloor[spot.floor].total++;
      if (spot.status === 'available') {
        availability.byFloor[spot.floor].available++;
      } else {
        availability.byFloor[spot.floor].occupied++;
      }
    });

    return availability;
  }
}

module.exports = SpotAllocationService;
