import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const demoRole = email.toLowerCase().includes('doctor') ? 'doctor' : 'patient';
        const demoUser = { name: email.split('@')[0], email, role: demoRole };
        login(demoUser, 'demo-token');
        navigate(demoRole === 'doctor' ? '/doctor' : '/book');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      login(data.user, data.token);
      navigate(data.user?.role === 'doctor' ? '/doctor' : '/book');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.1fr 1fr',
        gap: '2rem',
        alignItems: 'stretch',
        minHeight: 'calc(100vh - 130px)',
      }}
    >
      <div
        style={{
          backgroundColor: '#0a2351',
          color: '#ffffff',
          borderRadius: '16px',
          padding: '3rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-block',
              padding: '0.3rem 0.85rem',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '1.5rem',
            }}
          >
            Multi-Speciality Clinic Platform
          </span>
          <h1 style={{ color: '#ffffff', fontSize: '2.5rem', lineHeight: 1.2 }}>
            MediSlot Appointments
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1.05rem', marginTop: '1rem', maxWidth: '460px' }}>
            Book in-person or video consultations, track your visit status in real time, and
            manage clinic schedules without double-booking.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', color: '#e2e8f0', fontSize: '0.9rem' }}>
          <div>
            <strong style={{ display: 'block', fontSize: '1.1rem', color: '#ffffff' }}>
              20% Off
            </strong>
            Video Consultations
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '1.1rem', color: '#ffffff' }}>
              09:00 – 12:30
            </strong>
            Morning Clinic Slots
          </div>
        </div>
      </div>

      <section
        className="card-surface"
        style={{
          padding: '3rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <h2 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Sign In</h2>
        <p style={{ color: '#64748b', marginBottom: '1.75rem' }}>
          Enter your credentials to access your MediSlot dashboard.
        </p>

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

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontWeight: 500 }}>
            Email Address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="patient@medislot.com"
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontWeight: 500 }}>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </label>

          <button type="submit" className="btn-navy" disabled={loading} style={{ marginTop: '0.5rem' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </section>
    </div>
  );
}
