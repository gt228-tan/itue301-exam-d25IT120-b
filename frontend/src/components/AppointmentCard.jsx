const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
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

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <div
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
        <strong>{appointmentNo}</strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {visitType === 'video' && (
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
            {status}
          </span>
        </div>
      </div>

      <div>Doctor: {doctorName}</div>
      <div>Date: {formatDateDDMMYYYY(date)}</div>
      <div>Time Slot: {timeSlot}</div>
      <div>Visit Type: {visitType}</div>
      <div>Fee: ₹{fee}</div>

      {status === 'booked' && onCancel && (
        <div style={{ marginTop: '0.25rem' }}>
          <button
            type="button"
            onClick={() => onCancel(appointmentNo)}
            style={{
              padding: '0.375rem 0.75rem',
              borderRadius: '0.375rem',
              border: 'none',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
