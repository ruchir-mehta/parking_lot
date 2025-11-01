// Vehicle Model
// In production, this would be a database model

const vehicles = [];

class Vehicle {
  constructor(licensePlate, type) {
    this.id = vehicles.length + 1;
    this.licensePlate = licensePlate;
    this.type = type; // 'motorcycle', 'car', 'bus'
    this.checkInTime = null;
    this.checkOutTime = null;
    this.spotId = null;
  }

  static create(licensePlate, type) {
    const vehicle = new Vehicle(licensePlate, type);
    vehicles.push(vehicle);
    return vehicle;
  }

  static findByLicensePlate(licensePlate) {
    return vehicles.find(v => v.licensePlate === licensePlate) || null;
  }

  static findById(id) {
    return vehicles.find(v => v.id === id) || null;
  }

  static findActive() {
    return vehicles.filter(v => v.checkInTime && !v.checkOutTime);
  }

  static getAll() {
    return vehicles;
  }

  checkIn(spotId) {
    if (this.checkInTime && !this.checkOutTime) {
      throw new Error('Vehicle is already checked in');
    }
    this.checkInTime = new Date();
    this.spotId = spotId;
    this.checkOutTime = null;
  }

  checkOut() {
    if (!this.checkInTime) {
      throw new Error('Vehicle is not checked in');
    }
    if (this.checkOutTime) {
      throw new Error('Vehicle is already checked out');
    }
    this.checkOutTime = new Date();
    return {
      entryTime: this.checkInTime,
      exitTime: this.checkOutTime,
      duration: this.checkOutTime - this.checkInTime
    };
  }

  toJSON() {
    return {
      id: this.id,
      licensePlate: this.licensePlate,
      type: this.type,
      checkInTime: this.checkInTime,
      checkOutTime: this.checkOutTime,
      spotId: this.spotId
    };
  }
}

module.exports = Vehicle;
