// In-memory database for cars
const cars = new Map();
const registrationNumbers = new Set(); // Track unique registration numbers

// Valid statuses
const VALID_STATUSES = ['available', 'booked', 'under_maintenance'];

// Generate unique ID
function generateId() {
  return `car_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Car Model Class
class Car {
  constructor(data) {
    this.id = data.id || generateId();
    this.make = data.make;
    this.model = data.model;
    this.year = data.year;
    this.registrationNumber = data.registrationNumber;
    this.city = data.city;
    this.location = data.location;
    this.status = data.status || 'available';
    this.color = data.color || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      make: this.make,
      model: this.model,
      year: this.year,
      registrationNumber: this.registrationNumber,
      city: this.city,
      location: this.location,
      status: this.status,
      color: this.color,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

// Car Repository Functions
const CarRepository = {
  // Create a new car
  create(data) {
    // Check if registration number already exists
    if (registrationNumbers.has(data.registrationNumber)) {
      throw new Error('Registration number already exists');
    }

    const car = new Car(data);
    cars.set(car.id, car);
    registrationNumbers.add(car.registrationNumber);
    return car;
  },

  // Get car by ID
  findById(id) {
    return cars.get(id) || null;
  },

  // Get all cars with optional filters
  findAll(filters = {}) {
    let result = Array.from(cars.values());

    // Filter by city
    if (filters.city) {
      result = result.filter(car => 
        car.city.toLowerCase() === filters.city.toLowerCase()
      );
    }

    // Filter by location
    if (filters.location) {
      result = result.filter(car => 
        car.location.toLowerCase() === filters.location.toLowerCase()
      );
    }

    // Filter by status
    if (filters.status) {
      result = result.filter(car => 
        car.status === filters.status
      );
    }

    return result;
  },

  // Update car
  update(id, data) {
    const car = cars.get(id);
    if (!car) {
      return null;
    }

    // Check registration number uniqueness if it's being changed
    if (data.registrationNumber && data.registrationNumber !== car.registrationNumber) {
      if (registrationNumbers.has(data.registrationNumber)) {
        throw new Error('Registration number already exists');
      }
      registrationNumbers.delete(car.registrationNumber);
      registrationNumbers.add(data.registrationNumber);
    }

    // Update fields
    Object.keys(data).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && data[key] !== undefined) {
        car[key] = data[key];
      }
    });
    car.updatedAt = new Date().toISOString();

    return car;
  },

  // Delete car
  delete(id) {
    const car = cars.get(id);
    if (!car) {
      return false;
    }

    registrationNumbers.delete(car.registrationNumber);
    cars.delete(id);
    return true;
  },

  // Check if registration number exists
  registrationNumberExists(registrationNumber, excludeId = null) {
    if (excludeId) {
      const car = cars.get(excludeId);
      if (car && car.registrationNumber === registrationNumber) {
        return false; // Same car, so it's not a duplicate
      }
    }
    return registrationNumbers.has(registrationNumber);
  },

  // Validate status
  isValidStatus(status) {
    return VALID_STATUSES.includes(status);
  },

  // Get valid statuses
  getValidStatuses() {
    return [...VALID_STATUSES];
  }
};

module.exports = CarRepository;
