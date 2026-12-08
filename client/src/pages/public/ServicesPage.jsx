import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Clock, ShieldCheck, PhoneCall } from 'lucide-react';
import api from '../../api/client';

export default function ServicesPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/public/content?type=service').then((r) => setItems(r.data)).catch(() => {});
  }, []);

  return (
    <div className="container section">
      <div className="section-header">
        <span className="badge" style={{ marginBottom: 8 }}>Hospital Infrastructure</span>
        <h1>Services & Facilities</h1>
        <p>24/7 critical care, diagnostics, modular operating theatres, pharmacy, and patient support.</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Clock size={22} color="var(--primary)" />
          <div>
            <strong>Round-the-Clock Care</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>ICU, Pharmacy & Emergency open 24/7</div>
          </div>
        </div>
        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ShieldCheck size={22} color="var(--primary)" />
          <div>
            <strong>NABH & NABL Certified</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Strict clinical & lab quality standards</div>
          </div>
        </div>
        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <PhoneCall size={22} color="var(--primary)" />
          <div>
            <strong>Rapid Ambulance Dispatch</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>GPS-enabled ALS fleet on 108</div>
          </div>
        </div>
      </div>

      <div className="grid-3">
        {items.map((item) => (
          <div key={item._id} className="card dept-highlight-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div className="dept-icon-pill" style={{ marginBottom: 0 }}>
                  <Building2 size={18} />
                </div>
                <span className="badge">{item.tag || item.subtitle}</span>
              </div>
              <h3 style={{ marginBottom: 4 }}>{item.title}</h3>
              {item.subtitle && (
                <p style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600, marginBottom: 8 }}>
                  {item.subtitle}
                </p>
              )}
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h3>Need Assistance or Inpatient Admission Info?</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Contact our 24/7 hospital helpdesk or book an outpatient consultation.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/contact" className="btn btn-outline btn-sm">Contact Helpdesk</Link>
          <Link to="/patient/book" className="btn btn-primary btn-sm">Book Appointment</Link>
        </div>
      </div>
    </div>
  );
}
