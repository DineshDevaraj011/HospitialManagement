import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Home, Stethoscope } from 'lucide-react';
import api from '../../api/client';

export default function PackagesPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/public/content?type=package').then((r) => setItems(r.data)).catch(() => {});
  }, []);

  return (
    <div className="container section">
      <div className="section-header">
        <span className="badge" style={{ marginBottom: 8 }}>Preventive Healthcare</span>
        <h1>Health Packages & Preventive Checkups</h1>
        <p>Curated annual screening packages for individuals, women, children, and senior citizens.</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Home size={22} color="var(--primary)" />
          <div>
            <strong>Free Home Collection</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Trained phlebotomists at your doorstep</div>
          </div>
        </div>
        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <FileText size={22} color="var(--primary)" />
          <div>
            <strong>Same-Day Digital Reports</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Viewable inside your Patient Portal</div>
          </div>
        </div>
        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Stethoscope size={22} color="var(--primary)" />
          <div>
            <strong>Doctor Review Included</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Post-report specialist consultation</div>
          </div>
        </div>
      </div>

      <div className="grid-3">
        {items.map((pkg) => (
          <div key={pkg._id} className="card dept-card" style={{ borderLeft: 'none', borderTop: '4px solid var(--primary)' }}>
            <div>
              <span className="badge" style={{ marginBottom: 10 }}>{pkg.tag || pkg.subtitle}</span>
              <h3 style={{ marginBottom: 4 }}>{pkg.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, marginBottom: 10 }}>
                <CheckCircle2 size={14} style={{ display: 'inline', marginRight: 5 }} />
                {pkg.subtitle}
              </p>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: 18 }}>{pkg.description}</p>
            </div>
            <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 12 }}>
                ₹{pkg.price}
              </div>
              <Link to="/patient/book" className="btn btn-primary" style={{ width: '100%' }}>
                Book Checkup
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
