const express = require('express');
const router = express.Router();
const AvailabilityRepository = require('../models/Availability');
const { validateAvailability, validateDateRange, ValidationError } = require('../utils/validators');

// GET /api/availability - Get availability with optional filters
router.get('/', (req, res) => {
  try {
    const filters = {
      carId: req.query.carId,
      date: req.query.date,
      city: req.query.city,
      location: req.query.location,
      status: req.query.status,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const availability = AvailabilityRepository.findAll(filters);
    
    res.json({
      success: true,
      data: availability.map(avail => avail.toJSON()),
      count: availability.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// GET /api/availability/calendar/:carId - Get full calendar for a specific car
router.get('/calendar/:carId', (req, res) => {
  try {
    const carId = req.params.carId;
    const startDate = req.query.startDate || null;
    const endDate = req.query.endDate || null;

    // Validate date range if provided
    if (startDate && endDate) {
      validateDateRange(startDate, endDate);
    }

    const calendar = AvailabilityRepository.getCalendarForCar(carId, startDate, endDate);
    
    res.json({
      success: true,
      data: calendar.map(avail => avail.toJSON()),
      count: calendar.length,
      carId: carId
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

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// GET /api/availability/:id - Get availability entry by ID
router.get('/:id', (req, res) => {
  try {
    const availability = AvailabilityRepository.findById(req.params.id);
    
    if (!availability) {
      return res.status(404).json({
        success: false,
        error: 'Availability entry not found',
        message: `Availability entry with ID ${req.params.id} does not exist`
      });
    }

    res.json({
      success: true,
      data: availability.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// POST /api/availability - Set availability for a car on specific date(s)
router.post('/', (req, res) => {
  try {
    const { carId, date, dates, status, bookingId } = req.body;

    // Support both single date and date range
    let datesToProcess = [];
    
    if (dates && Array.isArray(dates)) {
      // Multiple dates provided
      datesToProcess = dates.map(d => ({
        carId,
        date: d,
        status: status || 'available',
        bookingId: bookingId || null
      }));
    } else if (date) {
      // Single date provided
      datesToProcess = [{
        carId,
        date,
        status: status || 'available',
        bookingId: bookingId || null
      }];
    } else if (req.body.startDate && req.body.endDate) {
      // Date range provided
      validateDateRange(req.body.startDate, req.body.endDate);
      
      const start = new Date(req.body.startDate);
      const end = new Date(req.body.endDate);
      const current = new Date(start);
      
      while (current <= end) {
        const dateStr = current.toISOString().split('T')[0];
        datesToProcess.push({
          carId,
          date: dateStr,
          status: status || 'available',
          bookingId: bookingId || null
        });
        current.setDate(current.getDate() + 1);
      }
    } else {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Either date, dates array, or startDate/endDate must be provided'
      });
    }

    // Validate all entries
    datesToProcess.forEach(data => {
      validateAvailability(data, false);
    });

    // Create availability entries
    const results = AvailabilityRepository.createMultiple(datesToProcess);

    res.status(201).json({
      success: true,
      data: results.map(avail => avail.toJSON()),
      count: results.length,
      message: `${results.length} availability entr${results.length === 1 ? 'y' : 'ies'} created successfully`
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

    if (error.message === 'Car not found') {
      return res.status(404).json({
        success: false,
        error: 'Car not found',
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

// PUT /api/availability/:id - Update availability entry
router.put('/:id', (req, res) => {
  try {
    const availabilityId = req.params.id;

    // Check if availability exists
    const existingAvailability = AvailabilityRepository.findById(availabilityId);
    if (!existingAvailability) {
      return res.status(404).json({
        success: false,
        error: 'Availability entry not found',
        message: `Availability entry with ID ${availabilityId} does not exist`
      });
    }

    // Validate input
    validateAvailability(req.body, true);

    // Update availability
    const updatedAvailability = AvailabilityRepository.update(availabilityId, req.body);

    if (!updatedAvailability) {
      return res.status(404).json({
        success: false,
        error: 'Availability entry not found',
        message: `Availability entry with ID ${availabilityId} does not exist`
      });
    }

    res.json({
      success: true,
      data: updatedAvailability.toJSON(),
      message: 'Availability entry updated successfully'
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

    if (error.message === 'Car not found') {
      return res.status(404).json({
        success: false,
        error: 'Car not found',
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

// DELETE /api/availability/:id - Delete availability entry
router.delete('/:id', (req, res) => {
  try {
    const availabilityId = req.params.id;

    const deleted = AvailabilityRepository.delete(availabilityId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Availability entry not found',
        message: `Availability entry with ID ${availabilityId} does not exist`
      });
    }

    res.json({
      success: true,
      message: 'Availability entry deleted successfully'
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
