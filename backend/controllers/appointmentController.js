const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function generateAppointmentNo() {
  const timestampPart = Date.now().toString();
  const randomPart = Math.floor(100 + Math.random() * 900);
  return `MS${timestampPart}${randomPart}`;
}

function toUtcMidnight(dateInput) {
  if (dateInput instanceof Date) {
    return new Date(
      Date.UTC(
        dateInput.getUTCFullYear(),
        dateInput.getUTCMonth(),
        dateInput.getUTCDate()
      )
    );
  }
  const [year, month, day] = String(dateInput).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * POST /api/v1/appointments
 * Patient only: books an appointment after validateAppointment passes.
 */
async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const appointmentDate = req.normalizedDate || toUtcMidnight(date);

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: !doctor
          ? 'Doctor not found'
          : 'Selected doctor is currently unavailable',
      });
    }

    const existing = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This doctor and time slot is already booked for the selected date',
      });
    }

    const resolvedVisitType = visitType || 'in-person';
    const fee =
      resolvedVisitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType: resolvedVisitType,
      fee,
      status: 'booked',
    });

    await appointment.populate('doctorId', 'name specialization');

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: appointment.doctorId?.name || doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/v1/appointments/my
 * Patient or Doctor: lists the patient's appointments (or doctor's appointments) sorted newest first by date.
 */
async function getMyAppointments(req, res, next) {
  try {
    let filter = { patientId: req.user.id };

    if (req.user.role === 'doctor') {
      filter = {};
    }

    const appointments = await Appointment.find(filter)
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name email phone')
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Owner only: cancels the patient's own appointment (403 if not owner).
 */
async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Only booked appointments can be cancelled (current status: '${appointment.status}')`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/appointments/:id/status
 * Doctor only: advances appointment status to the next stage.
 */
async function advanceAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const requestedStatus = req.body && req.body.status;
    const nextStatus = NEXT_STATUS[appointment.status];

    if (
      requestedStatus === 'completed' &&
      appointment.status !== 'completed' &&
      appointment.status !== 'cancelled'
    ) {
      appointment.status = 'completed';
    } else {
      if (!nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Cannot advance appointment from status '${appointment.status}'`,
        });
      }

      if (requestedStatus !== undefined && requestedStatus !== nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${appointment.status}' to '${requestedStatus}'. Next allowed status is '${nextStatus}'`,
        });
      }

      appointment.status = nextStatus;
    }

    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    await appointment.populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/v1/appointments
 * Doctor only: lists all appointments booked by patients, sorted newest first by date.
 */
async function getAllAppointments(_req, res, next) {
  try {
    const appointments = await Appointment.find()
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name email phone')
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  advanceAppointmentStatus,
};
