const mongoose = require('mongoose');
const {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
} = require('../models/Appointment');

/**
 * Parses a YYYY-MM-DD string, verifies it is a valid calendar date not in the past,
 * and returns a Date at midnight UTC (00:00:00.000Z), or null if invalid.
 */
function parseFutureOrTodayUtcDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const localParsed = new Date(year, month - 1, day);
  if (
    localParsed.getFullYear() !== year ||
    localParsed.getMonth() !== month - 1 ||
    localParsed.getDate() !== day
  ) {
    return null;
  }

  const now = new Date();
  const localToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (localParsed < localToday) {
    return null;
  }

  return new Date(Date.UTC(year, month - 1, day));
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

  const normalizedDate = parseFutureOrTodayUtcDate(date);
  if (!normalizedDate) {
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

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `visitType must be one of: ${ALLOWED_VISIT_TYPES.join(', ')}`,
    });
  }

  req.normalizedDate = normalizedDate;
  if (visitType === undefined) {
    req.body.visitType = 'in-person';
  }

  return next();
}

module.exports = validateAppointment;
