import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(email, password);
      const dest = user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/patient';
      navigate(dest);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 460 }}>
      <div className="card">
        <h1 style={{ marginBottom: 6 }}>Sign In</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Access your Patient, Doctor, or Admin portal.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-control" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: 12 }}>
            Sign In
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--primary)' }}>
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/register">Create patient account</Link>
        </div>

        <div style={{ marginTop: 20, padding: 12, background: '#f1f5f9', borderRadius: 8, fontSize: '0.82rem', color: 'var(--muted)' }}>
          <strong>Demo Accounts (password: password123):</strong>
          <div>Patient: patient@carepulse.org</div>
          <div>Doctor: doctor@carepulse.org</div>
          <div>Admin: admin@carepulse.org</div>
        </div>
      </div>
    </div>
  );
}
