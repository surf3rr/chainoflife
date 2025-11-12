/**
 * TrafficLight Component
 * Displays intersection traffic signal with animations
 * Responds to preempt events from backend
 */

import { useState, useEffect } from 'react';
import './TrafficLight.css';

function TrafficLight({ intersectionId, preemptActive = false }) {
  const [activeLight, setActiveLight] = useState('red');
  const [isPreempted, setIsPreempted] = useState(false);

  useEffect(() => {
    if (preemptActive) {
      setIsPreempted(true);
      // Preemption sequence: red → yellow → green
      setActiveLight('red');
      
      setTimeout(() => setActiveLight('yellow'), 1000);
      setTimeout(() => setActiveLight('green'), 2000);
      setTimeout(() => {
        setIsPreempted(false);
        setActiveLight('red'); // Return to normal
      }, 5000);
    }
  }, [preemptActive]);

  return (
    <div className="traffic-light-container">
      <div className={`traffic-light ${isPreempted ? 'preempted' : ''}`}>
        <div className={`light red ${activeLight === 'red' ? 'active' : ''}`}></div>
        <div className={`light yellow ${activeLight === 'yellow' ? 'active' : ''}`}></div>
        <div className={`light green ${activeLight === 'green' ? 'active' : ''}`}></div>
      </div>
      <div className="intersection-label">
        {intersectionId}
        {isPreempted && <span className="preempt-badge">PRIORITY</span>}
      </div>
    </div>
  );
}

export default TrafficLight;
