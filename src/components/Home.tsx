import React from 'react';
import { ShieldAlert, Users, History, CheckCircle, Zap, Activity, TrendingUp, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const bgImage = 'https://images.unsplash.com/photo-1625258110620-b213f56b9267?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWVyZ2VuY3klMjByZXNwb25zZSUyMHBhcmFtZWRpYyUyMGFtYnVsYW5jZXxlbnwxfHx8fDE3NzQ1NTA4MjR8MA&ixlib=rb-4.1.0&q=80&w=1080';

  return (
    <div
      className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-6 text-center bg-cover bg-center relative"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-linear-to-br from-black/70 via-black/60 to-black/70 backdrop-blur-[2px]"></div>

      {/* MAIN CONTENT */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl relative z-10"
      >
        {/* Title */}
        <div className="mb-6">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-block px-6 py-2 bg-red-600/20 backdrop-blur-sm border border-red-400/30 rounded-full mb-6"
          >
            <span className="text-red-300 text-sm font-semibold uppercase tracking-wider">AI-Powered Emergency Response</span>
          </motion.div>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight leading-tight">
          Emergency Response
          <br />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-red-400 to-red-600">System</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-gray-200 mb-12 leading-relaxed max-w-3xl mx-auto font-light">
          Intelligent triage, real-time tracking, and peer-to-peer alerts powered by advanced AI technology
        </p>

        {/* ACTION BUTTONS */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col md:flex-row gap-4 justify-center mb-8"
        >
          <a 
            href="/login"
            className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-xl font-semibold shadow-2xl shadow-red-900/50 transition-all hover:scale-105 flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-5 h-5" />
            Request Emergency Help
          </a>

          <a
            href="/signup"
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-10 py-4 rounded-xl font-semibold border-2 border-white/30 transition-all hover:scale-105 flex items-center justify-center gap-2"
          >
            <Users className="w-5 h-5" />
            Join as Responder
          </a>
        </motion.div>

        {/* LIVE INDICATOR */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 flex items-center justify-center gap-3"
        >
          <div className="relative">
            <span className="w-3 h-3 bg-emerald-400 rounded-full block animate-ping absolute"></span>
            <span className="w-3 h-3 bg-emerald-400 rounded-full block relative"></span>
          </div>
          <span className="text-emerald-300 text-sm font-medium">System Operational • 24/7 Monitoring Active</span>
        </motion.div>
      </motion.div>

      {/* FEATURE CARDS */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-6xl w-full relative z-10"
      >
        {[
          { icon: ShieldAlert, label: 'Disaster Help', color: 'from-red-500 to-red-600', textColor: 'text-red-300' },
          { icon: Users, label: 'Public Alerts', color: 'from-orange-500 to-orange-600', textColor: 'text-orange-300' },
          { icon: Activity, label: 'Live Tracking', color: 'from-blue-500 to-blue-600', textColor: 'text-blue-300' },
          { icon: TrendingUp, label: 'AI Triage', color: 'from-emerald-500 to-emerald-600', textColor: 'text-emerald-300' },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 + i * 0.1 }}
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-2xl flex flex-col items-center gap-4 shadow-xl hover:shadow-2xl hover:bg-white/10 transition-all cursor-pointer group"
          >
            <div className={`w-14 h-14 rounded-xl bg-linear-to-br ${item.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
              <item.icon className="w-7 h-7 text-white" />
            </div>
            <span className={`text-sm font-semibold text-white group-hover:${item.textColor} transition-colors`}>
              {item.label}
            </span>
          </motion.div>
        ))}
      </motion.div>

      {/* Stats Section */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full relative z-10"
      >
        {[
          { value: '< 4min', label: 'Avg Response Time', icon: Zap },
          { value: '99.8%', label: 'System Uptime', icon: CheckCircle },
          { value: '24/7', label: 'Support Available', icon: MapPin },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.3 + i * 0.1 }}
            className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6 text-center"
          >
            <stat.icon className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <p className="text-4xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-sm text-gray-300">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}