// Input validation utilities

class ValidationUtils {
  /**
   * Validate vehicle type
   * @param {string} type - Vehicle type
   * @returns {boolean} True if valid
   */
  static isValidVehicleType(type) {
    return ['motorcycle', 'car', 'bus'].includes(type);
  }

  /**
   * Validate license plate format (basic validation)
   * @param {string} licensePlate - License plate number
   * @returns {boolean} True if valid
   */
  static isValidLicensePlate(licensePlate) {
    if (!licensePlate || typeof licensePlate !== 'string') {
      return false;
    }
    // Basic validation: non-empty, alphanumeric with possible spaces/dashes
    return /^[A-Z0-9\s\-]{2,10}$/i.test(licensePlate.trim());
  }

  /**
   * Validate check-in request
   * @param {object} body - Request body
   * @returns {object} { valid: boolean, errors: string[] }
   */
  static validateCheckIn(body) {
    const errors = [];

    if (!body.licensePlate) {
      errors.push('License plate is required');
    } else if (!this.isValidLicensePlate(body.licensePlate)) {
      errors.push('Invalid license plate format');
    }

    if (!body.vehicleType) {
      errors.push('Vehicle type is required');
    } else if (!this.isValidVehicleType(body.vehicleType)) {
      errors.push('Invalid vehicle type. Must be: motorcycle, car, or bus');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate check-out request
   * @param {object} body - Request body
   * @returns {object} { valid: boolean, errors: string[] }
   */
  static validateCheckOut(body) {
    const errors = [];

    if (!body.licensePlate) {
      errors.push('License plate is required');
    } else if (!this.isValidLicensePlate(body.licensePlate)) {
      errors.push('Invalid license plate format');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

module.exports = ValidationUtils;
