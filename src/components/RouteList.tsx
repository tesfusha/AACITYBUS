import React, { useState, useRef, useEffect } from 'react';
import { Search, Navigation, Clock, ChevronRight, MapPin, BusFront, MessageSquare, Sparkles, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BusRoute } from '../types';
import { ROUTES } from '../data';

interface RouteListProps {
  routes: BusRoute[];
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onSelectRoute: (route: BusRoute) => void;
  onSwitchToBot: () => void;
}

export function RouteList({ routes, searchTerm, onSearchChange, onSelectRoute, onSwitchToBot }: RouteListProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [visibleCount, setVisibleCount] = useState(15);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleCount(15);
  }, [searchTerm]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const getSuggestions = () => {
    if (!searchTerm.trim()) return [];
    const term = searchTerm.toLowerCase().trim();
    const suggestions: { type: 'route' | 'stop', text: string, data: any }[] = [];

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

    // Find matching stops
    const matchedStops = new Set<string>();
    ROUTES.forEach(r => {
      r.stops.forEach(s => {
        if (fuzzyMatch(s, term) && !matchedStops.has(s)) {
          matchedStops.add(s);
          suggestions.push({ type: 'stop', text: s, data: s });
        }
      });
    });

    // Find matching route names and numbers
    ROUTES.forEach(r => {
      if (fuzzyMatch(r.id, term) || fuzzyMatch(r.name, term)) {
         suggestions.push({ type: 'route', text: `Route ${r.id}: ${r.name}`, data: r });
      }
    });

    return suggestions.slice(0, 8); // Limit to top 8
  };

  const suggestions = getSuggestions();
  const visibleRoutes = routes.slice(0, visibleCount);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-6 md:p-8 overflow-y-auto pb-32 h-full custom-scrollbar bg-slate-50/30">
      <div className="mb-10 relative" ref={wrapperRef}>
        <div className="flex items-center justify-between mb-4 px-1">
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">Routes</h1>
          <div className="flex items-center space-x-2 text-slate-400">
            <Map size={16} />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{routes.length} Active Lines</span>
          </div>
        </div>
        
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="text-slate-400 group-focus-within:text-slate-900 transition-colors" size={20} />
          </div>
          <input 
            type="text" 
            placeholder="Bus number, terminal, or stop..."
            className="w-full bg-white border-2 border-slate-100 rounded-[1.5rem] py-4 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:border-slate-900 transition-all shadow-sm focus:shadow-xl focus:shadow-slate-100"
            value={searchTerm}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
          />
        </div>
        
        <AnimatePresence>
          {showSuggestions && suggestions.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-30 w-full mt-3 bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-50 max-h-72 overflow-y-auto custom-scrollbar overflow-hidden"
            >
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="px-6 py-4 hover:bg-slate-50 cursor-pointer flex items-center space-x-4 border-b border-slate-50 last:border-0 group transition-colors"
                  onClick={() => {
                    if (suggestion.type === 'route') {
                      onSelectRoute(suggestion.data);
                      onSearchChange('');
                    } else {
                      onSearchChange(suggestion.text);
                    }
                    setShowSuggestions(false);
                  }}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${suggestion.type === 'route' ? 'bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white' : 'bg-slate-50 text-slate-400'}`}>
                    {suggestion.type === 'route' ? <BusFront size={16} /> : <MapPin size={16} />}
                  </div>
                  <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 truncate transition-colors">{suggestion.text}</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Chat Bot Banner Promo Callout */}
      <motion.div 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onSwitchToBot}
        className="mb-10 bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200 cursor-pointer relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="w-16 h-16 bg-white/10 text-white rounded-[1.5rem] flex items-center justify-center backdrop-blur-md group-hover:bg-white/20 transition-colors">
               <MessageSquare size={32} />
            </div>
            <div className="text-left">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Smart Assistant</span>
                <Sparkles size={12} className="text-amber-400" fill="currentColor" />
              </div>
              <h4 className="text-xl font-display font-black tracking-tight">Need help navigating?</h4>
              <p className="text-sm text-slate-400 font-bold mt-1">Talk to our live AI commuter assistant.</p>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
            <ChevronRight size={24} />
          </div>
        </div>
      </motion.div>

      <div className="mb-2">
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Popular Bus Lines</h2>
          <div className="h-[1px] flex-1 bg-slate-100 mx-4" />
        </div>
        
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {visibleRoutes.map((route) => (
            <motion.div 
              key={route.id} 
              variants={item}
              onClick={() => onSelectRoute(route)}
              className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm cursor-pointer hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:border-slate-200 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center space-x-5">
                <div className="bg-slate-50 text-slate-900 font-black rounded-2xl w-14 h-14 flex items-center justify-center text-xl group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                  {route.id}
                </div>
                <div className="text-left">
                  <h3 className="font-black text-slate-800 group-hover:text-slate-900 transition-colors leading-tight mb-1 line-clamp-1">{route.name}</h3>
                  <div className="flex items-center text-slate-400 text-[10px] font-bold uppercase tracking-widest space-x-4">
                    <span className="flex items-center"><Navigation size={12} className="mr-1.5 text-slate-300" /> {route.distance}</span>
                    <span className="flex items-center"><Clock size={12} className="mr-1.5 text-slate-300" /> {route.time}</span>
                  </div>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-slate-100 group-hover:text-slate-900 transition-all opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0">
                <ChevronRight size={20} />
              </div>
            </motion.div>
          ))}
          {routes.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                <Search size={32} />
              </div>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">No routes found matching your search</p>
            </div>
          )}
        </motion.div>
        
        {visibleCount < routes.length && (
          <button 
            onClick={() => setVisibleCount(prev => prev + 15)}
            className="w-full mt-10 py-5 bg-white border border-slate-100 text-slate-900 font-black rounded-2xl hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-sm flex items-center justify-center text-xs uppercase tracking-[0.2em] active:scale-[0.98]"
          >
            Load More Routes
          </button>
        )}
      </div>
    </div>
  );
}
