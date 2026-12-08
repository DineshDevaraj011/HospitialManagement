import { Ambulance, PhoneCall, MapPin, ShieldAlert } from 'lucide-react';

export default function EmergencyPage() {
  return (
    <div className="container section">
      <div className="card" style={{ background: '#fef2f2', borderColor: '#fecaca', marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#dc2626', marginBottom: 10 }}>
          <ShieldAlert size={28} />
          <h1>24/7 Emergency & Trauma Care</h1>
        </div>
        <p style={{ color: '#7f1d1d', fontSize: '1.05rem', marginBottom: 20 }}>
          Immediate triage for cardiac emergencies, stroke, road trauma, and pediatric emergencies.
        </p>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <a href="tel:108" className="btn btn-danger">
            <Ambulance size={18} /> Dispatch Ambulance: 108
          </a>
          <a href="tel:+15559110000" className="btn btn-outline" style={{ borderColor: '#dc2626', color: '#dc2626' }}>
            <PhoneCall size={18} /> Emergency Desk: +1 (555) 911-0000
          </a>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <h3>ALS Ambulance Fleet</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            GPS-tracked Advanced Life Support ambulances equipped with defibrillators, ventilators, and paramedics.
          </p>
        </div>
        <div className="card">
          <h3>Stroke & Cardiac Cath Lab</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            Door-to-balloon time under 45 minutes with 24/7 interventional cardiologists on call.
          </p>
        </div>
        <div className="card">
          <h3><MapPin size={18} style={{ display: 'inline', marginRight: 6 }} />Emergency Gate</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            Gate 1 (North Driveway), 100 Medical Center Blvd, Springfield. Dedicated ambulance bay.
          </p>
        </div>
      </div>
    </div>
  );
}
