import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers } from 'lucide-react';
import { ISLAND_CENTER, STREET_TILE_URL, TILE_URL } from '../config.js';
import { escapeHtml } from '../lib/geo.js';

function addBaseLayers(map, initial = 'calles') {
  const layers = {
    calles: L.tileLayer(STREET_TILE_URL, { maxZoom: 19, attribution: '© OpenStreetMap' }),
    satelite: L.tileLayer(TILE_URL, { maxNativeZoom: 17, maxZoom: 19, crossOrigin: 'anonymous', attribution: 'Imágenes © Esri' }),
  };
  layers[initial].addTo(map);
  return layers;
}

function useBaseToggle(mapRef, layersRef) {
  const [mode, setMode] = useState('calles');
  const toggle = () => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;
    const next = mode === 'calles' ? 'satelite' : 'calles';
    map.removeLayer(layers[mode]);
    layers[next].addTo(map);
    setMode(next);
  };
  return [mode, toggle];
}

const pinIcon = (p, active) => L.divIcon({
  className: 'rp-wrap',
  html: `<div class="rp-pin ${active ? 'is-active' : ''}" style="--c:${escapeHtml(p.color || '#1668f0')}"><span>${p.icon ? `<img src="${escapeHtml(p.icon)}" alt="">` : escapeHtml(p.emoji || '📍')}</span></div>${active ? `<b class="rp-label">${escapeHtml(p.name)}</b>` : ''}`,
  iconSize: [40, 48], iconAnchor: [20, 46],
});

// Mapa con los puntos de descanso: un pin con emoji por categoría.
export default function PointsMap({ points, activeId, userPos, onSelect, layerLabel = 'Capa' }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef(null);
  const groupRef = useRef(null);
  const userRef = useRef(null);
  const selectRef = useRef(onSelect);
  const fittedRef = useRef('');
  selectRef.current = onSelect;
  const [, toggle] = useBaseToggle(mapRef, layersRef);

  useEffect(() => {
    // Sin zoom con la rueda: el mapa está dentro de una página que se desplaza.
    const map = L.map(elRef.current, { zoomControl: true, scrollWheelZoom: false, center: ISLAND_CENTER, zoom: 13, minZoom: 11, maxZoom: 19 });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    layersRef.current = addBaseLayers(map);
    groupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); map.remove(); };
  }, []);

  const key = points.map((p) => p.id).join('|');
  useEffect(() => {
    const map = mapRef.current;
    const group = groupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    points.forEach((p) => {
      const marker = L.marker([p.lat, p.lng], { icon: pinIcon(p, p.id === activeId), title: p.name, zIndexOffset: p.id === activeId ? 1000 : 0 }).addTo(group);
      marker.on('click', () => selectRef.current?.(p));
    });
    // Ajusta la vista solo cuando cambia el conjunto de puntos (no al seleccionar uno).
    if (fittedRef.current !== key) {
      fittedRef.current = key;
      if (points.length > 1) map.fitBounds(points.map((p) => [p.lat, p.lng]), { padding: [36, 36], maxZoom: 16 });
      else if (points.length === 1) map.setView([points[0].lat, points[0].lng], 16);
    }
  }, [key, activeId, points]);

  useEffect(() => {
    const p = points.find((x) => x.id === activeId);
    if (p && mapRef.current) mapRef.current.setView([p.lat, p.lng], Math.max(mapRef.current.getZoom(), 16), { animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!userPos) { userRef.current?.remove(); userRef.current = null; return; }
    const latlng = [userPos.lat, userPos.lng];
    if (!userRef.current) {
      userRef.current = L.marker(latlng, { icon: L.divIcon({ className: 'user-dot-wrap', html: '<span class="user-dot"></span>', iconSize: [22, 22], iconAnchor: [11, 11] }), zIndexOffset: 2000 }).addTo(map);
    } else userRef.current.setLatLng(latlng);
  }, [userPos]);

  return (
    <div className="points-map">
      <div ref={elRef} className="map-view" />
      <button type="button" className="map-layer-btn" onClick={toggle} aria-label={layerLabel}><Layers size={19} /></button>
    </div>
  );
}

// Selector de ubicación para el admin: arrastra el puntero o toca el mapa.
export function LocationPicker({ lat, lng, onChange, radius }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const [, toggle] = useBaseToggle(mapRef, layersRef);
  const has = lat !== '' && lat != null && lng !== '' && lng != null && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng));

  useEffect(() => {
    const start = has ? [Number(lat), Number(lng)] : ISLAND_CENTER;
    const map = L.map(elRef.current, { center: start, zoom: has ? 16 : 13, minZoom: 10, maxZoom: 19 });
    layersRef.current = addBaseLayers(map);
    const marker = L.marker(start, {
      draggable: true,
      icon: L.divIcon({ className: 'rp-wrap', html: '<div class="rp-pin is-active" style="--c:#f5b400"><span>📍</span></div>', iconSize: [40, 48], iconAnchor: [20, 46] }),
    }).addTo(map);
    const emit = (ll) => changeRef.current?.({ lat: Number(ll.lat.toFixed(6)), lng: Number(ll.lng.toFixed(6)) });
    marker.on('drag', () => circleRef.current?.setLatLng(marker.getLatLng()));
    marker.on('dragend', () => emit(marker.getLatLng()));
    map.on('click', (event) => { marker.setLatLng(event.latlng); circleRef.current?.setLatLng(event.latlng); emit(event.latlng); });
    markerRef.current = marker;
    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 250);
    return () => map.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Geocerca: círculo con el radio en metros alrededor del puntero.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!radius) { circleRef.current?.remove(); circleRef.current = null; return; }
    if (!circleRef.current) circleRef.current = L.circle(markerRef.current.getLatLng(), { radius: Number(radius), color: '#0b5bd3', weight: 2, fillColor: '#1d7cf2', fillOpacity: 0.18 }).addTo(map);
    else circleRef.current.setRadius(Number(radius));
  }, [radius]);

  // Si el admin escribe coordenadas a mano, mueve el puntero.
  useEffect(() => {
    if (!has || !markerRef.current) return;
    const current = markerRef.current.getLatLng();
    if (Math.abs(current.lat - Number(lat)) > 1e-6 || Math.abs(current.lng - Number(lng)) > 1e-6) {
      markerRef.current.setLatLng([Number(lat), Number(lng)]);
      circleRef.current?.setLatLng([Number(lat), Number(lng)]);
      mapRef.current?.setView([Number(lat), Number(lng)], Math.max(mapRef.current.getZoom(), 15));
    }
  }, [lat, lng, has]);

  return (
    <div className="points-map picker">
      <div ref={elRef} className="map-view" />
      <button type="button" className="map-layer-btn" onClick={toggle} aria-label="Cambiar capa"><Layers size={19} /></button>
    </div>
  );
}
