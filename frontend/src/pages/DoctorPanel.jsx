import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

const NEXT_ACTION_LABEL = {
  booked: 'Check In',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Complete Visit',
};

function formatDateDDMMYYYY(value) {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    const [year, month, day] = value.slice(0, 10).split('-');
    return `${day}/${month}/${year}`;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchAllAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(apiUrl('/api/v1/appointments'), {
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
          throw new Error('Unable to load appointments. Please try again.');
        }

        const data = await res.json();
        if (active) {
          setAppointments(Array.isArray(data) ? data : data.appointments || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load appointments.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchAllAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (id, targetStatus) => {
    setError('');
    setUpdatingId(id);
    try {
      const res = await fetch(apiUrl(`/api/v1/appointments/${id}/status`), {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          ...(targetStatus ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(targetStatus ? { body: JSON.stringify({ status: targetStatus }) } : {}),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update status');
      }

      const updated = data.appointment || data;
      setAppointments((prev) =>
        prev.map((appt) => (appt._id === updated._id ? { ...appt, ...updated } : appt))
      );
    } catch (err) {
      setError(err.message || 'Failed to update appointment status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAppointments = appointments.filter(
    (a) => statusFilter === 'All' || a.status === statusFilter
  );

  if (loading) {
    return <p>Loading patient appointments...</p>;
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
        <div>
          <h2 style={{ fontSize: '1.65rem', margin: 0 }}>Doctor Panel</h2>
          <p style={{ color: '#64748b', margin: '0.25rem 0 0' }}>
            Welcome, {user?.name || 'Doctor'} — manage all patient bookings and visit statuses.
          </p>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 500 }}>
          Status:
          <select
            aria-label="Filter appointments by status"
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
          {filteredAppointments.map((appt) => {
            const badgeColor = STATUS_COLORS[appt.status] || 'grey';
            const nextLabel = NEXT_ACTION_LABEL[appt.status];

            return (
              <div
                key={appt._id || appt.appointmentNo}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.55rem',
                  backgroundColor: '#ffffff',
                  boxShadow: '0 2px 8px rgba(10, 35, 81, 0.05)',
                  color: '#0f172a',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <strong>{appt.appointmentNo}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {appt.visitType === 'video' && (
                      <span
                        style={{
                          padding: '0.125rem 0.5rem',
                          borderRadius: '0.25rem',
                          backgroundColor: '#e0e7ff',
                          color: '#3730a3',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                        }}
                      >
                        VIDEO
                      </span>
                    )}
                    <span
                      style={{
                        padding: '0.2rem 0.65rem',
                        borderRadius: '9999px',
                        backgroundColor: badgeColor,
                        color: '#ffffff',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    >
                      {appt.status}
                    </span>
                  </div>
                </div>

                <div>Patient: {appt.patientId?.name || 'Patient'}</div>
                <div>Doctor: {appt.doctorId?.name || 'Doctor'}</div>
                <div>Date: {formatDateDDMMYYYY(appt.date)}</div>
                <div>Time Slot: {appt.timeSlot}</div>
                <div>Visit Type: {appt.visitType}</div>
                <div>Fee: ₹{appt.fee}</div>

                {(nextLabel || (appt.status !== 'completed' && appt.status !== 'cancelled')) && (
                  <div style={{ marginTop: '0.25rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {nextLabel && (
                      <button
                        type="button"
                        disabled={updatingId === appt._id}
                        onClick={() => handleAdvanceStatus(appt._id)}
                        style={{
                          padding: '0.45rem 0.9rem',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: '#0a2351',
                          color: '#ffffff',
                          fontWeight: 600,
                          cursor: updatingId === appt._id ? 'not-allowed' : 'pointer',
                          opacity: updatingId === appt._id ? 0.7 : 1,
                        }}
                      >
                        {updatingId === appt._id ? 'Updating...' : nextLabel}
                      </button>
                    )}

                    {appt.status !== 'completed' &&
                      appt.status !== 'cancelled' &&
                      appt.status !== 'in-consultation' && (
                        <button
                          type="button"
                          disabled={updatingId === appt._id}
                          onClick={() => handleAdvanceStatus(appt._id, 'completed')}
                          style={{
                            padding: '0.45rem 0.9rem',
                            borderRadius: '8px',
                            border: '1px solid #16a34a',
                            backgroundColor: '#16a34a',
                            color: '#ffffff',
                            fontWeight: 600,
                            cursor: updatingId === appt._id ? 'not-allowed' : 'pointer',
                            opacity: updatingId === appt._id ? 0.7 : 1,
                          }}
                        >
                          {updatingId === appt._id ? 'Updating...' : 'Mark Completed'}
                        </button>
                      )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
