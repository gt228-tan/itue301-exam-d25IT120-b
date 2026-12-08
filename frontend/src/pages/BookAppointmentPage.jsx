import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl } from '../api';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [error, setError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      try {
        const res = await fetch(apiUrl('/api/v1/doctors'), {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.status === 401) {
          if (active) {
            logout();
            navigate('/', { replace: true });
          }
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load doctors');
        }
        if (active) {
          const list = Array.isArray(data) ? data : data.doctors || [];
          setDoctors(list);
          if (list.length > 0) {
            setDoctor(list[0]._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Derived during render — not stored in a separate state variable
  const selectedDoctor = doctors.find((d) => d._id === doctor);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const res = await fetch(apiUrl('/api/v1/appointments'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Booking failed');
      }

      const appointmentNo = data.appointmentNo || data.appointment?.appointmentNo;
      setBookedAppointmentNo(appointmentNo || 'Confirmed');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctors) {
    return <p>Loading doctors...</p>;
  }

  return (
    <section style={{ width: '100%' }}>
      <h2 style={{ fontSize: '1.65rem', marginBottom: '1.25rem' }}>Book Appointment</h2>
      {bookedAppointmentNo && (
        <div
          style={{
            color: '#166534',
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            padding: '0.85rem 1rem',
            borderRadius: '10px',
            marginBottom: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <span>
            Appointment booked successfully! Reference: <strong>{bookedAppointmentNo}</strong>
          </span>
          <Link to="/my-appointments" style={{ color: '#166534', fontWeight: 600 }}>
            View My Appointments →
          </Link>
        </div>
      )}
      {error && (
        <p
          style={{
            color: '#dc2626',
            backgroundColor: '#fef2f2',
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            marginBottom: '1rem',
          }}
        >
          {error}
        </p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.35fr',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        <div className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.05rem', color: '#64748b', fontWeight: 600, margin: 0 }}>
            Choose Doctor
          </h3>

          {doctors.map((doc) => {
            const isSelected = doc._id === doctor;
            return (
              <div
                key={doc._id}
                onClick={() => setDoctor(doc._id)}
                style={{
                  padding: '1rem 1.15rem',
                  borderRadius: '12px',
                  border: isSelected ? '1.5px solid #0a2351' : '1px solid #e2e8f0',
                  backgroundColor: isSelected ? '#e9eef5' : '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>{doc.name}</strong>
                  <span style={{ fontWeight: 700, color: '#0a2351' }}>₹{doc.consultationFee}</span>
                </div>
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '9999px',
                      backgroundColor: '#e0f2fe',
                      color: '#0369a1',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                    }}
                  >
                    {doc.specialization}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDoctor(doc._id);
                  }}
                  className="btn-navy"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', marginTop: '0.25rem' }}
                >
                  {isSelected ? 'Selected' : 'Book an appointment'}
                </button>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="card-surface"
          style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
        >
          <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Appointment Details</h3>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontWeight: 500 }}>
            Doctor
            <select value={doctor} onChange={(e) => setDoctor(e.target.value)} required>
              <option value="" disabled>
                Select a doctor
              </option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontWeight: 500 }}>
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontWeight: 500 }}>
              Visit Type
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                <option value="in-person">In-Person</option>
                <option value="video">Video (20% off)</option>
              </select>
            </label>
          </div>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontWeight: 500 }}>
            Visit Hours (Time Slot)
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <div
            style={{
              backgroundColor: '#e9eef5',
              padding: '1rem 1.25rem',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ color: '#475569', fontWeight: 500 }}>
              {visitType === 'video' ? 'Video Consultation (20% discount applied)' : 'In-Person Consultation'}
            </span>
            <strong style={{ fontSize: '1.2rem', color: '#0a2351' }}>
              Payable fee: ₹{payableFee !== null ? payableFee : '__'}
            </strong>
          </div>

          <button type="submit" className="btn-navy" disabled={submitting || !doctor}>
            {submitting ? 'Booking...' : 'Book an appointment'}
          </button>
        </form>
      </div>
    </section>
  );
}
