import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API, { DEPARTMENTS, CLASSES, SECTIONS, OD_REASONS } from '../utils/api';
import './MarkAttendance.css';

export default function MarkAttendance() {
  const [filters, setFilters] = useState({ department: '', class: '', section: '', date: new Date().toISOString().split('T')[0] });
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existing, setExisting] = useState(null);

  const canLoad = filters.department && filters.class && filters.section && filters.date;

  const loadStudents = async () => {
    if (!canLoad) return toast.error('Please select department, year, section, and date');
    setLoading(true);
    try {
      const [studRes, checkRes] = await Promise.all([
        API.get(`/students?department=${filters.department}&class=${filters.class}&section=${filters.section}`),
        API.get(`/attendance/check?date=${filters.date}&department=${filters.department}&class=${filters.class}&section=${filters.section}`)
      ]);
      const studs = studRes.data.data;
      setStudents(studs);

      const initAtt = {};
      if (checkRes.data.exists && checkRes.data.data) {
        setExisting(checkRes.data.data);
        checkRes.data.data.records.forEach(r => {
          if (r.student) {
            initAtt[r.student._id] = { status: r.status, odReason: r.odReason || '', odDetails: r.odDetails || '' };
          }
        });
      } else {
        setExisting(null);
        studs.forEach(s => { initAtt[s._id] = { status: 'Present', odReason: '', odDetails: '' }; });
      }
      setAttendance(initAtt);
      setLoaded(true);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const setAll = status => {
    const updated = {};
    students.forEach(s => { updated[s._id] = { status, odReason: '', odDetails: '' }; });
    setAttendance(updated);
  };

  const handleChange = (id, field, value) => {
    setAttendance(p => ({ ...p, [id]: { ...p[id], [field]: value } }));
  };

  const handleSave = async () => {
    const records = students.map(s => ({
      student: s._id,
      status: attendance[s._id]?.status || 'Present',
      odReason: attendance[s._id]?.status === 'OD' ? attendance[s._id]?.odReason : null,
      odDetails: attendance[s._id]?.status === 'OD' ? attendance[s._id]?.odDetails : ''
    }));
    const odMissing = records.some(r => r.status === 'OD' && !r.odReason);
    if (odMissing) return toast.error('Please select OD reason for all OD students');

    setSaving(true);
    try {
      await API.post('/attendance', { date: filters.date, department: filters.department, class: filters.class, section: filters.section, records });
      toast.success(existing ? 'Attendance updated!' : 'Attendance saved!');
      setExisting(true);
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const counts = students.reduce((acc, s) => {
    const st = attendance[s._id]?.status;
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="mark-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mark Attendance</h1>
          <p className="page-sub">Select class details to load students</p>
        </div>
        {existing && <span className="badge badge--amber">⚠ Attendance already marked — editing</span>}
      </div>

      <div className="filter-panel">
        <div className="filter-grid">
          <div className="form-group">
            <label>Date *</label>
            <input type="date" value={filters.date} max={new Date().toISOString().split('T')[0]}
              onChange={e => { setFilters(p => ({ ...p, date: e.target.value })); setLoaded(false); }} />
          </div>
          <div className="form-group">
            <label>Department *</label>
            <select value={filters.department} onChange={e => { setFilters(p => ({ ...p, department: e.target.value })); setLoaded(false); }}>
              <option value="">Select</option>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Year *</label>
            <select value={filters.class} onChange={e => { setFilters(p => ({ ...p, class: e.target.value })); setLoaded(false); }}>
              <option value="">Select</option>
              {CLASSES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Section *</label>
            <select value={filters.section} onChange={e => { setFilters(p => ({ ...p, section: e.target.value })); setLoaded(false); }}>
              <option value="">Select</option>
              {SECTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group form-group--btn">
            <button className="btn btn-primary" onClick={loadStudents} disabled={loading || !canLoad}>
              {loading ? 'Loading…' : 'Load Students'}
            </button>
          </div>
        </div>
      </div>

      {loaded && students.length === 0 && (
        <div className="empty-state"><span className="empty-icon">🎓</span><p>No students found for this class</p></div>
      )}

      {loaded && students.length > 0 && (
        <>
          <div className="att-summary">
            <div className="att-count att-count--green">✅ Present: <strong>{counts.Present || 0}</strong></div>
            <div className="att-count att-count--red">❌ Absent: <strong>{counts.Absent || 0}</strong></div>
            <div className="att-count att-count--amber">📋 OD: <strong>{counts.OD || 0}</strong></div>
            <div className="att-count">Total: <strong>{students.length}</strong></div>
            <div className="bulk-btns">
              <button className="btn btn-sm btn-green" onClick={() => setAll('Present')}>All Present</button>
              <button className="btn btn-sm btn-red" onClick={() => setAll('Absent')}>All Absent</button>
            </div>
          </div>

          <div className="att-table-card">
            <table className="att-table">
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Reg. No.</th>
                  <th>Present</th><th>Absent</th><th>OD</th>
                  <th>OD Reason</th><th>Details</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const att = attendance[s._id] || {};
                  return (
                    <tr key={s._id} className={`att-row att-row--${att.status?.toLowerCase()}`}>
                      <td className="text-muted">{i + 1}</td>
                      <td><span className="student-name">{s.name}</span></td>
                      <td><span className="reg-badge">{s.registerNumber}</span></td>
                      {['Present', 'Absent', 'OD'].map(st => (
                        <td key={st} className="att-radio-cell">
                          <label className={`radio-label radio-label--${st.toLowerCase()}`}>
                            <input type="radio" name={`att-${s._id}`} checked={att.status === st}
                              onChange={() => handleChange(s._id, 'status', st)} />
                            <span className="radio-custom" />
                          </label>
                        </td>
                      ))}
                      <td>
                        {att.status === 'OD' && (
                          <select value={att.odReason || ''} onChange={e => handleChange(s._id, 'odReason', e.target.value)} className="od-select">
                            <option value="">Select reason</option>
                            {OD_REASONS.map(r => <option key={r}>{r}</option>)}
                          </select>
                        )}
                      </td>
                      <td>
                        {att.status === 'OD' && (
                          <input value={att.odDetails || ''} onChange={e => handleChange(s._id, 'odDetails', e.target.value)}
                            className="od-input" placeholder="Optional details…" />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="save-bar">
            <span className="save-note">Marking attendance for {filters.department} — Year {filters.class} — Section {filters.section} on {new Date(filters.date).toLocaleDateString('en-IN')}</span>
            <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : existing ? '💾 Update Attendance' : '💾 Save Attendance'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
