// import React, { useState } from 'react';
// import { Outlet, useLocation } from 'react-router';
// import Navbar from '../components/Navbar';
// import Auth from '..//components/Auth';
// import PatientDashboard from '../components/PatientDashboard';
// import AdminDashboard from '../components/AdminDashboard';
// import Home from '../components/Home';
// import Profile from './profile.tsx';
// import AdminMap from './AdminMap';
// import { User, Complaint } from '../../types';

// export default function Root() {
//   const [user, setUser] = useState<User | null>(null);
//   const [complaints, setComplaints] = useState<Complaint[]>([]);
//   const location = useLocation();

//   const handleAuth = (authUser: User) => {
//     setUser(authUser);
//   };

//   const handleLogout = () => {
//     setUser(null);
//   };

//   const handleSubmitComplaint = (data: any, type: 'disaster' | 'public') => {
//     const newComplaint: Complaint = {
//       id: Math.random().toString(36).substr(2, 9),
//       patientId: user?.id || '',
//       issue: data.issue,
//       status: 'sent',
//       timestamp: Date.now(),
//       type,
//       factors: data.factors,
//       triage: data.result,
//       allocation: data.allocation,
//     };
//     setComplaints([...complaints, newComplaint]);
//   };

//   // Render components based on route
//   const renderContent = () => {
//     const path = location.pathname;

//     if (path === '/') {
//       return <Home />;
//     } else if (path === '/login') {
//       return <Auth type="login" onAuth={handleAuth} />;
//     } else if (path === '/signup') {
//       return <Auth type="signup" onAuth={handleAuth} />;
//     } else if (path === '/dashboard' && user) {
//       return <PatientDashboard user={user} complaints={complaints} onSubmitComplaint={handleSubmitComplaint} />;
//     } else if (path === '/admin') {
//       return <AdminDashboard />;
//     } else if (path === '/admin-map') {
//       return <AdminMap />;
//     } else if (path === '/profile') {
//       return <Profile />;
//     }

//     return <Home />;
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar user={user} onLogout={handleLogout} />
//       {renderContent()}
//     </div>
//   );
// }