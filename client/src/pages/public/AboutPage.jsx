import { Award, Building2, Target } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container section">
      <div className="section-header">
        <h1>About CarePulse Medical Center</h1>
        <p>Delivering ethical, evidence-based, and patient-centered healthcare since 2004.</p>
      </div>

      <div className="grid-3">
        <div className="card">
          <Building2 size={28} color="var(--primary)" style={{ marginBottom: 12 }} />
          <h3>Our History</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            Founded as a 60-bed community clinic in 2004, CarePulse has grown into a 250-bed
            tertiary care hospital with 15+ clinical specialties and 24/7 trauma & critical care.
          </p>
        </div>

        <div className="card">
          <Target size={28} color="var(--primary)" style={{ marginBottom: 12 }} />
          <h3>Our Mission</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            To make high-precision diagnostics, compassionate medical expertise, and transparent
            digital health records accessible to every patient and family.
          </p>
        </div>

        <div className="card">
          <Award size={28} color="var(--primary)" style={{ marginBottom: 12 }} />
          <h3>Accreditations</h3>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            Accredited by NABH for Hospital & Healthcare Quality, NABL for Diagnostic
            Laboratories, and ISO 9001:2015 for Clinical Governance & Patient Safety.
          </p>
        </div>
      </div>
    </div>
  );
}
