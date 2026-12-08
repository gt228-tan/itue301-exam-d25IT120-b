import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkStyle = (path) => ({
    color: location.pathname === path ? '#ffffff' : '#cbd5e1',
    backgroundColor: location.pathname === path ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
    padding: '0.45rem 0.9rem',
    borderRadius: '9999px',
    textDecoration: 'none',
    fontWeight: location.pathname === path ? 600 : 500,
    fontSize: '0.925rem',
  });

  return (
    <nav
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.9rem 2.5rem',
        backgroundColor: '#0a2351',
        color: '#ffffff',
        boxShadow: '0 2px 10px rgba(10, 35, 81, 0.12)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Link
          to="/"
          style={{
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '1.25rem',
            letterSpacing: '-0.02em',
            textDecoration: 'none',
            marginRight: '0.75rem',
          }}
        >
          MediSlot
        </Link>

        {!token && (
          <Link to="/" style={linkStyle('/')}>
            Login
          </Link>
        )}

        {token && (
          <>
            {role !== 'doctor' && (
              <Link to="/book" style={linkStyle('/book')}>
                Book Appointment
              </Link>
            )}
            <Link to="/my-appointments" style={linkStyle('/my-appointments')}>
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link to="/doctor" style={linkStyle('/doctor')}>
                Doctor Panel
              </Link>
            )}
          </>
        )}
      </div>

      {token && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {(user?.name || user?.email || role) && (
            <span
              style={{
                fontSize: '0.875rem',
                color: '#e2e8f0',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                padding: '0.35rem 0.85rem',
                borderRadius: '9999px',
              }}
            >
              {user?.name || user?.email}
              {role ? ` (${role})` : ''}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '0.45rem 1rem',
              borderRadius: '9999px',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              backgroundColor: '#ffffff',
              color: '#0a2351',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.875rem',
            }}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
