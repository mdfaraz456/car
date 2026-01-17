const CarRepository = require('../models/Car');
const AvailabilityRepository = require('../models/Availability');

// Validation error class
class ValidationError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

// Validate car data
function validateCar(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.make !== undefined) {
    if (!data.make || typeof data.make !== 'string' || data.make.trim().length === 0) {
      errors.push({ field: 'make', message: 'Make is required and must be a non-empty string' });
    }
  }

  if (!isUpdate || data.model !== undefined) {
    if (!data.model || typeof data.model !== 'string' || data.model.trim().length === 0) {
      errors.push({ field: 'model', message: 'Model is required and must be a non-empty string' });
    }
  }

  if (!isUpdate || data.year !== undefined) {
    if (data.year === undefined || data.year === null) {
      errors.push({ field: 'year', message: 'Year is required' });
    } else if (typeof data.year !== 'number' || data.year < 1900 || data.year > new Date().getFullYear() + 1) {
      errors.push({ field: 'year', message: 'Year must be a valid number between 1900 and current year + 1' });
    }
  }

  if (!isUpdate || data.registrationNumber !== undefined) {
    if (!data.registrationNumber || typeof data.registrationNumber !== 'string' || data.registrationNumber.trim().length === 0) {
      errors.push({ field: 'registrationNumber', message: 'Registration number is required and must be a non-empty string' });
    }
  }

  if (!isUpdate || data.city !== undefined) {
    if (!data.city || typeof data.city !== 'string' || data.city.trim().length === 0) {
      errors.push({ field: 'city', message: 'City is required and must be a non-empty string' });
    }
  }

  if (!isUpdate || data.location !== undefined) {
    if (!data.location || typeof data.location !== 'string' || data.location.trim().length === 0) {
      errors.push({ field: 'location', message: 'Location is required and must be a non-empty string' });
    }
  }

  if (!isUpdate || data.status !== undefined) {
    if (data.status === undefined || data.status === null) {
      if (!isUpdate) {
        // Status defaults to 'available' on create, so it's optional
        data.status = 'available';
      }
    } else {
      if (!CarRepository.isValidStatus(data.status)) {
        errors.push({ 
          field: 'status', 
          message: `Status must be one of: ${CarRepository.getValidStatuses().join(', ')}` 
        });
      }
    }
  }

  if (data.color !== undefined && data.color !== null) {
    if (typeof data.color !== 'string') {
      errors.push({ field: 'color', message: 'Color must be a string' });
    }
  }

  if (errors.length > 0) {
    throw new ValidationError('Validation failed', errors);
  }

  return true;
}

// Validate availability data
function validateAvailability(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.carId !== undefined) {
    if (!data.carId || typeof data.carId !== 'string') {
      errors.push({ field: 'carId', message: 'Car ID is required and must be a string' });
    } else {
      const car = CarRepository.findById(data.carId);
      if (!car) {
        errors.push({ field: 'carId', message: 'Car not found' });
      }
    }
  }

  if (!isUpdate || data.date !== undefined) {
    if (!data.date || typeof data.date !== 'string') {
      errors.push({ field: 'date', message: 'Date is required and must be a string' });
    } else if (!AvailabilityRepository.isValidDate(data.date)) {
      errors.push({ field: 'date', message: 'Date must be in YYYY-MM-DD format' });
    }
  }

  if (!isUpdate || data.status !== undefined) {
    if (data.status === undefined || data.status === null) {
      if (!isUpdate) {
        // Status defaults to 'available' on create, so it's optional
        data.status = 'available';
      }
    } else {
      if (!AvailabilityRepository.isValidStatus(data.status)) {
        errors.push({ 
          field: 'status', 
          message: `Status must be one of: ${AvailabilityRepository.getValidStatuses().join(', ')}` 
        });
      }
    }
  }

  if (data.bookingId !== undefined && data.bookingId !== null) {
    if (typeof data.bookingId !== 'string') {
      errors.push({ field: 'bookingId', message: 'Booking ID must be a string' });
    }
  }

  if (errors.length > 0) {
    throw new ValidationError('Validation failed', errors);
  }

  return true;
}

// Validate date range
function validateDateRange(startDate, endDate) {
  if (!AvailabilityRepository.isValidDate(startDate)) {
    throw new ValidationError('Start date must be in YYYY-MM-DD format', 'startDate');
  }

  if (!AvailabilityRepository.isValidDate(endDate)) {
    throw new ValidationError('End date must be in YYYY-MM-DD format', 'endDate');
  }

  if (startDate > endDate) {
    throw new ValidationError('Start date must be before or equal to end date', 'dateRange');
  }

  return true;
}

// Sanitize string input
function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  return str.trim();
}

// Sanitize car data
function sanitizeCarData(data) {
  const sanitized = { ...data };
  
  if (sanitized.make) sanitized.make = sanitizeString(sanitized.make);
  if (sanitized.model) sanitized.model = sanitizeString(sanitized.model);
  if (sanitized.registrationNumber) sanitized.registrationNumber = sanitizeString(sanitized.registrationNumber);
  if (sanitized.city) sanitized.city = sanitizeString(sanitized.city);
  if (sanitized.location) sanitized.location = sanitizeString(sanitized.location);
  if (sanitized.color) sanitized.color = sanitizeString(sanitized.color);
  
  return sanitized;
}

module.exports = {
  ValidationError,
  validateCar,
  validateAvailability,
  validateDateRange,
  sanitizeCarData,
  sanitizeString
};
