import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Activity, Users, Zap, Trash2, Droplets, Plus, CheckCircle, 
  Send, AlertTriangle, Play, HardHat, Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip
} from 'recharts';
import { 
  analyzeIncident, runCrowdSimulation, getSustainabilityAlerts, DispatchPlan, SimulationPlan 
} from '../utils/aiEngine';

interface Incident {
  id: string;
  title: string;
  details: string;
  status: 'active' | 'resolved';
  timestamp: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  mitigationSteps: string[];
  staffMessage: string;
  fanAlert: string;
  estimatedResolution: string;
}

interface OpsDashboardProps {
  congestionData: Record<string, number>;
  onUpdateCongestion: (updater: (prev: Record<string, number>) => Record<string, number>) => void;
  onAlertBroadcast: (alert: string) => void;
}

export const OpsDashboard: React.FC<OpsDashboardProps> = ({
  congestionData,
  onUpdateCongestion,
  onAlertBroadcast,
}) => {
  // Telemetry Chart Data
  const crowdHistoryData = [
    { time: '14:00', ingress: 8500 },
    { time: '14:30', ingress: 18000 },
    { time: '15:00', ingress: 38000 },
    { time: '15:30', ingress: 59000 },
    { time: '16:00', ingress: 71500 },
    { time: '16:30', ingress: 78420 },
  ];

  // Incidents State
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: '1',
      title: 'Medical Distress: Sec 112',
      details: 'A fan collapsed and needs urgent medical assistance. Unconscious but breathing.',
      status: 'active',
      timestamp: '16:12',
      priority: 'critical',
      mitigationSteps: [
        'Alert Stadium Medical Response Team (SMRT) in Sector Red Zone.',
        'Clear pathway in Section 112 for stretcher access.',
        'Inform nearby stewards to manage surrounding crowd and maintain calm.',
        'Track ambulance ETA to Bay 4.'
      ],
      staffMessage: '[CRITICAL MEDICAL EMERGENCY] Medic Team 3, deploy immediately to Section 112, Row 15, Seat 8. Bring AED and oxygen.',
      fanAlert: 'Medical staff are responding to an event in Section 112. Please keep aisles clear to allow responders to pass quickly.',
      estimatedResolution: '5 mins'
    },
    {
      id: '2',
      title: 'Congestion: Gate B Turnstiles',
      details: 'Turnstiles 5-7 have jammed, causing queue times to exceed 15 minutes at Gate B.',
      status: 'active',
      timestamp: '16:08',
      priority: 'high',
      mitigationSteps: [
        'Configure digital billboard at Concourse Gate B to suggest Gate A (2 min walk).',
        'Deploy crowd management stewards to redirect fans verbally.',
        'Open auxiliary turnstiles 8-12 at Gate B.',
        'Monitor transit arrivals.'
      ],
      staffMessage: '[HIGH CROWD DENSITY] Operations team at Gate B: queues exceed 15 mins. Open Turnstiles 11 & 12, route signs to Gate A.',
      fanAlert: 'High traffic at Gate B. Save time by using Gate A (North) or Gate C (East) which have wait times under 3 minutes.',
      estimatedResolution: '15 mins'
    },
    {
      id: '3',
      title: 'Liquid Spill: Sec 104',
      details: 'Large soda spill near concession stand Taco Field. Slip hazard reported.',
      status: 'active',
      timestamp: '16:02',
      priority: 'low',
      mitigationSteps: [
        'Notify Concourse Cleaning Crew Zone B.',
        'Place yellow warning slip-signs around the zone.',
        'Mop liquid and dry surface immediately.',
        'Clear warning signages once complete.'
      ],
      staffMessage: "[DISPATCH - CLEANING] Custodial Crew 2, liquid spill near 'Taco Field' (Sec 104). Clean and place caution signage.",
      fanAlert: '',
      estimatedResolution: '8 mins'
    }
  ]);

  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('1');
  const [newIncidentTitle, setNewIncidentTitle] = useState('');
  const [newIncidentDetails, setNewIncidentDetails] = useState('');
  
  // Sustainability Sliders Telemetry
  const [energyLoad, setEnergyLoad] = useState(68);
  const [waterFlow, setWaterFlow] = useState(45);
  const [wasteFill, setWasteFill] = useState(52);
  const [sustainabilityTips, setSustainabilityTips] = useState<string[]>([]);

  // Simulation Sandbox
  const [selectedScenario, setSelectedScenario] = useState<string>('');
  const [simulationPlan, setSimulationPlan] = useState<SimulationPlan | null>(null);
  const [isSimDeployed, setIsSimDeployed] = useState(false);

  // Trigger sustainability analysis on load/slider change
  useEffect(() => {
    const analysis = getSustainabilityAlerts(energyLoad, waterFlow, wasteFill);
    setSustainabilityTips(analysis.tips);
  }, [energyLoad, waterFlow, wasteFill]);

  const handleIncidentSelect = (id: string) => {
    setSelectedIncidentId(id);
  };

  const handleResolveIncident = (id: string) => {
    setIncidents(prev => 
      prev.map(inc => inc.id === id ? { ...inc, status: 'resolved' } : inc)
    );
    const solved = incidents.find(i => i.id === id);
    if (solved?.title.toLowerCase().includes('congestion')) {
      onUpdateCongestion(prev => ({
        ...prev,
        'Sec 105-108': 42,
        'Gate B': 25
      }));
    }
  };

  const handleAddIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncidentTitle || !newIncidentDetails) return;

    const aiAnalysis: DispatchPlan = analyzeIncident(newIncidentDetails);
    const newInc: Incident = {
      id: Math.random().toString(),
      title: newIncidentTitle,
      details: newIncidentDetails,
      status: 'active',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...aiAnalysis
    };

    setIncidents(prev => [newInc, ...prev]);
    setSelectedIncidentId(newInc.id);
    
    if (newIncidentDetails.toLowerCase().includes('gate a')) {
      onUpdateCongestion(prev => ({ ...prev, 'Gate A': 88 }));
    } else if (newIncidentDetails.toLowerCase().includes('105') || newIncidentDetails.toLowerCase().includes('106')) {
      onUpdateCongestion(prev => ({ ...prev, 'Sec 105-108': 95 }));
    }

    setNewIncidentTitle('');
    setNewIncidentDetails('');
  };

  const handleRunSimulation = (scenario: string) => {
    setSelectedScenario(scenario);
    if (!scenario) {
      setSimulationPlan(null);
      setIsSimDeployed(false);
      return;
    }
    const plan = runCrowdSimulation(scenario);
    setSimulationPlan(plan);
    setIsSimDeployed(false);
  };

  const handleDeploySimulation = () => {
    if (!simulationPlan) return;
    setIsSimDeployed(true);
    
    if (selectedScenario === 'weather') {
      onUpdateCongestion(prev => ({
        'Sec 101-104': 92,
        'Sec 105-108': 89,
        'Sec 109-112': 94,
        'Sec 113-116': 91,
        'Sec 117-120': 95,
        'Sec 121-124': 90,
        'Gate A': 10,
        'Gate B': 10,
        'Gate C': 10,
        'Gate D': 10,
        'Gate E': 10,
        'Gate F': 10,
      }));
      onAlertBroadcast("WEATHER DIRECTIVE: Please take shelter in the covered concourse areas. Heavy rain is moving into the sector.");
    } else if (selectedScenario === 'metro') {
      onUpdateCongestion(prev => ({
        ...prev,
        'Gate C': 82,
        'Gate D': 87,
        'Sec 113-116': 78,
      }));
      onAlertBroadcast("TRANSIT BULLETIN: Metro Line 1 is offline. Shuttles are operating to transit centres from Gate D and Parking Lot E.");
    } else if (selectedScenario === 'vip') {
      onUpdateCongestion(prev => ({
        ...prev,
        'Sec 101-104': 85,
      }));
      onAlertBroadcast("VIP CORRIDOR: Corridor 3A (Sector North) is temporarily closed. Detours active.");
    }
  };

  const selectedIncident = incidents.find(inc => inc.id === selectedIncidentId);

  return (
    <div className="flex flex-col gap-3 h-full overflow-hidden min-h-0">
      
      {/* Top Banner Stats (Compact, shrink-0) */}
      <div className="grid grid-cols-4 gap-2.5 shrink-0">
        <div className="glass-panel p-2.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-text-secondary leading-none">Attendance</p>
            <h3 className="text-base font-bold mt-1 text-white leading-none">78,420</h3>
            <span className="text-[8px] text-primary mt-1 block">98% Capacity</span>
          </div>
          <Users className="w-6 h-6 text-primary opacity-60" />
        </div>

        <div className="glass-panel p-2.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-text-secondary leading-none">Open Tickets</p>
            <h3 className="text-base font-bold mt-1 text-danger leading-none text-glow">
              {incidents.filter(i => i.status === 'active').length}
            </h3>
            <span className="text-[8px] text-text-muted mt-1 block">Avg 7.2m resolve</span>
          </div>
          <ShieldAlert className="w-6 h-6 text-danger opacity-60" />
        </div>

        <div className="glass-panel p-2.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-text-secondary leading-none">Grid Load</p>
            <h3 className="text-base font-bold mt-1 text-accent leading-none">{energyLoad}%</h3>
            <span className="text-[8px] text-accent mt-1 block">Solar 32% active</span>
          </div>
          <Zap className="w-6 h-6 text-accent opacity-60" />
        </div>

        <div className="glass-panel p-2.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-text-secondary leading-none">Transit Flow</p>
            <h3 className="text-base font-bold mt-1 text-info leading-none">94.1%</h3>
            <span className="text-[8px] text-info mt-1 block">Moving 4.5k/hr</span>
          </div>
          <Activity className="w-6 h-6 text-info opacity-60" />
        </div>
      </div>

      {/* Main Grid: Left analytics + right AI incident dispatcher (Stretches, min-h-0) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-grow min-h-0 overflow-hidden">
        
        {/* Left Side: Graphs and Sustainability */}
        <div className="flex flex-col gap-3 h-full overflow-hidden min-h-0">
          
          {/* Chart: Ingress Curve (Compact height, shrink-0) */}
          <div className="glass-panel p-2.5 flex flex-col gap-1.5 shrink-0">
            <h3 className="text-[11px] font-semibold flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-primary" />
              Ingress Curve (Fans Arrived)
            </h3>
            <div style={{ width: '100%', height: 110 }}>
              <ResponsiveContainer>
                <AreaChart data={crowdHistoryData} margin={{ top: 2, right: 2, left: -25, bottom: 2 }}>
                  <defs>
                    <linearGradient id="colorIngress" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f59b" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00f59b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#6b668f" fontSize={8} tickLine={false} />
                  <YAxis stroke="#6b668f" fontSize={8} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#120e2e', border: '1px solid rgba(255,255,255,0.08)', fontSize: 9 }} />
                  <Area type="monotone" dataKey="ingress" stroke="#00f59b" fillOpacity={1} fill="url(#colorIngress)" name="Attendance" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* IoT Controls (Flex-grow, min-h-0, scrollable internal) */}
          <div className="glass-panel p-2.5 flex flex-col gap-2 flex-grow min-h-0 overflow-hidden">
            <h3 className="text-[11px] font-semibold flex items-center gap-1 text-primary shrink-0">
              <HardHat className="w-3.5 h-3.5" />
              IoT Resource Controls & AI Optimizer
            </h3>
            
            <div className="grid grid-cols-3 gap-2 shrink-0">
              <div className="flex flex-col gap-1 bg-black/20 p-1.5 rounded border border-border-light">
                <span className="text-[9px] text-text-secondary flex items-center gap-0.5">
                  <Zap className="w-3 h-3 text-accent" /> Grid
                </span>
                <input 
                  type="range" 
                  min="20" max="100" 
                  value={energyLoad} 
                  onChange={(e) => setEnergyLoad(Number(e.target.value))} 
                  className="accent-primary cursor-pointer w-full h-1"
                />
                <span className="text-[10px] text-right font-bold text-white mt-0.5">{energyLoad}%</span>
              </div>

              <div className="flex flex-col gap-1 bg-black/20 p-1.5 rounded border border-border-light">
                <span className="text-[9px] text-text-secondary flex items-center gap-0.5">
                  <Droplets className="w-3 h-3 text-info" /> Water
                </span>
                <input 
                  type="range" 
                  min="10" max="100" 
                  value={waterFlow} 
                  onChange={(e) => setWaterFlow(Number(e.target.value))} 
                  className="accent-primary cursor-pointer w-full h-1"
                />
                <span className="text-[10px] text-right font-bold text-white mt-0.5">{waterFlow}%</span>
              </div>

              <div className="flex flex-col gap-1 bg-black/20 p-1.5 rounded border border-border-light">
                <span className="text-[9px] text-text-secondary flex items-center gap-0.5">
                  <Trash2 className="w-3 h-3 text-danger" /> Waste
                </span>
                <input 
                  type="range" 
                  min="10" max="100" 
                  value={wasteFill} 
                  onChange={(e) => setWasteFill(Number(e.target.value))} 
                  className="accent-primary cursor-pointer w-full h-1"
                />
                <span className="text-[10px] text-right font-bold text-white mt-0.5">{wasteFill}%</span>
              </div>
            </div>

            {/* AI recommendations (Scrollable list) */}
            <div className="bg-black/30 p-2.5 rounded border border-border-light flex-grow min-h-0 flex flex-col gap-1.5 overflow-hidden">
              <span className="text-[9px] text-primary font-bold uppercase tracking-wider flex items-center gap-1 shrink-0">
                <Sparkles className="w-2.5 h-2.5 animate-pulse" />
                AI Sustainability Suggestions
              </span>
              <div className="flex-1 overflow-y-auto flex flex-col gap-1 pr-0.5">
                {sustainabilityTips.map((tip, idx) => (
                  <p key={idx} className="text-[10px] text-text-secondary leading-snug border-l border-primary/45 pl-2 py-0.5">
                    {tip}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Incident Command (Full height, min-h-0) */}
        <div className="glass-panel p-2.5 flex flex-col gap-2 h-full overflow-hidden min-h-0">
          <div className="flex justify-between items-center shrink-0">
            <h3 className="text-[11px] font-semibold flex items-center gap-1.5 text-danger">
              <ShieldAlert className="w-3.5 h-3.5" />
              AI Incident Dispatcher
            </h3>
          </div>

          {/* List of active tickets (Scrollable, shrink-0 with moderate max height) */}
          <div className="flex flex-col gap-1 overflow-y-auto max-h-[85px] pr-0.5 shrink-0 border-b border-border-light pb-2">
            {incidents.map((inc) => (
              <div 
                key={inc.id}
                onClick={() => handleIncidentSelect(inc.id)}
                className={`p-1.5 rounded border text-[10px] cursor-pointer flex justify-between items-start transition-all ${
                  selectedIncidentId === inc.id 
                    ? 'bg-danger/10 border-danger/40' 
                    : 'bg-black/20 border-border-light hover:bg-black/30'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className={`badge px-1 py-0.2 ${
                      inc.priority === 'critical' ? 'badge-danger' : 
                      inc.priority === 'high' ? 'badge-warning' : 'badge-primary'
                    }`} style={{ fontSize: '8px' }}>
                      {inc.priority}
                    </span>
                    <span className={`font-semibold ${inc.status === 'resolved' ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                      {inc.title}
                    </span>
                  </div>
                </div>
                {inc.status === 'resolved' ? (
                  <span className="text-primary font-semibold text-[8px] flex items-center gap-0.5">
                    <CheckCircle className="w-3 h-3" /> Solved
                  </span>
                ) : (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResolveIncident(inc.id);
                    }}
                    className="text-[8px] bg-danger/20 hover:bg-danger/30 text-danger border border-danger/30 px-1 py-0.2 rounded font-semibold"
                  >
                    Solve
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* AI Response Card (Scrollable detail, flex-grow, min-h-0) */}
          {selectedIncident && (
            <div className="bg-black/40 border border-border-light p-2.5 rounded-lg flex flex-col gap-2 flex-grow min-h-0 overflow-y-auto pr-0.5">
              <div className="flex justify-between items-center border-b border-border-light pb-1 shrink-0">
                <span className="text-[10px] font-semibold text-white flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-primary" />
                  AI Mitigation Resolution
                </span>
                <span className="text-[9px] text-text-secondary">ETA: {selectedIncident.estimatedResolution}</span>
              </div>

              {/* Mitigation Steps */}
              <div className="flex flex-col gap-1 shrink-0">
                <p className="text-[8px] text-primary uppercase font-bold tracking-wide">Mitigation Protocol Checklist</p>
                <div className="flex flex-col gap-1">
                  {selectedIncident.mitigationSteps.map((step, idx) => (
                    <label key={idx} className="flex gap-1.5 items-start text-[10px] text-text-secondary select-none">
                      <input type="checkbox" className="accent-primary mt-0.5" />
                      <span>{step}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Staff dispatch messaging */}
              <div className="flex flex-col gap-1 shrink-0">
                <span className="text-[8px] text-info uppercase font-bold tracking-wide">Volunteers Ground Dispatch</span>
                <p className="text-[10px] bg-bg-dark border border-border-light p-1.5 rounded text-text-primary leading-tight font-mono">
                  {selectedIncident.staffMessage}
                </p>
                {selectedIncident.status === 'active' && (
                  <button 
                    onClick={() => alert(`Dispatch: "${selectedIncident.staffMessage}"`)}
                    className="btn btn-secondary text-[8px] py-1 px-2 self-end flex items-center gap-0.5"
                  >
                    <Send className="w-2.5 h-2.5" /> Dispatch Staff
                  </button>
                )}
              </div>

              {/* Fan alerts */}
              {selectedIncident.fanAlert && (
                <div className="flex flex-col gap-1 shrink-0">
                  <span className="text-[8px] text-danger uppercase font-bold tracking-wide">Digital LED Banner Alert</span>
                  <p className="text-[10px] bg-danger/10 border border-danger/20 p-1.5 rounded text-text-secondary italic">
                    "{selectedIncident.fanAlert}"
                  </p>
                  {selectedIncident.status === 'active' && (
                    <button 
                      onClick={() => {
                        onAlertBroadcast(selectedIncident.fanAlert);
                        alert("Alert pushed to displays.");
                      }}
                      className="btn btn-danger text-[8px] py-1 px-2 self-end flex items-center gap-0.5"
                    >
                      <AlertTriangle className="w-2.5 h-2.5" /> Push alert
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Form to submit new Incident (shrink-0 at bottom) */}
          <form onSubmit={handleAddIncident} className="flex flex-col gap-1 border-t border-border-light pt-2 shrink-0">
            <p className="text-[10px] text-text-secondary font-semibold">Report Incident</p>
            <div className="flex gap-1.5">
              <input 
                type="text" 
                placeholder="Title (e.g., Jammed Gate)" 
                value={newIncidentTitle}
                onChange={(e) => setNewIncidentTitle(e.target.value)}
                className="glass-input flex-grow text-[10px] py-1 px-2"
                required
              />
              <textarea 
                placeholder="Details (e.g., Sec 112, heavy line)" 
                value={newIncidentDetails}
                onChange={(e) => setNewIncidentDetails(e.target.value)}
                className="glass-input flex-grow text-[10px] py-1 px-2 h-7 resize-none"
                required
              />
              <button 
                type="submit" 
                className="btn btn-primary text-[10px] py-1 px-2 shrink-0 flex items-center justify-center"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Predictive Crowd Simulation Sandbox (Compact bottom pane, shrink-0) */}
      <div className="glass-panel p-2.5 flex flex-col gap-2 shrink-0">
        <h3 className="text-[11px] font-semibold flex items-center gap-1 text-accent leading-none">
          <Play className="w-3 h-3 animate-pulse" />
          Predictive Simulation Sandbox
        </h3>
        
        <div className="flex gap-2 items-center flex-wrap shrink-0">
          <span className="text-[9px] text-text-secondary">Simulate Drill:</span>
          <button 
            onClick={() => handleRunSimulation('weather')}
            className={`btn text-[10px] py-1 px-2.5 ${selectedScenario === 'weather' ? 'btn-accent font-semibold' : 'btn-secondary'}`}
          >
            Severe Weather
          </button>
          <button 
            onClick={() => handleRunSimulation('metro')}
            className={`btn text-[10px] py-1 px-2.5 ${selectedScenario === 'metro' ? 'btn-accent font-semibold' : 'btn-secondary'}`}
          >
            Metro Line Outage
          </button>
          <button 
            onClick={() => handleRunSimulation('vip')}
            className={`btn text-[10px] py-1 px-2.5 ${selectedScenario === 'vip' ? 'btn-accent font-semibold' : 'btn-secondary'}`}
          >
            VIP Escort
          </button>
          {selectedScenario && (
            <button 
              onClick={() => handleRunSimulation('')}
              className="text-[9px] text-text-muted hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {simulationPlan && (
          <div className="bg-black/40 border border-border-light p-2.5 rounded-lg flex flex-col gap-1.5 shrink-0 max-h-[135px] overflow-y-auto">
            <h4 className="text-[9px] font-bold text-accent uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
              GenAI Action Plan: {simulationPlan.title}
            </h4>

            <div className="grid grid-cols-2 gap-3 text-[10px]">
              <div>
                <p className="text-[8px] text-primary uppercase font-bold tracking-wider mb-0.5">Directives</p>
                <div className="flex flex-col gap-0.5 text-text-secondary leading-snug">
                  {simulationPlan.operationalActions.slice(0, 3).map((action, idx) => (
                    <p key={idx}>• {action}</p>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div>
                  <p className="text-[8px] text-danger uppercase font-bold tracking-wider mb-0.5">LED Signs</p>
                  <p className="p-1 bg-bg-dark border border-border-light rounded font-mono text-[9px] text-white">
                    {simulationPlan.signageDirectives}
                  </p>
                </div>
                <div>
                  <p className="text-[8px] text-info uppercase font-bold tracking-wider mb-0.5">Volunteers</p>
                  <p className="text-text-secondary leading-tight text-[9px]">
                    {simulationPlan.volunteerDeployment}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-border-light pt-1.5 mt-1 shrink-0">
              <div className="text-[9px]">
                {isSimDeployed ? (
                  <span className="text-primary font-bold">● Running Simulation</span>
                ) : (
                  <span className="text-text-secondary">Staged</span>
                )}
              </div>
              <button 
                onClick={handleDeploySimulation}
                disabled={isSimDeployed}
                className="btn btn-accent text-[9px] py-1 px-2.5 disabled:opacity-50"
              >
                {isSimDeployed ? 'Simulation Deployed' : 'Deploy Action Plan'}
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
