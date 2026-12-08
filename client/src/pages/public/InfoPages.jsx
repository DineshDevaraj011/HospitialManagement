import { useEffect, useState } from 'react';
import api from '../../api/client';

export function FaqPage() {
  const [faqs, setFaqs] = useState([]);
  useEffect(() => {
    api.get('/public/content?type=faq').then((r) => setFaqs(r.data)).catch(() => {});
  }, []);

  return (
    <div className="container section">
      <div className="section-header">
        <h1>Frequently Asked Questions</h1>
        <p>Quick answers about appointments, lab reports, insurance, and visiting hours.</p>
      </div>
      <div style={{ display: 'grid', gap: 16 }}>
        {faqs.map((f) => (
          <div key={f._id} className="card">
            <h3 style={{ marginBottom: 6 }}>{f.title}</h3>
            <p style={{ color: 'var(--muted)' }}>{f.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container section">
      <div className="card">
        <h1 style={{ marginBottom: 14 }}>Privacy Policy</h1>
        <p style={{ color: 'var(--muted)' }}>
          CarePulse Medical Center protects your electronic health records (EHR), lab reports,
          and personal contact details using strict role-based access controls and encrypted
          storage. Medical records are accessible only to you and your authorized care team.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container section">
      <div className="card">
        <h1 style={{ marginBottom: 14 }}>Terms of Service</h1>
        <p style={{ color: 'var(--muted)' }}>
          Online appointment bookings are subject to specialist availability. For acute or
          life-threatening emergencies, please visit our 24/7 Emergency Department or dial 108
          immediately rather than booking a standard outpatient slot.
        </p>
      </div>
    </div>
  );
}
