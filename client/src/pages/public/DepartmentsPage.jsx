import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, Brain, Baby, Bone, ShieldCheck, Phone, CalendarPlus, Stethoscope, Search } from 'lucide-react';
import api from '../../api/client';

const SPECIALIZED_HIGHLIGHTS = [
  {
    icon: HeartPulse,
    title: '24/7 Cardiac & Cath Lab',
    detail: 'Emergency angioplasty, 2D Echo, pacemaker implantation, and dedicated CCU.',
  },
  {
    icon: Brain,
    title: 'Acute Stroke & Neuro Unit',
    detail: 'Rapid thrombolysis protocol, video EEG monitoring, and neuro-rehabilitation.',
  },
  {
    icon: Baby,
    title: 'Level-III NICU & Pediatrics',
    detail: 'Round-the-clock neonatology, immunization clinics, and child development care.',
  },
  {
    icon: Bone,
    title: 'Robotic Joint & Spine Care',
    detail: 'Minimally invasive arthroscopy, total knee/hip replacement, and sports physio.',
  },
];

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data)).catch(() => {});
  }, []);

  const filtered = departments.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name?.toLowerCase().includes(q) ||
      d.description?.toLowerCase().includes(q) ||
      d.services?.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="container section">
      <div className="section-header dept-header-row">
        <div>
          <span className="badge" style={{ marginBottom: 8 }}>Centers of Excellence</span>
          <h1>Departments & Specialized Care</h1>
          <p>
            Explore our clinical departments, specialized procedures, and multidisciplinary care teams.
          </p>
        </div>
        <div className="dept-search-box">
          <Search size={16} color="var(--muted)" />
          <input
            type="text"
            placeholder="Search specialty or procedure..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        {SPECIALIZED_HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card dept-highlight-card">
              <div className="dept-icon-pill">
                <Icon size={20} />
              </div>
              <h3 style={{ fontSize: '0.98rem', marginBottom: 4 }}>{item.title}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{item.detail}</p>
            </div>
          );
        })}
      </div>

      <div className="grid-2">
        {filtered.map((dept) => (
          <div key={dept._id} className="card dept-card">
            <div>
              <div className="dept-card-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="dept-icon-pill">
                    <Stethoscope size={18} />
                  </div>
                  <h2 style={{ fontSize: '1.22rem' }}>{dept.name}</h2>
                </div>
                <span className="badge">{dept.floor}</span>
              </div>

              <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginBottom: 12 }}>
                {dept.description}
              </p>

              <div className="dept-meta-row">
                {dept.phoneExt && (
                  <span>
                    <Phone size={13} /> OPD Ext: {dept.phoneExt}
                  </span>
                )}
                <span>
                  <ShieldCheck size={13} /> NABH Protocol Care
                </span>
              </div>

              {dept.services?.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div className="dept-proc-label">Specialized Procedures & Clinics</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {dept.services.map((srv) => (
                      <span key={srv} className="dept-proc-chip">
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="dept-card-actions">
              <Link to={`/doctors?department=${dept._id}`} className="btn btn-outline btn-sm">
                View Doctors
              </Link>
              <Link to="/patient/book" className="btn btn-primary btn-sm">
                <CalendarPlus size={14} /> Book Appointment
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
