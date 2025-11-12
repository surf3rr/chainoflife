/**
 * AmbulanceAnimator Component
 * Animates ambulance icon moving along route polyline
 * Updates position based on socket.io events
 */

import { useEffect } from 'react';
import { Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Custom ambulance icon
const ambulanceIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
    <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="15" width="24" height="18" fill="#ff0000" stroke="#fff" stroke-width="2" rx="2"/>
      <rect x="12" y="8" width="16" height="8" fill="#ff0000" stroke="#fff" stroke-width="2"/>
      <circle cx="14" cy="35" r="3" fill="#333"/>
      <circle cx="26" cy="35" r="3" fill="#333"/>
      <rect x="16" y="18" width="8" height="6" fill="#fff"/>
      <text x="20" y="24" font-size="12" fill="#fff" text-anchor="middle" font-weight="bold">+</text>
    </svg>
  `),
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

function AmbulanceAnimator({ position, routeId, progressPct, eta }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      // Pan map to follow ambulance
      map.panTo([position.lat, position.lng], { animate: true, duration: 0.5 });
    }
  }, [position, map]);

  if (!position) return null;

  return (
    <Marker position={[position.lat, position.lng]} icon={ambulanceIcon}>
      <Popup>
        <div style={{ textAlign: 'center' }}>
          <strong>🚑 Ambulance</strong>
          <br />
          Route: {routeId}
          <br />
          Progress: {Math.round(progressPct * 100)}%
          <br />
          ETA: {eta}s
        </div>
      </Popup>
    </Marker>
  );
}

export default AmbulanceAnimator;
