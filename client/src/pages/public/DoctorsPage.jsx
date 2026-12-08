import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, IndianRupee, GraduationCap, Award, CalendarDays } from 'lucide-react';
import api from '../../api/client';

export default function DoctorsPage() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(searchParams.get('department') || '');

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data)).catch(() => { });
  }, []);

  useEffect(() => {
    const query = selectedDept ? `?department=${selectedDept}` : '';
    api.get(`/public/doctors${query}`).then((r) => setDoctors(r.data)).catch(() => { });
  }, [selectedDept]);

  return (
    <div className="container section">
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>Our Medical Specialists</h1>
          <p>Browse qualifications, consultation timings, and fees.</p>
        </div>
        <select
          className="form-control"
          style={{ maxWidth: 260 }}
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>
      </div>

      <div className="grid-3">
        {doctors.map((doc) => (
          <div key={doc._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="badge" style={{ marginBottom: 10 }}>{doc.department?.name}</span>
              <h3>{doc.user?.name}</h3>
              <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>
                {doc.specialization}
              </p>
              {doc.bio && (
                <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: 10 }}>
                  {doc.bio}
                </p>
              )}
              <div style={{ fontSize: '0.86rem', color: 'var(--muted)', display: 'grid', gap: 6, marginBottom: 16 }}>
                <div><GraduationCap size={14} style={{ display: 'inline', marginRight: 6 }} />{doc.qualification}</div>
                <div><Award size={14} style={{ display: 'inline', marginRight: 6 }} />{doc.experienceYears} Years Experience</div>
                <div><Clock size={14} style={{ display: 'inline', marginRight: 6 }} />{doc.timings}</div>
                {doc.availableDays?.length > 0 && (
                  <div><CalendarDays size={14} style={{ display: 'inline', marginRight: 6 }} />{doc.availableDays.join(', ')}</div>
                )}
                <div><IndianRupee size={14} style={{ display: 'inline', marginRight: 6 }} />Consultation Fee: ₹{doc.fee}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to={`/doctors/${doc._id}`} className="btn btn-outline btn-sm">Profile</Link>
              <Link to="/patient/book" className="btn btn-primary btn-sm">Book Slot</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
