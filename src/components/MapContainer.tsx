import React, { useState } from 'react';
import { Info, RefreshCw } from 'lucide-react';

interface MapContainerProps {
  congestionData: Record<string, number>;
  selectedZone: string | null;
  onSelectZone: (zone: string | null) => void;
  activeRoute?: {
    from: string;
    to: string;
    pathPoints: [number, number][];
  } | null;
}

export const MapContainer: React.FC<MapContainerProps> = ({
  congestionData,
  selectedZone,
  onSelectZone,
  activeRoute,
}) => {
  const [filter, setFilter] = useState<'all' | 'restrooms' | 'food' | 'firstaid' | 'accessible'>('all');
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  // Positions of Gates (outer perimeter)
  const gates = [
    { id: 'Gate A', label: 'Gate A (North)', x: 200, y: 30, color: '#00d2ff' },
    { id: 'Gate B', label: 'Gate B (North-East)', x: 330, y: 90, color: '#00d2ff' },
    { id: 'Gate C', label: 'Gate C (East)', x: 370, y: 200, color: '#00d2ff' },
    { id: 'Gate D', label: 'Gate D (South)', x: 200, y: 370, color: '#00d2ff' },
    { id: 'Gate E', label: 'Gate E (South-West)', x: 70, y: 310, color: '#00d2ff' },
    { id: 'Gate F', label: 'Gate F (West)', x: 30, y: 200, color: '#00d2ff' },
  ];

  // Positions of Amenities
  const amenities = [
    { type: 'restrooms', x: 130, y: 120, label: 'Accessible WC (Sec 129)' },
    { type: 'restrooms', x: 270, y: 120, label: 'Accessible WC (Sec 105)' },
    { type: 'restrooms', x: 270, y: 280, label: 'Restrooms (Sec 113)' },
    { type: 'restrooms', x: 130, y: 280, label: 'Restrooms (Sec 121)' },
    
    { type: 'food', x: 200, y: 100, label: 'Green Field Eats (Sec 101 - Vegan)' },
    { type: 'food', x: 310, y: 200, label: 'Global Flavors (Sec 109)' },
    { type: 'food', x: 200, y: 300, label: 'Copa Snacks (Sec 117)' },
    { type: 'food', x: 90, y: 200, label: 'Taco Field (Sec 125)' },

    { type: 'firstaid', x: 330, y: 150, label: 'First Aid (East Concourse)' },
    { type: 'firstaid', x: 70, y: 250, label: 'First Aid (West Concourse)' },

    { type: 'accessible', x: 100, y: 150, label: 'Elevator A (Accessible Route)' },
    { type: 'accessible', x: 300, y: 250, label: 'Elevator B (Accessible Route)' },
  ];

  // SVG Paths for Stadium Sections
  const sections = [
    { id: 'Sec 101-104', label: 'North Stand (Sec 101-104)', d: 'M 140 130 A 110 90 0 0 1 260 130 L 270 100 A 140 110 0 0 0 130 100 Z' },
    { id: 'Sec 105-108', label: 'North-East Stand (Sec 105-108)', d: 'M 260 130 A 110 90 0 0 1 300 200 L 340 200 A 140 110 0 0 0 270 100 Z' },
    { id: 'Sec 109-112', label: 'East Stand (Sec 109-112)', d: 'M 300 200 A 110 90 0 0 1 260 270 L 270 300 A 140 110 0 0 0 340 200 Z' },
    { id: 'Sec 113-116', label: 'South-East Stand (Sec 113-116)', d: 'M 260 270 A 110 90 0 0 1 140 270 L 130 300 A 140 110 0 0 0 270 300 Z' },
    { id: 'Sec 117-120', label: 'South Stand (Sec 117-120)', d: 'M 140 270 A 110 90 0 0 1 100 200 L 60 200 A 140 110 0 0 0 130 300 Z' },
    { id: 'Sec 121-124', label: 'South-West Stand (Sec 121-124)', d: 'M 100 200 A 110 90 0 0 1 140 130 L 130 100 A 140 110 0 0 0 60 200 Z' },
  ];

  // Helper to color sections based on density
  const getSectionColor = (secId: string) => {
    const density = congestionData[secId] || 0;
    if (density > 75) return 'rgba(255, 59, 105, 0.55)'; // Danger
    if (density > 40) return 'rgba(255, 215, 0, 0.45)';  // Warning
    return 'rgba(0, 245, 155, 0.3)';                    // Optimal
  };

  const getSectionStroke = (secId: string) => {
    if (selectedZone === secId) return '#00f59b';
    if (hoveredZone === secId) return '#ffffff';
    return 'rgba(255, 255, 255, 0.15)';
  };

  // Convert coordinate list to SVG polyline format
  const getPathDString = (points: [number, number][]) => {
    if (points.length === 0) return '';
    return `M ${points.map(p => `${p[0]} ${p[1]}`).join(' L ')}`;
  };

  return (
    <div className="glass-panel p-3 flex flex-col gap-2.5 h-full overflow-hidden" style={{ position: 'relative' }}>
      
      {/* Map Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h3 className="text-xs font-semibold flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 text-primary animate-spin" style={{ animationDuration: '8s' }} />
            Stadium Congestion & Routes
          </h3>
        </div>
        
        {/* Filters */}
        <div className="flex gap-0.5 bg-black/30 p-0.5 rounded-md border border-border-light text-[9px]">
          <button 
            className={`px-1.5 py-0.5 rounded transition-colors ${filter === 'all' ? 'bg-primary text-bg-deep font-semibold' : 'text-text-secondary hover:text-white'}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`px-1.5 py-0.5 rounded transition-colors ${filter === 'restrooms' ? 'bg-primary text-bg-deep font-semibold' : 'text-text-secondary hover:text-white'}`}
            onClick={() => setFilter('restrooms')}
          >
            WC
          </button>
          <button 
            className={`px-1.5 py-0.5 rounded transition-colors ${filter === 'food' ? 'bg-primary text-bg-deep font-semibold' : 'text-text-secondary hover:text-white'}`}
            onClick={() => setFilter('food')}
          >
            Food
          </button>
          <button 
            className={`px-1.5 py-0.5 rounded transition-colors ${filter === 'firstaid' ? 'bg-primary text-bg-deep font-semibold' : 'text-text-secondary hover:text-white'}`}
            onClick={() => setFilter('firstaid')}
          >
            Med
          </button>
          <button 
            className={`px-1.5 py-0.5 rounded transition-colors ${filter === 'accessible' ? 'bg-primary text-bg-deep font-semibold' : 'text-text-secondary hover:text-white'}`}
            onClick={() => setFilter('accessible')}
          >
            ADA
          </button>
        </div>
      </div>

      {/* SVG Canvas Wrapper (stretches and shrinks proportionally) */}
      <div className="flex-1 min-h-0 flex items-center justify-center bg-black/40 rounded-lg border border-border-light overflow-hidden p-1">
        <svg 
          viewBox="0 0 400 400" 
          className="h-full w-auto max-h-full max-w-full"
          style={{ overflow: 'visible' }}
        >
          {/* Outer Ring boundary */}
          <ellipse cx="200" cy="200" rx="175" ry="145" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="6" />

          {/* Playing Pitch */}
          <rect x="150" y="160" width="100" height="80" rx="6" fill="#091b12" stroke="rgba(0, 245, 155, 0.3)" strokeWidth="1.5" />
          <ellipse cx="200" cy="200" rx="20" ry="20" fill="none" stroke="rgba(0, 245, 155, 0.25)" strokeWidth="1" />
          <line x1="200" y1="160" x2="200" y2="240" stroke="rgba(0, 245, 155, 0.25)" strokeWidth="1" />
          
          {/* Seating Sections */}
          {sections.map((sec) => (
            <path
              key={sec.id}
              d={sec.d}
              fill={getSectionColor(sec.id)}
              stroke={getSectionStroke(sec.id)}
              strokeWidth={selectedZone === sec.id ? '2' : '1'}
              className="map-section"
              onClick={() => onSelectZone(selectedZone === sec.id ? null : sec.id)}
              onMouseEnter={() => setHoveredZone(sec.id)}
              onMouseLeave={() => setHoveredZone(null)}
              style={{
                filter: selectedZone === sec.id ? 'drop-shadow(0 0 6px rgba(0, 245, 155, 0.4))' : 'none'
              }}
            />
          ))}

          {/* Active Navigation Route */}
          {activeRoute && activeRoute.pathPoints && activeRoute.pathPoints.length > 0 && (
            <>
              <path
                d={getPathDString(activeRoute.pathPoints)}
                fill="none"
                stroke="rgba(0, 245, 155, 0.2)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={getPathDString(activeRoute.pathPoints)}
                fill="none"
                stroke="#00f59b"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="5 3"
                style={{
                  animation: 'dash 1.2s linear infinite',
                  filter: 'drop-shadow(0 0 4px #00f59b)'
                }}
              />
            </>
          )}

          {/* Render Amenity Icons based on Filter */}
          {amenities
            .filter(a => filter === 'all' || a.type === filter)
            .map((amenity, idx) => {
              let color = '#fff';
              if (amenity.type === 'restrooms') color = '#9e00ff';
              else if (amenity.type === 'food') color = '#ffd700';
              else if (amenity.type === 'firstaid') color = '#ff3b69';
              else if (amenity.type === 'accessible') color = '#00d2ff';

              return (
                <g key={idx} transform={`translate(${amenity.x}, ${amenity.y})`}>
                  <circle cx="0" cy="0" r="5" fill={color} stroke="#0b071e" strokeWidth="1" />
                  <circle cx="0" cy="0" r="1.5" fill="#0b071e" />
                  <title>{amenity.label}</title>
                </g>
              );
            })}

          {/* Gates (Clickable) */}
          {gates.map((gate) => (
            <g 
              key={gate.id} 
              transform={`translate(${gate.x}, ${gate.y})`}
              onClick={() => onSelectZone(selectedZone === gate.id ? null : gate.id)}
              className="map-section"
              onMouseEnter={() => setHoveredZone(gate.id)}
              onMouseLeave={() => setHoveredZone(null)}
              style={{ cursor: 'pointer' }}
            >
              {selectedZone === gate.id && (
                <circle cx="0" cy="0" r="11" fill="none" stroke="#00f59b" strokeWidth="1.2" className="map-pin-pulse" />
              )}
              <circle 
                cx="0" 
                cy="0" 
                r="8" 
                fill={selectedZone === gate.id ? '#00f59b' : '#231b4a'} 
                stroke={selectedZone === gate.id ? '#0b071e' : 'rgba(255,255,255,0.3)'} 
                strokeWidth="1" 
              />
              <text 
                x="0" 
                y="3" 
                textAnchor="middle" 
                fill={selectedZone === gate.id ? '#0b071e' : '#ffffff'} 
                fontSize="8px" 
                fontWeight="800"
              >
                {gate.id.split(' ')[1]}
              </text>
            </g>
          ))}
        </svg>

        <style dangerouslySetInnerHTML={{__html: `
          @keyframes dash {
            to {
              stroke-dashoffset: -16;
            }
          }
        `}} />
      </div>

      {/* Legend Area */}
      <div className="flex justify-between items-center border-t border-border-light pt-2 text-[9px] shrink-0">
        <div className="flex gap-2">
          <span className="flex items-center gap-0.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'rgba(0, 245, 155, 0.7)' }}></span>
            <span>&lt;40%</span>
          </span>
          <span className="flex items-center gap-0.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'rgba(255, 215, 0, 0.7)' }}></span>
            <span>40-75%</span>
          </span>
          <span className="flex items-center gap-0.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'rgba(255, 59, 105, 0.7)' }}></span>
            <span>&gt;75%</span>
          </span>
        </div>

        {selectedZone && (
          <div className="bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded text-primary font-semibold text-[8px]">
            Selected: {selectedZone}
          </div>
        )}
      </div>

      {/* Tooltip Overlay */}
      {hoveredZone && (
        <div className="absolute bottom-10 left-3 right-3 bg-bg-dark/95 border border-border-light p-1.5 rounded-md text-[10px] shadow-lg flex items-center justify-between pointer-events-none z-20">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-primary" />
            <div>
              <p className="font-semibold text-white">{hoveredZone}</p>
              <p className="text-text-secondary text-[9px]">
                {hoveredZone.startsWith('Gate') ? 'Average queue: 4 mins.' : `${congestionData[hoveredZone] || 0}% full capacity.`}
              </p>
            </div>
          </div>
          <span className={`badge ${
            (congestionData[hoveredZone] || 0) > 75 ? 'badge-danger' : 
            (congestionData[hoveredZone] || 0) > 40 ? 'badge-warning' : 'badge-primary'
          }`}>
            {congestionData[hoveredZone] || 0}%
          </span>
        </div>
      )}
    </div>
  );
};
