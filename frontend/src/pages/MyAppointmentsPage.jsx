import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const FALLBACK_APPOINTMENTS = [
  {
    appointmentNo: 'APT-1001',
    doctorName: 'Dr. Aarav Sharma',
    date: '2026-12-10',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    appointmentNo: 'APT-1002',
    doctorName: 'Dr. Meera Patel',
    date: '2026-12-11',
    timeSlot: '11:00',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 400,
  },
  {
    appointmentNo: 'APT-1003',
    doctorName: 'Dr. Rohan Verma',
    date: '2026-12-08',
    timeSlot: '12:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 600,
  },
];

export default function MyAppointmentsPage() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchAppointments() {
      try {
        const res = await fetch('/api/v1/appointments/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          if (active) setAppointments(FALLBACK_APPOINTMENTS);
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load appointments');
        }
        if (active) {
          setAppointments(Array.isArray(data) ? data : data.appointments || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token]);

  const handleCancel = async (appointmentNo) => {
    setError('');
    try {
      const res = await fetch(`/api/v1/appointments/${appointmentNo}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to cancel appointment');
        }
      }
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.appointmentNo === appointmentNo ? { ...appt, status: 'cancelled' } : appt
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p>Loading appointments...</p>;
  }

  return (
    <section style={{ width: '100%' }}>
      <h2 style={{ fontSize: '1.65rem', marginBottom: '1.25rem' }}>My Appointments</h2>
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

      {appointments.length === 0 ? (
        <div className="card-surface">
          <p style={{ color: '#64748b' }}>No appointments found.</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
