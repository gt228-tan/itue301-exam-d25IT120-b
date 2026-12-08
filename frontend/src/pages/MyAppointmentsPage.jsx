import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../api';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function fetchAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(apiUrl('/api/v1/appointments/my'), {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          if (active) {
            logout();
            navigate('/', { replace: true });
          }
          return;
        }

        if (!res.ok) {
          throw new Error('Unable to load your appointments. Please try again.');
        }

        const data = await res.json();
        if (active) {
          setAppointments(Array.isArray(data) ? data : data.appointments || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (id) => {
    setError('');
    try {
      const res = await fetch(apiUrl(`/api/v1/appointments/${id}/cancel`), {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to cancel appointment');
      }

      const updated = data.appointment || data;
      setAppointments((prev) =>
        prev.map((appt) =>
          (appt._id && updated._id
            ? appt._id === updated._id
            : appt.appointmentNo === updated.appointmentNo || appt._id === id || appt.appointmentNo === id)
            ? { ...appt, ...updated }
            : appt
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to cancel appointment');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  if (loading) {
    return <p>Loading appointments...</p>;
  }

  return (
    <section style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <h2 style={{ fontSize: '1.65rem', margin: 0 }}>My Appointments</h2>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 500 }}>
            Status:
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 500 }}>
            Visit Type:
            <select
              aria-label="Filter by visit type"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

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

      {filteredAppointments.length === 0 ? (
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
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={role !== 'doctor' ? () => handleCancel(appt._id || appt.appointmentNo) : undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}
