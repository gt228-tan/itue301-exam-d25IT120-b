const mongoose = require('mongoose');
const {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
} = require('../models/Appointment');

/**
 * Checks if a YYYY-MM-DD string is a valid calendar date and not in the past.
 */
function isValidFutureOrTodayDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return false;
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return parsed >= today;
}

/**
 * Validates POST /api/v1/appointments body before any database call.
 * Returns 400 on invalid doctorId, date, timeSlot, or visitType.
 */
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId',
    });
  }

  if (!isValidFutureOrTodayDate(date)) {
    return res.status(400).json({
      success: false,
      message: 'Date must be a valid YYYY-MM-DD date that is not in the past',
    });
  }

  if (!ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}`,
    });
  }

  if (!ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `visitType must be one of: ${ALLOWED_VISIT_TYPES.join(', ')}`,
    });
  }

  return next();
}

module.exports = validateAppointment;
