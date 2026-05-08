import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { DEPARTMENTS } from '../utils/api';
import './ODRecords.css';

export default function ODRecords() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    department: ''
  });

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const clean = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
      const params = new URLSearchParams(clean).toString();
      const [recRes, statsRes] = await Promise.all([API.get(`/od?${params}`), API.get('/od/stats')]);
      setRecords(recRes.data.data);
      setStats(statsRes.data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRecords(); }, []);

  const reasonColors = { Workshop: 'blue', Symposium: 'purple', 'Sports Event': 'green', 'Placement Training': 'amber', Hackathon: 'red', Conference: 'teal', 'Industrial Visit': 'orange', Other: 'gray' };

  return (
    <div className="od-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">OD Records</h1>
          <p className="page-sub">On-Duty student activity log</p>
        </div>
        <div className="total-badge">Total OD: {stats?.totalOD || 0}</div>
      </div>

      {stats && (
        <div className="od-stats-row">
          {Object.entries(stats.byReason || {}).map(([reason, count]) => (
            <div key={reason} className={`od-stat-chip od-stat-chip--${reasonColors[reason] || 'blue'}`}>
              <span className="od-stat-label">{reason}</span>
              <span className="od-stat-count">{count}</span>
            </div>
          ))}
        </div>
      )}

      <div className="filter-panel">
        <div className="filter-row">
          <div className="form-group">
            <label>From</label>
            <input type="date" value={filters.startDate} onChange={e => setFilters(p => ({ ...p, startDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>To</label>
            <input type="date" value={filters.endDate} onChange={e => setFilters(p => ({ ...p, endDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Department</label>
            <select value={filters.department} onChange={e => setFilters(p => ({ ...p, department: e.target.value }))}>
              <option value="">All</option>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={fetchRecords}>Apply</button>
        </div>
      </div>

      <div className="table-card">
        {loading ? (
          <div className="loading-state"><div className="spinner" /></div>
        ) : records.length === 0 ? (
          <div className="empty-state"><span className="empty-icon">📋</span><p>No OD records found for selected filters</p></div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>Date</th><th>Student</th><th>Reg. No.</th><th>Dept</th><th>Year / Sec</th><th>OD Reason</th><th>Details</th></tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={r._id}>
                    <td className="text-muted">{i + 1}</td>
                    <td>{new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td><span className="student-name">{r.student?.name || '—'}</span></td>
                    <td><span className="reg-badge">{r.student?.registerNumber || '—'}</span></td>
                    <td><span className="dept-chip">{r.department}</span></td>
                    <td className="text-muted">{r.class} / {r.section}</td>
                    <td>
                      <span className={`reason-chip reason-chip--${reasonColors[r.odReason] || 'blue'}`}>{r.odReason || '—'}</span>
                    </td>
                    <td className="text-muted text-sm">{r.odDetails || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
