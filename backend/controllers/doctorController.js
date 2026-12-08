const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * GET /api/v1/doctors
 * Public: lists all doctors with specialization, consultationFee, and isAvailable.
 */
async function listDoctors(_req, res, next) {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      doctors,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/doctors/:id
 * Doctor only: toggles a doctor's isAvailable flag.
 */
async function toggleAvailability(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listDoctors,
  toggleAvailability,
};
