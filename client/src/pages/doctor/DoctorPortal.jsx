import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { Calendar, Clock, Users, FilePlus2 } from 'lucide-react';
import api from '../../api/client';

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [doctor, setDoctor] = useState(null);
  const load = () => {
    api.get('/appointments/doctor').then((r) => setAppointments(r.data)).catch(() => {});
    api.get('/doctor/me').then((r) => setDoctor(r.data)).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const markCompleted = async (id) => {
    await api.patch(`/appointments/${id}`, { status: 'Completed' });
    load();
  };

  return (
    <div>
      <h1 style={{ marginBottom: 6 }}>Doctor Dashboard</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Your department details, profile, and scheduled consultations.</p>

      {doctor && (
        <div className="card dept-card" style={{ marginBottom: 24 }}>
          <div className="dept-card-top">
            <div>
              <span className="badge" style={{ marginBottom: 6 }}>{doctor.department?.name}</span>
              <h2>{doctor.user?.name}</h2>
              <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.92rem' }}>
                {doctor.specialization} • {doctor.qualification}
              </p>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.86rem', color: 'var(--muted)' }}>
              <div><strong>{doctor.department?.floor}</strong> {doctor.department?.phoneExt ? `(Ext ${doctor.department.phoneExt})` : ''}</div>
              <div>{doctor.timings}</div>
              <div>Fee: <strong>₹{doctor.fee}</strong> • {doctor.experienceYears} yrs exp</div>
            </div>
          </div>
          {doctor.department?.description && (
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: 10 }}>{doctor.department.description}</p>
          )}
          {doctor.department?.services?.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {doctor.department.services.map((srv) => (
                <span key={srv} className="dept-proc-chip">{srv}</span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Date & Slot</th><th>Patient</th><th>Phone</th><th>Reason</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a._id}>
                <td>{a.date} • {a.slot}</td>
                <td>{a.patient?.name}</td>
                <td>{a.patient?.phone}</td>
                <td>{a.reason}</td>
                <td><span className="badge badge-success">{a.status}</span></td>
                <td>
                  {a.status !== 'Completed' && (
                    <button className="btn btn-primary btn-sm" onClick={() => markCompleted(a._id)}>Mark Completed</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ScheduleAndLeave() {
  const [doctor, setDoctor] = useState(null);
  const [timings, setTimings] = useState('');
  const [leaveForm, setLeaveForm] = useState({ startDate: '', endDate: '', reason: '' });
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/doctor/me').then((r) => {
      setDoctor(r.data);
      setTimings(r.data.timings);
    }).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const saveSchedule = async (e) => {
    e.preventDefault();
    await api.put('/doctor/schedule', { timings });
    setMsg('Schedule updated!');
    load();
  };

  const applyLeave = async (e) => {
    e.preventDefault();
    await api.post('/doctor/leaves', leaveForm);
    setLeaveForm({ startDate: '', endDate: '', reason: '' });
    setMsg('Leave request recorded!');
    load();
  };

  return (
    <div className="grid-2">
      <div className="card">
        <h2 style={{ marginBottom: 14 }}>My Schedule</h2>
        {msg && <div className="alert alert-success">{msg}</div>}
        <form onSubmit={saveSchedule}>
          <div className="form-group">
            <label>OPD Timings</label>
            <input className="form-control" value={timings} onChange={(e) => setTimings(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">Update Schedule</button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 14 }}>Leave Management</h2>
        <form onSubmit={applyLeave} style={{ marginBottom: 20 }}>
          <div className="grid-2" style={{ gap: 10 }}>
            <div className="form-group"><label>Start Date</label><input type="date" className="form-control" required value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} /></div>
            <div className="form-group"><label>End Date</label><input type="date" className="form-control" required value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} /></div>
          </div>
          <div className="form-group"><label>Reason</label><input className="form-control" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} /></div>
          <button type="submit" className="btn btn-outline">Submit Leave</button>
        </form>
        {doctor?.leaves?.map((l) => (
          <div key={l._id} style={{ padding: '8px 0', borderTop: '1px solid var(--border)', fontSize: '0.88rem' }}>
            <strong>{l.startDate} to {l.endDate}</strong> — {l.reason} <span className="badge">{l.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/doctor/patients').then((r) => setPatients(r.data)).catch(() => {});
  }, []);

  const viewDetails = async (id) => {
    const { data } = await api.get(`/doctor/patients/${id}`);
    setSelected(data);
  };

  return (
    <div className="grid-2">
      <div className="card">
        <h2 style={{ marginBottom: 14 }}>My Patients</h2>
        {patients.map((p) => (
          <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <strong>{p.name}</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{p.email} • Blood: {p.bloodGroup || 'N/A'}</div>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => viewDetails(p._id)}>Details</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 14 }}>Patient Details</h2>
        {!selected ? (
          <p style={{ color: 'var(--muted)' }}>Select a patient to view medical history.</p>
        ) : (
          <div>
            <h3>{selected.patient.name}</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: 14 }}>
              Gender: {selected.patient.gender} • DOB: {selected.patient.dateOfBirth} • Blood: {selected.patient.bloodGroup}
            </p>
            <h4>Past Records ({selected.records.length})</h4>
            {selected.records.map((r) => (
              <div key={r._id} style={{ padding: 10, background: '#f8fafc', borderRadius: 8, marginTop: 8 }}>
                <strong>{r.visitDate}: {r.diagnosis}</strong>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{r.notes}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AddPrescription() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    patientId: '',
    diagnosis: '',
    medicine: '',
    dosage: '1 tablet',
    frequency: 'Twice daily',
    duration: '7 days',
    notes: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/doctor/patients').then((r) => setPatients(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/clinical/records', {
      patientId: form.patientId,
      diagnosis: form.diagnosis,
      prescriptions: [{ medicine: form.medicine, dosage: form.dosage, frequency: form.frequency, duration: form.duration }],
      notes: form.notes,
    });
    setSaved(true);
    setForm({ ...form, diagnosis: '', medicine: '', notes: '' });
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h1 style={{ marginBottom: 16 }}>Add Prescription & Clinical Notes</h1>
      {saved && <div className="alert alert-success">Prescription saved to patient EHR!</div>}
      <form onSubmit={handleSubmit} className="card">
        <div className="form-group">
          <label>Patient</label>
          <select className="form-control" required value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
            <option value="">-- Select Patient --</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Diagnosis</label><input className="form-control" required value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} /></div>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="form-group"><label>Medicine</label><input className="form-control" required value={form.medicine} onChange={(e) => setForm({ ...form, medicine: e.target.value })} /></div>
          <div className="form-group"><label>Dosage</label><input className="form-control" required value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} /></div>
          <div className="form-group"><label>Frequency</label><input className="form-control" required value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} /></div>
          <div className="form-group"><label>Duration</label><input className="form-control" required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></div>
        </div>
        <div className="form-group"><label>Clinical Notes</label><textarea rows="3" className="form-control" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
        <button type="submit" className="btn btn-primary">Save Prescription</button>
      </form>
    </div>
  );
}

export default function DoctorPortal() {
  return (
    <div className="portal-layout">
      <aside className="portal-sidebar">
        <h3>Doctor Panel</h3>
        <NavLink to="/doctor" end className="sidebar-link"><Calendar size={16} /> Today's Appointments</NavLink>
        <NavLink to="/doctor/schedule" className="sidebar-link"><Clock size={16} /> Schedule & Leaves</NavLink>
        <NavLink to="/doctor/patients" className="sidebar-link"><Users size={16} /> Patient List</NavLink>
        <NavLink to="/doctor/prescribe" className="sidebar-link"><FilePlus2 size={16} /> Add Prescription</NavLink>
      </aside>
      <main className="portal-main">
        <Routes>
          <Route index element={<DoctorDashboard />} />
          <Route path="schedule" element={<ScheduleAndLeave />} />
          <Route path="patients" element={<DoctorPatients />} />
          <Route path="prescribe" element={<AddPrescription />} />
        </Routes>
      </main>
    </div>
  );
}
