import React, { useState } from 'react';
import { ShieldAlert, Users, History, Activity, Clock, MapPin, CheckCircle2, AlertCircle, TrendingUp, Award, Zap, PhoneCall, Bell, HeartPulse, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Complaint, User } from '../types';
import ComplaintForm from './ComplaintForm';

interface PatientDashboardProps {
  user: User;
  complaints: Complaint[];
  onSubmitComplaint: (data: any, type: 'disaster' | 'public') => void;
}

export default function PatientDashboard({ user, complaints, onSubmitComplaint }: PatientDashboardProps) {
  const [activeView, setActiveView] = useState<'grid' | 'disaster' | 'public' | 'history' | 'progress'>('grid');

  const userComplaints = complaints.filter(c => c.patientId === user.id).sort((a, b) => b.timestamp - a.timestamp);
  const latestComplaint = userComplaints[0];
  const resolvedCount = userComplaints.filter(c => c.status === 'resolved').length;
  const activeCount = userComplaints.filter(c => c.status !== 'resolved').length;

  const renderProgress = (complaint: Complaint) => {
    const states = [
      { id: 'sent', label: 'Request Sent', icon: CheckCircle2 },
      { id: 'responding', label: 'Team Responding', icon: Navigation },
      { id: 'arrived', label: 'Team Arrived', icon: MapPin },
      { id: 'resolved', label: 'Issue Resolved', icon: Award }
    ];

    const currentIndex = states.findIndex(s => s.id === complaint.status);

    return (
      <div className="space-y-6 p-8 bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">Live Progress Tracking</h3>
          <span className="px-4 py-1.5 bg-red-50 text-red-700 rounded-full text-xs font-medium uppercase tracking-wide border border-red-100">
            Active Request
          </span>
        </div>
        
        <div className="relative space-y-6">
          {states.map((state, index) => {
            const isCompleted = index <= currentIndex;
            const isCurrent = index === currentIndex;
            const StateIcon = state.icon;
            
            return (
              <div key={state.id} className="flex items-start gap-4 relative">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all duration-500 shrink-0 ${isCompleted ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                  <StateIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 pt-2">
                  <p className={`font-semibold mb-1 ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{state.label}</p>
                  {isCurrent && <p className="text-xs text-emerald-600 font-medium flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Current Status</p>}
                </div>
                {index < states.length - 1 && (
                  <div className={`absolute left-6 top-12 w-0.5 h-12 transition-all duration-500 ${isCompleted && index < currentIndex ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 p-6 bg-linear-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
          <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">Request Details</p>
          <p className="text-gray-900 font-medium mb-3">{complaint.issue}</p>
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <MapPin className="w-4 h-4" />
            {complaint.factors.location || 'Location obtained'}
          </div>
          {complaint.triage && (
            <div className="mt-3 pt-3 border-t border-gray-300">
              <p className="text-xs text-gray-500 mb-1">AI Triage Result</p>
              <p className="text-red-600 font-semibold">{complaint.triage}</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6 pb-12">
      <AnimatePresence mode="wait">
        {activeView === 'grid' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Welcome Header */}
            <div className="mb-8 bg-linear-to-r from-red-600 to-red-700 rounded-2xl p-8 text-white shadow-xl">
              <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}</h1>
              <p className="text-red-100 text-sm">Emergency Response Dashboard • Quick access to all services</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Resolved</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{resolvedCount}</p>
                <p className="text-xs text-gray-500 mt-1">Total completed</p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
                    <Activity className="w-6 h-6 text-orange-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Active</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{activeCount}</p>
                <p className="text-xs text-gray-500 mt-1">In progress</p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Total</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{userComplaints.length}</p>
                <p className="text-xs text-gray-500 mt-1">All requests</p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-purple-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Avg Time</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">4.5<span className="text-lg text-gray-400">m</span></p>
                <p className="text-xs text-gray-500 mt-1">Response time</p>
              </div>
            </div>

            {/* Main Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
              <button 
                onClick={() => setActiveView('disaster')}
                className="group p-8 bg-white rounded-2xl border-2 border-gray-200 hover:border-red-200 hover:shadow-xl transition-all text-left flex flex-col gap-4 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-red-50 border-2 border-red-100 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform mb-4">
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Disaster Help</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">Request immediate assistance for major disasters, accidents, or life-threatening situations requiring urgent response.</p>
                  <div className="mt-4 inline-flex items-center text-sm font-medium text-red-600">
                    Request Now <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </button>

              <button 
                onClick={() => setActiveView('public')}
                className="group p-8 bg-white rounded-2xl border-2 border-gray-200 hover:border-orange-200 hover:shadow-xl transition-all text-left flex flex-col gap-4 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-orange-50 border-2 border-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform mb-4">
                    <Users className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Public Announcement</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">Broadcast your emergency to nearby responders, volunteers, and the public for community-wide awareness and support.</p>
                  <div className="mt-4 inline-flex items-center text-sm font-medium text-orange-600">
                    Broadcast Alert <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </button>
            </div>

            {/* Secondary Options */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <button 
                onClick={() => setActiveView('history')}
                className="group p-6 bg-white rounded-xl border border-gray-200 hover:border-blue-200 hover:shadow-lg transition-all text-left flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform shrink-0">
                  <History className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Request History</h3>
                  <p className="text-gray-500 text-sm">View all past emergency requests and their outcomes</p>
                </div>
              </button>

              <button 
                onClick={() => setActiveView('progress')}
                className="group p-6 bg-white rounded-xl border border-gray-200 hover:border-emerald-200 hover:shadow-lg transition-all text-left flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform shrink-0">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Live Tracking</h3>
                  <p className="text-gray-500 text-sm">Track real-time status of your current requests</p>
                </div>
              </button>

              <div className="p-6 bg-linear-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-purple-600 shadow-sm">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">System Status</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  <p className="text-sm font-semibold text-gray-900">All systems operational</p>
                </div>
              </div>
            </div>

            {/* Quick Actions & Emergency Contacts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <PhoneCall className="w-5 h-5 text-gray-700" />
                  <h3 className="font-semibold text-gray-900">Emergency Contacts</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <span className="text-sm font-medium text-gray-700">Emergency Services</span>
                    <span className="text-sm font-bold text-red-600">911</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <span className="text-sm font-medium text-gray-700">Poison Control</span>
                    <span className="text-sm font-bold text-red-600">1-800-222-1222</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <span className="text-sm font-medium text-gray-700">Crisis Hotline</span>
                    <span className="text-sm font-bold text-red-600">988</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Bell className="w-5 h-5 text-gray-700" />
                  <h3 className="font-semibold text-gray-900">Recent Updates</h3>
                </div>
                <div className="space-y-3">
                  {latestComplaint ? (
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                      <div className="flex items-center gap-2 mb-1">
                        <HeartPulse className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-medium text-blue-600 uppercase">Latest Request</span>
                      </div>
                      <p className="text-sm text-gray-900 font-medium">{latestComplaint.issue}</p>
                      <p className="text-xs text-gray-500 mt-1">Status: {latestComplaint.status}</p>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      No recent activity
                    </div>
                  )}
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">System Message</p>
                    <p className="text-sm text-gray-700">All emergency services are currently online and available</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {(activeView === 'disaster' || activeView === 'public') && (
          <ComplaintForm 
            type={activeView} 
            onSubmit={(data) => {
              onSubmitComplaint(data, activeView);
              setActiveView('progress');
            }}
            onCancel={() => setActiveView('grid')}
          />
        )}

        {activeView === 'history' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Request History</h2>
                <p className="text-gray-500 text-sm mt-1">Complete record of all emergency requests</p>
              </div>
              <button onClick={() => setActiveView('grid')} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-red-600 transition-colors border border-gray-200 rounded-lg hover:border-red-200">← Back to Dashboard</button>
            </div>
            {userComplaints.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-900 font-semibold mb-1">No requests yet</p>
                <p className="text-gray-500 text-sm">Your emergency request history will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {userComplaints.map(c => (
                  <div key={c.id} className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${c.status === 'resolved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-orange-50 text-orange-700 border border-orange-200'}`}>
                            {c.status.replace('_', ' ')}
                          </span>
                          <span className="text-xs text-gray-400">{new Date(c.timestamp).toLocaleDateString()} at {new Date(c.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="font-semibold text-gray-900 mb-1">{c.issue}</p>
                        {c.triage && <p className="text-sm text-red-600 font-medium">Triage: {c.triage}</p>}
                      </div>
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${c.status === 'resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                        {c.status === 'resolved' ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeView === 'progress' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Live Tracking</h2>
                <p className="text-gray-500 text-sm mt-1">Real-time progress of your emergency request</p>
              </div>
              <button onClick={() => setActiveView('grid')} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-red-600 transition-colors border border-gray-200 rounded-lg hover:border-red-200">← Back to Dashboard</button>
            </div>
            {latestComplaint && latestComplaint.status !== 'resolved' ? (
              renderProgress(latestComplaint)
            ) : (
              <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-900 font-semibold mb-1">No active requests</p>
                <p className="text-gray-500 text-sm mb-6">You don't have any emergency requests in progress</p>
                <button 
                  onClick={() => setActiveView('grid')}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
                >
                  Create New Request
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
