import React, { useState, useEffect } from 'react';
import { UserPlus, CheckCircle, CreditCard, Phone, User, Wallet, ShieldCheck, RefreshCw, Smartphone, Home, Briefcase, MapPin, Navigation, Clock, Trash2, History, Sparkles, LogOut, Trash, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TripHistoryItem } from '../types';

interface UserRegistrationProps {
  onSuccess?: (user: any) => void;
}

const POPULAR_COMMUTER_STOPS = [
  'Piazza', 'Mexico', 'Megenagna', 'Bole', 'Merkato', 'Kality', 'Jemmo', 'Shiro Meda', 'Tor Hailoch', 'CMC', 'Ayat', 'Saris', 'Kazanchis', 'Arat Kilo', 'Gotera', 'Autobus Tera'
];

export function UserRegistration({ onSuccess }: UserRegistrationProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [homeLocation, setHomeLocation] = useState('Jemmo');
  const [workLocation, setWorkLocation] = useState('Mexico');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registeredUser, setRegisteredUser] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('anbessa_registered_commuter');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [tripHistory, setTripHistory] = useState<TripHistoryItem[]>([]);

  useEffect(() => {
    try {
      const historyJson = localStorage.getItem('anbessa_trip_history');
      if (historyJson) {
        setTripHistory(JSON.parse(historyJson));
      }
    } catch (err) {
      console.error('Failed to load trip history:', err);
    }
  }, []);

  const clearHistory = () => {
    if (window.confirm('Clear all trip history?')) {
      localStorage.removeItem('anbessa_trip_history');
      setTripHistory([]);
    }
  };

  // Load latest list from storage to sync state
  useEffect(() => {
    if (registeredUser) {
      localStorage.setItem('anbessa_registered_commuter', JSON.stringify(registeredUser));
    } else {
      localStorage.removeItem('anbessa_registered_commuter');
    }
  }, [registeredUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanName.length < 2) {
      setError('Name must be at least 2 characters long.');
      return;
    }
    if (!cleanPhone) {
      setError('Please enter your phone number.');
      return;
    }
    if (cleanPhone.length < 8) {
      setError('Phone number must be at least 8 digits long.');
      return;
    }

    setLoading(true);

    try {
      // Create a random Chat ID to register
      const chatID = Math.floor(Math.random() * 900000000 + 100000000);
      const res = await fetch('/api/register-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          chatId: chatID,
          homeLocation,
          workLocation
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const userDataWithStops = {
          ...data.user,
          homeLocation,
          workLocation
        };
        setRegisteredUser(userDataWithStops);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to register. Please try again.');
      }
    } catch (err: any) {
      // Fallback local creation if offline
      const fallbackUser = {
        id: `ANB-${Math.floor(Math.random() * 90000 + 10000)}`,
        name: cleanName,
        phone: cleanPhone,
        chatId: Math.floor(Math.random() * 900000000 + 100000000),
        registeredAt: new Date().toLocaleDateString(),
        homeLocation,
        workLocation
      };
      setRegisteredUser(fallbackUser);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to log out of this commuter profile?')) {
      setRegisteredUser(null);
      setName('');
      setPhone('');
    }
  };

  if (registeredUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-10 py-10 pb-40 h-full overflow-y-auto custom-scrollbar bg-slate-50/30">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-10"
        >
          {/* Main ID Card */}
          <div className="bg-slate-900 text-white rounded-[3rem] p-10 shadow-[0_30px_100px_rgba(0,0,0,0.2)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-80 h-80 bg-green-500/10 rounded-full blur-[100px] -mr-40 -mt-40 group-hover:bg-green-500/20 transition-all duration-700" />
            
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
              <div className="space-y-6 flex-1">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/10">
                    <Sparkles size={20} className="text-amber-400" fill="currentColor" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Addis Commuter Hub</span>
                </div>
                
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Official Passenger</p>
                  <h2 className="text-4xl font-display font-black tracking-tight leading-tight">{registeredUser.name}</h2>
                  <div className="flex items-center space-x-3 text-slate-400 font-bold text-sm">
                    <Phone size={14} className="text-green-500" />
                    <span>{registeredUser.phone}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-6">
                  <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/5">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Home Terminal</p>
                    <p className="text-xs font-black truncate flex items-center space-x-2">
                      <Home size={12} className="text-green-500" />
                      <span>{registeredUser.homeLocation || 'N/A'}</span>
                    </p>
                  </div>
                  <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/5">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Work Terminal</p>
                    <p className="text-xs font-black truncate flex items-center space-x-2">
                      <Briefcase size={12} className="text-blue-500" />
                      <span>{registeredUser.workLocation || 'N/A'}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="md:text-right space-y-6 shrink-0 w-full md:w-auto">
                <div className="inline-block bg-white/5 backdrop-blur-md p-6 rounded-[2rem] border border-white/5 shadow-2xl">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Unique Identifier</p>
                  <p className="text-2xl font-mono font-black text-green-400">{registeredUser.id}</p>
                </div>
                
                <div className="flex md:justify-end items-center space-x-6">
                   <div className="text-right">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Balance</p>
                      <p className="text-xl font-display font-black">120.00 <span className="text-[10px] text-slate-400">ETB</span></p>
                   </div>
                   <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/5">
                      <Wallet size={20} className="text-amber-400" />
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Logs & History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Trip Intelligence</h3>
                <div className="flex items-center space-x-2">
                   <History size={14} className="text-slate-300" />
                   {tripHistory.length > 0 && (
                     <button onClick={clearHistory} className="text-[10px] font-black text-slate-300 hover:text-red-500 uppercase tracking-widest transition-colors">Clear</button>
                   )}
                </div>
              </div>
              
              <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 overflow-hidden relative">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-green-500 to-blue-500" />
                
                {tripHistory.length > 0 ? (
                  <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                    {tripHistory.map((trip) => (
                      <div key={trip.id} className="group relative pl-8 border-l border-slate-100 py-2">
                        <div className="absolute left-[-5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-slate-900 shadow-xl group-hover:scale-150 transition-transform" />
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{new Date(trip.timestamp).toLocaleDateString()}</span>
                            <span className="text-[9px] font-bold text-slate-300">{new Date(trip.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-sm font-black text-slate-900 group-hover:text-green-600 transition-colors truncate">
                            {trip.from} → {trip.to}
                          </p>
                          <div className="flex items-center space-x-3">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center bg-slate-50 px-2.5 py-1 rounded-lg">
                              <Zap size={10} className="mr-1.5 text-amber-500" />
                              {trip.directRoutesCount} Connections
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <History size={32} />
                    </div>
                    <p className="text-sm font-black text-slate-900">Archive Empty</p>
                    <p className="text-xs text-slate-400 font-bold max-w-xs mx-auto">Your journey history will populate as you use the smart planner.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                 <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">System Advantages</h3>
                 <div className="grid gap-4">
                    {[
                      { title: 'Default Routing', desc: `Pre-loads ${registeredUser.homeLocation || 'Home'} as your primary start terminal.`, icon: Navigation, color: 'green' },
                      { title: 'Instant Verification', desc: 'Auto-verified status for all simulated chat and lookup modules.', icon: ShieldCheck, color: 'blue' },
                      { title: 'Priority Access', desc: 'Your trip logs are processed with high-priority neural matching.', icon: Zap, color: 'amber' }
                    ].map((perk, i) => (
                      <div key={i} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-start space-x-5 group transition-all hover:shadow-xl hover:border-slate-200">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-slate-50 text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all`}>
                          <perk.icon size={24} />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">{perk.title}</h4>
                          <p className="text-xs text-slate-400 font-bold leading-relaxed">{perk.desc}</p>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => onSuccess && onSuccess(registeredUser)}
                  className="w-full bg-slate-900 text-white py-6 rounded-3xl text-xs font-black uppercase tracking-[0.3em] flex items-center justify-center space-x-4 transition-all hover:bg-slate-800 shadow-2xl shadow-slate-100 active:scale-95 group"
                >
                  <Navigation size={18} />
                  <span>Enter Smart Hub</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={handleReset}
                  className="w-full bg-white text-slate-400 py-5 rounded-3xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center space-x-3 transition-all hover:bg-red-50 hover:text-red-500 border border-transparent hover:border-red-100 active:scale-95"
                >
                  <LogOut size={14} />
                  <span>Logout Hub Session</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-16 pb-40 h-full overflow-y-auto custom-scrollbar bg-slate-50/30">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        {/* Banner / Intro */}
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-slate-900 text-white rounded-[2.25rem] flex items-center justify-center mx-auto shadow-2xl shadow-slate-200">
            <UserPlus size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-display font-black text-slate-900 tracking-tight">Access Hub</h2>
            <p className="text-slate-400 font-bold text-sm max-w-xs mx-auto leading-relaxed">
              Register your commuter profile to personalize your city transit experience.
            </p>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-[3rem] p-10 shadow-[0_30px_100px_rgba(0,0,0,0.04)] border border-slate-50">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">Identity</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-slate-300 group-focus-within:text-slate-900 transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Full Legal Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50/50 border-2 border-transparent focus:border-slate-900 focus:bg-white text-slate-900 rounded-2xl pl-14 pr-6 py-4 text-sm font-bold transition-all focus:outline-none placeholder:text-slate-300"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">Mobile Contact</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none text-slate-300 group-focus-within:text-slate-900 transition-colors">
                    <Phone size={18} />
                  </div>
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50/50 border-2 border-transparent focus:border-slate-900 focus:bg-white text-slate-900 rounded-2xl pl-14 pr-6 py-4 text-sm font-bold transition-all focus:outline-none placeholder:text-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">Home Base</label>
                  <select
                    value={homeLocation}
                    onChange={(e) => setHomeLocation(e.target.value)}
                    className="w-full bg-slate-50/50 border-2 border-transparent focus:border-slate-900 focus:bg-white text-slate-900 rounded-2xl px-6 py-4 text-sm font-black transition-all focus:outline-none appearance-none cursor-pointer"
                  >
                    {POPULAR_COMMUTER_STOPS.map(stop => (
                      <option key={`home-${stop}`} value={stop}>{stop}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">Work Hub</label>
                  <select
                    value={workLocation}
                    onChange={(e) => setWorkLocation(e.target.value)}
                    className="w-full bg-slate-50/50 border-2 border-transparent focus:border-slate-900 focus:bg-white text-slate-900 rounded-2xl px-6 py-4 text-sm font-black transition-all focus:outline-none appearance-none cursor-pointer"
                  >
                    {POPULAR_COMMUTER_STOPS.map(stop => (
                      <option key={`work-${stop}`} value={stop}>{stop}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-red-50 text-red-600 text-[10px] font-black uppercase tracking-widest rounded-2xl border border-red-100 flex items-center space-x-3"
              >
                <ShieldCheck size={16} />
                <span>{error}</span>
              </motion.div>
            )}

            <div className="space-y-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-5 rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-2xl shadow-slate-200 transition-all flex items-center justify-center space-x-3 disabled:opacity-70 disabled:pointer-events-none active:scale-95"
              >
                {loading ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <>
                    <CheckCircle size={18} />
                    <span>Establish Session</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const guestUser = { 
                    id: 'GUEST-' + Math.floor(Math.random() * 9000), 
                    name: 'Guest Passenger', 
                    phone: 'Not provided',
                    isGuest: true,
                    homeLocation: 'Piazza',
                    workLocation: 'Mexico'
                  };
                  try {
                    localStorage.setItem('anbessa_registered_commuter', JSON.stringify(guestUser));
                  } catch (e) {}
                  if (onSuccess) onSuccess(guestUser);
                }}
                className="w-full bg-white text-slate-400 font-black py-5 rounded-2xl text-[10px] uppercase tracking-[0.2em] border border-transparent hover:bg-slate-50 hover:text-slate-600 transition-all"
              >
                Continue as Anonymous
              </button>
            </div>
          </form>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-2 gap-6 px-4">
          <div className="space-y-3">
             <div className="w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-slate-100">
                <MapPin size={20} />
             </div>
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Routing</p>
             <p className="text-[11px] font-bold text-slate-600 leading-relaxed">Auto-sync home & work terminals for faster planning.</p>
          </div>
          <div className="space-y-3">
             <div className="w-10 h-10 bg-white text-slate-900 rounded-2xl flex items-center justify-center shadow-xl shadow-slate-50 border border-slate-50">
                <Smartphone size={20} />
             </div>
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Wallet</p>
             <p className="text-[11px] font-bold text-slate-600 leading-relaxed">Pre-activated 120 ETB balance for simulated ticketing.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

