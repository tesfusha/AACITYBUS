import React, { useState, useEffect } from 'react';
import { Home, Briefcase, MapPin, Compass, TrendingUp, Calendar, ArrowRight, Zap, Navigation, Sparkles, Map } from 'lucide-react';
import { motion } from 'motion/react';
import { TripHistoryItem } from '../types';

interface DashboardProps {
  onPlanTrip: () => void;
}

export function Dashboard({ onPlanTrip }: DashboardProps) {
  const [user, setUser] = useState<any>(null);
  const [history, setHistory] = useState<TripHistoryItem[]>([]);
  const [stats, setStats] = useState({
    totalTrips: 0,
    estimatedDistance: 0,
    savedCarbon: 0
  });

  useEffect(() => {
    // Load User Data
    try {
      const userJson = localStorage.getItem('anbessa_registered_commuter');
      if (userJson) {
        setUser(JSON.parse(userJson));
      }

      // Load History
      const historyJson = localStorage.getItem('anbessa_trip_history');
      if (historyJson) {
        const historyData: TripHistoryItem[] = JSON.parse(historyJson);
        setHistory(historyData);
        
        // Calculate Stats (Mock distance: ~6.5km per planned trip)
        const total = historyData.length;
        setStats({
          totalTrips: total,
          estimatedDistance: total * 6.8,
          savedCarbon: total * 1.2 // kg CO2 saved compared to driving
        });
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }, []);

  const latestTrip = history.length > 0 ? history[0] : null;

  return (
    <div className="space-y-10 pb-32 max-w-4xl mx-auto px-4 pt-4">
      {/* Welcome Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[3rem] p-10 shadow-[0_30px_100px_rgba(0,0,0,0.04)] border border-slate-50 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-[80px] -mr-32 -mt-32" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center md:justify-between gap-8">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 text-slate-400 mb-2">
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Commuter Dashboard</span>
              <Sparkles size={12} className="text-amber-400" fill="currentColor" />
            </div>
            <h2 className="text-4xl font-display font-black text-slate-900 tracking-tight leading-tight">
              Welcome back, <br/>
              <span className="text-slate-900/40">{user?.name?.split(' ')[0] || 'Passenger'}</span>
            </h2>
            <p className="text-slate-400 font-bold text-base mt-2">Optimize your city travel today.</p>
          </div>
          <div className="w-24 h-24 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.2)]">
            <Zap size={40} fill="currentColor" className="text-amber-400" />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
          {[
            { label: 'Network Distance', val: stats.estimatedDistance.toFixed(1), unit: 'km', icon: Navigation, color: 'blue' },
            { label: 'Planned Trips', val: stats.totalTrips, unit: '', icon: TrendingUp, color: 'green' },
            { label: 'CO₂ Avoided', val: stats.savedCarbon.toFixed(1), unit: 'kg', icon: Zap, color: 'amber' }
          ].map((stat, i) => (
            <div key={i} className="bg-slate-50/50 rounded-[1.75rem] p-6 border border-slate-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-100 group">
              <div className={`flex items-center space-x-2 mb-3 text-${stat.color}-600`}>
                <stat.icon size={16} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">{stat.label}</span>
              </div>
              <p className="text-3xl font-display font-black text-slate-900">
                {stat.val}
                <span className="text-xs font-bold text-slate-400 ml-1">{stat.unit}</span>
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Saved Locations */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Commute Hubs</h3>
          <div className="h-[1px] flex-1 bg-slate-100 mx-6" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2">
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 hover:border-slate-900 transition-all group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-green-500/10" />
            <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
              <Home size={28} />
            </div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Base Terminal</p>
            <p className="text-lg font-black text-slate-900 mt-2 truncate leading-tight">{user?.homeLocation || 'Configure in profile'}</p>
          </motion.div>
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 hover:border-slate-900 transition-all group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-blue-500/10" />
            <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
              <Briefcase size={28} />
            </div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Destination Hub</p>
            <p className="text-lg font-black text-slate-900 mt-2 truncate leading-tight">{user?.workLocation || 'Configure in profile'}</p>
          </motion.div>
        </div>
      </div>

      {/* Latest Trip / Next Potential */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Recent Activity</h3>
          <div className="h-[1px] flex-1 bg-slate-100 mx-6" />
        </div>
        <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
          {latestTrip ? (
            <div className="space-y-8">
              <div className="flex items-center space-x-8">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-green-500 ring-8 ring-green-50" />
                  <div className="w-0.5 h-12 bg-slate-100 my-1 border-dashed border-l-2" />
                  <div className="w-3 h-3 rounded-full bg-red-500 ring-8 ring-red-50" />
                </div>
                <div className="flex-1 space-y-8">
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">From</p>
                    <p className="text-xl font-black text-slate-900 truncate">{latestTrip.from}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">To</p>
                    <p className="text-xl font-black text-slate-900 truncate">{latestTrip.to}</p>
                  </div>
                </div>
                <button 
                  onClick={onPlanTrip}
                  className="w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center shadow-2xl shadow-slate-200 active:scale-95 transition-all hover:bg-slate-800 shrink-0"
                >
                  <ArrowRight size={28} />
                </button>
              </div>
              <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-3 text-slate-400">
                  <Calendar size={14} />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Logged: {new Date(latestTrip.timestamp).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="bg-green-50 text-green-600 border border-green-100 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest">
                    {latestTrip.directRoutesCount} Connections found
                  </span>
                  {latestTrip.transferRoutesCount > 0 && (
                    <span className="bg-blue-50 text-blue-600 border border-blue-100 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest">
                      {latestTrip.transferRoutesCount} Transfers
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <Compass size={40} />
              </div>
              <h3 className="text-xl font-black text-slate-900">Pathfinder Idle</h3>
              <p className="text-slate-400 font-bold text-sm mt-2 mb-8">Start your first smart commute search.</p>
              <button 
                onClick={onPlanTrip}
                className="bg-slate-900 hover:bg-slate-800 text-white px-10 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] transition-all shadow-2xl shadow-slate-200"
              >
                Launch Smart Planner
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Network Tips */}
      <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-slate-200 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-green-500/10 rounded-full blur-[100px] -mr-40 -mt-40 group-hover:bg-green-500/20 transition-all duration-700" />
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="w-16 h-16 bg-white/10 rounded-[1.25rem] flex items-center justify-center backdrop-blur-md shrink-0">
            <Map size={32} className="text-green-400" />
          </div>
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-green-400">Commuter Intelligence</span>
            </div>
            <h4 className="text-2xl font-display font-black leading-tight tracking-tight">Sync your commute with major terminals.</h4>
            <p className="text-slate-400 text-sm mt-3 leading-relaxed font-bold">Choosing Piazza or Mexico as transfer hubs typically reduces wait times by 22% during peak hours.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
