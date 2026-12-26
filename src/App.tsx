import { useState, useEffect } from 'react';
import { Map, Heart, MessageSquare, Navigation as NavigationIcon, BusFront, Compass, UserPlus, Menu, X, LayoutDashboard, Sparkles, User, Zap, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { RouteList } from './components/RouteList';
import { RouteDetails } from './components/RouteDetails';
import { ChatBot } from './components/ChatBot';
import { TripPlanner } from './components/TripPlanner';
import { UserRegistration } from './components/UserRegistration';
import { Dashboard } from './components/Dashboard';
import { ROUTES } from './data';
import { BusRoute } from './types';

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoute, setSelectedRoute] = useState<BusRoute | null>(null);
  const [activeTab, setActiveTab] = useState(() => {
    try {
      return localStorage.getItem('anbessa_registered_commuter') ? 'dashboard' : 'register';
    } catch {
      return 'register';
    }
  });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRegistered, setIsRegistered] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem('anbessa_registered_commuter');
    } catch {
      return false;
    }
  });

  // Track and enforce user registration status from localStorage
  useEffect(() => {
    const checkRegistration = () => {
      try {
        const registered = !!localStorage.getItem('anbessa_registered_commuter');
        if (registered !== isRegistered) {
          setIsRegistered(registered);
        }
      } catch {
        // Safe fallback
      }
    };

    // Periodically sync status if changed elsewhere (such as resetting custom profile)
    const interval = setInterval(checkRegistration, 300);
    return () => clearInterval(interval);
  }, [isRegistered]);

  // Enforce redirection to the 'register' tab if user is not registered
  useEffect(() => {
    if (!isRegistered && activeTab !== 'register') {
      setActiveTab('register');
    }
  }, [isRegistered, activeTab]);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('anbessa_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('anbessa_favorites', JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds(prev => 
      prev.includes(id) ? prev.filter(fId => fId !== id) : [...prev, id]
    );
  };

  const currentRoutes = activeTab === 'favorites' 
    ? ROUTES.filter(r => favoriteIds.includes(r.id))
    : ROUTES;

  const filteredRoutes = currentRoutes.filter(route => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    
    const fuzzyMatch = (str: string, pattern: string) => {
      pattern = pattern.replace(/\s+/g, '').toLowerCase();
      str = str.toLowerCase();
      let patternIdx = 0;
      let strIdx = 0;
      while (patternIdx < pattern.length && strIdx < str.length) {
        if (pattern[patternIdx] === str[strIdx]) patternIdx++;
        strIdx++;
      }
      return patternIdx === pattern.length;
    };

    // Fuzzy matching logic: checking subsequence in ID, Name, or Stops
    if (fuzzyMatch(route.id, term)) return true;
    if (fuzzyMatch(route.name, term)) return true;
    if (route.stops.some(stop => fuzzyMatch(stop, term))) return true;
    
    return false;
  });

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'routes', label: 'Routes', icon: NavigationIcon },
    { id: 'planner', label: 'Pathfinder', icon: Compass },
    { id: 'favorites', label: 'Saved', icon: Heart },
    { id: 'bot', label: 'Support', icon: MessageSquare },
    { id: 'register', label: 'Access', icon: UserPlus },
  ];

  const handleNavClick = (id: string) => {
    if (!isRegistered && id !== 'register') return;
    setActiveTab(id);
    setSelectedRoute(null);
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white selection:bg-slate-900 selection:text-white font-sans flex flex-col">
      {/* Website Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 transition-all">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex justify-between h-24 items-center">
            {/* Logo */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center space-x-3 cursor-pointer group" 
              onClick={() => handleNavClick('dashboard')}
            >
              <div className="bg-slate-900 p-2.5 rounded-2xl shadow-xl shadow-slate-200 transition-transform group-hover:rotate-6">
                <BusFront className="text-white" size={24} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-display font-black text-slate-900 tracking-tight leading-none">AddisHub</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">Smart Transit</span>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center bg-slate-50 p-1.5 rounded-[1.5rem] border border-slate-100">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                const isDisabled = !isRegistered && item.id !== 'register';
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    disabled={isDisabled}
                    className={`px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center space-x-2 relative ${
                      isDisabled 
                        ? 'opacity-20 cursor-not-allowed text-slate-400' 
                        : isActive 
                          ? 'bg-white text-slate-900 shadow-xl shadow-slate-100' 
                          : 'text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <item.icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center space-x-4">
               {isRegistered && (
                 <motion.button 
                   whileHover={{ scale: 1.05 }}
                   onClick={() => handleNavClick('register')}
                   className="hidden md:flex items-center space-x-3 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl shadow-slate-200 transition-all hover:bg-slate-800"
                 >
                    <User size={18} />
                    <span className="text-[11px] font-black uppercase tracking-widest">My Profile</span>
                 </motion.button>
               )}
               
               {/* Mobile Menu Toggle */}
               <div className="lg:hidden">
                 <button 
                   onClick={() => setIsMenuOpen(!isMenuOpen)}
                   className="w-12 h-12 flex items-center justify-center text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors"
                 >
                   {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                 </button>
               </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="lg:hidden absolute top-full inset-x-0 bg-white border-b border-slate-100 shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-6 space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    disabled={!isRegistered && item.id !== 'register'}
                    className={`w-full text-left px-6 py-5 rounded-[1.5rem] text-sm font-black uppercase tracking-[0.2em] flex items-center space-x-4 transition-all ${
                      activeTab === item.id ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'
                    } ${(!isRegistered && item.id !== 'register') ? 'opacity-20' : ''}`}
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Header (Contextual) */}
      {!selectedRoute && activeTab === 'routes' && (
        <div className="bg-slate-900 text-white py-24 md:py-32 px-6 relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-[120px] -mr-64 -mt-64" />
          <div className="max-w-7xl mx-auto text-center relative z-10 space-y-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center space-x-3 bg-white/5 backdrop-blur-md px-6 py-3 rounded-full border border-white/5"
            >
               <Sparkles size={16} className="text-amber-400" fill="currentColor" />
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Addis Ababa Smart Network</span>
            </motion.div>
            <h2 className="text-5xl md:text-7xl font-display font-black tracking-tight leading-tight max-w-4xl mx-auto">
              The smartest way <br/> 
              to navigate <span className="text-slate-400">the city.</span>
            </h2>
            <p className="text-slate-400 text-lg md:text-xl font-bold max-w-2xl mx-auto leading-relaxed">
              Real-time route processing, intelligent pathfinding, and premium commuter support for the Anbessa Network.
            </p>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 lg:px-10 py-12 md:py-20 flex-1 w-full">
        <motion.div 
          layout
          className="min-h-[700px] flex flex-col relative"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + (selectedRoute ? selectedRoute.id : '')}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 flex flex-col"
            >
              {activeTab === 'dashboard' ? (
                <Dashboard onPlanTrip={() => handleNavClick('planner')} />
              ) : activeTab === 'bot' ? (
                <ChatBot 
                  onSelectRoute={(route) => {
                    setSelectedRoute(route);
                    setActiveTab('routes');
                  }}
                  openTab={handleNavClick}
                />
              ) : activeTab === 'planner' ? (
                <TripPlanner
                  onSelectRoute={(route) => {
                    setSelectedRoute(route);
                    setActiveTab('routes');
                  }}
                  openTab={handleNavClick}
                />
              ) : activeTab === 'register' ? (
                <UserRegistration onSuccess={(user) => {
                  try {
                    localStorage.setItem('anbessa_registered_commuter', JSON.stringify(user));
                    setIsRegistered(true);
                    setActiveTab('dashboard');
                  } catch (err) {
                    setIsRegistered(true);
                    setActiveTab('dashboard');
                  }
                }} />
              ) : selectedRoute ? (
                <RouteDetails 
                  route={selectedRoute} 
                  onBack={() => setSelectedRoute(null)} 
                  isFavorite={favoriteIds.includes(selectedRoute.id)}
                  onToggleFavorite={() => toggleFavorite(selectedRoute.id)}
                />
              ) : (
                <RouteList 
                  routes={filteredRoutes}
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  onSelectRoute={setSelectedRoute}
                  onSwitchToBot={() => handleNavClick('bot')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Website Footer */}
      <footer className="bg-white border-t border-slate-100 py-24 shrink-0 overflow-hidden relative">
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-slate-50 rounded-full blur-[120px] -ml-48 -mb-48 opacity-50" />
        <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-16">
            <div className="lg:col-span-2 space-y-10">
              <div className="flex items-center space-x-3">
                <div className="bg-slate-900 p-2.5 rounded-2xl shadow-xl shadow-slate-100">
                  <BusFront className="text-white" size={24} />
                </div>
                <span className="text-2xl font-display font-black text-slate-900 tracking-tight">AddisHub</span>
              </div>
              <p className="text-lg font-bold text-slate-400 leading-relaxed max-w-md">
                The premier commuter intelligence platform for Addis Ababa. Designed for speed, precision, and the modern traveler.
              </p>
              <div className="flex items-center space-x-8">
                 <div className="flex items-center space-x-2 text-green-600">
                    <ShieldCheck size={20} />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Verified Hub</span>
                 </div>
                 <div className="flex items-center space-x-2 text-blue-600">
                    <Zap size={20} />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Real-time Sync</span>
                 </div>
              </div>
            </div>
            
            <div className="space-y-8">
              <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">Navigator</h4>
              <ul className="space-y-4">
                {navItems.slice(0, 4).map(item => (
                  <li key={item.id}>
                    <button 
                      onClick={() => handleNavClick(item.id)}
                      className="text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-8">
              <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">Support</h4>
              <p className="text-sm font-bold text-slate-400 leading-relaxed">
                Connect with our AI assistant for real-time network status and routing intelligence.
              </p>
              <button 
                onClick={() => handleNavClick('bot')}
                className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] shadow-2xl shadow-slate-200 transition-all hover:bg-slate-800"
              >
                Launch Assistant
              </button>
            </div>
          </div>
          
          <div className="border-t border-slate-100 mt-24 pt-12 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
              &copy; {new Date().getFullYear()} AddisHub Smart Transit
            </p>
            <div className="flex items-center space-x-8">
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest cursor-pointer hover:text-slate-900 transition-colors">Privacy</span>
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest cursor-pointer hover:text-slate-900 transition-colors">Terms</span>
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest cursor-pointer hover:text-slate-900 transition-colors">Status</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
