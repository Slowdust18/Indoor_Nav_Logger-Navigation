import { useState, useEffect, useRef } from 'react';

export function useLogger() {
  const [data, setData] = useState({ x: 0, y: 0, steps: 0, heading: 0, odometer: 0 });
  const [path, setPath] = useState([]);
  const [savedNodes, setSavedNodes] = useState([]); // Specifically for Pentagon Corners
  const [isRecording, setIsRecording] = useState(false);
  const [initialHeading, setInitialHeading] = useState(0);
  
  const lastMag = useRef(0);
  const headingRef = useRef(0);
  
  const STRIDE = 0.1; // Using the value that worked for your survey
  const SENSITIVITY = 1;

  // 1. SAVE A HUB: Use this for Pentagon Corners
  const saveNode = (label) => {
    const node = {
      id: `node_${Date.now()}`,
      label: label || `Corner ${savedNodes.length + 1}`,
      x: data.x,
      y: data.y,
      timestamp: Date.now()
    };
    setSavedNodes(prev => [...prev, node]);
    setPath(current => [...current, { ...node, type: 'waypoint' }]);
    if (window.navigator.vibrate) window.navigator.vibrate(100);
    return node;
  };

  // 2. JUMP TO HUB: Use this when you physically return to a corner
  const jumpToNode = (node) => {
    setData(prev => ({ ...prev, x: node.x, y: node.y }));
    
    // Add a 'jump' type to path so your SVG doesn't draw a line across the screen
    setPath(current => [...current, { x: node.x, y: node.y, type: 'jump' }]);
    if (window.navigator.vibrate) window.navigator.vibrate([50, 50, 50]);
  };

  const logRoom = (roomName) => {
    const roomNode = {
      id: `room_${Date.now()}`,
      name: roomName || `Room ${data.steps}`,
      x: data.x,
      y: data.y,
      odometer: data.odometer,
      timestamp: Date.now()
    };
    setPath(current => [...current, { ...roomNode, type: 'waypoint', label: roomNode.name }]);
  };

  useEffect(() => {
    const handleMotion = (e) => {
      if (!isRecording) return;
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;

      const mag = Math.sqrt(acc.x**2 + acc.y**2 + acc.z**2);
      const delta = Math.abs(mag - lastMag.current);
      lastMag.current = mag;

      if (delta > SENSITIVITY) {
        setData(prev => {
          const relativeAngle = (headingRef.current - initialHeading + 360) % 360;
          const angleRad = (relativeAngle * Math.PI) / 180;
          
          const dx = Math.sin(angleRad) * STRIDE;
          const dy = -Math.cos(angleRad) * STRIDE;
          
          const newX = prev.x + dx;
          const newY = prev.y + dy;
          
          setPath(current => [...current, { x: newX, y: newY, type: 'step' }]);
          
          return { 
            ...prev, 
            x: newX, 
            y: newY, 
            steps: prev.steps + 1,
            odometer: prev.odometer + STRIDE 
          };
        });
        if (window.navigator.vibrate) window.navigator.vibrate(40);
      }
    };

    const handleOrientation = (e) => {
      if (e.alpha !== null) {
        const absoluteHeading = 360 - e.alpha; 
        headingRef.current = absoluteHeading;
        const normalizedHeading = (absoluteHeading - initialHeading + 360) % 360;
        setData(prev => ({ ...prev, heading: normalizedHeading }));
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    window.addEventListener('deviceorientation', handleOrientation);

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [isRecording, initialHeading]);

  return { 
    data, path, savedNodes, 
    saveNode, jumpToNode, logRoom,
    setPath, isRecording, setIsRecording, 
    setInitialHeading, headingRef 
  };
}