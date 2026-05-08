import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { DEPARTMENTS, CLASSES, SECTIONS } from '../utils/api';
import './Students.css';

const emptyForm = { name: '', registerNumber: '', department: '', class: '', section: '', email: '', phone: '' };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [filters, setFilters] = useState({ department: '', class: '', section: '' });
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const clean = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
      const params = new URLSearchParams(clean).toString();
      const { data } = await API.get(`/students?${params}`);
      setStudents(data.data);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filters]);

  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editId) {
        await API.put(`/students/${editId}`, form);
        toast.success('Student updated!');
      } else {
        await API.post('/students', form);
        toast.success('Student added!');
      }
      setForm(emptyForm); setEditId(null); setShowForm(false);
      fetch();
    } catch (err) { toast.error(err.message); }
    finally { setSubmitting(false); }
  };

  const handleEdit = s => {
    setForm({ name: s.name, registerNumber: s.registerNumber, department: s.department, class: s.class, section: s.section, email: s.email || '', phone: s.phone || '' });
    setEditId(s._id); setShowForm(true);
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await API.delete(`/students/${id}`);
      toast.success('Student removed');
      fetch();
    } catch (e) { toast.error(e.message); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.registerNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="students-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-sub">{students.length} student{students.length !== 1 ? 's' : ''} enrolled</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setEditId(null); setShowForm(true); }}>
          + Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <input className="filter-input" placeholder="🔍 Search name or reg. no…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={filters.department} onChange={e => setFilters(p => ({ ...p, department: e.target.value }))}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="filter-select" value={filters.class} onChange={e => setFilters(p => ({ ...p, class: e.target.value }))}>
          <option value="">All Years</option>
          {CLASSES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="filter-select" value={filters.section} onChange={e => setFilters(p => ({ ...p, section: e.target.value }))}>
          <option value="">All Sections</option>
          {SECTIONS.map(s => <option key={s}>{s}</option>)}
        </select>
        {(filters.department || filters.class || filters.section) && (
          <button className="btn btn-ghost" onClick={() => setFilters({ department: '', class: '', section: '' })}>Clear</button>
        )}
      </div>

      {/* Table */}
      <div className="table-card">
        {loading ? (
          <div className="loading-state"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🎓</span>
            <p>No students found</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>Add First Student</button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Reg. No.</th><th>Department</th><th>Year</th><th>Section</th><th>Email</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s._id}>
                    <td className="text-muted">{i + 1}</td>
                    <td><span className="student-name">{s.name}</span></td>
                    <td><span className="reg-badge">{s.registerNumber}</span></td>
                    <td><span className={`dept-chip dept-chip--${s.department.toLowerCase()}`}>{s.department}</span></td>
                    <td>{s.class}</td>
                    <td><span className="section-chip">{s.section}</span></td>
                    <td className="text-muted text-sm">{s.email || '—'}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-icon btn-icon--edit" onClick={() => handleEdit(s)} title="Edit">✏️</button>
                        <button className="btn-icon btn-icon--delete" onClick={() => handleDelete(s._id)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editId ? 'Edit Student' : 'Add New Student'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Arjun Kumar" />
                </div>
                <div className="form-group">
                  <label>Register Number *</label>
                  <input required value={form.registerNumber} onChange={e => setForm(p => ({ ...p, registerNumber: e.target.value.toUpperCase() }))} placeholder="e.g. 21CSE001" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Department *</label>
                  <select required value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))}>
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Year *</label>
                  <select required value={form.class} onChange={e => setForm(p => ({ ...p, class: e.target.value }))}>
                    <option value="">Select Year</option>
                    {CLASSES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Section *</label>
                  <select required value={form.section} onChange={e => setForm(p => ({ ...p, section: e.target.value }))}>
                    <option value="">Select Section</option>
                    {SECTIONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="student@college.edu" />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="9876543210" maxLength={10} />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : editId ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
