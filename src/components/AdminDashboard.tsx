import React, { useState, useEffect } from 'react';
import { Inbox, RefreshCw, Users, AlertTriangle, TrendingUp, Clock, CheckCircle, MapPin, BarChart3, Activity, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';


  
export default function AdminDashboard() {
  const bgImage = 'https://images.unsplash.com/photo-1625258110620-b213f56b9267?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWVyZ2VuY3klMjByZXNwb25zZSUyMHBhcmFtZWRpYyUyMGFtYnVsYW5jZXxlbnwxfHx8fDE3NzQ1NTA4MjR8MA&ixlib=rb-4.1.0&q=80&w=1080';

const navigate = useNavigate();

  const [activeView, setActiveView] = useState<'grid' | 'issues' | 'retriage' | 'analytics'>('grid');
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [apiComplaints, setApiComplaints] = useState<any[]>([]);
const [cases, setCases] = useState([]);
  // Fetch data
  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = () => {
    fetch("http://127.0.0.1:5000/issues")
      .then(res => res.json())
      .then(data => {
        const formatted = data.map((item: any) => ({
          id: item.id.toString(),
          issue: `Heart Rate: ${item.heart_rate}, Resp: ${item.resp}, BP: ${item.bp}`,
          triage: item.triage,
          status: item.status || "sent",
          heartRate: item.heart_rate,
          resp: item.resp,
          bp: item.bp
        }));

        setApiComplaints(formatted);
      })
      .catch(() => {
        // Demo data if backend is not available
        setApiComplaints([
          { id: '1', issue: 'Heart Rate: 120, Resp: 28, BP: 140', triage: 'URGENT', status: 'sent', heartRate: 120, resp: 28, bp: 140 },
          { id: '2', issue: 'Heart Rate: 85, Resp: 18, BP: 115', triage: 'MODERATE', status: 'on_the_way', heartRate: 85, resp: 18, bp: 115 },
          { id: '3', issue: 'Heart Rate: 72, Resp: 16, BP: 110', triage: 'NON-URGENT', status: 'resolved', heartRate: 72, resp: 16, bp: 110 },
        ]);
      });
  };
  useEffect(() => {
  fetch("http://127.0.0.1:5000/issues")
    .then(res => res.json())
    .then(data => {
      console.log("DATA:", data); // DEBUG
      setCases(data);
    });
}, []);

  const pendingComplaints = apiComplaints.filter(c => c.status !== 'resolved');
  const resolvedComplaints = apiComplaints.filter(c => c.status === 'resolved');
  const urgentComplaints = apiComplaints.filter(c => c.triage?.includes('URGENT'));

  // Update status
  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`http://127.0.0.1:5000/update-status/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      fetchComplaints();
    } catch (error) {
      console.error("Failed to update status");
    }
  };

  const steps = ["sent", "on_the_way", "arrived", "resolved"];

  const renderProgress = (status: string) => {
    const currentIndex = steps.indexOf(status);

    return (
      <div className="flex gap-2 mt-4 flex-wrap">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              index <= currentIndex
                ? "bg-emerald-500 text-white shadow-sm"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {step.replace("_", " ").toUpperCase()}
          </div>
        ))}
      </div>
    );
  };

  const renderComplaintDetail = (complaint: any) => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm sticky top-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">Case Details</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
          complaint.triage?.includes('URGENT') 
            ? 'bg-red-100 text-red-700 border border-red-200' 
            : 'bg-yellow-100 text-yellow-700 border border-yellow-200'
        }`}>
          {complaint.triage || 'PENDING'}
        </span>
      </div>

      <div className="space-y-4 mb-6">
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
          <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Case ID</p>
          <p className="text-gray-900 font-semibold">#{complaint.id}</p>
        </div>

        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
          <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">Vital Signs</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-gray-500 mb-1">Heart Rate</p>
              <p className="text-lg font-bold text-gray-900">{complaint.heartRate || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Resp Rate</p>
              <p className="text-lg font-bold text-gray-900">{complaint.resp || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">BP</p>
              <p className="text-lg font-bold text-gray-900">{complaint.bp || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-semibold text-gray-700 mb-3">Progress Timeline</p>
        {renderProgress(complaint.status)}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-gray-700 mb-3">Update Status</p>
        <button 
          onClick={() => updateStatus(complaint.id, "on_the_way")}
          className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
        >
          <Activity className="w-4 h-4" />
          Team En Route
        </button>

        <button 
          onClick={() => updateStatus(complaint.id, "arrived")}
          className="w-full bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-700 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
        >
          <MapPin className="w-4 h-4" />
          Team Arrived
        </button>

        <button 
          onClick={() => updateStatus(complaint.id, "resolved")}
          className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          Mark as Resolved
        </button>
      </div>
    </motion.div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">System performance and statistics</p>
        </div>
        <button onClick={() => setActiveView('grid')} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-red-600 transition-colors border border-gray-200 rounded-lg hover:border-red-200">
          ← Back
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{apiComplaints.length}</p>
          <p className="text-sm text-gray-500">Total Cases</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{resolvedComplaints.length}</p>
          <p className="text-sm text-gray-500">Resolved Cases</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
              <Activity className="w-6 h-6 text-orange-600" />
            </div>
            <Clock className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{pendingComplaints.length}</p>
          <p className="text-sm text-gray-500">Active Cases</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{urgentComplaints.length}</p>
          <p className="text-sm text-gray-500">Urgent Cases</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Response Time Metrics</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Average Response Time</span>
              <span className="text-sm font-bold text-gray-900">4.2 minutes</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Fastest Response</span>
              <span className="text-sm font-bold text-emerald-600">1.8 minutes</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Resolution Rate</span>
              <span className="text-sm font-bold text-blue-600">
                {apiComplaints.length > 0 ? Math.round((resolvedComplaints.length / apiComplaints.length) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Triage Distribution</h3>
          <div className="space-y-3">
            {['URGENT', 'MODERATE', 'NON-URGENT'].map((level) => {
              const count = apiComplaints.filter(c => c.triage?.includes(level)).length;
              const percentage = apiComplaints.length > 0 ? (count / apiComplaints.length) * 100 : 0;
              return (
                <div key={level}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{level}</span>
                    <span className="text-sm font-bold text-gray-900">{count} cases</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        level === 'URGENT' ? 'bg-red-500' : 
                        level === 'MODERATE' ? 'bg-yellow-500' : 
                        'bg-green-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 pb-12">

        {activeView === 'grid' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Header */}
            <div className="mb-8 bg-linear-to-r from-slate-700 to-slate-800 rounded-2xl p-8 text-white shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2">Admin Control Center</h1>
                  <p className="text-slate-200 text-sm">Manage emergency requests and monitor system performance</p>
                </div>
                <button
                  onClick={() => navigate('/admin-map')}
                  className="px-5 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                >
                  <MapPin className="w-5 h-5" />
                  Map View
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
                    <Inbox className="w-6 h-6 text-orange-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Pending</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{pendingComplaints.length}</p>
                <p className="text-xs text-gray-500 mt-1">Awaiting response</p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Resolved</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{resolvedComplaints.length}</p>
                <p className="text-xs text-gray-500 mt-1">Successfully closed</p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Urgent</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{urgentComplaints.length}</p>
                <p className="text-xs text-gray-500 mt-1">High priority</p>
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-xs font-medium text-gray-500 uppercase">Total</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{apiComplaints.length}</p>
                <p className="text-xs text-gray-500 mt-1">All cases</p>
              </div>
            </div>

            {/* Main Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <button 
                onClick={() => setActiveView('issues')}
                className="group p-8 bg-white rounded-2xl border-2 border-gray-200 hover:border-orange-200 hover:shadow-xl transition-all text-left relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-orange-50 border-2 border-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform mb-4">
                    <Inbox className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Active Issues</h3>
                  <p className="text-gray-600 text-sm mb-4">Review and manage all pending emergency requests requiring attention</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-orange-600">View Cases →</span>
                    <span className="text-2xl font-bold text-orange-600">{pendingComplaints.length}</span>
                  </div>
                </div>
              </button>

              <button 
                onClick={() => setActiveView('analytics')}
                className="group p-8 bg-white rounded-2xl border-2 border-gray-200 hover:border-blue-200 hover:shadow-xl transition-all text-left relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-blue-50 border-2 border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform mb-4">
                    <BarChart3 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Analytics</h3>
                  <p className="text-gray-600 text-sm mb-4">View comprehensive statistics and performance metrics</p>
                  <span className="text-sm font-medium text-blue-600">View Dashboard →</span>
                </div>
              </button>

              <button 
                onClick={() => setActiveView('retriage')}
                className="group p-8 bg-white rounded-2xl border-2 border-gray-200 hover:border-purple-200 hover:shadow-xl transition-all text-left relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-purple-50 border-2 border-purple-100 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform mb-4">
                    <RefreshCw className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Re-Triage</h3>
                  <p className="text-gray-600 text-sm mb-4">Reassess and update priority levels for existing cases</p>
                  <span className="text-sm font-medium text-purple-600">Manage Priority →</span>
                </div>
              </button>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">System Status</h3>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span className="text-sm text-emerald-600 font-medium">All systems operational</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Emergency Services</span>
                    <span className="text-xs font-semibold text-emerald-600 px-2 py-1 bg-emerald-50 rounded-full">ONLINE</span>
                  </div>
                  <p className="text-xs text-gray-500">Response units ready</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">AI Triage System</span>
                    <span className="text-xs font-semibold text-emerald-600 px-2 py-1 bg-emerald-50 rounded-full">ACTIVE</span>
                  </div>
                  <p className="text-xs text-gray-500">Processing requests</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Database</span>
                    <span className="text-xs font-semibold text-emerald-600 px-2 py-1 bg-emerald-50 rounded-full">STABLE</span>
                  </div>
                  <p className="text-xs text-gray-500">All data synced</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Issues View */}
        {activeView === 'issues' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Active Issues</h2>
                <p className="text-gray-500 text-sm mt-1">Manage all pending emergency requests</p>
              </div>
              <button onClick={() => setActiveView('grid')} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-red-600 transition-colors border border-gray-200 rounded-lg hover:border-red-200">
                ← Back to Dashboard
              </button>
            </div>

            {pendingComplaints.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-900 font-semibold mb-1">No pending issues</p>
                <p className="text-gray-500 text-sm">All emergency requests have been resolved</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  {pendingComplaints.map(c => (
                    <motion.div 
                      key={c.id}
                      onClick={() => setSelectedComplaint(c)}
                      whileHover={{ scale: 1.01 }}
                      className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                        selectedComplaint?.id === c.id 
                          ? 'border-red-300 bg-red-50 shadow-lg' 
                          : 'border-gray-200 bg-white hover:border-gray-300 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            c.triage?.includes('URGENT') 
                              ? 'bg-red-100 text-red-600' 
                              : 'bg-yellow-100 text-yellow-600'
                          }`}>
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 font-medium">Case #{c.id}</p>
                            <p className="text-sm font-bold text-gray-900">{c.triage || 'PENDING'}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                          c.status === 'sent' ? 'bg-gray-100 text-gray-700' :
                          c.status === 'on_the_way' ? 'bg-blue-100 text-blue-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {c.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{c.issue}</p>
                    </motion.div>
                  ))}
                </div>

                <div>
                  {selectedComplaint ? renderComplaintDetail(selectedComplaint) : (
                    <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
                      <Inbox className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">Select a case to view details</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analytics View */}
        {activeView === 'analytics' && renderAnalytics()}

        {/* Retriage View */}
        {activeView === 'retriage' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Re-Triage System</h2>
                <p className="text-gray-500 text-sm mt-1">Reassess priority levels for cases</p>
              </div>
              <button onClick={() => setActiveView('grid')} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-red-600 transition-colors border border-gray-200 rounded-lg hover:border-red-200">
                ← Back to Dashboard
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
              <RefreshCw className="w-16 h-16 text-purple-500 mx-auto mb-4" />
              <p className="text-gray-900 font-semibold mb-2">Re-Triage Module</p>
              <p className="text-gray-500 text-sm">Advanced triage management system</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
