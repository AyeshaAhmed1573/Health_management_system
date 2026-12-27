/**
 * Validation utilities for API requests
 */

/**
 * Calculate estimated HbA1c from average blood glucose readings
 * Uses the ADAG (A1C-Derived Average Glucose) formula
 * Formula: HbA1c (%) = (Average Glucose in mg/dL + 46.7) / 28.7
 * 
 * @param {Array} readings - Array of blood sugar readings with value and unit
 * @returns {Object} - Object with estimated HbA1c and metadata
 */
export function calculateHbA1cFromReadings(readings) {
  if (!Array.isArray(readings) || readings.length === 0) {
    return {
      estimatedHbA1c: null,
      message: 'No readings provided',
      readingCount: 0
    };
  }

  // Filter for blood sugar readings only
  const sugarReadings = readings.filter(r => r.type === 'blood_sugar' && r.value !== null && r.value !== undefined);

  if (sugarReadings.length === 0) {
    return {
      estimatedHbA1c: null,
      message: 'No blood sugar readings found',
      readingCount: 0
    };
  }

  // Convert all readings to mg/dL
  const convertedReadings = sugarReadings.map(reading => {
    let valueInMgDl = reading.value;
    if (reading.unit === 'mmol/L') {
      valueInMgDl = reading.value * 18;
    }
    return valueInMgDl;
  });

  // Calculate average
  const sum = convertedReadings.reduce((acc, val) => acc + val, 0);
  const averageGlucose = sum / convertedReadings.length;

  // Calculate HbA1c using ADAG formula
  const estimatedHbA1c = (averageGlucose + 46.7) / 28.7;

  return {
    estimatedHbA1c: Math.round(estimatedHbA1c * 10) / 10, // Round to 1 decimal place
    averageGlucose: Math.round(averageGlucose),
    readingCount: sugarReadings.length,
    message: `Calculated from ${sugarReadings.length} blood sugar reading(s)`
  };
}

// Chatbot validation functions (for existing chatbot system)
export function validateMessage(message) {
  if (!message || typeof message !== 'string') {
    return { valid: false, error: 'Message is required' };
  }
  if (message.trim().length === 0) {
    return { valid: false, error: 'Message cannot be empty' };
  }
  if (message.length > 10000) {
    return { valid: false, error: 'Message is too long (max 10000 characters)' };
  }
  return { valid: true, trimmed: message.trim() };
}

export function trimHistory(history, maxMessages = 20) {
  if (!Array.isArray(history)) {
    return [];
  }
  if (history.length <= maxMessages) {
    return history;
  }
  // Keep the most recent messages
  return history.slice(-maxMessages);
}

// Password strength shared with the frontend rule (Frontend/src/lib/validators.js):
// 8+ characters with lowercase, uppercase, a number and a special character.
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export function isStrongPassword(password) {
  return PASSWORD_RULE.test(String(password || ''));
}

// Vendor marketplace validation functions
export function validateVendorRegistration(data) {
  const errors = [];

  // Validate vendor data
  if (!data.businessName || data.businessName.trim().length < 2) {
    errors.push('Business name must be at least 2 characters');
  }

  if (!data.type || !['pharmacy', 'laboratory'].includes(data.type)) {
    errors.push('Vendor type must be either pharmacy or laboratory');
  }

  if (!data.licenseNumber || data.licenseNumber.trim().length < 5) {
    errors.push('License number is required and must be at least 5 characters');
  }

  if (!data.city || data.city.trim().length < 2) {
    errors.push('City is required');
  }

  if (!data.address || !data.address.street || !data.address.city) {
    errors.push('Complete address is required (street and city)');
  }

  if (!data.contactInfo || !data.contactInfo.phone) {
    errors.push('Contact phone number is required');
  }

  // Validate owner data
  if (!data.ownerData) {
    errors.push('Owner information is required');
  } else {
    if (!data.ownerData.name || data.ownerData.name.trim().length < 2) {
      errors.push('Owner name must be at least 2 characters');
    }

    if (!data.ownerData.email || !isValidEmail(data.ownerData.email)) {
      errors.push('Valid email address is required');
    }

    if (!data.ownerData.password || !isStrongPassword(data.ownerData.password)) {
      errors.push('Password must be at least 8 characters and include uppercase, lowercase, a number and a special character');
    }

    if (!data.ownerData.phone || data.ownerData.phone.trim().length < 10) {
      errors.push('Valid phone number is required');
    }
  }

  return errors;
}

export function validateProductData(data) {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Product name must be at least 2 characters');
  }

  if (!data.category || data.category.trim().length < 2) {
    errors.push('Category is required');
  }

  if (!data.price || data.price < 0) {
    errors.push('Valid price is required');
  }

  if (data.stock === undefined || data.stock < 0) {
    errors.push('Valid stock quantity is required');
  }

  return errors;
}

export function validateLabTestData(data) {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Test name must be at least 2 characters');
  }

  if (!data.category || data.category.trim().length < 2) {
    errors.push('Category is required');
  }

  if (!data.sampleType || !['blood', 'urine', 'stool', 'swab', 'tissue', 'saliva', 'other'].includes(data.sampleType)) {
    errors.push('Valid sample type is required');
  }

  if (!data.turnaroundHours || data.turnaroundHours < 0) {
    errors.push('Valid turnaround time is required');
  }

  if (!data.price || data.price < 0) {
    errors.push('Valid price is required');
  }

  return errors;
}

export function validateOrderData(data) {
  const errors = [];

  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    errors.push('Order must contain at least one item');
  }

  if (!data.deliveryAddress || !data.deliveryAddress.street || !data.deliveryAddress.city) {
    errors.push('Complete delivery address is required');
  }

  return errors;
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function formatValidationErrors(errors) {
  return errors.join(', ');
}

// Pakistani phone normalization shared by every role.
// Accepts 03XXXXXXXXX, +92XXXXXXXXXXX, 92XXXXXXXXXXX, +92 XXX XXXXXXX and
// landlines like 02134940737; stores everything as +92XXXXXXXXXXX.
// Unrecognized values are returned trimmed (backend stays permissive -
// the frontend validators are the strict gate).
export function normalizePkPhone(phone) {
  if (!phone || typeof phone !== 'string') return phone;
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (!cleaned) return phone;
  if (/^0\d{10}$/.test(cleaned)) return '+92' + cleaned.slice(1);
  if (/^92\d{10}$/.test(cleaned)) return '+' + cleaned;
  if (/^\+92\d{10}$/.test(cleaned)) return cleaned;
  return phone.trim();
}
