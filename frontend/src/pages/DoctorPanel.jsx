import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { user } = useAuth();

  return (
    <section style={{ width: '100%' }}>
      <h2 style={{ fontSize: '1.65rem', marginBottom: '1.25rem' }}>Doctor Panel</h2>
      <div className="card-surface">
        <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>
          Welcome, {user?.name || 'Doctor'}
        </h3>
        <p style={{ color: '#64748b', marginBottom: '0.75rem' }}>
          Status updates placeholder: manage patient check-ins, active consultations, and completed visits here.
        </p>
      </div>
    </section>
  );
}
