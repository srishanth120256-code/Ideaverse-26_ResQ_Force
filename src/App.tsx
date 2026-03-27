/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, Complaint, ComplaintStatus, AdminState } from './types';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Auth from './components/Auth';
import PatientDashboard from './components/PatientDashboard';
import AdminDashboard from './components/AdminDashboard';
import AdminMap from './pages/AdminMap'; // ✅ NEW IMPORT
import { formatComplaint, suggestResourceAllocation } from './lib/gemini';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('resq_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    const saved = localStorage.getItem('resq_complaints');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('resq_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('resq_complaints', JSON.stringify(complaints));
  }, [complaints]);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('resq_user');
  };

  const handleSubmitComplaint = async (data: any, type: 'disaster' | 'public') => {
    if (!user) return;

    const newComplaint: Complaint = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: user.id,
      patientName: user.name,
      issue: data.issue,
      factors: data.factors,
      status: 'sent',
      adminState: 'ready',
      timestamp: Date.now(),
    };

    setComplaints(prev => [newComplaint, ...prev]);

    // AI Processing
    try {
      const formatted = await formatComplaint(data.issue, data.factors);
      const allocation = await suggestResourceAllocation(formatted);

      setComplaints(prev => prev.map(c =>
        c.id === newComplaint.id
          ? { ...c, formattedIssue: formatted, aiResourceAllocation: allocation }
          : c
      ));
    } catch (error) {
      console.error("AI Triage failed:", error);
    }
  };

  const handleUpdateStatus = (id: string, status: ComplaintStatus) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const handleUpdateAdminState = (id: string, adminState: AdminState) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, adminState } : c));
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        <Navbar user={user} onLogout={handleLogout} />

        <main className="container mx-auto max-w-7xl">
          <Routes>

            <Route path="/" element={<Home />} />

            <Route path="/login" element={<Auth type="login" onAuth={setUser} />} />
            <Route path="/signup" element={<Auth type="signup" onAuth={setUser} />} />

            <Route
              path="/dashboard"
              element={
                user?.role === 'patient' ? (
                  <PatientDashboard
                    user={user}
                    complaints={complaints}
                    onSubmitComplaint={handleSubmitComplaint}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            <Route
              path="/admin"
              element={
                user?.role === 'admin' ? (
                  <AdminDashboard
                    user={user}
                    complaints={complaints}
                    onUpdateStatus={handleUpdateStatus}
                    onUpdateAdminState={handleUpdateAdminState}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            {/* ✅ NEW MAP ROUTE */}
            <Route
              path="/admin-map"
              element={
                user?.role === 'admin' ? (
                  <AdminMap />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            <Route path="*" element={<Navigate to="/" />} />

          </Routes>
        </main>
      </div>
    </Router>
  );
}