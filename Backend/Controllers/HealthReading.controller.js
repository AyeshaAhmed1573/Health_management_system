import HealthReading from '../Models/HealthReading.model.js';
import PatientProfile from '../Models/PatientProfile.model.js';
import { serverError } from '../utils/httpError.js';
import { calculateHbA1cFromReadings } from '../utils/validators.js';

// ADD HEALTH READING
export async function addHealthReading(req, res) {
  try {
    const { userId, profileId, type, systolic, diastolic, value, unit, measuredAt, mealContext, notes } = req.body;

    console.log('Received health reading request:', { userId, profileId, type, systolic, diastolic, value, unit, measuredAt, mealContext, notes });

    const targetUserId = userId || req.user?.id || req.user?._id;
    console.log('Target userId:', targetUserId);
    
    if (!targetUserId) {
      console.log('User ID missing');
      return res.status(400).json({ message: 'User ID is required' });
    }

    if (!profileId) {
      console.log('Profile ID missing');
      return res.status(400).json({ message: 'Profile ID is required' });
    }

    // Validate profile belongs to user
    console.log('Looking for profile with _id:', profileId, 'and userId:', targetUserId);
    const profile = await PatientProfile.findOne({ _id: profileId, userId: targetUserId });
    console.log('Found profile:', profile);
    
    if (!profile) {
      console.log('Profile validation failed');
      // Try to find profile by ID alone to see if it exists
      const profileExists = await PatientProfile.findById(profileId);
      console.log('Profile exists check:', profileExists);
      if (profileExists) {
        console.log('Profile userId:', profileExists.userId, 'targetUserId:', targetUserId);
      }
      return res.status(403).json({ message: 'Profile not found or does not belong to user' });
    }

    // Validate type-specific fields
    if (type === 'blood_pressure') {
      if (!systolic || !diastolic) {
        return res.status(400).json({ message: 'Systolic and diastolic values required for blood pressure' });
      }
    } else {
      if (!value) {
        return res.status(400).json({ message: 'Value is required' });
      }
    }

    const healthReading = await HealthReading.create({
      userId: targetUserId,
      profileId,
      type,
      systolic: type === 'blood_pressure' ? systolic : undefined,
      diastolic: type === 'blood_pressure' ? diastolic : undefined,
      value: type !== 'blood_pressure' ? value : undefined,
      unit: unit || getDefaultUnit(type),
      measuredAt: measuredAt || new Date(),
      mealContext: type === 'blood_sugar' ? mealContext : null,
      notes,
    });

    console.log('Health reading created:', healthReading);

    res.status(201).json({
      message: 'Health reading added successfully',
      healthReading,
    });
  } catch (err) {
    console.error('Error adding health reading:', err);
    serverError(res, err);
  }
}

// GET HEALTH READINGS BY PROFILE
export async function getHealthReadingsByProfile(req, res) {
  try {
    const { profileId } = req.params;
    const { type, startDate, endDate, limit = 100 } = req.query;

    const filter = { profileId };
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.measuredAt = {};
      if (startDate) filter.measuredAt.$gte = new Date(startDate);
      if (endDate) filter.measuredAt.$lte = new Date(endDate);
    }

    const readings = await HealthReading.find(filter)
      .sort({ measuredAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({ readings });
  } catch (err) {
    serverError(res, err);
  }
}

// GET HEALTH READINGS BY USER
export async function getHealthReadingsByUser(req, res) {
  try {
    const { userId } = req.params;
    const { type, startDate, endDate, limit = 100 } = req.query;

    const filter = { userId };
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.measuredAt = {};
      if (startDate) filter.measuredAt.$gte = new Date(startDate);
      if (endDate) filter.measuredAt.$lte = new Date(endDate);
    }

    const readings = await HealthReading.find(filter)
      .populate('profileId', 'name relationship')
      .sort({ measuredAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({ readings });
  } catch (err) {
    serverError(res, err);
  }
}

// GET LATEST HEALTH READINGS BY TYPE
export async function getLatestReadings(req, res) {
  try {
    const { profileId } = req.params;
    const types = ['blood_pressure', 'blood_sugar', 'hba1c', 'weight', 'heart_rate'];

    const latestReadings = {};
    for (const type of types) {
      const reading = await HealthReading.findOne({ profileId, type })
        .sort({ measuredAt: -1 })
        .limit(1);
      latestReadings[type] = reading;
    }

    res.status(200).json({ latestReadings });
  } catch (err) {
    serverError(res, err);
  }
}

// CALCULATE ESTIMATED HbA1c
export async function calculateEstimatedHbA1c(req, res) {
  try {
    const { profileId } = req.params;
    const { days = 90 } = req.query; // Default to 90 days (3 months)

    // Get blood sugar readings from specified period
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const readings = await HealthReading.find({
      profileId,
      type: 'blood_sugar',
      measuredAt: { $gte: startDate },
    }).sort({ measuredAt: -1 });

    if (readings.length === 0) {
      return res.status(404).json({
        message: 'Insufficient blood sugar data for HbA1c estimation',
        estimatedHbA1c: null,
        readingsCount: 0
      });
    }

    // Use the utility function to calculate HbA1c
    const result = calculateHbA1cFromReadings(readings);

    if (!result.estimatedHbA1c) {
      return res.status(404).json(result);
    }

    // Interpretation based on ADA guidelines
    let interpretation = '';
    let category = '';
    if (result.estimatedHbA1c < 5.7) {
      interpretation = 'Normal';
      category = 'normal';
    } else if (result.estimatedHbA1c >= 5.7 && result.estimatedHbA1c < 6.5) {
      interpretation = 'Prediabetes';
      category = 'prediabetes';
    } else {
      interpretation = 'Diabetes';
      category = 'diabetes';
    }

    res.status(200).json({
      estimatedHbA1c: result.estimatedHbA1c,
      interpretation,
      category,
      averageGlucose: result.averageGlucose,
      readingsCount: result.readingCount,
      daysUsed: parseInt(days),
      message: result.message,
      disclaimer: 'This is an estimated HbA1c based on blood sugar readings using the ADAG formula. Consult a healthcare provider for accurate diagnosis through laboratory testing.',
    });
  } catch (err) {
    serverError(res, err);
  }
}

// GET CHART DATA
export async function getChartData(req, res) {
  try {
    const { profileId, type } = req.params;
    const { period = '30' } = req.query; // days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const readings = await HealthReading.find({
      profileId,
      type,
      measuredAt: { $gte: startDate },
    }).sort({ measuredAt: 1 });

    // Format for chart
    const chartData = readings.map(reading => ({
      date: reading.measuredAt,
      value: type === 'blood_pressure' ? {
        systolic: reading.systolic,
        diastolic: reading.diastolic,
      } : reading.value,
      unit: reading.unit,
    }));

    res.status(200).json({ chartData });
  } catch (err) {
    serverError(res, err);
  }
}

// UPDATE HEALTH READING
export async function updateHealthReading(req, res) {
  try {
    const { type, systolic, diastolic, value, unit, measuredAt, mealContext, notes } = req.body;

    const reading = await HealthReading.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.id },
      {
        type,
        systolic: type === 'blood_pressure' ? systolic : undefined,
        diastolic: type === 'blood_pressure' ? diastolic : undefined,
        value: type !== 'blood_pressure' ? value : undefined,
        unit,
        measuredAt,
        mealContext: type === 'blood_sugar' ? mealContext : null,
        notes,
      },
      { new: true, runValidators: true }
    );

    if (!reading) return res.status(404).json({ message: 'Health reading not found' });

    res.status(200).json({
      message: 'Health reading updated successfully',
      reading,
    });
  } catch (err) {
    serverError(res, err);
  }
}

// DELETE HEALTH READING
export async function deleteHealthReading(req, res) {
  try {
    const reading = await HealthReading.findOneAndDelete({ _id: req.params.id, userId: req.user?.id });
    if (!reading) return res.status(404).json({ message: 'Health reading not found' });

    res.status(200).json({ message: 'Health reading deleted successfully' });
  } catch (err) {
    serverError(res, err);
  }
}

// Helper function to get default unit for type
function getDefaultUnit(type) {
  const units = {
    blood_pressure: 'mmHg',
    blood_sugar: 'mg/dL',
    hba1c: '%',
    weight: 'kg',
    heart_rate: 'bpm',
    bmi: 'kg/m²',
  };
  return units[type] || '';
}

// Calculate BMI from weight and height
export async function calculateBMI(req, res) {
  try {
    const { profileId } = req.params;
    const { weight, height } = req.body; // height in cm, weight in kg

    if (!weight || !height) {
      return res.status(400).json({ message: 'Weight and height are required for BMI calculation' });
    }

    // BMI formula: weight (kg) / (height (m))^2
    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);

    // Interpretation
    let interpretation = '';
    if (bmi < 18.5) {
      interpretation = 'Underweight';
    } else if (bmi >= 18.5 && bmi < 25) {
      interpretation = 'Normal weight';
    } else if (bmi >= 25 && bmi < 30) {
      interpretation = 'Overweight';
    } else {
      interpretation = 'Obese';
    }

    // Optionally save the BMI reading
    const targetUserId = req.user?.id || req.user?._id;
    if (targetUserId && profileId) {
      await HealthReading.create({
        userId: targetUserId,
        profileId,
        type: 'bmi',
        value: parseFloat(bmi),
        unit: 'kg/m²',
        measuredAt: new Date(),
      });
    }

    res.status(200).json({
      bmi: parseFloat(bmi),
      interpretation,
      weight,
      height,
    });
  } catch (err) {
    serverError(res, err);
  }
}
