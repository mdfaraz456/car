const express = require('express');
const router = express.Router();
const CarRepository = require('../models/Car');
const { validateCar, sanitizeCarData, ValidationError } = require('../utils/validators');

// GET /api/cars - List all cars with optional filters
router.get('/', (req, res) => {
  try {
    const filters = {
      city: req.query.city,
      location: req.query.location,
      status: req.query.status
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const cars = CarRepository.findAll(filters);
    
    res.json({
      success: true,
      data: cars.map(car => car.toJSON()),
      count: cars.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// GET /api/cars/:id - Get car by ID
router.get('/:id', (req, res) => {
  try {
    const car = CarRepository.findById(req.params.id);
    
    if (!car) {
      return res.status(404).json({
        success: false,
        error: 'Car not found',
        message: `Car with ID ${req.params.id} does not exist`
      });
    }

    res.json({
      success: true,
      data: car.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// POST /api/cars - Create new car
router.post('/', (req, res) => {
  try {
    // Sanitize input
    const carData = sanitizeCarData(req.body);

    // Validate input
    validateCar(carData, false);

    // Create car
    const car = CarRepository.create(carData);

    res.status(201).json({
      success: true,
      data: car.toJSON(),
      message: 'Car created successfully'
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: error.message,
        details: error.field
      });
    }

    if (error.message === 'Registration number already exists') {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// PUT /api/cars/:id - Update car
router.put('/:id', (req, res) => {
  try {
    const carId = req.params.id;

    // Check if car exists
    const existingCar = CarRepository.findById(carId);
    if (!existingCar) {
      return res.status(404).json({
        success: false,
        error: 'Car not found',
        message: `Car with ID ${carId} does not exist`
      });
    }

    // Sanitize input
    const carData = sanitizeCarData(req.body);

    // Validate input
    validateCar(carData, true);

    // Update car
    const updatedCar = CarRepository.update(carId, carData);

    if (!updatedCar) {
      return res.status(404).json({
        success: false,
        error: 'Car not found',
        message: `Car with ID ${carId} does not exist`
      });
    }

    res.json({
      success: true,
      data: updatedCar.toJSON(),
      message: 'Car updated successfully'
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: error.message,
        details: error.field
      });
    }

    if (error.message === 'Registration number already exists') {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// DELETE /api/cars/:id - Delete car
router.delete('/:id', (req, res) => {
  try {
    const carId = req.params.id;

    const deleted = CarRepository.delete(carId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Car not found',
        message: `Car with ID ${carId} does not exist`
      });
    }

    res.json({
      success: true,
      message: 'Car deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;
