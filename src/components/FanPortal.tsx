import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Navigation, Send, Volume2, VolumeX, ShieldAlert, 
  Award, Compass, Bus, Clock, Accessibility, AlertTriangle, ToggleLeft, ToggleRight
} from 'lucide-react';
import { queryConcierge, getGreeting, FanQueryResponse } from '../utils/aiEngine';

interface FanPortalProps {
  onRouteSelected: (route: { from: string; to: string; pathPoints: [number, number][] } | null) => void;
  selectedMapZone: string | null;
  onSelectMapZone: (zone: string | null) => void;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'ar', name: 'العربية' },
  { code: 'pt', name: 'Português' },
];

const gateCoords: Record<string, [number, number]> = {
  'Gate A': [200, 30],
  'Gate B': [330, 90],
  'Gate C': [370, 200],
  'Gate D': [200, 370],
  'Gate E': [70, 310],
  'Gate F': [30, 200]
};

const sectionCoords: Record<string, [number, number]> = {
  'Sec 101-104': [200, 115],
  'Sec 105-108': [280, 155],
  'Sec 109-112': [300, 200],
  'Sec 113-116': [200, 285],
  'Sec 117-120': [100, 250],
  'Sec 121-124': [100, 150]
};

export const FanPortal: React.FC<FanPortalProps> = ({ 
  onRouteSelected,
  selectedMapZone,
  onSelectMapZone
}) => {
  const [activeTab, setActiveTab] = useState<'concierge' | 'nav' | 'transit'>('concierge');
  const [lang, setLang] = useState('en');
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isMuted, setIsMuted] = useState(true);
  
  // Navigation State
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');
  const [adaMode, setAdaMode] = useState(false);
  const [navigationSteps, setNavigationSteps] = useState<string[]>([]);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);

  // Transit State
  const [transitSchedules] = useState([
    { line: 'Metro Line 1 (Green)', status: 'On Time', wait: '4 mins', color: '#00f59b' },
    { line: 'Stadium Express Shuttle', status: '5 min delay', wait: '9 mins', color: '#ffd700' },
    { line: 'Airport Direct Coach', status: 'On Time', wait: '12 mins', color: '#00d2ff' },
    { line: 'East Parking Rideshare', status: 'High Congestion', wait: '15 mins', color: '#ff3b69' },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chatbot greeting when language changes
  useEffect(() => {
    setMessages([
      {
        id: '1',
        sender: 'ai',
        text: getGreeting(lang),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [lang]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle map selection synchronizing to navigator
  useEffect(() => {
    if (selectedMapZone) {
      if (selectedMapZone.startsWith('Gate')) {
        setStartPoint(selectedMapZone);
      } else {
        setEndPoint(selectedMapZone);
      }
    }
  }, [selectedMapZone]);

  const speakText = (text: string) => {
    if (isMuted) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error", e);
    }
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text,
      timestamp
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');

    setTimeout(() => {
      const aiReply: FanQueryResponse = queryConcierge(text, lang);
      const aiMsg: Message = {
        id: Math.random().toString(),
        sender: 'ai',
        text: aiReply.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
      speakText(aiReply.answer);
    }, 500);
  };

  const calculateRoute = () => {
    if (!startPoint || !endPoint) return;

    const g = gateCoords[startPoint];
    const s = sectionCoords[endPoint];
    
    if (!g || !s) return;

    const midPoint: [number, number] = [
      g[0] + (s[0] - g[0]) * 0.4,
      g[1] + (s[1] - g[1]) * 0.7
    ];
    
    onRouteSelected({
      from: startPoint,
      to: endPoint,
      pathPoints: [g, midPoint, s]
    });

    const distVal = Math.round(Math.sqrt(Math.pow(s[0]-g[0], 2) + Math.pow(s[1]-g[1], 2)) * 0.8);
    const durationMins = Math.round(distVal / 50) + 1;
    
    setRouteInfo({
      distance: `${distVal} meters`,
      duration: `${durationMins} min walk`
    });

    const steps = [
      `Enter through ${startPoint} security checkpoints.`,
      `Pass barcode scanners and proceed onto the Main Concourse Level.`,
      adaMode 
        ? `Turn right. Take Elevator B (Section 104) to Section Level.`
        : `Turn right and walk towards the stairs near Section 106.`,
      `Follow the stadium signs pointing to ${endPoint}.`,
      `Your seats are in Row 12, entry via Portal ${endPoint.split(' ')[1]}.`
    ];

    setNavigationSteps(steps);
  };

  const clearRoute = () => {
    setStartPoint('');
    setEndPoint('');
    setNavigationSteps([]);
    setRouteInfo(null);
    onRouteSelected(null);
    onSelectMapZone(null);
  };

  return (
    <div className="mobile-simulator">
      {/* Mobile Top Bar */}
      <div className="flex justify-between items-center px-4 pt-5 pb-1.5 bg-bg-dark border-b border-border-light z-10 text-[10px] shrink-0">
        <span className="font-bold tracking-wider text-primary flex items-center gap-1">
          <Award className="w-3 h-3" />
          FIFA 2026
        </span>
        <div className="flex items-center gap-1.5">
          <select 
            value={lang} 
            onChange={(e) => setLang(e.target.value)}
            className="bg-black/40 text-white border border-border-light rounded px-1 py-0.5 text-[10px] outline-none"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} style={{ background: '#0b071e' }}>
                {l.name}
              </option>
            ))}
          </select>

          <button 
            onClick={() => {
              const nextMute = !isMuted;
              setIsMuted(nextMute);
              if (nextMute) window.speechSynthesis.cancel();
            }}
            className="p-1 rounded bg-black/40 border border-border-light text-text-secondary hover:text-white"
          >
            {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3 text-primary" />}
          </button>
        </div>
      </div>

      {/* Screen Tabs */}
      <div className="grid grid-cols-3 bg-bg-dark/80 border-b border-border-light text-[10px] z-10 shrink-0">
        <button 
          onClick={() => setActiveTab('concierge')}
          className={`py-2 flex items-center justify-center flex-col gap-0.5 transition-all ${activeTab === 'concierge' ? 'border-b-2 border-primary text-primary bg-primary/5 font-semibold' : 'text-text-secondary hover:text-white'}`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Concierge
        </button>
        <button 
          onClick={() => setActiveTab('nav')}
          className={`py-2 flex items-center justify-center flex-col gap-0.5 transition-all ${activeTab === 'nav' ? 'border-b-2 border-primary text-primary bg-primary/5 font-semibold' : 'text-text-secondary hover:text-white'}`}
        >
          <Navigation className="w-3.5 h-3.5" />
          Wayfinder
        </button>
        <button 
          onClick={() => setActiveTab('transit')}
          className={`py-2 flex items-center justify-center flex-col gap-0.5 transition-all ${activeTab === 'transit' ? 'border-b-2 border-primary text-primary bg-primary/5 font-semibold' : 'text-text-secondary hover:text-white'}`}
        >
          <Bus className="w-3.5 h-3.5" />
          Transit
        </button>
      </div>

      {/* Main Screen Content */}
      <div className="mobile-content bg-[#0e0924] flex-1 flex flex-col min-h-0 overflow-hidden">
        
        {activeTab === 'concierge' && (
          <div className="flex flex-col h-full min-h-0 overflow-hidden">
            {/* Scrollable messages */}
            <div className="chat-messages flex-1 min-h-0 overflow-y-auto pr-0.5">
              {messages.map((m) => (
                <div 
                  key={m.id} 
                  className={`chat-bubble ${m.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
                >
                  <p>{m.text}</p>
                  <span className="block text-[8px] text-right opacity-70 mt-0.5">{m.timestamp}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions */}
            <div className="flex gap-1.5 overflow-x-auto pb-1.5 text-[10px] shrink-0 select-none" style={{ scrollbarWidth: 'none' }}>
              <button 
                onClick={() => handleSendMessage(lang === 'es' ? '¿Cuál es la política de seguridad para bolsos?' : 'What is the bag security policy?')}
                className="bg-white/5 border border-border-light hover:bg-white/10 px-2.5 py-1 rounded-full text-text-secondary hover:text-white whitespace-nowrap flex items-center gap-1 shrink-0"
              >
                <ShieldAlert className="w-2.5 h-2.5 text-secondary" />
                {lang === 'es' ? 'Bolsos' : 'Bag Policy'}
              </button>
              <button 
                onClick={() => handleSendMessage(lang === 'es' ? '¿Dónde hay baños accesibles para sillas de ruedas?' : 'Where are accessible restrooms?')}
                className="bg-white/5 border border-border-light hover:bg-white/10 px-2.5 py-1 rounded-full text-text-secondary hover:text-white whitespace-nowrap flex items-center gap-1 shrink-0"
              >
                <Accessibility className="w-2.5 h-2.5 text-info" />
                {lang === 'es' ? 'Baños ADA' : 'ADA Toilets'}
              </button>
              <button 
                onClick={() => handleSendMessage(lang === 'es' ? '¿Dónde se vende comida vegana?' : 'Where is vegan food located?')}
                className="bg-white/5 border border-border-light hover:bg-white/10 px-2.5 py-1 rounded-full text-text-secondary hover:text-white whitespace-nowrap flex items-center gap-1 shrink-0"
              >
                <Compass className="w-2.5 h-2.5 text-primary" />
                {lang === 'es' ? 'Comida Vegana' : 'Vegan Food'}
              </button>
              <button 
                onClick={() => handleSendMessage(lang === 'es' ? 'Horario del tren del metro' : 'Metro transit schedule')}
                className="bg-white/5 border border-border-light hover:bg-white/10 px-2.5 py-1 rounded-full text-text-secondary hover:text-white whitespace-nowrap flex items-center gap-1 shrink-0"
              >
                <Clock className="w-2.5 h-2.5 text-accent" />
                {lang === 'es' ? 'Metro' : 'Metro info'}
              </button>
            </div>

            {/* Input Bar */}
            <div className="flex gap-1.5 border-t border-border-light pt-2 shrink-0">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={lang === 'es' ? 'Pregúntame...' : 'Ask concierge...'}
                className="flex-grow glass-input py-1.5 text-[11px]"
              />
              <button 
                onClick={() => handleSendMessage()}
                className="btn btn-primary p-2 w-8 h-8 flex items-center justify-center rounded-lg"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'nav' && (
          <div className="flex flex-col gap-2.5 h-full min-h-0 overflow-hidden">
            {/* Input card */}
            <div className="glass-panel p-2.5 flex flex-col gap-2 shrink-0">
              <h4 className="text-xs font-semibold flex items-center gap-1 text-primary">
                <Navigation className="w-3.5 h-3.5" />
                Wayfinding Routing
              </h4>

              {/* Start point Selector */}
              <div className="flex flex-col gap-0.5 text-[10px]">
                <label className="text-text-secondary">Start Gate</label>
                <select 
                  value={startPoint} 
                  onChange={(e) => setStartPoint(e.target.value)}
                  className="glass-input text-[11px] py-1 bg-bg-dark"
                >
                  <option value="" disabled>Select Starting Gate</option>
                  {Object.keys(gateCoords).map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* End Point Selector */}
              <div className="flex flex-col gap-0.5 text-[10px]">
                <label className="text-text-secondary">Destination Stand</label>
                <select 
                  value={endPoint} 
                  onChange={(e) => setEndPoint(e.target.value)}
                  className="glass-input text-[11px] py-1 bg-bg-dark"
                >
                  <option value="" disabled>Select Seating Section</option>
                  {Object.keys(sectionCoords).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* ADA Accessibility Toggle */}
              <div className="flex items-center justify-between py-0.5 border-t border-border-light pt-1.5">
                <span className="text-[10px] text-text-secondary flex items-center gap-1">
                  <Accessibility className="w-3.5 h-3.5 text-info animate-pulse" />
                  Stair-Free (ADA) Routing
                </span>
                <button 
                  onClick={() => setAdaMode(!adaMode)}
                  className="text-text-secondary hover:text-white"
                >
                  {adaMode ? (
                    <ToggleRight className="w-6 h-6 text-primary" />
                  ) : (
                    <ToggleLeft className="w-6 h-6" />
                  )}
                </button>
              </div>

              <div className="flex gap-1.5 mt-0.5">
                <button 
                  onClick={calculateRoute}
                  disabled={!startPoint || !endPoint}
                  className="btn btn-primary text-[10px] py-1.5 flex-grow disabled:opacity-50"
                >
                  Find Path
                </button>
                {(startPoint || endPoint) && (
                  <button 
                    onClick={clearRoute}
                    className="btn btn-secondary text-[10px] py-1.5 px-2"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Directions Walkthrough (Scrolls inside Wayfinder view) */}
            {navigationSteps.length > 0 && routeInfo && (
              <div className="glass-panel p-2.5 flex flex-col gap-2 min-h-0 flex-1 overflow-hidden">
                <div className="flex justify-between items-center border-b border-border-light pb-1 shrink-0">
                  <span className="text-[9px] text-text-secondary">AI Estimate</span>
                  <span className="text-[10px] font-bold text-primary">{routeInfo.duration}</span>
                </div>
                
                {/* Scrollable directions container */}
                <div className="flex flex-col gap-2 overflow-y-auto pr-0.5 flex-1">
                  {navigationSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-1.5 items-start text-[10.5px]">
                      <span className="w-4.5 h-4.5 rounded-full bg-primary/10 border border-primary/25 text-primary flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-text-primary leading-tight flex-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'transit' && (
          <div className="flex flex-col gap-2.5 h-full min-h-0 overflow-y-auto pr-0.5">
            <div className="glass-panel p-2.5 flex flex-col gap-2">
              <h4 className="text-xs font-semibold flex items-center gap-1 text-info">
                <Clock className="w-3.5 h-3.5" />
                Transit & Shuttles
              </h4>
              
              <div className="flex flex-col gap-1.5 mt-1">
                {transitSchedules.map((t, idx) => (
                  <div key={idx} className="bg-black/30 p-2 rounded-md border border-border-light flex justify-between items-center text-[10.5px]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1 h-5 rounded-full" style={{ backgroundColor: t.color }} />
                      <div>
                        <p className="font-semibold text-white">{t.line}</p>
                        <p className="text-[9px] text-text-secondary">
                          {t.status}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{t.wait}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Warning Banner */}
            <div className="bg-danger/10 border border-danger/20 p-2.5 rounded-lg flex gap-2 text-[10px] leading-snug">
              <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
              <div>
                <h5 className="font-semibold text-danger">Rideshare Traffic</h5>
                <p className="text-text-secondary mt-0.5">
                  East Lots have 25m queues. Route to **North Transit Train** to bypass vehicle congestion.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
