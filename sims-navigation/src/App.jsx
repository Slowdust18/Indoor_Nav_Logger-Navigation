import React from 'react';
import { useNavigator } from './useNavigator';
import mapData from './map_data.json'; 
import './App.css';

function App() {
  const { pos, heading, startNav, realignForward, isActive } = useNavigator();
  const SCALE = 30; // Increased scale for better visibility
  
  // This Dynamic ViewBox keeps the user at the CENTER of the screen
  const viewSize = 500; 
  const viewBox = `${(pos.x * SCALE) - viewSize/2} ${(pos.y * SCALE) - viewSize/2} ${viewSize} ${viewSize}`;

  return (
    <div className="nav-app">
      {!isActive ? (
        <div className="setup-screen">
          <button className="big-start-btn" onClick={startNav}>START NAVIGATION</button>
          <p>Stand at the Entrance facing the hallway</p>
        </div>
      ) : (
        <>
          <div className="map-viewport">
            <svg viewBox={viewBox} width="100%" height="100%">
              {/* Draw Hallways */}
              {mapData.hallways.map(hall => {
                const s = mapData.nodes.find(n => n.id === hall.from);
                const e = mapData.nodes.find(n => n.id === hall.to);
                return (
                  <line 
                    key={hall.id}
                    x1={s.x * SCALE} y1={s.y * SCALE}
                    x2={e.x * SCALE} y2={e.y * SCALE}
                    stroke="#444"
                    strokeWidth={hall.width_m * SCALE}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* User Indicator: points UP at 0 degrees */}
              <g transform={`translate(${pos.x * SCALE}, ${pos.y * SCALE}) rotate(${heading})`}>
                <circle r="10" fill="#007AFF" stroke="white" strokeWidth="2" />
                <path d="M 0,-15 L 7,0 L -7,0 Z" fill="white" />
              </g>
            </svg>
          </div>

          <div className="ui-controls">
            <button className="realign-btn" onClick={realignForward}>RE-CENTER DIRECTION</button>
            <div className="debug-info">
               Pos: {pos.x.toFixed(1)}, {pos.y.toFixed(1)} | H: {Math.round(heading)}°
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;