const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function generateAppointmentNo() {
  const timestampPart = Date.now().toString().slice(-6);
  const randomPart = Math.floor(10 + Math.random() * 90);
  return `APT-${timestampPart}${randomPart}`;
}

/**
 * POST /api/v1/appointments
 * Patient only: books an appointment after validateAppointment passes.
 */
async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable',
      });
    }

    const existing = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This doctor and time slot is already booked for the selected date',
      });
    }

    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    await appointment.populate('doctorId', 'name specialization consultationFee');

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
 * Patient only: lists the logged-in patient's appointments.
 */
async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization consultationFee')
      .sort({ createdAt: -1 });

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

    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment that is already ${appointment.status}`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization consultationFee');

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

    const nextStatus = NEXT_STATUS[appointment.status];
    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance appointment from status '${appointment.status}'`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization consultationFee');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  advanceAppointmentStatus,
};
