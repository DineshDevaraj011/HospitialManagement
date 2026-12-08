import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Stethoscope, ShieldCheck, Ambulance, ArrowRight } from 'lucide-react';
import api from '../../api/client';

export default function HomePage() {
  const [stats, setStats] = useState({ doctors: 12, departments: 8, beds: 250, patientsServed: '45,000+' });
  const [services, setServices] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    api.get('/public/stats').then((r) => setStats(r.data)).catch(() => {});
    api.get('/public/content?type=service').then((r) => setServices(r.data.slice(0, 4))).catch(() => {});
    api.get('/public/departments').then((r) => setDepartments(r.data.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', marginBottom: 14 }}>
              24/7 Emergency & Multi-Specialty Care
            </span>
            <h1>Compassionate Healthcare, Backed by Clinical Excellence</h1>
            <p>
              Book appointments with board-certified specialists, access digital lab reports and prescriptions,
              and receive world-class inpatient & emergency care under one roof.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/patient/book" className="btn" style={{ background: '#fff', color: '#0f766e' }}>
                <CalendarCheck size={18} />
                Book Appointment
              </Link>
              <Link to="/doctors" className="btn btn-outline" style={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff' }}>
                Find a Doctor
              </Link>
              <Link to="/emergency" className="btn btn-danger">
                <Ambulance size={18} />
                Emergency: 108
              </Link>
            </div>
          </div>
          <div className="card" style={{ color: 'var(--text)' }}>
            <h3 style={{ marginBottom: 14 }}>Hospital at a Glance</h3>
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="stat-card">
                <div className="stat-value">{stats.doctors}+</div>
                <div className="stat-label">Specialist Doctors</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.departments}+</div>
                <div className="stat-label">Clinical Departments</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.beds}</div>
                <div className="stat-label">Inpatient & ICU Beds</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.patientsServed}</div>
                <div className="stat-label">Patients Treated</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2>Centers of Excellence</h2>
              <p>Specialized departments equipped with modern diagnostics and surgical suites.</p>
            </div>
            <Link to="/departments" className="btn btn-outline btn-sm">
              All Departments <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid-4">
            {departments.map((d) => (
              <div key={d._id} className="card">
                <Stethoscope size={24} color="var(--primary)" style={{ marginBottom: 10 }} />
                <h3 style={{ marginBottom: 6 }}>{d.name}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBottom: 12 }}>{d.description}</p>
                <span className="badge">{d.floor}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#f1f5f9' }}>
        <div className="container">
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2>Core Services & Facilities</h2>
              <p>Everything patients and families need for seamless treatment and recovery.</p>
            </div>
            <Link to="/services" className="btn btn-outline btn-sm">
              View All Services <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid-4">
            {services.map((s) => (
              <div key={s._id} className="card">
                <span className="badge" style={{ marginBottom: 10 }}>{s.tag || 'Facility'}</span>
                <h3 style={{ marginBottom: 6 }}>{s.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)', fontWeight: 700, marginBottom: 6 }}>
              <ShieldCheck size={20} /> Preventive Health Checkups
            </div>
            <h2>Annual Health Packages Starting at ₹2,499</h2>
            <p style={{ color: 'var(--muted)' }}>Heart checkups, full-body panels, and senior citizen wellness screenings.</p>
          </div>
          <Link to="/packages" className="btn btn-primary">Explore Health Packages</Link>
        </div>
      </section>
    </>
  );
}
