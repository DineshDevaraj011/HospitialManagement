import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, Receipt, FileEdit, BedDouble, Pill, FlaskConical, UserCheck } from 'lucide-react';
import api from '../../api/client';

const PIE_COLORS = ['#0f766e', '#0284c7', '#d97706', '#dc2626', '#7c3aed', '#16a34a'];

function PieChart({ title, items, valuePrefix = '' }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="card">
      <h3 style={{ marginBottom: 16 }}>{title}</h3>
      {total === 0 ? (
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>No data available yet.</p>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <svg width="150" height="150" viewBox="0 0 150 150">
            <g transform="rotate(-90 75 75)">
              {items.map((item, idx) => {
                const slice = (item.value / total) * circumference;
                const dashArray = `${slice} ${circumference - slice}`;
                const dashOffset = -offset;
                offset += slice;
                return (
                  <circle
                    key={item.label}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="transparent"
                    stroke={PIE_COLORS[idx % PIE_COLORS.length]}
                    strokeWidth="24"
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                  />
                );
              })}
            </g>
            <text x="75" y="72" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--text)">
              {valuePrefix}{total}
            </text>
            <text x="75" y="88" textAnchor="middle" fontSize="10" fill="var(--muted)">
              Total
            </text>
          </svg>

          <div style={{ display: 'grid', gap: 8, flex: 1, minWidth: 140 }}>
            {items.map((item, idx) => {
              const pct = Math.round((item.value / total) * 100);
              return (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: PIE_COLORS[idx % PIE_COLORS.length], display: 'inline-block' }} />
                    <span>{item.label}</span>
                  </div>
                  <strong>{valuePrefix}{item.value} ({pct}%)</strong>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminOverview() {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get('/admin/overview').then((r) => setData(r.data)).catch(() => { });
  }, []);

  if (!data) return <p>Loading analytics...</p>;
  const { totals, apptsByStatus, doctorsByDept = [] } = data;

  const apptPie = apptsByStatus.map((item) => ({ label: item._id, value: item.count }));
  const deptPie = doctorsByDept.map((item) => ({ label: item._id, value: item.count }));
  const revenuePie = [
    { label: 'Collected', value: totals.totalRevenue },
    { label: 'Pending', value: totals.pendingRevenue },
  ];

  return (
    <div>
      <h1 style={{ marginBottom: 6 }}>Admin Dashboard</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Hospital-wide totals, revenue, and operational metrics.</p>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card"><div className="stat-value">{totals.patients}</div><div className="stat-label">Registered Patients</div></div>
        <div className="stat-card"><div className="stat-value">{totals.doctors}</div><div className="stat-label">Active Doctors</div></div>
        <div className="stat-card"><div className="stat-value">{totals.appointments}</div><div className="stat-label">Total Appointments</div></div>
        <div className="stat-card"><div className="stat-value">₹{totals.totalRevenue}</div><div className="stat-label">Collected Revenue</div></div>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <PieChart title="Appointments by Status" items={apptPie} />
        <PieChart title="Doctors by Department" items={deptPie} />
        <PieChart title="Revenue Breakdown" items={revenuePie} valuePrefix="₹" />
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Hospital Capacity & Alerts</h3>
        <div className="grid-3">
          <div><strong>Bed Occupancy:</strong> {totals.occupiedBeds} / {totals.totalBeds} Beds Occupied</div>
          <div><strong>Pending Billing:</strong> ₹{totals.pendingRevenue}</div>
          <div><strong>Low-Stock Pharmacy SKUs:</strong> {totals.pharmacyLow}</div>
        </div>
      </div>
    </div>
  );
}

function ManagePeople() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [deptName, setDeptName] = useState('');
  const [docForm, setDocForm] = useState({
    name: '',
    email: '',
    password: 'password123',
    phone: '',
    departmentId: '',
    qualification: '',
    specialization: '',
    experienceYears: 5,
    fee: 600,
    timings: '09:00 AM - 05:00 PM',
  });
  const [docMsg, setDocMsg] = useState({ type: '', text: '' });

  const load = () => {
    api.get('/public/doctors').then((r) => setDoctors(r.data)).catch(() => { });
    api.get('/public/departments').then((r) => setDepartments(r.data)).catch(() => { });
    api.get('/admin/patients').then((r) => setPatients(r.data)).catch(() => { });
  };
  useEffect(() => { load(); }, []);

  const addDepartment = async (e) => {
    e.preventDefault();
    await api.post('/admin/departments', { name: deptName, description: `${deptName} clinical services.` });
    setDeptName('');
    load();
  };

  const addDoctor = async (e) => {
    e.preventDefault();
    setDocMsg({ type: '', text: '' });
    try {
      await api.post('/admin/doctors', docForm);
      setDocMsg({ type: 'success', text: `Doctor ${docForm.name} created successfully!` });
      setDocForm({
        name: '',
        email: '',
        password: 'password123',
        phone: '',
        departmentId: '',
        qualification: '',
        specialization: '',
        experienceYears: 5,
        fee: 600,
        timings: '09:00 AM - 05:00 PM',
      });
      load();
    } catch (err) {
      setDocMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create doctor' });
    }
  };

  return (
    <div style={{ display: 'grid', gap: 28 }}>
      <div className="card">
        <h2 style={{ marginBottom: 12 }}>Departments ({departments.length})</h2>
        <form onSubmit={addDepartment} style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <input className="form-control" placeholder="New Department Name" required value={deptName} onChange={(e) => setDeptName(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm">Add</button>
        </form>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {departments.map((d) => <span key={d._id} className="badge">{d.name}</span>)}
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 14 }}>Create New Doctor</h2>
        {docMsg.text && (
          <div className={`alert ${docMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>{docMsg.text}</div>
        )}
        <form onSubmit={addDoctor}>
          <div className="grid-3" style={{ gap: 12 }}>
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-control" placeholder="Dr. Priya Nair" required value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="form-control" placeholder="priya@carepulse.org" required value={docForm.email} onChange={(e) => setDocForm({ ...docForm, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" className="form-control" required value={docForm.password} onChange={(e) => setDocForm({ ...docForm, password: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Department</label>
              <select className="form-control" required value={docForm.departmentId} onChange={(e) => setDocForm({ ...docForm, departmentId: e.target.value })}>
                <option value="">-- Select Department --</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Qualification</label>
              <input className="form-control" placeholder="MD, DM" required value={docForm.qualification} onChange={(e) => setDocForm({ ...docForm, qualification: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Specialization</label>
              <input className="form-control" placeholder="Senior Cardiologist" required value={docForm.specialization} onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-control" placeholder="+1 555-300-1005" value={docForm.phone} onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Experience (Years)</label>
              <input type="number" className="form-control" min="0" value={docForm.experienceYears} onChange={(e) => setDocForm({ ...docForm, experienceYears: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Consultation Fee (₹)</label>
              <input type="number" className="form-control" min="0" required value={docForm.fee} onChange={(e) => setDocForm({ ...docForm, fee: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>OPD Timings</label>
            <input className="form-control" value={docForm.timings} onChange={(e) => setDocForm({ ...docForm, timings: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Create Doctor</button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 12 }}>Doctors ({doctors.length})</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Department</th><th>Qualification</th><th>Timings</th><th>Fee</th></tr></thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d._id}><td>{d.user?.name}</td><td>{d.department?.name}</td><td>{d.qualification}</td><td>{d.timings}</td><td>₹{d.fee}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 12 }}>Patients ({patients.length})</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Blood Group</th></tr></thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p._id}><td>{p.name}</td><td>{p.email}</td><td>{p.phone}</td><td>{p.bloodGroup || '-'}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function isSlotReached(dateStr, slotStr) {
  const [year, month, day] = (dateStr || '').split('-').map(Number);
  if (!year || !month || !day) return false;
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((slotStr || '').trim());
  if (!match) return false;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return new Date(year, month - 1, day, hours, minutes, 0, 0) <= new Date();
}

function AllAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const load = () => api.get('/admin/appointments').then((r) => setAppointments(r.data)).catch(() => { });

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  const getAttendanceBadge = (a) => {
    if (a.attendance === 'Attended') return <span className="badge badge-success">Attended</span>;
    if (a.attendance === 'Not Attended') return <span className="badge badge-danger">Not Attended</span>;
    if (a.status !== 'Cancelled' && (a.status === 'Completed' || isSlotReached(a.date, a.slot))) {
      return <span className="badge badge-danger">Not Attended</span>;
    }
    return <span className="badge badge-warning">Pending</span>;
  };

  const todayStr = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];

  const filtered = selectedDate
    ? appointments.filter((a) => a.date === selectedDate)
    : appointments;

  const groupedByDate = filtered.reduce((acc, appt) => {
    const key = appt.date || 'Unscheduled';
    if (!acc[key]) acc[key] = [];
    acc[key].push(appt);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>All Hospital Appointments</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Date-wise schedule, status, and patient attendance.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="date"
            className="form-control"
            style={{ width: 'auto' }}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDate(todayStr)}>
            Today
          </button>
          {selectedDate && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelectedDate('')}>
              All Dates
            </button>
          )}
        </div>
      </div>

      {sortedDates.length === 0 ? (
        <div className="card">
          <p style={{ color: 'var(--muted)' }}>No appointments found for the selected date.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {sortedDates.map((dateKey) => (
            <div key={dateKey} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={18} color="var(--primary)" />
                  {dateKey === todayStr ? `${dateKey} (Today)` : dateKey}
                </h3>
                <span className="badge">{groupedByDate[dateKey].length} Appointments</span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Slot</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedByDate[dateKey].map((a) => (
                      <tr key={a._id}>
                        <td><strong>{a.slot}</strong></td>
                        <td>{a.patient?.name}</td>
                        <td>{a.doctor?.user?.name}</td>
                        <td>{a.department?.name}</td>
                        <td><span className="badge">{a.status}</span></td>
                        <td>{getAttendanceBadge(a)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BillingReports() {
  const [bills, setBills] = useState([]);
  useEffect(() => {
    api.get('/admin/bills').then((r) => setBills(r.data)).catch(() => { });
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Billing & Financial Reports</h1>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Invoice</th><th>Patient</th><th>Amount</th><th>Status</th><th>Method</th></tr></thead>
          <tbody>
            {bills.map((b) => (
              <tr key={b._id}>
                <td>{b.invoiceNumber}</td>
                <td>{b.patient?.name}</td>
                <td>₹{b.totalAmount}</td>
                <td><span className={`badge ${b.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{b.status}</span></td>
                <td>{b.paymentMethod || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ManageContent() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ type: 'news', title: '', subtitle: '', description: '', tag: '' });

  const load = () => api.get('/public/content').then((r) => setItems(r.data)).catch(() => { });
  useEffect(() => { load(); }, []);

  const addContent = async (e) => {
    e.preventDefault();
    await api.post('/admin/content', form);
    setForm({ type: 'news', title: '', subtitle: '', description: '', tag: '' });
    load();
  };

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Manage Website Content (News, Services, Packages)</h1>
      <form onSubmit={addContent} className="card" style={{ marginBottom: 24 }}>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="form-group">
            <label>Type</label>
            <select className="form-control" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="news">News / Health Tip</option>
              <option value="service">Service / Facility</option>
              <option value="package">Health Package</option>
              <option value="career">Career Opening</option>
            </select>
          </div>
          <div className="form-group"><label>Title</label><input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        </div>
        <div className="form-group"><label>Description</label><textarea rows="2" className="form-control" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <button type="submit" className="btn btn-primary btn-sm">Publish Content</button>
      </form>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Type</th><th>Title</th><th>Description</th></tr></thead>
          <tbody>
            {items.map((i) => <tr key={i._id}><td><span className="badge">{i.type}</span></td><td>{i.title}</td><td>{i.description}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InpatientBeds() {
  const [data, setData] = useState({ beds: [], admissions: [] });
  const load = () => api.get('/admin/beds').then((r) => setData(r.data)).catch(() => { });
  useEffect(() => { load(); }, []);

  const discharge = async (id) => {
    await api.patch(`/admin/admissions/${id}/discharge`, { dischargeSummary: 'Recovered and discharged in stable condition.' });
    load();
  };

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1 style={{ marginBottom: 14 }}>Inpatient: Bed & Ward Management</h1>
        <div className="grid-4">
          {data.beds.map((b) => (
            <div key={b._id} className="card">
              <strong>{b.bedNumber} ({b.type})</strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{b.wardName} • ₹{b.dailyRate}/day</div>
              <span className={`badge ${b.status === 'Available' ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: 8 }}>{b.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 style={{ marginBottom: 12 }}>Admissions & Discharge Summary</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Bed</th><th>Admitted</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {data.admissions.map((adm) => (
                <tr key={adm._id}>
                  <td>{adm.patient?.name}</td>
                  <td>{adm.bed?.bedNumber}</td>
                  <td>{adm.admissionDate}</td>
                  <td>{adm.reason}</td>
                  <td><span className="badge">{adm.status}</span></td>
                  <td>
                    {adm.status === 'Admitted' && (
                      <button className="btn btn-outline btn-sm" onClick={() => discharge(adm._id)}>Discharge</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PharmacyInventory() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/admin/pharmacy').then((r) => setItems(r.data)).catch(() => { });
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Pharmacy & Inventory</h1>
      <div className="table-wrap">
        <table>
          <thead><tr><th>SKU</th><th>Medicine</th><th>Category</th><th>Stock</th><th>Unit Price</th><th>Expiry</th></tr></thead>
          <tbody>
            {items.map((m) => (
              <tr key={m._id}><td>{m.sku}</td><td>{m.name}</td><td>{m.category}</td><td>{m.stock}</td><td>₹{m.unitPrice}</td><td>{m.expiryDate}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LabManagement() {
  const [labs, setLabs] = useState([]);
  useEffect(() => {
    api.get('/admin/labs').then((r) => setLabs(r.data)).catch(() => { });
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Lab Management</h1>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Patient</th><th>Test</th><th>Category</th><th>Result</th><th>Status</th></tr></thead>
          <tbody>
            {labs.map((l) => (
              <tr key={l._id}><td>{l.reportDate}</td><td>{l.patient?.name}</td><td>{l.testName}</td><td>{l.category}</td><td>{l.resultValue || 'Pending'}</td><td><span className="badge">{l.status}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StaffManagement() {
  const [staff, setStaff] = useState([]);
  useEffect(() => {
    api.get('/admin/staff').then((r) => setStaff(r.data)).catch(() => { });
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Staff & Nurse Management</h1>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Shift</th><th>Phone</th><th>Status</th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s._id}><td>{s.name}</td><td>{s.role}</td><td>{s.department}</td><td>{s.shift}</td><td>{s.phone}</td><td><span className="badge badge-success">{s.status}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminPortal() {
  return (
    <div className="portal-layout">
      <aside className="portal-sidebar">
        <h3>Admin Panel</h3>
        <NavLink to="/admin" end className="sidebar-link"><LayoutDashboard size={16} /> Dashboard</NavLink>
        <NavLink to="/admin/people" className="sidebar-link"><Users size={16} /> Doctors, Depts & Patients</NavLink>
        <NavLink to="/admin/appointments" className="sidebar-link"><Calendar size={16} /> All Appointments</NavLink>
        <NavLink to="/admin/billing" className="sidebar-link"><Receipt size={16} /> Billing & Reports</NavLink>
        <NavLink to="/admin/content" className="sidebar-link"><FileEdit size={16} /> Website Content</NavLink>
        <h3 style={{ marginTop: 14 }}>Hospital Modules</h3>
        <NavLink to="/admin/inpatient" className="sidebar-link"><BedDouble size={16} /> Inpatient & Beds</NavLink>
        <NavLink to="/admin/pharmacy" className="sidebar-link"><Pill size={16} /> Pharmacy Inventory</NavLink>
        <NavLink to="/admin/labs" className="sidebar-link"><FlaskConical size={16} /> Lab Management</NavLink>
        <NavLink to="/admin/staff" className="sidebar-link"><UserCheck size={16} /> Staff & Nurses</NavLink>
      </aside>
      <main className="portal-main">
        <Routes>
          <Route index element={<AdminOverview />} />
          <Route path="people" element={<ManagePeople />} />
          <Route path="appointments" element={<AllAppointments />} />
          <Route path="billing" element={<BillingReports />} />
          <Route path="content" element={<ManageContent />} />
          <Route path="inpatient" element={<InpatientBeds />} />
          <Route path="pharmacy" element={<PharmacyInventory />} />
          <Route path="labs" element={<LabManagement />} />
          <Route path="staff" element={<StaffManagement />} />
        </Routes>
      </main>
    </div>
  );
}
