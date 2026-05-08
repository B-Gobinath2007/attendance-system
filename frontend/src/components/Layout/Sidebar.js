import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Sidebar.css';

const NAV = [
  { to: '/dashboard', icon: '▦', label: 'Dashboard' },
  { to: '/students', icon: '◉', label: 'Students' },
  { to: '/attendance', icon: '✓', label: 'Mark Attendance' },
  { to: '/od-records', icon: '◈', label: 'OD Records' },
  { to: '/reports', icon: '▤', label: 'Reports' },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-icon">A</div>
          {!collapsed && <div className="logo-text"><span className="logo-brand">AttendX</span><span className="logo-sub">Management System</span></div>}
        </div>
        <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {!collapsed && <div className="sidebar-section-label">NAVIGATION</div>}

      <nav className="sidebar-nav">
        {NAV.map(({ to, icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} title={collapsed ? label : ''}>
            <span className="sidebar-icon">{icon}</span>
            {!collapsed && <span className="sidebar-label">{label}</span>}
            {!collapsed && location.pathname === to && <span className="sidebar-active-dot" />}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="sidebar-footer">
          <div className="sidebar-footer-card">
            <div className="footer-icon">🎓</div>
            <div>
              <div className="footer-title">Teacher Portal</div>
              <div className="footer-sub">Academic Year 2024–25</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
