// Fee Calculation Service
// Calculates parking fees based on duration and vehicle type

class FeeCalculationService {
  // Base rates per hour (in currency units)
  static RATES = {
    motorcycle: 5,    // $5 per hour
    car: 10,          // $10 per hour
    bus: 20           // $20 per hour
  };

  // Minimum charge (for stays less than 1 hour)
  static MINIMUM_CHARGE = {
    motorcycle: 2,
    car: 5,
    bus: 10
  };

  /**
   * Calculate parking fee based on duration and vehicle type
   * @param {Date} entryTime - Vehicle entry time
   * @param {Date} exitTime - Vehicle exit time
   * @param {string} vehicleType - Type of vehicle ('motorcycle', 'car', 'bus')
   * @returns {number} Total fee
   */
  static calculateFee(entryTime, exitTime, vehicleType) {
    if (!entryTime || !exitTime) {
      throw new Error('Entry time and exit time are required');
    }

    if (!this.RATES[vehicleType]) {
      throw new Error(`Invalid vehicle type: ${vehicleType}`);
    }

    const entry = new Date(entryTime);
    const exit = new Date(exitTime);

    if (exit < entry) {
      throw new Error('Exit time cannot be before entry time');
    }

    // Calculate duration in milliseconds
    const durationMs = exit - entry;
    
    // Convert to hours (with decimal precision)
    const durationHours = durationMs / (1000 * 60 * 60);

    // Round up to nearest hour for billing
    const billedHours = Math.ceil(durationHours);

    // Calculate base fee
    const baseFee = billedHours * this.RATES[vehicleType];

    // Apply minimum charge if duration is less than 1 hour
    if (durationHours < 1) {
      const minimumCharge = this.MINIMUM_CHARGE[vehicleType];
      return Math.max(minimumCharge, baseFee);
    }

    return baseFee;
  }

  /**
   * Calculate fee for a duration in milliseconds
   * @param {number} durationMs - Duration in milliseconds
   * @param {string} vehicleType - Type of vehicle
   * @returns {number} Total fee
   */
  static calculateFeeFromDuration(durationMs, vehicleType) {
    const now = new Date();
    const entryTime = new Date(now.getTime() - durationMs);
    return this.calculateFee(entryTime, now, vehicleType);
  }

  /**
   * Get rate information for a vehicle type
   * @param {string} vehicleType - Type of vehicle
   * @returns {object} Rate information
   */
  static getRateInfo(vehicleType) {
    if (!this.RATES[vehicleType]) {
      throw new Error(`Invalid vehicle type: ${vehicleType}`);
    }

    return {
      hourlyRate: this.RATES[vehicleType],
      minimumCharge: this.MINIMUM_CHARGE[vehicleType],
      vehicleType
    };
  }

  /**
   * Get all rates
   * @returns {object} All rate information
   */
  static getAllRates() {
    return {
      motorcycle: this.getRateInfo('motorcycle'),
      car: this.getRateInfo('car'),
      bus: this.getRateInfo('bus')
    };
  }
}

module.exports = FeeCalculationService;
