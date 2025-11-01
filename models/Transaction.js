// Transaction Model
// In production, this would be a database model

const transactions = [];

class Transaction {
  constructor(vehicleId, spotId, entryTime, exitTime, fee) {
    this.id = transactions.length + 1;
    this.vehicleId = vehicleId;
    this.spotId = spotId;
    this.entryTime = entryTime;
    this.exitTime = exitTime;
    this.fee = fee;
    this.status = exitTime ? 'completed' : 'active';
    this.createdAt = new Date();
  }

  static create(vehicleId, spotId, entryTime, exitTime = null, fee = 0) {
    const transaction = new Transaction(vehicleId, spotId, entryTime, exitTime, fee);
    transactions.push(transaction);
    return transaction;
  }

  static findById(id) {
    return transactions.find(t => t.id === id) || null;
  }

  static findByVehicleId(vehicleId) {
    return transactions.filter(t => t.vehicleId === vehicleId);
  }

  static findActiveByVehicleId(vehicleId) {
    return transactions.find(t => t.vehicleId === vehicleId && t.status === 'active') || null;
  }

  static getAll() {
    return transactions;
  }

  complete(exitTime, fee) {
    this.exitTime = exitTime;
    this.fee = fee;
    this.status = 'completed';
  }

  toJSON() {
    return {
      id: this.id,
      vehicleId: this.vehicleId,
      spotId: this.spotId,
      entryTime: this.entryTime,
      exitTime: this.exitTime,
      fee: this.fee,
      status: this.status,
      createdAt: this.createdAt
    };
  }
}

module.exports = Transaction;
