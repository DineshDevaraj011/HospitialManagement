import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { Calendar, CalendarPlus, FileText, FlaskConical, CreditCard, UserCog } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);

  useEffect(() => {
    api.get('/appointments/my').then((r) => setAppointments(r.data)).catch(() => { });
    api.get('/clinical/bills/my').then((r) => setBills(r.data)).catch(() => { });
  }, []);

  const upcoming = appointments.filter((a) => a.status === 'Scheduled' || a.status === 'Rescheduled');
  const unpaid = bills.filter((b) => b.status === 'Unpaid').reduce((s, b) => s + b.totalAmount, 0);

  return (
    <div>
      <h1 style={{ marginBottom: 6 }}>Welcome back, {user?.name}</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Your upcoming appointments and health summary.</p>

      <div className="grid-3" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-value">{upcoming.length}</div>
          <div className="stat-label">Upcoming Appointments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{appointments.length}</div>
          <div className="stat-label">Total Visits</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{unpaid}</div>
          <div className="stat-label">Pending Bills</div>
        </div>
      </div>

      <h3 style={{ marginBottom: 12 }}>Upcoming Appointments</h3>
      {upcoming.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
          <CalendarPlus size={36} color="var(--primary)" style={{ marginBottom: 12 }} />
          <h3 style={{ marginBottom: 6 }}>No Appointments Booked</h3>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            Please book your appointment to consult with our specialists.
          </p>
          <Link to="/patient/book" className="btn btn-primary">
            <CalendarPlus size={16} /> Book Appointment
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Slot</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map((a) => (
                <tr key={a._id}>
                  <td>{a.date}</td>
                  <td>{a.slot}</td>
                  <td>{a.doctor?.user?.name}</td>
                  <td>{a.department?.name}</td>
                  <td><span className="badge badge-success">{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function getLocalToday() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
}

function isPastSlot(dateStr, slotStr) {
  const [year, month, day] = (dateStr || '').split('-').map(Number);
  if (!year || !month || !day) return false;
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((slotStr || '').trim());
  if (!match) return false;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return new Date(year, month - 1, day, hours, minutes, 0, 0) < new Date();
}

function BookAppointment() {
  const today = getLocalToday();
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [patientBookedSlots, setPatientBookedSlots] = useState([]);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data)).catch(() => { });
  }, []);

  useEffect(() => {
    if (!departmentId) {
      setDoctors([]);
      setDoctorId('');
      return;
    }
    api.get(`/public/doctors?department=${departmentId}`).then((r) => setDoctors(r.data)).catch(() => { });
  }, [departmentId]);

  const loadSlots = () => {
    if (!doctorId || !date) {
      setBookedSlots([]);
      setPatientBookedSlots([]);
      return;
    }
    Promise.all([
      api.get(`/appointments/slots?doctorId=${doctorId}&date=${date}`),
      api.get('/appointments/my'),
    ])
      .then(([slotsRes, myRes]) => {
        setBookedSlots(slotsRes.data.bookedSlots || []);
        const fromSlotsApi = slotsRes.data.patientBookedSlots || [];
        const fromMyAppts = (myRes.data || [])
          .filter((a) => a.date === date && (a.status === 'Scheduled' || a.status === 'Rescheduled'))
          .map((a) => a.slot);
        setPatientBookedSlots(Array.from(new Set([...fromSlotsApi, ...fromMyAppts])));
      })
      .catch(() => { });
  };

  useEffect(() => {
    setSlot('');
    loadSlots();
  }, [doctorId, date]);

  const selectedDoc = doctors.find((d) => d._id === doctorId);

  const handleBook = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (patientBookedSlots.includes(slot)) {
      setMsg({
        type: 'error',
        text: `You already have an appointment booked at ${slot} on ${date}. One patient cannot book two appointments at the same time.`,
      });
      return;
    }
    try {
      await api.post('/appointments', { departmentId, doctorId, date, slot, reason });
      setMsg({ type: 'success', text: 'Appointment booked successfully! Consultation invoice generated.' });
      setSlot('');
      setReason('');
      loadSlots();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Booking failed' });
      loadSlots();
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ marginBottom: 6 }}>Book Appointment</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Select department → doctor → date → time slot.</p>
      {msg.text && <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-error'}`}>{msg.text}</div>}

      <form onSubmit={handleBook} className="card">
        <div className="form-group">
          <label>1. Select Department</label>
          <select
            className="form-control"
            required
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setDoctorId('');
              setSlot('');
            }}
          >
            <option value="">-- Choose Department --</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>2. Select Doctor</label>
          <select className="form-control" required value={doctorId} onChange={(e) => setDoctorId(e.target.value)} disabled={!departmentId}>
            <option value="">-- Choose Doctor --</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>{d.user?.name} ({d.specialization}) — ₹{d.fee}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>3. Select Date</label>
          <input
            type="date"
            className="form-control"
            min={today}
            required
            value={date}
            onChange={(e) => setDate(e.target.value < today ? today : e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>4. Select Time Slot</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(selectedDoc?.slots || ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM', '06:30 PM']).map((s) => {
              const isBooked = bookedSlots.includes(s);
              const isPatientConflict = !isBooked && patientBookedSlots.includes(s);
              const isPast = isPastSlot(date, s);
              const disabled = isBooked || isPast;
              return (
                <button
                  type="button"
                  key={s}
                  disabled={disabled}
                  className={`btn btn-sm ${slot === s ? 'btn-primary' : 'btn-outline'}`}
                  style={
                    disabled || isPatientConflict
                      ? { opacity: 0.55, cursor: 'not-allowed', borderColor: isPatientConflict ? 'var(--danger)' : undefined, color: isPatientConflict ? 'var(--danger)' : undefined }
                      : undefined
                  }
                  onClick={() => {
                    if (isPatientConflict) {
                      setSlot('');
                      setMsg({
                        type: 'error',
                        text: `You already have an appointment booked at ${s} on ${date}. You cannot book two appointments at the same time.`,
                      });
                      return;
                    }
                    setMsg({ type: '', text: '' });
                    setSlot(s);
                  }}
                >
                  {isBooked ? `${s} (Booked)` : isPatientConflict ? `${s} (Already Booked by You)` : isPast ? `${s} (Past)` : s}
                </button>
              );
            })}
          </div>
        </div>

        <div className="form-group">
          <label>Reason for Visit</label>
          <input className="form-control" placeholder="e.g. Routine checkup" value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>

        <button type="submit" className="btn btn-primary" disabled={!slot}>Confirm Appointment</button>
      </form>
    </div>
  );
}

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const load = () => api.get('/appointments/my').then((r) => setAppointments(r.data)).catch(() => { });
  useEffect(() => { load(); }, []);

  const cancelAppt = async (id) => {
    await api.patch(`/appointments/${id}`, { status: 'Cancelled' });
    load();
  };

  const rescheduleAppt = async (id) => {
    const newDate = prompt('Enter new date (YYYY-MM-DD):', new Date(Date.now() + 86400000).toISOString().split('T')[0]);
    const newSlot = prompt('Enter new slot (e.g. 11:00 AM):', '11:00 AM');
    if (newDate && newSlot) {
      await api.patch(`/appointments/${id}`, { date: newDate, slot: newSlot, status: 'Rescheduled' });
      load();
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 20 }}>My Appointments</h1>
      {appointments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
          <CalendarPlus size={36} color="var(--primary)" style={{ marginBottom: 12 }} />
          <h3 style={{ marginBottom: 6 }}>No Appointments Found</h3>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            Please book your appointment to get started.
          </p>
          <Link to="/patient/book" className="btn btn-primary">
            <CalendarPlus size={16} /> Book Appointment
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date & Slot</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a._id}>
                  <td>{a.date} • {a.slot}</td>
                  <td>{a.doctor?.user?.name}</td>
                  <td>{a.department?.name}</td>
                  <td>{a.reason}</td>
                  <td>
                    <span className={`badge ${a.status === 'Cancelled' ? 'badge-danger' : 'badge-success'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    {a.status !== 'Cancelled' && a.status !== 'Completed' && (
                      <>
                        <button className="btn btn-outline btn-sm" onClick={() => rescheduleAppt(a._id)}>Reschedule</button>
                        <button className="btn btn-danger btn-sm" onClick={() => cancelAppt(a._id)}>Cancel</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MedicalRecords() {
  const [records, setRecords] = useState([]);
  useEffect(() => {
    api.get('/clinical/records/my').then((r) => setRecords(r.data)).catch(() => { });
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: 20 }}>Medical Records & Prescriptions</h1>
      <div style={{ display: 'grid', gap: 16 }}>
        {records.map((rec) => (
          <div key={rec._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <h3>{rec.diagnosis}</h3>
              <span className="badge">{rec.visitDate}</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBottom: 12 }}>
              Doctor: {rec.doctor?.user?.name} • BP: {rec.vitals?.bp} • Pulse: {rec.vitals?.pulse}
            </p>
            {rec.prescriptions?.length > 0 && (
              <div className="table-wrap" style={{ marginBottom: 10 }}>
                <table>
                  <thead>
                    <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr>
                  </thead>
                  <tbody>
                    {rec.prescriptions.map((p, i) => (
                      <tr key={i}>
                        <td>{p.medicine}</td><td>{p.dosage}</td><td>{p.frequency}</td><td>{p.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {rec.notes && <p style={{ fontSize: '0.9rem' }}><strong>Notes:</strong> {rec.notes}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function LabsAndBills() {
  const [labs, setLabs] = useState([]);
  const [bills, setBills] = useState([]);

  const load = () => {
    api.get('/clinical/labs/my').then((r) => setLabs(r.data)).catch(() => { });
    api.get('/clinical/bills/my').then((r) => setBills(r.data)).catch(() => { });
  };
  useEffect(() => { load(); }, []);

  const payBill = async (id) => {
    await api.post(`/clinical/bills/${id}/pay`, { paymentMethod: 'Card' });
    load();
  };

  return (
    <div style={{ display: 'grid', gap: 32 }}>
      <div>
        <h1 style={{ marginBottom: 16 }}>Lab Reports</h1>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Test</th><th>Category</th><th>Result</th><th>Normal Range</th><th>Status</th></tr>
            </thead>
            <tbody>
              {labs.map((l) => (
                <tr key={l._id}>
                  <td>{l.reportDate}</td>
                  <td>{l.testName}</td>
                  <td>{l.category}</td>
                  <td>{l.resultValue || 'Pending'}</td>
                  <td>{l.normalRange}</td>
                  <td><span className="badge badge-success">{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 style={{ marginBottom: 16 }}>Bills & Payments</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Invoice #</th><th>Items</th><th>Amount</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b._id}>
                  <td>{b.invoiceNumber}</td>
                  <td>{b.items?.map((i) => i.description).join(', ')}</td>
                  <td>₹{b.totalAmount}</td>
                  <td>
                    <span className={`badge ${b.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td>
                    {b.status !== 'Paid' && (
                      <button className="btn btn-primary btn-sm" onClick={() => payBill(b._id)}>Pay Now</button>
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

function ProfileSettings() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bloodGroup: user?.bloodGroup || '',
    address: user?.address || '',
    emergencyContact: user?.emergencyContact || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.put('/auth/profile', form);
    await refreshUser();
    setSaved(true);
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <h1 style={{ marginBottom: 16 }}>Profile Settings</h1>
      {saved && <div className="alert alert-success">Profile updated!</div>}
      <form onSubmit={handleSave} className="card">
        <div className="form-group"><label>Full Name</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div className="form-group"><label>Phone</label><input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div className="form-group"><label>Blood Group</label><input className="form-control" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} /></div>
        <div className="form-group"><label>Address</label><input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div className="form-group"><label>Emergency Contact</label><input className="form-control" value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} /></div>
        <button type="submit" className="btn btn-primary">Save Changes</button>
      </form>
    </div>
  );
}

export default function PatientPortal() {
  return (
    <div className="portal-layout">
      <aside className="portal-sidebar">
        <h3>Patient Portal</h3>
        <NavLink to="/patient" end className="sidebar-link"><Calendar size={16} /> Dashboard</NavLink>
        <NavLink to="/patient/book" className="sidebar-link"><CalendarPlus size={16} /> Book Appointment</NavLink>
        <NavLink to="/patient/appointments" className="sidebar-link"><Calendar size={16} /> My Appointments</NavLink>
        <NavLink to="/patient/records" className="sidebar-link"><FileText size={16} /> Medical Records</NavLink>
        <NavLink to="/patient/labs-bills" className="sidebar-link"><FlaskConical size={16} /> Labs & Bills</NavLink>
        <NavLink to="/patient/profile" className="sidebar-link"><UserCog size={16} /> Profile Settings</NavLink>
      </aside>
      <main className="portal-main">
        <Routes>
          <Route index element={<PatientDashboard />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="appointments" element={<MyAppointments />} />
          <Route path="records" element={<MedicalRecords />} />
          <Route path="labs-bills" element={<LabsAndBills />} />
          <Route path="profile" element={<ProfileSettings />} />
        </Routes>
      </main>
    </div>
  );
}
