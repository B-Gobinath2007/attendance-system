import React, { useState } from 'react';
import toast from 'react-hot-toast';
import API, { DEPARTMENTS, CLASSES, SECTIONS } from '../utils/api';
import './Reports.css';

export default function Reports() {
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    department: '', class: '', section: ''
  });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('student'); // 'student' | 'daily'

  const fetchReport = async () => {
    setLoading(true);
    try {
      const clean = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
      const params = new URLSearchParams(clean).toString();
      const { data } = await API.get(`/reports?${params}`);
      setReport(data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const pctColor = p => p >= 75 ? '#10b981' : p >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="reports-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance Reports</h1>
          <p className="page-sub">Filter and analyze attendance data</p>
        </div>
      </div>

      <div className="filter-panel">
        <div className="filter-grid">
          <div className="form-group">
            <label>From Date</label>
            <input type="date" value={filters.startDate} onChange={e => setFilters(p => ({ ...p, startDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>To Date</label>
            <input type="date" value={filters.endDate} onChange={e => setFilters(p => ({ ...p, endDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Department</label>
            <select value={filters.department} onChange={e => setFilters(p => ({ ...p, department: e.target.value }))}>
              <option value="">All Departments</option>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Year</label>
            <select value={filters.class} onChange={e => setFilters(p => ({ ...p, class: e.target.value }))}>
              <option value="">All Years</option>
              {CLASSES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Section</label>
            <select value={filters.section} onChange={e => setFilters(p => ({ ...p, section: e.target.value }))}>
              <option value="">All Sections</option>
              {SECTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={fetchReport} disabled={loading}>
            {loading ? 'Loading…' : '🔍 Generate Report'}
          </button>
        </div>
      </div>

      {report && (
        <>
          {/* Summary Cards */}
          <div className="summary-row">
            <div className="summary-card summary-card--blue">
              <div className="s-val">{report.summary.totalDays}</div>
              <div className="s-label">Days Tracked</div>
            </div>
            <div className="summary-card summary-card--green">
              <div className="s-val">{report.summary.totalPresent}</div>
              <div className="s-label">Total Present</div>
            </div>
            <div className="summary-card summary-card--red">
              <div className="s-val">{report.summary.totalAbsent}</div>
              <div className="s-label">Total Absent</div>
            </div>
            <div className="summary-card summary-card--amber">
              <div className="s-val">{report.summary.totalOD}</div>
              <div className="s-label">Total OD</div>
            </div>
            <div className="summary-card summary-card--purple">
              <div className="s-val">{report.studentWise.length}</div>
              <div className="s-label">Students</div>
            </div>
          </div>

          {/* View Toggle */}
          <div className="view-toggle">
            <button className={`toggle-btn ${view === 'student' ? 'active' : ''}`} onClick={() => setView('student')}>Student-wise</button>
            <button className={`toggle-btn ${view === 'daily' ? 'active' : ''}`} onClick={() => setView('daily')}>Daily Records</button>
          </div>

          {view === 'student' && (
            <div className="table-card">
              {report.studentWise.length === 0 ? (
                <div className="empty-state"><span className="empty-icon">📊</span><p>No data available</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>#</th><th>Student</th><th>Reg. No.</th><th>Dept</th><th>Present</th><th>Absent</th><th>OD</th><th>Total</th><th>Attendance %</th></tr>
                    </thead>
                    <tbody>
                      {report.studentWise.map((s, i) => (
                        <tr key={i}>
                          <td className="text-muted">{i + 1}</td>
                          <td><span className="student-name">{s.student?.name}</span></td>
                          <td><span className="reg-badge">{s.student?.registerNumber}</span></td>
                          <td><span className="dept-chip">{s.student?.department}</span></td>
                          <td><span className="count-green">{s.present}</span></td>
                          <td><span className="count-red">{s.absent}</span></td>
                          <td><span className="count-amber">{s.od}</span></td>
                          <td>{s.total}</td>
                          <td>
                            <div className="pct-bar-row">
                              <div className="pct-bar-track">
                                <div className="pct-bar-fill" style={{ width: `${s.percentage}%`, background: pctColor(s.percentage) }} />
                              </div>
                              <span className="pct-val" style={{ color: pctColor(s.percentage) }}>{s.percentage}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {view === 'daily' && (
            <div className="table-card">
              {report.dailyRecords.length === 0 ? (
                <div className="empty-state"><span className="empty-icon">📅</span><p>No records found</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>Date</th><th>Department</th><th>Year</th><th>Section</th><th>Present</th><th>Absent</th><th>OD</th><th>Total</th></tr>
                    </thead>
                    <tbody>
                      {report.dailyRecords.map((r, i) => {
                        const p = r.records.filter(x => x.status === 'Present').length;
                        const a = r.records.filter(x => x.status === 'Absent').length;
                        const o = r.records.filter(x => x.status === 'OD').length;
                        return (
                          <tr key={i}>
                            <td>{new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                            <td><span className="dept-chip">{r.department}</span></td>
                            <td>{r.class}</td>
                            <td><span className="section-chip">{r.section}</span></td>
                            <td><span className="count-green">{p}</span></td>
                            <td><span className="count-red">{a}</span></td>
                            <td><span className="count-amber">{o}</span></td>
                            <td>{r.records.length}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {!report && !loading && (
        <div className="empty-state empty-state--lg">
          <span className="empty-icon">📊</span>
          <p>Select filters and click "Generate Report" to view attendance data</p>
        </div>
      )}
    </div>
  );
}
