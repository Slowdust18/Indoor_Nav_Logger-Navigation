import { useState, useEffect, useRef } from 'react';
import mapData from './map_data.json';

export function useNavigator() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [heading, setHeading] = useState(0);
  const [isActive, setIsActive] = useState(false);
  
  const lastMag = useRef(0);
  const headingRef = useRef(0);
  const initialHeading = useRef(0);

  // Calibrated from your 16m house walk
  const STRIDE = 0.1; 
  const SENSITIVITY = 0.9; 

  // --- MAP MATCHING LOGIC (Step 5: CRF Constraints) ---
  const findNearestPointOnPath = (rawX, rawY) => {
    let closestPt = { x: rawX, y: rawY };
    let minDict = Infinity;

    mapData.hallways.forEach(hall => {
      const start = mapData.nodes.find(n => n.id === hall.from);
      const end = mapData.nodes.find(n => n.id === hall.to);

      // Linear Algebra: Project raw point onto the hallway line segment
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const t = ((rawX - start.x) * dx + (rawY - start.y) * dy) / (dx * dx + dy * dy);
      
      // Clamp t to the segment length
      const tClamped = Math.max(0, Math.min(1, t));
      const projX = start.x + tClamped * dx;
      const projY = start.y + tClamped * dy;

      const dist = Math.sqrt((rawX - projX)**2 + (rawY - projY)**2);
      
      // If within hallway width, this is a candidate for snapping
      if (dist < minDict) {
        minDict = dist;
        closestPt = { x: projX, y: projY };
      }
    });
    return closestPt;
  };

  const startNav = async () => {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      const permission = await DeviceMotionEvent.requestPermission();
      if (permission === 'granted') {
        initialHeading.current = headingRef.current;
        setIsActive(true);
      }
    } else {
      initialHeading.current = headingRef.current;
      setIsActive(true);
    }
  };

  // --- RESET TO FRONT LOGIC ---
  const realignForward = () => {
    initialHeading.current = headingRef.current;
    if (window.navigator.vibrate) window.navigator.vibrate([50, 30, 50]);
  };

  useEffect(() => {
    if (!isActive) return;

    const handleMotion = (e) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;

      const mag = Math.sqrt(acc.x**2 + acc.y**2 + acc.z**2);
      const delta = Math.abs(mag - lastMag.current);
      lastMag.current = mag;

      if (delta > SENSITIVITY) {
        setPos(prev => {
            const relAngle = headingRef.current - initialHeading.current;
            const rad = (relAngle * Math.PI) / 180;
            
            // We use the standard Navigation mapping:
            // Forward (0°) = North (-Y)
            // Right (90°) = East (+X)
            const dx = Math.sin(rad) * STRIDE;
            const dy = -Math.cos(rad) * STRIDE;

            const rawX = prev.x + dx;
            const rawY = prev.y + dy;

            // IMPORTANT: Temporarily log this to your console to see if RawX/Y are changing
            // console.log("Raw:", rawX, rawY); 

            // If the dot is stuck, it's likely findNearestPointOnPath is returning 'prev' 
            // because the distance to the hallway is > hallway width.
            const snapped = findNearestPointOnPath(rawX, rawY);
            
            return snapped;
            });
        if (window.navigator.vibrate) window.navigator.vibrate(40);
        }
    };

    const handleOrientation = (e) => {
      if (e.alpha !== null) {
        const absoluteHeading = 360 - e.alpha;
        headingRef.current = absoluteHeading;
        setHeading(absoluteHeading - initialHeading.current);
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [isActive]);

  return { pos, heading, startNav, realignForward, isActive };
}