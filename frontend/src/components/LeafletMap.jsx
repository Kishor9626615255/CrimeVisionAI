import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function LeafletMap({ 
  center = [13.0418, 80.2341], // Chennai Center
  zoom = 12,
  height = '500px',
  heatPoints = [],
  zones = [],
  predictionData = null,
  victimLocation = null,
  selectedZone = null,
  onSelectZone = null,
  mapMode = 'heatmap' // 'heatmap', 'zones', 'prediction'
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: center,
        zoom: zoom,
        zoomControl: false,
        attributionControl: false,
      });

      // CartoDB Dark Matter free tiles (no API key required)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      // Add Zoom control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Attribution small at bottom left
      L.control.attribution({ position: 'bottomleft', prefix: false })
        .addAttribution('© <a href="https://carto.com/" target="_blank" style="color:#64748b">CARTO</a> • <a href="https://www.openstreetmap.org/" target="_blank" style="color:#64748b">OSM</a>')
        .addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      // Clean up on component unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Layers & Overlays whenever data or mode changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. HEATMAP / SPATIAL DENSITY MODE
    if (mapMode === 'heatmap' && heatPoints.length > 0) {
      // Render soft glowing, multi-tiered density blobs for realistic smooth blending
      heatPoints.forEach((pt) => {
        const isHigh = pt.risk_level === 'HIGH' || pt.intensity > 0.75;
        const isMed = pt.risk_level === 'MEDIUM' || (pt.intensity > 0.5 && !isHigh);

        // Core soft glowing blob
        const outerColor = isHigh ? '#EF4444' : isMed ? '#F59E0B' : '#06B6D4';
        const innerColor = isHigh ? '#DC2626' : isMed ? '#D97706' : '#0891B2';

        // Outer soft density halo
        L.circle([pt.lat, pt.lng], {
          radius: isHigh ? 900 : 650,
          color: 'transparent',
          fillColor: outerColor,
          fillOpacity: isHigh ? 0.22 : 0.14,
          interactive: false,
        }).addTo(layerGroup);

        // Inner concentration core
        const marker = L.circle([pt.lat, pt.lng], {
          radius: isHigh ? 400 : 280,
          color: outerColor,
          weight: 1,
          opacity: 0.6,
          fillColor: innerColor,
          fillOpacity: isHigh ? 0.55 : 0.35,
        }).addTo(layerGroup);

        const popupHtml = `
          <div class="p-3 bg-[#111827] text-gray-100 font-sans text-xs min-w-[200px]">
            <div class="flex items-center justify-between pb-1.5 border-b border-gray-800">
              <span class="font-mono text-[10px] text-gray-400">INCIDENT ID</span>
              <span class="font-bold text-cyan-400 font-mono">${pt.id}</span>
            </div>
            <div class="mt-2 space-y-1">
              <div class="text-[11px] font-semibold text-gray-200">${pt.location_name || 'Chennai Corridor'}</div>
              <div class="text-[10px] text-gray-400">${pt.atm_name || 'ATM Terminal'}</div>
              <div class="flex justify-between pt-1 font-mono text-[11px]">
                <span class="text-gray-400">Amount:</span>
                <span class="text-amber-400 font-bold">₹${Number(pt.amount || 0).toLocaleString()}</span>
              </div>
              <div class="flex justify-between font-mono text-[10px]">
                <span class="text-gray-400">Modus:</span>
                <span class="text-cyan-300">${pt.fraud_type || 'Cyber Fraud'}</span>
              </div>
            </div>
          </div>
        `;
        marker.bindPopup(popupHtml);
      });
    }

    // 2. ZONE HUBS OVERLAYS
    if ((mapMode === 'zones' || mapMode === 'heatmap') && zones.length > 0) {
      zones.forEach((z) => {
        const isHigh = z.risk_level === 'HIGH';
        const circleColor = isHigh ? '#EF4444' : '#F59E0B';

        // Glowing boundary ring
        const zoneCircle = L.circle([z.lat, z.lng], {
          radius: z.radius_meters || 700,
          color: circleColor,
          weight: 1.5,
          dashArray: '4, 4',
          fillColor: circleColor,
          fillOpacity: 0.12,
        }).addTo(layerGroup);

        // Center hub icon
        const iconHtml = `
          <div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;background:#111827;border:2px solid ${circleColor};border-radius:50%;box-shadow:0 0 10px ${circleColor};">
            <span style="font-size:10px;font-weight:bold;color:${circleColor};font-family:monospace;">${z.total_cases || '!'}</span>
          </div>
        `;
        const centerIcon = L.divIcon({
          className: 'custom-hub-icon',
          html: iconHtml,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const hubMarker = L.marker([z.lat, z.lng], { icon: centerIcon }).addTo(layerGroup);

        const hubPopup = `
          <div class="p-3 bg-[#111827] text-gray-100 font-sans text-xs min-w-[220px]">
            <div class="flex items-center justify-between pb-1 border-b border-gray-800">
              <span class="font-bold text-gray-200">${z.name}</span>
              <span class="text-[9px] font-mono px-1.5 py-0.5 rounded ${isHigh ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'}">${z.risk_level}</span>
            </div>
            <div class="mt-2 space-y-1 text-[11px] font-mono">
              <div class="flex justify-between">
                <span class="text-gray-400">Total Cashouts:</span>
                <span class="text-white font-bold">${z.total_cases}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">Total Defrauded:</span>
                <span class="text-amber-400 font-bold">₹${Number(z.total_amount || 0).toLocaleString()}</span>
              </div>
              <div class="flex justify-between text-[10px]">
                <span class="text-gray-400">Dominant Type:</span>
                <span class="text-cyan-300 truncate max-w-[120px]">${z.top_fraud_type || 'Scam'}</span>
              </div>
            </div>
          </div>
        `;
        hubMarker.bindPopup(hubPopup);

        if (onSelectZone) {
          hubMarker.on('click', () => onSelectZone(z));
        }
      });
    }

    // 3. PREDICTION & CASE ANALYSIS MODE
    if (predictionData && predictionData.predicted_zones) {
      const pZones = predictionData.predicted_zones;

      // Render Victim Origin Marker if provided
      if (victimLocation && victimLocation.lat && victimLocation.lng) {
        const victimIconHtml = `
          <div class="pulse-ring-victim flex items-center justify-center">
            <div style="width:10px;height:10px;background:#06B6D4;border-radius:50%;"></div>
          </div>
        `;
        const victimIcon = L.divIcon({
          className: 'victim-pin',
          html: victimIconHtml,
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });

        const vMarker = L.marker([victimLocation.lat, victimLocation.lng], { icon: victimIcon }).addTo(layerGroup);
        vMarker.bindPopup(`
          <div class="p-2.5 bg-[#111827] text-gray-100 text-xs font-mono">
            <div class="font-bold text-cyan-400 pb-1 border-b border-gray-800">ORIGIN: VICTIM LOCATION</div>
            <div class="mt-1 text-gray-300 text-[11px]">${victimLocation.name || 'Chennai Complainant'}</div>
            <div class="text-[10px] text-gray-500 mt-0.5">${victimLocation.lat.toFixed(4)}, ${victimLocation.lng.toFixed(4)}</div>
          </div>
        `);
      }

      // Render Top-5 Predicted Withdrawal Zones
      pZones.forEach((pz, idx) => {
        const rank = pz.rank || (idx + 1);
        const isTop = rank === 1;
        const color = isTop ? '#EF4444' : rank <= 3 ? '#F59E0B' : '#06B6D4';

        // Connect victim to predicted zones with dotted transit line
        if (victimLocation && victimLocation.lat && victimLocation.lng) {
          L.polyline(
            [[victimLocation.lat, victimLocation.lng], [pz.lat, pz.lng]],
            {
              color: color,
              weight: isTop ? 2 : 1,
              dashArray: isTop ? '6, 6' : '3, 6',
              opacity: isTop ? 0.75 : 0.45,
            }
          ).addTo(layerGroup);
        }

        // Zone Radius Ring
        L.circle([pz.lat, pz.lng], {
          radius: pz.radius_meters || 650,
          color: color,
          weight: isTop ? 2 : 1.2,
          dashArray: '5, 5',
          fillColor: color,
          fillOpacity: isTop ? 0.20 : 0.10,
        }).addTo(layerGroup);

        // Numbered Rank Badge Icon
        const rankIconHtml = `
          <div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;background:#0B0F19;border:2px solid ${color};border-radius:50%;box-shadow:0 0 12px ${color};color:${color};font-weight:800;font-size:12px;font-family:monospace;">
            #${rank}
          </div>
        `;
        const rankIcon = L.divIcon({
          className: 'predicted-rank-icon',
          html: rankIconHtml,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        const pMarker = L.marker([pz.lat, pz.lng], { icon: rankIcon }).addTo(layerGroup);

        const predPopup = `
          <div class="p-3 bg-[#111827] text-gray-100 font-sans text-xs min-w-[240px]">
            <div class="flex items-center justify-between pb-1.5 border-b border-gray-800">
              <span class="font-extrabold text-sm" style="color:${color}">RANK #${rank}: ${pz.zone_name}</span>
              <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-800 text-white">${pz.confidence_score}% CONF.</span>
            </div>
            <div class="mt-2 space-y-1 text-[11px] font-mono">
              <div class="text-amber-300 text-[10px]">${pz.estimated_window}</div>
              <div class="pt-1 text-gray-300">
                <span class="text-gray-400">Target ATMs:</span> ${pz.nearest_atms ? pz.nearest_atms.slice(0, 2).join(', ') : 'Commercial ATM E-Corners'}
              </div>
              <div class="text-gray-400 text-[10px] pt-1 border-t border-gray-800/80">
                <span class="text-cyan-400 font-bold">Action:</span> ${pz.recommended_action || 'Alert local PCR patrol'}
              </div>
            </div>
          </div>
        `;
        pMarker.bindPopup(predPopup);

        if (isTop) {
          pMarker.openPopup();
        }
      });
    }
  }, [heatPoints, zones, predictionData, victimLocation, mapMode, selectedZone]);

  // Adjust bounds when prediction data or coordinates load
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (predictionData && predictionData.predicted_zones && predictionData.predicted_zones.length > 0) {
      const latLngs = predictionData.predicted_zones.map(z => [z.lat, z.lng]);
      if (victimLocation && victimLocation.lat) {
        latLngs.push([victimLocation.lat, victimLocation.lng]);
      }
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [predictionData, victimLocation]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-gray-800 bg-[#0B0F19] shadow-inner" style={{ height }}>
      <div ref={mapContainerRef} className="w-full h-full z-10" />
      
      {/* Map Overlay Badge */}
      <div className="absolute top-3 left-3 z-20 pointer-events-none bg-[#090D16]/90 backdrop-blur-md border border-gray-800/90 rounded-lg px-3 py-1.5 text-[11px] font-mono text-gray-300 flex items-center space-x-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
        <span className="font-semibold text-white">CartoDB Dark Matter</span>
        <span className="text-gray-600">•</span>
        <span className="text-cyan-400 uppercase tracking-wider">{mapMode} MODE</span>
      </div>
    </div>
  );
}
