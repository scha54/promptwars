import React, { useState } from 'react';
import { MapContainer } from './components/MapContainer';
import { FanPortal } from './components/FanPortal';
import { OpsDashboard } from './components/OpsDashboard';
import { Award, ShieldCheck, Megaphone, Terminal, MessageSquare } from 'lucide-react';

export default function App() {
  const [viewMode, setViewMode] = useState<'fan' | 'ops'>('fan');

  // Shared Stadium State
  const [congestionData, setCongestionData] = useState<Record<string, number>>({
    'Gate A': 32,
    'Gate B': 55,
    'Gate C': 15,
    'Gate D': 40,
    'Gate E': 65,
    'Gate F': 12,
    'Sec 101-104': 25,
    'Sec 105-108': 78,
    'Sec 109-112': 18,
    'Sec 113-116': 42,
    'Sec 117-120': 58,
    'Sec 121-124': 14,
  });

  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  
  // Navigation Path coordinates
  const [activeRoute, setActiveRoute] = useState<{
    from: string;
    to: string;
    pathPoints: [number, number][];
  } | null>(null);

  // Stadium-Wide LED Broadcast banner
  const [broadcastAlert, setBroadcastAlert] = useState<string>(
    "Welcome to MetLife/SoFi Stadium. FIFA World Cup 2026 Egress routes are active. Follow green digital signs."
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-bg-deep overflow-hidden">
      
      {/* Stadium LED Digital Alert Ticker (36px high) */}
      <div className="bg-gradient-to-r from-[#9e00ff] via-[#120e2e] to-[#00f59b] border-b border-border-light py-1.5 px-4 flex items-center justify-center relative overflow-hidden select-none shrink-0 z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent opacity-60"></div>
        <div className="flex items-center gap-2 z-10 text-xs font-semibold tracking-wider text-center">
          <Megaphone className="w-3.5 h-3.5 text-primary animate-pulse shrink-0" />
          <span className="text-white text-[11px] uppercase tracking-wider">LED Ticker:</span>
          <span className="text-primary font-mono bg-black/40 px-2 py-0.5 rounded border border-primary/20 animate-pulse text-[11px]">
            {broadcastAlert}
          </span>
        </div>
      </div>

      {/* Main Navigation Header (60px high) */}
      <header className="px-4 md:px-6 py-2.5 bg-bg-dark/80 backdrop-filter backdrop-blur-md border-b border-border-light flex justify-between items-center shrink-0 z-10">
        
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-tr from-[#9e00ff] to-[#00f59b] p-1.5 rounded-lg shadow-lg">
            <Award className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm md:text-base font-bold tracking-tight m-0 text-white flex items-center gap-1.5 leading-none">
              StadiaFlow <span className="text-primary font-extrabold">2026</span>
            </h1>
            <p className="text-[8px] text-text-secondary font-semibold tracking-widest uppercase mt-0.5">
              AI Stadium Operations & Fan Hub
            </p>
          </div>
        </div>

        {/* System Health Badge */}
        <div className="hidden sm:flex items-center gap-2 bg-black/40 border border-border-light px-2.5 py-1 rounded-full text-[10px]">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
          <span className="text-text-secondary font-medium">GenAI Telemetry:</span>
          <span className="text-white font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Gemini 3.5 Active
          </span>
        </div>

        {/* View Switcher Controls */}
        <div className="flex bg-black/40 p-1 rounded-lg border border-border-light">
          <button 
            onClick={() => {
              setViewMode('fan');
              setActiveRoute(null);
              setSelectedZone(null);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              viewMode === 'fan' 
                ? 'bg-primary text-bg-deep shadow-sm font-extrabold' 
                : 'text-text-secondary hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Fan Portal
          </button>
          
          <button 
            onClick={() => {
              setViewMode('ops');
              setActiveRoute(null);
              setSelectedZone(null);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              viewMode === 'ops' 
                ? 'bg-primary text-bg-deep shadow-sm font-extrabold' 
                : 'text-text-secondary hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Operations Command
          </button>
        </div>

      </header>

      {/* Main Content Area (Stretches to fill viewport height, no scrollbars) */}
      <main className="flex-1 overflow-hidden p-4 md:p-5 flex flex-col min-h-0 relative">
        
        {viewMode === 'fan' ? (
          /* ================= FAN PORTAL VIEW ================= */
          <div className="flex flex-col lg:flex-row gap-5 items-stretch justify-center h-full w-full max-w-6xl mx-auto overflow-hidden">
            
            {/* Left Column: Interactive Map */}
            <div className="w-full lg:w-[58%] flex flex-col gap-3 h-full overflow-hidden">
              <div className="glass-panel py-2 px-3 flex flex-col gap-0.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="badge badge-primary">Fan Assistant</span>
                  <h2 className="text-xs font-semibold text-white">Interactive Navigation Map</h2>
                </div>
                <p className="text-[10px] text-text-secondary leading-relaxed">
                  Select an entrance gate and seating stand. Click elements to populate pathfinding.
                </p>
              </div>

              {/* Map stretching to fill available height */}
              <div className="flex-1 min-h-0">
                <MapContainer 
                  congestionData={congestionData} 
                  selectedZone={selectedZone}
                  onSelectZone={setSelectedZone}
                  activeRoute={activeRoute}
                />
              </div>
            </div>

            {/* Right Column: Smartphone Simulator */}
            <div className="w-full lg:w-[42%] flex items-center justify-center h-full overflow-hidden shrink-0">
              <FanPortal 
                onRouteSelected={setActiveRoute}
                selectedMapZone={selectedZone}
                onSelectMapZone={setSelectedZone}
              />
            </div>

          </div>
        ) : (
          /* ================= OPERATIONS CONTROL VIEW ================= */
          <div className="flex flex-col lg:flex-row gap-5 h-full w-full mx-auto overflow-hidden items-stretch">
            
            {/* Left Column: Interactive Map */}
            <div className="w-full lg:w-[32%] flex flex-col gap-3 h-full overflow-hidden">
              <div className="glass-panel py-2 px-3 flex flex-col gap-0.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="badge badge-secondary">Operations Command</span>
                  <h2 className="text-xs font-semibold text-white">Venue Crowd Telemetry</h2>
                </div>
                <p className="text-[10px] text-text-secondary leading-relaxed">
                  Active zones glow based on queues. Click zones to inspect.
                </p>
              </div>

              {/* Map stretching to fill available height */}
              <div className="flex-1 min-h-0">
                <MapContainer 
                  congestionData={congestionData} 
                  selectedZone={selectedZone}
                  onSelectZone={setSelectedZone}
                  activeRoute={activeRoute}
                />
              </div>
            </div>

            {/* Right Column: Command Center Panels */}
            <div className="w-full lg:w-[68%] h-full overflow-hidden flex flex-col min-h-0">
              <OpsDashboard 
                congestionData={congestionData}
                onUpdateCongestion={setCongestionData}
                onAlertBroadcast={setBroadcastAlert}
              />
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
