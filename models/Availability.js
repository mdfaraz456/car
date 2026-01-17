const CarRepository = require('./Car');

// In-memory database for availability
const availability = new Map();

// Valid statuses
const VALID_STATUSES = ['available', 'booked', 'under_maintenance'];

// Generate unique ID
function generateId() {
  return `avail_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Availability Model Class
class Availability {
  constructor(data) {
    this.id = data.id || generateId();
    this.carId = data.carId;
    this.date = data.date; // ISO date string (YYYY-MM-DD)
    this.status = data.status || 'available';
    this.bookingId = data.bookingId || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      carId: this.carId,
      date: this.date,
      status: this.status,
      bookingId: this.bookingId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

// Availability Repository Functions
const AvailabilityRepository = {
  // Create availability entry
  create(data) {
    // Validate car exists
    const car = CarRepository.findById(data.carId);
    if (!car) {
      throw new Error('Car not found');
    }

    const avail = new Availability(data);
    availability.set(avail.id, avail);
    return avail;
  },

  // Create multiple availability entries (for date ranges)
  createMultiple(dataArray) {
    const results = [];
    for (const data of dataArray) {
      try {
        results.push(this.create(data));
      } catch (error) {
        // If any fail, rollback all created entries
        results.forEach(result => availability.delete(result.id));
        throw error;
      }
    }
    return results;
  },

  // Get availability by ID
  findById(id) {
    return availability.get(id) || null;
  },

  // Get all availability entries with optional filters
  findAll(filters = {}) {
    let result = Array.from(availability.values());

    // Filter by carId
    if (filters.carId) {
      result = result.filter(avail => avail.carId === filters.carId);
    }

    // Filter by date
    if (filters.date) {
      result = result.filter(avail => avail.date === filters.date);
    }

    // Filter by status
    if (filters.status) {
      result = result.filter(avail => avail.status === filters.status);
    }

    // Filter by city (requires joining with cars)
    if (filters.city) {
      result = result.filter(avail => {
        const car = CarRepository.findById(avail.carId);
        return car && car.city.toLowerCase() === filters.city.toLowerCase();
      });
    }

    // Filter by location (requires joining with cars)
    if (filters.location) {
      result = result.filter(avail => {
        const car = CarRepository.findById(avail.carId);
        return car && car.location.toLowerCase() === filters.location.toLowerCase();
      });
    }

    // Filter by date range
    if (filters.startDate && filters.endDate) {
      result = result.filter(avail => {
        return avail.date >= filters.startDate && avail.date <= filters.endDate;
      });
    }

    return result;
  },

  // Get calendar for a specific car
  getCalendarForCar(carId, startDate = null, endDate = null) {
    let result = Array.from(availability.values())
      .filter(avail => avail.carId === carId);

    if (startDate) {
      result = result.filter(avail => avail.date >= startDate);
    }

    if (endDate) {
      result = result.filter(avail => avail.date <= endDate);
    }

    // Sort by date
    result.sort((a, b) => a.date.localeCompare(b.date));

    return result;
  },

  // Update availability entry
  update(id, data) {
    const avail = availability.get(id);
    if (!avail) {
      return null;
    }

    // If carId is being changed, validate new car exists
    if (data.carId && data.carId !== avail.carId) {
      const car = CarRepository.findById(data.carId);
      if (!car) {
        throw new Error('Car not found');
      }
    }

    // Update fields
    Object.keys(data).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && data[key] !== undefined) {
        avail[key] = data[key];
      }
    });
    avail.updatedAt = new Date().toISOString();

    return avail;
  },

  // Delete availability entry
  delete(id) {
    if (!availability.has(id)) {
      return false;
    }
    availability.delete(id);
    return true;
  },

  // Delete all availability entries for a car
  deleteByCarId(carId) {
    const entries = Array.from(availability.values())
      .filter(avail => avail.carId === carId);
    
    entries.forEach(entry => availability.delete(entry.id));
    return entries.length;
  },

  // Validate status
  isValidStatus(status) {
    return VALID_STATUSES.includes(status);
  },

  // Get valid statuses
  getValidStatuses() {
    return [...VALID_STATUSES];
  },

  // Check if date is valid format (YYYY-MM-DD)
  isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) {
      return false;
    }
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }
};

module.exports = AvailabilityRepository;
