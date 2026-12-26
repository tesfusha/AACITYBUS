import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, ChevronRight, BusFront, ArrowRight, ArrowUpDown, Search, AlertCircle, Compass, HelpCircle, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BusRoute } from '../types';
import { ROUTES } from '../data';

// ... (types and helper functions remain the same)

interface TripPlannerProps {
  onSelectRoute: (route: BusRoute) => void;
  openTab: (tab: string) => void;
}

interface DirectRouteSuggestion {
  route: BusRoute;
  startIndex: number;
  endIndex: number;
  stopsCount: number;
}

interface TransferRouteSuggestion {
  route1: BusRoute;
  route2: BusRoute;
  startStop: string;
  transferStop: string;
  endStop: string;
  stopsCount1: number;
  stopsCount2: number;
}

const ALL_STOPS = Array.from(
  new Set(ROUTES.flatMap(r => r.stops))
).sort((a, b) => a.localeCompare(b));

const POPULAR_TERMINALS = [
  'Piazza', 'Mexico', 'Megenagna', 'Bole', 'Merkato', 'Kality', 'Jemmo', 'Shiro Meda'
];

export function TripPlanner({ onSelectRoute, openTab }: TripPlannerProps) {
  const [userProfile] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('anbessa_registered_commuter');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [startStop, setStartStop] = useState(() => userProfile?.homeLocation || '');
  const [endStop, setEndStop] = useState(() => userProfile?.workLocation || '');
  
  const [startQuery, setStartQuery] = useState(() => userProfile?.homeLocation || '');
  const [endQuery, setEndQuery] = useState(() => userProfile?.workLocation || '');
  
  const [startSuggestions, setStartSuggestions] = useState<string[]>([]);
  const [endSuggestions, setEndSuggestions] = useState<string[]>([]);
  
  const [showStartDropdown, setShowStartDropdown] = useState(false);
  const [showEndDropdown, setShowEndDropdown] = useState(false);

  const [directResults, setDirectResults] = useState<DirectRouteSuggestion[]>([]);
  const [transferResults, setTransferResults] = useState<TransferRouteSuggestion[]>([]);
  const [startBuses, setStartBuses] = useState<BusRoute[]>([]);
  const [endBuses, setEndBuses] = useState<BusRoute[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const startRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (startRef.current && !startRef.current.contains(event.target as Node)) {
        setShowStartDropdown(false);
      }
      if (endRef.current && !endRef.current.contains(event.target as Node)) {
        setShowEndDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter start suggestions
  useEffect(() => {
    if (!startQuery.trim()) {
      setStartSuggestions([]);
      return;
    }
    const filtered = ALL_STOPS.filter(stop => 
      stop.toLowerCase().includes(startQuery.toLowerCase())
    ).slice(0, 5);
    setStartSuggestions(filtered);
  }, [startQuery]);

  // Filter end suggestions
  useEffect(() => {
    if (!endQuery.trim()) {
      setEndSuggestions([]);
      return;
    }
    const filtered = ALL_STOPS.filter(stop => 
      stop.toLowerCase().includes(endQuery.toLowerCase())
    ).slice(0, 5);
    setEndSuggestions(filtered);
  }, [endQuery]);

  const handleSwapStops = () => {
    const tempQuery = startQuery;
    const tempStop = startStop;
    
    setStartQuery(endQuery);
    setStartStop(endStop);
    
    setEndQuery(tempQuery);
    setEndStop(tempStop);
    
    // Clear results
    setDirectResults([]);
    setTransferResults([]);
    setHasSearched(false);
  };

  const selectPopularTerminal = (name: string, type: 'start' | 'end') => {
    // Find closest match in the actual ALL_STOPS list
    const exactStop = ALL_STOPS.find(stop => stop.toLowerCase().includes(name.toLowerCase())) || name;
    if (type === 'start') {
      setStartStop(exactStop);
      setStartQuery(exactStop);
      setShowStartDropdown(false);
    } else {
      setEndStop(exactStop);
      setEndQuery(exactStop);
      setShowEndDropdown(false);
    }
  };

  const handlePlanTrip = () => {
    if (!startStop || !endStop) return;
    
    setHasSearched(true);
    
    // 1. Direct Routes Finder
    const directs: DirectRouteSuggestion[] = [];
    ROUTES.forEach(route => {
      const startIndex = route.stops.findIndex(s => s.toLowerCase() === startStop.toLowerCase());
      const endIndex = route.stops.findIndex(s => s.toLowerCase() === endStop.toLowerCase());
      
      // Stop exists and travels in the correct sequence direction
      if (startIndex !== -1 && endIndex !== -1 && startIndex < endIndex) {
        directs.push({
          route,
          startIndex,
          endIndex,
          stopsCount: endIndex - startIndex
        });
      }
    });

    // 2. Transferred Routes Finder (Only perform if 0 direct routes OR as secondary recommendations)
    const transfers: TransferRouteSuggestion[] = [];
    const routesFromStart = ROUTES.filter(r => r.stops.some(s => s.toLowerCase() === startStop.toLowerCase()));
    const routesToEnd = ROUTES.filter(r => r.stops.some(s => s.toLowerCase() === endStop.toLowerCase()));

    routesFromStart.forEach(r1 => {
      routesToEnd.forEach(r2 => {
        if (r1.id === r2.id) return; // Same route is direct, already processed

        const r1StartIndex = r1.stops.findIndex(s => s.toLowerCase() === startStop.toLowerCase());
        const r2EndIndex = r2.stops.findIndex(s => s.toLowerCase() === endStop.toLowerCase());

        // Find potential intersection stop C
        r1.stops.forEach((cStop, r1CIndex) => {
          if (r1CIndex <= r1StartIndex) return; // C must be after the Start stop on route 1

          const r2CIndex = r2.stops.findIndex(s => s.toLowerCase() === cStop.toLowerCase());
          if (r2CIndex !== -1 && r2CIndex < r2EndIndex) { // C must be before End stop on route 2
            transfers.push({
              route1: r1,
              route2: r2,
              startStop: r1.stops[r1StartIndex],
              transferStop: cStop,
              endStop: r2.stops[r2EndIndex],
              stopsCount1: r1CIndex - r1StartIndex,
              stopsCount2: r2EndIndex - r2CIndex
            });
          }
        });
      });
    });

    // Sort suggests
    directs.sort((a, b) => a.stopsCount - b.stopsCount);
    transfers.sort((a, b) => (a.stopsCount1 + a.stopsCount2) - (b.stopsCount1 + b.stopsCount2));

    setDirectResults(directs);
    setTransferResults(transfers.slice(0, 8)); // Top 8 smartest transfers to avoid overwhelming UI

    // 3. Find all buses passing through the start and end terminals
    const busesAtStart = ROUTES.filter(r => 
      r.stops.some(s => s.toLowerCase() === startStop.toLowerCase())
    );
    const busesAtEnd = ROUTES.filter(r => 
      r.stops.some(s => s.toLowerCase() === endStop.toLowerCase())
    );
    
    setStartBuses(busesAtStart);
    setEndBuses(busesAtEnd);

    // Save to Trip History
    try {
      const historyJson = localStorage.getItem('anbessa_trip_history');
      let history = historyJson ? JSON.parse(historyJson) : [];
      
      const newItem = {
        id: Math.random().toString(36).substr(2, 9),
        from: startStop,
        to: endStop,
        timestamp: Date.now(),
        directRoutesCount: directs.length,
        transferRoutesCount: Math.min(transfers.length, 8)
      };

      // Avoid duplicates if same search was done very recently (within 5 mins) or just same exact search
      const isDuplicate = history.length > 0 && 
        history[0].from === newItem.from && 
        history[0].to === newItem.to;

      if (!isDuplicate) {
        history = [newItem, ...history].slice(0, 20); // Keep last 20 searches
        localStorage.setItem('anbessa_trip_history', JSON.stringify(history));
      }
    } catch (err) {
      console.error('Failed to save trip history:', err);
    }
  };

  useEffect(() => {
    if (startStop && endStop && !hasSearched) {
      handlePlanTrip();
    }
  }, []);

  return (
    <div id="trip-planner-container" className="h-full bg-slate-50/50 flex flex-col pb-24 overflow-y-auto custom-scrollbar">
      {/* Visual Header */}
      <div className="bg-white border-b border-slate-100 p-8 shadow-[0_1px_3px_rgba(0,0,0,0.02)] select-none relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-[80px] -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/5 rounded-full blur-[60px] -ml-24 -mb-24" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-slate-200">
              <Compass size={24} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-black text-slate-900 tracking-tight">Smart Planner</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mt-0.5">Route Optimization Engine</p>
            </div>
          </div>
          <button 
            onClick={() => openTab('dashboard')}
            className="w-10 h-10 rounded-xl border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all active:scale-95"
          >
            <HelpCircle size={20} />
          </button>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8 max-w-2xl mx-auto w-full">
        {/* Quick Commute Shortcuts */}
        {userProfile && (userProfile.homeLocation || userProfile.workLocation) && (
          <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
            {userProfile.homeLocation && userProfile.workLocation && (
              <button
                onClick={() => {
                  setStartStop(userProfile.homeLocation);
                  setStartQuery(userProfile.homeLocation);
                  setEndStop(userProfile.workLocation);
                  setEndQuery(userProfile.workLocation);
                }}
                className="bg-white hover:bg-green-50 border border-slate-100 hover:border-green-100 text-slate-600 font-bold px-4 py-2 rounded-xl text-[10px] uppercase tracking-wider shadow-sm transition-all active:scale-95 flex items-center space-x-2"
              >
                <Zap size={12} className="text-amber-500" fill="currentColor" />
                <span>Routine: Home ➔ Work</span>
              </button>
            )}
          </div>
        )}

        {/* Planner Inputs Block */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative space-y-6"
        >
          {/* Swap icon absolute button */}
          <button
            onClick={handleSwapStops}
            className="absolute right-8 top-[104px] bg-white hover:bg-slate-900 border border-slate-100 text-slate-400 hover:text-white w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-xl z-10 active:scale-90 group"
            title="Swap locations"
          >
            <ArrowUpDown size={20} className="group-hover:rotate-180 transition-transform duration-500" />
          </button>

          {/* Start stop selector */}
          <div className="relative" ref={startRef}>
            <div className="flex items-center justify-between mb-2 px-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Starting Point</label>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MapPin size={18} className="text-green-500 transition-transform group-focus-within:scale-110" />
              </div>
              <input
                type="text"
                placeholder="Where are you now?"
                value={startQuery}
                onChange={(e) => {
                  setStartQuery(e.target.value);
                  setStartStop('');
                  setShowStartDropdown(true);
                }}
                onFocus={() => setShowStartDropdown(true)}
                className="w-full bg-slate-50 border-2 border-transparent rounded-[1.25rem] py-5 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-green-500/20 focus:ring-4 focus:ring-green-500/5 transition-all placeholder:text-slate-300"
              />
            </div>

            {showStartDropdown && (
              <div className="absolute z-30 w-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 max-h-52 overflow-y-auto custom-scrollbar">
                {startSuggestions.map((stop, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setStartStop(stop);
                      setStartQuery(stop);
                      setShowStartDropdown(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 text-xs font-bold text-slate-700 border-b border-slate-50 last:border-0 transition-colors"
                  >
                    {stop}
                  </button>
                ))}
                {startQuery.trim() && startSuggestions.length === 0 && (
                  <div className="text-[10px] text-slate-400 font-bold p-4 text-center uppercase tracking-widest">
                    No results found
                  </div>
                )}
                {!startQuery.trim() && (
                  <div className="p-3 space-y-2">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] px-2">Recent Terminals</p>
                    <div className="grid grid-cols-2 gap-2">
                      {POPULAR_TERMINALS.slice(0, 4).map((term) => (
                        <button
                          key={term}
                          onClick={() => selectPopularTerminal(term, 'start')}
                          className="bg-slate-50 hover:bg-green-50 text-slate-600 py-2 px-3 text-[10px] rounded-xl text-left truncate font-bold border border-slate-100 transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* End stop selector */}
          <div className="relative" ref={endRef}>
            <div className="flex items-center justify-between mb-2 px-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Destination</label>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MapPin size={18} className="text-red-500 transition-transform group-focus-within:scale-110" />
              </div>
              <input
                type="text"
                placeholder="Where to?"
                value={endQuery}
                onChange={(e) => {
                  setEndQuery(e.target.value);
                  setEndStop('');
                  setShowEndDropdown(true);
                }}
                onFocus={() => setShowEndDropdown(true)}
                className="w-full bg-slate-50 border-2 border-transparent rounded-[1.25rem] py-5 pl-12 pr-4 text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-red-500/20 focus:ring-4 focus:ring-red-500/5 transition-all placeholder:text-slate-300"
              />
            </div>

            {showEndDropdown && (
              <div className="absolute z-25 w-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 max-h-52 overflow-y-auto custom-scrollbar">
                {endSuggestions.map((stop, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setEndStop(stop);
                      setEndQuery(stop);
                      setShowEndDropdown(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 text-xs font-bold text-slate-700 border-b border-slate-50 last:border-0 transition-colors"
                  >
                    {stop}
                  </button>
                ))}
                {endQuery.trim() && endSuggestions.length === 0 && (
                  <div className="text-[10px] text-slate-400 font-bold p-4 text-center uppercase tracking-widest">
                    No results found
                  </div>
                )}
                {!endQuery.trim() && (
                  <div className="p-3 space-y-2">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] px-2">Popular hubs</p>
                    <div className="grid grid-cols-2 gap-2">
                      {POPULAR_TERMINALS.slice(0, 4).map((term) => (
                        <button
                          key={term}
                          onClick={() => selectPopularTerminal(term, 'end')}
                          className="bg-slate-50 hover:bg-red-50 text-slate-600 py-2 px-3 text-[10px] rounded-xl text-left truncate font-bold border border-slate-100 transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={handlePlanTrip}
            disabled={!startStop || !endStop}
            className={`w-full font-display font-black py-5 px-8 rounded-2xl shadow-xl transition-all flex items-center justify-center space-x-3 text-xs uppercase tracking-[0.25em] ${
              startStop && endStop
                ? 'bg-slate-900 text-white hover:bg-slate-800 active:scale-95 shadow-slate-200'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <Search size={18} />
            <span>Search Path</span>
          </button>
        </motion.div>

        {/* RESULTS SCREEN PANEL */}
        <AnimatePresence mode="wait">
        {hasSearched ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-10 pb-12"
          >
            
            {/* Terminal Bus Lists (Nearby Buses) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Start Terminal Buses */}
              {startBuses.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center space-x-2 text-slate-500">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Boarding at {startStop}</span>
                    </div>
                    <span className="text-[9px] font-bold text-slate-300">{startBuses.length} Lines</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {startBuses.slice(0, 6).map((route) => (
                      <button
                        key={route.id}
                        onClick={() => onSelectRoute(route)}
                        className="bg-white border border-slate-100 hover:border-green-100 p-3 rounded-2xl flex items-center space-x-3 transition-all hover:shadow-md active:scale-95 group"
                      >
                        <div className="w-8 h-8 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center text-[10px] font-black group-hover:bg-green-600 group-hover:text-white transition-all shadow-sm">
                          {route.id}
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 group-hover:text-slate-900 truncate">
                          {route.name.includes('-') ? route.name.split(' - ')[1] : route.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* End Terminal Buses */}
              {endBuses.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center space-x-2 text-slate-500">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Landing at {endStop}</span>
                    </div>
                    <span className="text-[9px] font-bold text-slate-300">{endBuses.length} Lines</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {endBuses.slice(0, 6).map((route) => (
                      <button
                        key={route.id}
                        onClick={() => onSelectRoute(route)}
                        className="bg-white border border-slate-100 hover:border-red-100 p-3 rounded-2xl flex items-center space-x-3 transition-all hover:shadow-md active:scale-95 group"
                      >
                        <div className="w-8 h-8 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center text-[10px] font-black group-hover:bg-red-600 group-hover:text-white transition-all shadow-sm">
                          {route.id}
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 group-hover:text-slate-900 truncate">
                          {route.name.includes('-') ? route.name.split(' - ')[0] : route.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 1. Direct Suggestion Results */}
            {directResults.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 px-1 text-green-600">
                  <Zap size={14} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Fastest Direct Routes</span>
                </div>
                
                <div className="grid gap-3">
                  {directResults.map((rec, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 space-y-4 hover:border-green-200 transition-all group"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-green-600 text-white rounded-2xl flex items-center justify-center font-black text-sm shadow-lg shadow-green-100 group-hover:scale-110 transition-transform">
                            {rec.route.id}
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-900">{rec.route.name}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Express • Direct</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-slate-900">{rec.route.time}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{rec.route.distance}</p>
                        </div>
                      </div>

                      <div className="relative pl-6 py-1 space-y-6">
                        <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-100" />
                        
                        <div className="relative">
                          <div className="absolute left-[-23px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm ring-4 ring-white" />
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Origin</p>
                          <p className="text-xs font-bold text-slate-700">{rec.route.stops[rec.startIndex]}</p>
                        </div>

                        <div className="flex items-center space-x-2">
                           <div className="px-2 py-1 bg-green-50 text-green-700 rounded-lg text-[9px] font-black uppercase tracking-wider border border-green-100">
                             Ride {rec.stopsCount} Stops
                           </div>
                        </div>

                        <div className="relative">
                          <div className="absolute left-[-23px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm ring-4 ring-white" />
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Destination</p>
                          <p className="text-xs font-bold text-slate-900">{rec.route.stops[rec.endIndex]}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectRoute(rec.route)}
                        className="w-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] py-3.5 rounded-2xl transition-all flex items-center justify-center space-x-2 active:scale-95 shadow-lg shadow-slate-100"
                      >
                        <Navigation size={12} />
                        <span>Track Detailed Path</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Transfer Route Suggestions */}
            {transferResults.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 px-1 text-blue-600">
                  <Navigation size={14} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Optimal Transfer Paths</span>
                </div>

                <div className="grid gap-6">
                  {transferResults.map((rec, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden"
                    >
                      <div className="p-5 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                          <span className="bg-blue-600 text-white font-black text-[9px] px-2 py-1 rounded-lg uppercase tracking-wider">Smart Transfer</span>
                          <span className="text-xs font-bold text-slate-500 truncate max-w-[150px]">via {rec.transferStop}</span>
                        </div>
                        <div className="text-right">
                           <span className="text-sm font-black text-slate-900">~{parseInt(rec.route1.time) + parseInt(rec.route2.time) + 10} min</span>
                        </div>
                      </div>

                      <div className="p-6 relative">
                        <div className="absolute left-[31px] top-10 bottom-10 w-0.5 bg-slate-100" />
                        
                        {/* Leg 1 */}
                        <div className="relative pl-12 pb-8">
                          <div className="absolute left-[-2px] top-0 w-2 h-2 rounded-full border-2 border-green-500 bg-white ring-4 ring-white" />
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="w-8 h-8 bg-slate-900 text-white rounded-xl flex items-center justify-center text-[10px] font-black">
                              {rec.route1.id}
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leg 1: {rec.route1.name}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-800">{rec.startStop}</p>
                        </div>

                        {/* Transfer Wait */}
                        <div className="relative pl-12 pb-8">
                          <div className="absolute left-[-2px] top-0 w-2 h-2 rounded-full bg-slate-300 ring-4 ring-white" />
                          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Clock size={12} className="text-slate-400" />
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Transfer at {rec.transferStop}</span>
                            </div>
                            <span className="text-[9px] font-black text-slate-400">~10 MIN WAIT</span>
                          </div>
                        </div>

                        {/* Leg 2 */}
                        <div className="relative pl-12">
                          <div className="absolute left-[-2px] top-0 w-2 h-2 rounded-full bg-red-500 shadow-sm ring-4 ring-white" />
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="w-8 h-8 bg-slate-900 text-white rounded-xl flex items-center justify-center text-[10px] font-black">
                              {rec.route2.id}
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leg 2: {rec.route2.name}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">{rec.endStop}</p>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50/50 grid grid-cols-2 gap-3">
                        <button
                          onClick={() => onSelectRoute(rec.route1)}
                          className="bg-white border border-slate-200 text-slate-600 font-black text-[9px] uppercase tracking-widest py-3 rounded-xl transition-all active:scale-95 shadow-sm"
                        >
                          Route {rec.route1.id}
                        </button>
                        <button
                          onClick={() => onSelectRoute(rec.route2)}
                          className="bg-white border border-slate-200 text-slate-600 font-black text-[9px] uppercase tracking-widest py-3 rounded-xl transition-all active:scale-95 shadow-sm"
                        >
                          Route {rec.route2.id}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {directResults.length === 0 && transferResults.length === 0 && (
              <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 animate-in zoom-in-95 duration-300">
                <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle size={32} />
                </div>
                <h3 className="text-lg font-black text-slate-900">No Connection Found</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed max-w-xs mx-auto mb-8">
                  We couldn't find a direct or single-transfer connection. Try searching for a major hub nearby.
                </p>
                
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Try these major hubs</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {POPULAR_TERMINALS.map((term) => (
                      <button
                        key={term}
                        onClick={() => {
                          setEndStop(term);
                          setEndQuery(term);
                          // Auto-trigger search if start is already set
                          if (startStop) {
                            setTimeout(handlePlanTrip, 100);
                          }
                        }}
                        className="bg-slate-50 hover:bg-slate-100 border border-slate-100 text-slate-600 px-4 py-2 rounded-xl text-[10px] font-bold transition-all active:scale-95"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-10"
          >
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-green-500/10 rounded-full blur-[100px] -mr-40 -mt-40" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] -ml-32 -mb-32" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Zap size={14} className="text-green-400" fill="currentColor" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-green-400">Network Engine</span>
                </div>
                <h4 className="text-4xl font-display font-black leading-[1.1] tracking-tight">Navigate Addis <br/>with Precision.</h4>
                <p className="text-slate-400 text-base leading-relaxed max-w-sm">Find the most efficient path through the city's 115+ bus lines using our smart transfer engine.</p>
                <div className="pt-6 flex items-center space-x-6">
                  <div className="flex -space-x-4">
                    {['P', 'M', 'B', 'A'].map((l, i) => (
                      <div key={i} className="w-12 h-12 rounded-[1.25rem] border-4 border-slate-900 bg-slate-800 flex items-center justify-center text-xs font-black shadow-lg">
                        {l}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Real-time Data</span>
                    <span className="text-[9px] font-bold text-slate-500">Syncing with network board</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Popular Hubs</p>
                <div className="h-[1px] flex-1 bg-slate-100 mx-4" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {POPULAR_TERMINALS.slice(0, 4).map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setStartStop(term);
                      setStartQuery(term);
                    }}
                    className="bg-white border border-slate-100 hover:border-slate-900 p-5 rounded-[2rem] text-left transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] group relative overflow-hidden"
                  >
                    <div className="relative z-10">
                      <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-slate-900 group-hover:text-white transition-all">
                        <MapPin size={18} />
                      </div>
                      <p className="text-sm font-black text-slate-900">{term}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Central Hub</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}
