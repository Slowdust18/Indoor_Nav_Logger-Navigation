import React, { useState } from 'react';
import { useLogger } from './useLogger';
import './App.css';

function App() {
  const [roomInput, setRoomInput] = useState('');
  const { 
    data, 
    path, 
    savedNodes, 
    saveNode, 
    jumpToNode, 
    logRoom,
    isRecording, 
    setIsRecording, 
    setInitialHeading, 
    headingRef 
  } = useLogger();

  const handleToggleRecording = () => {
    if (!isRecording) {
      setInitialHeading(headingRef.current);
    }
    setIsRecording(!isRecording);
  };

  // Pentagon Strategy: Save the current location as a Hub
  const handleSaveCorner = () => {
    saveNode(`Corner ${savedNodes.length + 1}`);
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(path, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hospital_survey_${new Date().getTime()}.json`;
    link.click();
  };

  return (
    <div className="app">
      <div className="telemetry">
        <div className="chip">Steps: {data.steps}</div>
        <div className="chip">Dist: {data.odometer?.toFixed(1) || "0.0"}m</div>
        <div className="chip">H: {Math.round(data.heading)}°</div>
      </div>

      <div className="visualizer">
        <svg viewBox="-50 -50 100 100" width="100%" height="100%">
          {/* Path Rendering: Logic to skip drawing lines during a "jump" */}
          {path.map((p, i) => {
            if (i === 0 || p.type === 'jump' || path[i-1].type === 'waypoint') return null;
            return (
              <line 
                key={i}
                x1={path[i-1].x} y1={path[i-1].y}
                x2={p.x} y2={p.y}
                stroke="#4CAF50"
                strokeWidth="0.5"
              />
            );
          })}

          {/* Waypoint/Node Markers */}
          {path.filter(p => p.type === 'waypoint').map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="1.5" fill={p.label.includes('Corner') ? "#FFEB3B" : "#FF5252"} />
              <text x={p.x + 2} y={p.y} fontSize="3" fill="white" fontWeight="bold">{p.label}</text>
            </g>
          ))}
          
          <circle cx={data.x} cy={data.y} r="2.5" fill="#2196F3" />
        </svg>
      </div>

      <div className="controls">
        {/* Node Hub - This is your Pentagon Management list */}
        {savedNodes.length > 0 && (
          <div className="hub-selector">
            <p>Return to Hub:</p>
            <div className="hub-btns">
              {savedNodes.map((node, i) => (
                <button key={i} className="jump-btn" onClick={() => jumpToNode(node)}>
                  {node.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="room-logger">
          <input 
            type="text" 
            placeholder="Room # or Label" 
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
          />
          <button onClick={() => { logRoom(roomInput); setRoomInput(''); }}>LOG ROOM</button>
        </div>

        <button 
          className={`record-btn ${isRecording ? 'stop' : 'start'}`} 
          onClick={handleToggleRecording}
        >
          {isRecording ? "PAUSE SURVEY" : "START SURVEY"}
        </button>

        <div className="quick-btns">
          <button className="corner-btn" onClick={handleSaveCorner}>+ SAVE PENTAGON CORNER</button>
        </div>

        <div className="action-row">
          <button className="export-btn" onClick={exportData}>EXPORT JSON</button>
          <button className="reset-btn" onClick={() => setInitialHeading(headingRef.current)}>
            Re-align Forward
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;