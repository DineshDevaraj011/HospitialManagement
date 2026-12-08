import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

export default function ForgotResetPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
      if (data.resetToken) setToken(data.resetToken);
    } catch (err) {
      setError(err.response?.data?.message || 'Error requesting reset');
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/auth/reset-password', { token, newPassword });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 480 }}>
      <div className="card">
        <h1 style={{ marginBottom: 8 }}>Forgot / Reset Password</h1>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleRequestToken} style={{ marginBottom: 24 }}>
          <div className="form-group">
            <label>1. Enter your registered email</label>
            <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-outline btn-sm">Generate Reset Token</button>
        </form>

        <form onSubmit={handleReset}>
          <div className="form-group">
            <label>2. Reset Token</label>
            <input className="form-control" required value={token} onChange={(e) => setToken(e.target.value)} />
          </div>
          <div className="form-group">
            <label>3. New Password</label>
            <input type="password" className="form-control" minLength={6} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: 12 }}>Reset Password</button>
        </form>

        <Link to="/login" style={{ fontSize: '0.88rem', color: 'var(--primary)' }}>Back to Login</Link>
      </div>
    </div>
  );
}
