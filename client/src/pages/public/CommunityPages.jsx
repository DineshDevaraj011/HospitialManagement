import { useEffect, useState } from 'react';
import api from '../../api/client';

function ContentList({ type, title, subtitle }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get(`/public/content?type=${type}`).then((r) => setItems(r.data)).catch(() => {});
  }, [type]);

  return (
    <div className="container section">
      <div className="section-header">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="grid-3">
        {items.map((item) => (
          <div key={item._id} className="card">
            {item.tag && <span className="badge" style={{ marginBottom: 10 }}>{item.tag}</span>}
            <h3>{item.title}</h3>
            {item.subtitle && (
              <p style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, marginBottom: 8 }}>
                {item.subtitle}
              </p>
            )}
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GalleryPage() {
  return <ContentList type="gallery" title="Hospital Gallery" subtitle="Inside our clinical suites, atrium, and patient care facilities." />;
}

export function NewsPage() {
  return <ContentList type="news" title="News & Health Tips" subtitle="Evidence-based health guides and hospital announcements." />;
}

export function TestimonialsPage() {
  return <ContentList type="testimonial" title="Patient Testimonials" subtitle="Verified stories and reviews from patients we have served." />;
}

export function CareersPage() {
  return <ContentList type="career" title="Careers at CarePulse" subtitle="Join our team of doctors, nurses, and allied health professionals." />;
}
