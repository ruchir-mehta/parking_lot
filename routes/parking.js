const express = require('express');
const Vehicle = require('../models/Vehicle');
const ParkingSpot = require('../models/ParkingSpot');
const Transaction = require('../models/Transaction');
const SpotAllocationService = require('../services/SpotAllocationService');
const FeeCalculationService = require('../services/FeeCalculationService');
const ValidationUtils = require('../utils/validation');

const router = express.Router();

/**
 * POST /api/parking/check-in
 * Check in a vehicle and allocate a parking spot
 */
router.post('/check-in', (req, res) => {
  try {
    const { licensePlate, vehicleType } = req.body;

    // Validate input
    const validation = ValidationUtils.validateCheckIn(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid input data',
        details: validation.errors
      });
    }

    // Check if vehicle is already checked in
    const existingVehicle = Vehicle.findByLicensePlate(licensePlate);
    if (existingVehicle && existingVehicle.checkInTime && !existingVehicle.checkOutTime) {
      const spot = ParkingSpot.findById(existingVehicle.spotId);
      return res.status(400).json({
        error: 'Vehicle already checked in',
        message: `Vehicle ${licensePlate} is already parked at Floor ${spot?.floor}, Spot ${spot?.spotNumber}`,
        vehicle: existingVehicle.toJSON(),
        spot: spot?.toJSON()
      });
    }

    // Create or get vehicle
    let vehicle = existingVehicle || Vehicle.create(licensePlate, vehicleType);

    // Allocate parking spot
    let spot;
    try {
      spot = SpotAllocationService.allocateAndReserve(vehicle.id, vehicleType);
    } catch (error) {
      if (error.message.includes('No available parking spot')) {
        return res.status(503).json({
          error: 'Parking full',
          message: `No available parking spot for vehicle type: ${vehicleType}`
        });
      }
      throw error;
    }

    // Check in vehicle
    vehicle.checkIn(spot.id);

    // Create transaction
    const transaction = Transaction.create(vehicle.id, spot.id, vehicle.checkInTime);

    res.status(201).json({
      message: 'Vehicle checked in successfully',
      vehicle: vehicle.toJSON(),
      spot: spot.toJSON(),
      transaction: {
        id: transaction.id,
        entryTime: transaction.entryTime,
        status: transaction.status
      }
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message || 'An error occurred during check-in'
    });
  }
});

/**
 * POST /api/parking/check-out
 * Check out a vehicle and calculate parking fee
 */
router.post('/check-out', (req, res) => {
  try {
    const { licensePlate } = req.body;

    // Validate input
    const validation = ValidationUtils.validateCheckOut(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid input data',
        details: validation.errors
      });
    }

    // Find vehicle
    const vehicle = Vehicle.findByLicensePlate(licensePlate);
    if (!vehicle) {
      return res.status(404).json({
        error: 'Vehicle not found',
        message: `Vehicle with license plate ${licensePlate} not found`
      });
    }

    // Check if vehicle is checked in
    if (!vehicle.checkInTime || vehicle.checkOutTime) {
      return res.status(400).json({
        error: 'Invalid operation',
        message: `Vehicle ${licensePlate} is not currently checked in`
      });
    }

    // Get spot
    const spot = ParkingSpot.findById(vehicle.spotId);
    if (!spot) {
      return res.status(404).json({
        error: 'Parking spot not found',
        message: 'Associated parking spot not found'
      });
    }

    // Check out vehicle
    const checkoutInfo = vehicle.checkOut();

    // Calculate fee
    const fee = FeeCalculationService.calculateFee(
      checkoutInfo.entryTime,
      checkoutInfo.exitTime,
      vehicle.type
    );

    // Release parking spot
    SpotAllocationService.releaseSpot(spot.id);

    // Complete transaction
    const transaction = Transaction.findActiveByVehicleId(vehicle.id);
    if (transaction) {
      transaction.complete(checkoutInfo.exitTime, fee);
    }

    // Calculate duration in hours
    const durationHours = (checkoutInfo.duration / (1000 * 60 * 60)).toFixed(2);

    res.json({
      message: 'Vehicle checked out successfully',
      vehicle: vehicle.toJSON(),
      spot: spot.toJSON(),
      transaction: transaction?.toJSON(),
      billing: {
        entryTime: checkoutInfo.entryTime,
        exitTime: checkoutInfo.exitTime,
        durationHours: parseFloat(durationHours),
        fee: fee,
        currency: 'USD'
      }
    });
  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message || 'An error occurred during check-out'
    });
  }
});

/**
 * GET /api/parking/availability
 * Get real-time parking availability
 */
router.get('/availability', (req, res) => {
  try {
    const availability = SpotAllocationService.getAvailability();
    res.json({
      message: 'Parking availability retrieved successfully',
      availability
    });
  } catch (error) {
    console.error('Availability error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while retrieving availability'
    });
  }
});

/**
 * GET /api/parking/status/:licensePlate
 * Get status of a specific vehicle
 */
router.get('/status/:licensePlate', (req, res) => {
  try {
    const { licensePlate } = req.params;

    const vehicle = Vehicle.findByLicensePlate(licensePlate);
    if (!vehicle) {
      return res.status(404).json({
        error: 'Vehicle not found',
        message: `Vehicle with license plate ${licensePlate} not found`
      });
    }

    let spot = null;
    if (vehicle.spotId) {
      spot = ParkingSpot.findById(vehicle.spotId);
    }

    const transaction = Transaction.findActiveByVehicleId(vehicle.id);
    
    // If checked in, calculate current fee estimate
    let currentFeeEstimate = null;
    if (vehicle.checkInTime && !vehicle.checkOutTime) {
      const durationMs = new Date() - new Date(vehicle.checkInTime);
      currentFeeEstimate = FeeCalculationService.calculateFeeFromDuration(
        durationMs,
        vehicle.type
      );
    }

    res.json({
      message: 'Vehicle status retrieved successfully',
      vehicle: vehicle.toJSON(),
      spot: spot?.toJSON(),
      transaction: transaction?.toJSON(),
      currentFeeEstimate: currentFeeEstimate ? {
        estimatedFee: currentFeeEstimate,
        currency: 'USD',
        note: 'Fee estimate based on current duration'
      } : null
    });
  } catch (error) {
    console.error('Status error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while retrieving vehicle status'
    });
  }
});

/**
 * GET /api/parking/rates
 * Get parking rates information
 */
router.get('/rates', (req, res) => {
  try {
    const rates = FeeCalculationService.getAllRates();
    res.json({
      message: 'Parking rates retrieved successfully',
      rates
    });
  } catch (error) {
    console.error('Rates error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An error occurred while retrieving rates'
    });
  }
});

module.exports = router;
