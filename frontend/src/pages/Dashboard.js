import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import './Dashboard.css';

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div className="stat-card" style={{ '--card-accent': color }}>
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-body">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
      <div className="stat-card-glow" />
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="tooltip-row" style={{ color: p.color }}>
          <span>{p.dataKey}</span><span>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/reports/dashboard')
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (loading) return (
    <div className="page-loading">
      <div className="spinner" /><span>Loading dashboard...</span>
    </div>
  );

  const { totalStudents = 0, today: t = {}, trend = [] } = stats || {};
  const attendanceRate = t.total > 0 ? Math.round(((t.present + t.od) / t.total) * 100) : 0;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">{today}</p>
        </div>
        <div className="header-badge">Live Overview</div>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Students" value={totalStudents} sub="Enrolled" color="#3b82f6" icon="◉" />
        <StatCard label="Present Today" value={t.present || 0} sub={`of ${t.total || 0} marked`} color="#10b981" icon="✓" />
        <StatCard label="Absent Today" value={t.absent || 0} sub="Not present" color="#ef4444" icon="✗" />
        <StatCard label="On Duty (OD)" value={t.od || 0} sub="Official duty" color="#f59e0b" icon="◈" />
        <StatCard label="Attendance Rate" value={`${attendanceRate}%`} sub="Present + OD" color="#8b5cf6" icon="▲" />
      </div>

      {trend.length > 0 && (
        <div className="chart-card">
          <div className="chart-header">
            <h2 className="chart-title">7-Day Attendance Trend</h2>
            <span className="chart-sub">Daily breakdown</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={trend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }} barSize={18} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#8b9ab5', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b9ab5', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: '#8b9ab5', fontSize: 13 }} />
              <Bar dataKey="present" fill="#3b82f6" radius={[4,4,0,0]} name="Present" />
              <Bar dataKey="absent" fill="#ef4444" radius={[4,4,0,0]} name="Absent" />
              <Bar dataKey="od" fill="#f59e0b" radius={[4,4,0,0]} name="OD" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {trend.length === 0 && !loading && (
        <div className="empty-chart">
          <div className="empty-icon">📊</div>
          <div className="empty-title">No attendance data yet</div>
          <div className="empty-sub">Start marking attendance to see trends here</div>
        </div>
      )}
    </div>
  );
}
