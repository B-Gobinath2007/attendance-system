import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import MarkAttendance from './pages/MarkAttendance';
import ODRecords from './pages/ODRecords';
import Reports from './pages/Reports';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#131929', color: '#e8edf5', border: '1px solid #1e2d4a', fontFamily: 'DM Sans, sans-serif' },
          success: { iconTheme: { primary: '#10b981', secondary: '#131929' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#131929' } }
        }} />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="attendance" element={<MarkAttendance />} />
            <Route path="od-records" element={<ODRecords />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
