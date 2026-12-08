require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

async function seed() {
  try {
    await connectDB();

    const doctorsData = [
      {
        name: 'Dr. Ananya Sharma',
        specialization: 'Cardiology',
        consultationFee: 700,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Mehta',
        specialization: 'Dermatology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'General Medicine',
        consultationFee: 400,
        isAvailable: true,
      },
      {
        name: 'Dr. Vikram Patel',
        specialization: 'Orthopedics',
        consultationFee: 650,
        isAvailable: false,
      },
    ];

    const existingDoctors = await Doctor.countDocuments();
    if (existingDoctors === 0) {
      await Doctor.insertMany(doctorsData);
      console.log(`Seeded ${doctorsData.length} doctors.`);
    } else {
      console.log(`Doctors collection already has ${existingDoctors} records; skipping.`);
    }

    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Ananya Sharma',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor user: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Doctor user already exists; skipping.');
    }

    const patientEmail = 'patient@medislot.com';
    const existingPatientUser = await User.findOne({ email: patientEmail });
    if (!existingPatientUser) {
      const hashedPassword = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Aarav Verma',
        email: patientEmail,
        password: hashedPassword,
        phone: '9123456789',
        role: 'patient',
      });
      console.log('Seeded patient user: patient@medislot.com / Patient@123');
    } else {
      console.log('Patient user already exists; skipping.');
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
