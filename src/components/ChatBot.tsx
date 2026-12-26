import React, { useState, useRef, useEffect } from 'react';
import { Send, CheckCheck, MessageSquare, Info, HelpCircle, Navigation, Terminal, AlertCircle, RefreshCw, Cpu, Grid, Keyboard, Trash2, Bus, MapPin, Sparkles, User, Search, Settings, ShieldCheck, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BusRoute } from '../types';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  routeButton?: BusRoute;
  choices?: { label: string; query: string }[];
}

interface ChatBotProps {
  onSelectRoute: (route: BusRoute) => void;
  openTab: (tab: string) => void;
}

export function ChatBot({ onSelectRoute, openTab }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeView, setActiveView] = useState<'chat' | 'faq' | 'about'>('chat');
  const [userName, setUserName] = useState<string>('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const userJson = localStorage.getItem('anbessa_registered_commuter');
      if (userJson) {
        const user = JSON.parse(userJson);
        setUserName(user.name?.split(' ')[0] || '');
      }
    } catch (err) {
      console.error('Failed to load user for chatbot:', err);
    }
  }, []);

  function getCurrentTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  }

  useEffect(() => {
    const greetingName = userName ? `, ${userName}` : '';
    const initialGreetings = [
      {
        id: 'init-1',
        sender: 'bot' as const,
        text: `👋 <b>Welcome back${greetingName}!</b>\n\nI'm your smart companion for navigating Addis Ababa. How can I help you today?`,
        time: getCurrentTime(),
      },
      {
        id: 'init-2',
        sender: 'bot' as const,
        text: 'You can ask me about:\n• <b>Bus Routes</b> (e.g., "Route 48")\n• <b>Destinations</b> (e.g., "How to get to Piazza?")\n• <b>Bus Numbers</b> and their stops\n• <b>Trip Planning</b> for smartest paths',
        time: getCurrentTime(),
        choices: [
          { label: '📍 Famous Routes', query: 'Famous routes' },
          { label: '🔍 How to search?', query: 'Search' },
          { label: '👤 Commuter Status', query: 'Profile' },
          { label: '🚌 All Routes', query: 'list' },
        ],
      },
    ];
    setMessages(initialGreetings);
  }, [userName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text,
      time: getCurrentTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, chatId: 12345 }), // Generic Chat ID
      });

      if (response.ok) {
        const data = await response.json();
        
        // The UI supports HTML via dangerouslySetInnerHTML so it's fine.
        
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: data.botReply,
            time: getCurrentTime(),
            routeButton: data.matchedRoute,
          },
        ]);
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          text: '⚠️ <b>Assistant is temporarily offline:</b> I\'m having trouble connecting to the network. Please try again in a moment.',
          time: getCurrentTime(),
        },
      ]);
    }
  };

  const FAQs = [
    {
      q: "How do I find a bus to a specific place?",
      a: "Just type the name of the place (e.g., 'Bole', 'Piazza', 'Mexico') in the chat, and I'll list all buses passing through or ending there."
    },
    {
      q: "Can I see all stops for a bus number?",
      a: "Yes! Simply type the bus number (e.g., '115') and I'll show you the full route including all stops from departure to terminal."
    },
    {
      q: "What is the Trip Planner?",
      a: "The Trip Planner (Compass icon) helps you find the smartest way to get from Point A to Point B, even if it requires a transfer."
    },
    {
      q: "How do I find a route?",
      a: "Simply type the destination name or the bus number (like 'Mexico' or '48') and I'll show you the details."
    }
  ];

  return (
    <div className="flex h-full min-h-[600px] bg-slate-50/50 rounded-[3rem] overflow-hidden border border-slate-100 shadow-[0_30px_100px_rgba(0,0,0,0.08)] relative">
      
      {/* Sidebar - Desktop only */}
      <div className="hidden lg:flex w-72 bg-white border-r border-slate-100 flex-col shrink-0">
        <div className="p-8 border-b border-slate-50">
          <div className="flex items-center space-x-3 text-slate-900 mb-2">
            <div className="w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-slate-200">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-xl font-display font-black tracking-tight">AI Assistant</h2>
              <div className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-green-600">Online Now</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-8">
          <div className="space-y-3">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-3">Main Services</h3>
            <div className="space-y-1">
              {[
                { id: 'chat', label: 'Conversations', icon: MessageSquare, color: 'green' },
                { id: 'faq', label: 'Help & FAQs', icon: HelpCircle, color: 'blue' },
                { id: 'about', label: 'About Assistant', icon: Info, color: 'slate' }
              ].map((view) => (
                <button 
                  key={view.id}
                  onClick={() => setActiveView(view.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all group ${
                    activeView === view.id 
                      ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <view.icon size={18} className={activeView === view.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
                    <span>{view.label}</span>
                  </div>
                  {activeView === view.id && (
                    <motion.div layoutId="active-indicator" className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white relative overflow-hidden shadow-2xl shadow-slate-200">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="relative z-10 space-y-3">
              <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
                <Zap size={16} className="text-amber-400" fill="currentColor" />
              </div>
              <p className="text-sm font-black leading-tight tracking-tight">Search Shortcut</p>
              <p className="text-[11px] text-slate-400 font-bold leading-relaxed">Type any location to get all matching bus numbers instantly.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        
        {/* Header Area */}
        <div className="flex items-center justify-between p-6 md:p-8 border-b border-slate-100 shrink-0 bg-white/80 backdrop-blur-md z-20">
          <div className="flex items-center space-x-4">
            <div className="lg:hidden w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-slate-200">
              <Sparkles size={24} />
            </div>
            <div>
              <h3 className="text-xl font-display font-black text-slate-900 tracking-tight">
                {activeView === 'chat' ? 'Commuter Assistant' : activeView === 'faq' ? 'Knowledge Base' : 'Assistant Details'}
              </h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-0.5">Automated Support System</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4 lg:hidden">
             <button onClick={() => setActiveView('chat')} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${activeView === 'chat' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}><MessageSquare size={20} /></button>
             <button onClick={() => setActiveView('faq')} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${activeView === 'faq' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}><HelpCircle size={20} /></button>
          </div>
        </div>

        {/* View Switcher Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
          {activeView === 'chat' ? (
            <motion.div 
              key="chat-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8 space-y-6 bg-slate-50/30 custom-scrollbar">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} group`}>
                    <div className={`flex items-end space-x-3 max-w-[85%] md:max-w-[70%] ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${msg.sender === 'user' ? 'bg-slate-900 text-white shadow-slate-200' : 'bg-white text-slate-900 border border-slate-100'}`}>
                        {msg.sender === 'user' ? <User size={18} /> : <Sparkles size={18} />}
                      </div>
                      <div className="space-y-1.5">
                        <div className={`p-5 rounded-[2rem] text-sm leading-relaxed shadow-[0_10px_40px_rgba(0,0,0,0.03)] border transition-all hover:shadow-[0_15px_50px_rgba(0,0,0,0.05)] ${
                          msg.sender === 'user' 
                            ? 'bg-slate-900 text-white rounded-br-none border-slate-800' 
                            : 'bg-white text-slate-700 rounded-bl-none border-slate-50'
                        }`}>
                          <div dangerouslySetInnerHTML={{ __html: msg.text }} className="whitespace-pre-wrap font-medium" />
                          
                          {msg.routeButton && (
                            <div className={`mt-5 p-5 rounded-[1.5rem] border transition-all hover:shadow-xl ${
                              msg.sender === 'user' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50/50 border-slate-100'
                            }`}>
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-4">
                                  <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black text-xs shadow-2xl shadow-slate-300">
                                    {msg.routeButton.id}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-black truncate">{msg.routeButton.name}</p>
                                    <p className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${msg.sender === 'user' ? 'text-slate-400' : 'text-slate-400'}`}>
                                      {msg.routeButton.distance} • {msg.routeButton.time}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <button 
                                onClick={() => onSelectRoute(msg.routeButton!)}
                                className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center space-x-3 transition-all active:scale-95 ${
                                  msg.sender === 'user' ? 'bg-white text-slate-900 hover:bg-slate-50' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-100'
                                }`}
                              >
                                <Navigation size={14} />
                                <span>Track Path</span>
                              </button>
                            </div>
                          )}
                        </div>
                        <div className={`flex items-center space-x-2 px-3 text-[10px] text-slate-400 font-bold tracking-tight ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                          <span>{msg.time}</span>
                          {msg.sender === 'user' && <CheckCheck size={14} className="text-green-500" />}
                        </div>

                        {/* Inline Choices */}
                        {msg.choices && (
                          <div className="flex flex-wrap gap-2 mt-4">
                            {msg.choices.map((choice, i) => (
                              <button
                                key={i}
                                onClick={() => handleSendMessage(choice.query)}
                                className="bg-white hover:bg-slate-900 border border-slate-200 hover:border-slate-900 text-slate-600 hover:text-white px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all shadow-sm active:scale-95"
                              >
                                {choice.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center space-x-4 bg-white w-fit px-8 py-5 rounded-[2rem] rounded-bl-none shadow-xl border border-slate-50 animate-in slide-in-from-left-4 duration-300">
                    <div className="flex space-x-1.5">
                      <div className="w-2 h-2 bg-slate-900 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-slate-900 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 bg-slate-900 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Processing</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-6 md:p-10 bg-white border-t border-slate-50 shrink-0">
                <div className="max-w-4xl mx-auto relative group">
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                    <Keyboard className="text-slate-300 group-focus-within:text-slate-900 transition-colors" size={20} />
                  </div>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                    placeholder="Ask about a bus line or terminal..."
                    className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border-2 border-transparent focus:border-slate-900 rounded-[2rem] pl-14 pr-16 py-6 text-sm font-bold text-slate-700 transition-all focus:shadow-[0_20px_60px_rgba(0,0,0,0.08)] outline-none placeholder:text-slate-300"
                  />
                  <button
                    onClick={() => handleSendMessage(inputValue)}
                    disabled={!inputValue.trim()}
                    className={`absolute right-3 top-3 w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                      inputValue.trim() 
                        ? 'bg-slate-900 text-white shadow-2xl shadow-slate-200 scale-100 hover:scale-105 active:scale-95' 
                        : 'bg-slate-200 text-slate-400 scale-90'
                    }`}
                  >
                    <Send size={20} className="ml-1" />
                  </button>
                </div>
                <div className="flex justify-center mt-6 space-x-10 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">
                   <div className="flex items-center space-x-2"><ShieldCheck size={14} className="text-slate-300" /><span>Encrypted Hub</span></div>
                   <div className="flex items-center space-x-2"><Zap size={14} className="text-amber-500" /><span>Instant Response</span></div>
                </div>
              </div>
            </motion.div>
          ) : activeView === 'faq' ? (
            <motion.div 
              key="faq-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 overflow-y-auto p-10 space-y-12 bg-slate-50/30 custom-scrollbar"
            >
               <div className="max-w-2xl mx-auto space-y-12">
                  <div className="text-center space-y-3">
                    <h2 className="text-4xl font-display font-black text-slate-900 tracking-tight">Everything Explained</h2>
                    <p className="text-slate-400 font-bold text-base">Your guide to the Addis Ababa bus network system.</p>
                  </div>

                  <div className="grid gap-6">
                    {FAQs.map((faq, i) => (
                      <div key={i} className="bg-white rounded-[2rem] p-8 border border-slate-50 shadow-sm hover:shadow-xl hover:border-slate-100 transition-all group">
                        <div className="flex items-start space-x-5">
                          <div className="w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black text-xs shrink-0 mt-1 shadow-lg group-hover:scale-110 transition-transform">Q</div>
                          <div className="space-y-4">
                            <h4 className="text-lg font-black text-slate-900 leading-tight">{faq.q}</h4>
                            <p className="text-slate-500 leading-relaxed font-medium text-sm">{faq.a}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-900 rounded-[3rem] p-12 text-white text-center space-y-6 shadow-2xl shadow-slate-200 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-64 h-64 bg-green-500/10 rounded-full blur-[80px] -ml-32 -mt-32" />
                    <h3 className="text-2xl font-display font-black relative z-10">Got more questions?</h3>
                    <p className="text-slate-400 font-bold text-sm relative z-10 max-w-sm mx-auto leading-relaxed">Our AI assistant is trained on the entire Anbessa network and can answer specific route questions instantly.</p>
                    <button 
                      onClick={() => setActiveView('chat')}
                      className="bg-white text-slate-900 px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 relative z-10 shadow-2xl"
                    >
                      Resume Conversation
                    </button>
                  </div>
               </div>
            </motion.div>
          ) : (
            <motion.div 
              key="about-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 overflow-y-auto p-10 flex items-center justify-center bg-slate-50/30"
            >
              <div className="max-w-md w-full text-center space-y-8 bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-2xl shadow-slate-100">
                <div className="w-24 h-24 bg-slate-900 rounded-[2.5rem] flex items-center justify-center mx-auto text-white shadow-2xl shadow-slate-200 relative">
                  <Bus size={48} />
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-2xl border-4 border-white flex items-center justify-center">
                    <Sparkles size={16} className="text-white" fill="currentColor" />
                  </div>
                </div>
                <div className="space-y-3">
                  <h2 className="text-3xl font-display font-black text-slate-900 tracking-tight">Addis Bus AI</h2>
                  <p className="text-slate-400 font-bold text-sm leading-relaxed">
                    Automated commuter support engine designed for the city's expanding transit network.
                  </p>
                </div>
                
                <div className="space-y-3">
                   <div className="h-[1px] bg-slate-100 w-full" />
                   <div className="grid grid-cols-2 gap-4">
                    <div className="text-left py-2">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Architecture</p>
                      <p className="text-xs font-black text-slate-900">Neural Search V2</p>
                    </div>
                    <div className="text-left py-2">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Sync Status</p>
                      <p className="text-xs font-black text-green-600 flex items-center"><span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2" /> Live</p>
                    </div>
                  </div>
                   <div className="h-[1px] bg-slate-100 w-full" />
                </div>

                <button 
                  onClick={() => setActiveView('chat')}
                  className="w-full bg-slate-900 text-white py-5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all hover:bg-slate-800 hover:shadow-xl active:scale-95"
                >
                  Return to Messages
                </button>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
