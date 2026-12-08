import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    api.get(`/public/doctors/${id}`).then((r) => setDoctor(r.data)).catch(() => {});
  }, [id]);

  if (!doctor) {
    return <div className="container section"><p>Loading doctor profile...</p></div>;
  }

  return (
    <div className="container section">
      <div className="card" style={{ maxWidth: 820, margin: '0 auto' }}>
        <span className="badge" style={{ marginBottom: 10 }}>{doctor.department?.name}</span>
        <h1>{doctor.user?.name}</h1>
        <p style={{ color: 'var(--primary)', fontWeight: 600, marginBottom: 14 }}>
          {doctor.specialization} • {doctor.experienceYears} Years Experience
        </p>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>{doctor.bio}</p>

        <div className="grid-2" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Qualification</div>
            <strong>{doctor.qualification}</strong>
          </div>
          <div className="stat-card">
            <div className="stat-label">Consultation Fee</div>
            <strong>₹{doctor.fee}</strong>
          </div>
          <div className="stat-card">
            <div className="stat-label">OPD Timings</div>
            <strong>{doctor.timings}</strong>
          </div>
          <div className="stat-card">
            <div className="stat-label">Available Days</div>
            <strong>{doctor.availableDays?.join(', ')}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/patient/book" className="btn btn-primary">Book Appointment</Link>
          <Link to="/doctors" className="btn btn-outline">Back to Doctors</Link>
        </div>
      </div>
    </div>
  );
}
