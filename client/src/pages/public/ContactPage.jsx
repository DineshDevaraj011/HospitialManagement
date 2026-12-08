import { useState } from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import api from '../../api/client';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/public/contact', form);
      setStatus({ type: 'success', text: data.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Failed to send inquiry' });
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <h1>Contact Us</h1>
        <p>Reach out for appointments, billing queries, or general assistance.</p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Send a Message</h3>
          {status.text && (
            <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}>
              {status.text}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input className="form-control" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea rows="4" className="form-control" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">Submit Inquiry</button>
          </form>
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Hospital Directory</h3>
            <div style={{ display: 'grid', gap: 10, color: 'var(--muted)' }}>
              <div><Phone size={16} style={{ display: 'inline', marginRight: 8 }} />Reception: +1 (555) 100-2000</div>
              <div><Mail size={16} style={{ display: 'inline', marginRight: 8 }} />care@carepulse.org</div>
              <div><MapPin size={16} style={{ display: 'inline', marginRight: 8 }} />100 Medical Center Blvd, Springfield</div>
            </div>
          </div>
          <div className="card" style={{ minHeight: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
            <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
              <MapPin size={32} color="var(--primary)" />
              <p style={{ marginTop: 8, fontWeight: 600 }}>CarePulse Medical Center Campus Map</p>
              <p style={{ fontSize: '0.85rem' }}>100 Medical Center Blvd • Free Patient Parking Available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
