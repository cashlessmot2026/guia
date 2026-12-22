import { useEffect, useRef } from 'react';
import { readStore, saveStore } from './store.js';
import { geofenceToAlert } from './promo.js';
import { showLocalNotification } from './marketing.js';

// Vigila la ubicación mientras la app está abierta (o recién minimizada) y avisa
// al entrar en la geocerca de un negocio aliado. Los navegadores no dan la
// ubicación a una página cerrada, así que con la app cerrada no hay avisos.
export function useGeofences({ enabled, fences, businesses, onPosition, onAlert }) {
  const fencesRef = useRef(fences);
  const bizRef = useRef(businesses);
  const posRef = useRef(onPosition);
  const alertRef = useRef(onAlert);
  fencesRef.current = fences;
  bizRef.current = businesses;
  posRef.current = onPosition;
  alertRef.current = onAlert;
  const hasFences = (fences || []).some((f) => f.active);

  useEffect(() => {
    if (!enabled || !hasFences || !navigator.geolocation) return undefined;
    const check = (pos) => {
      const here = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy };
      posRef.current?.(here);
      const hits = readStore('sax-geo-hits', {});
      const fence = geofenceToAlert(here, fencesRef.current, hits);
      if (!fence) return;
      saveStore('sax-geo-hits', { ...hits, [fence.id]: new Date().toISOString() });
      const business = (bizRef.current || []).find((b) => b.id === fence.businessId);
      const url = fence.link || (business ? `negocio/${business.id}` : '');
      showLocalNotification(fence.title, { body: fence.body || business?.tagline || '', url, tag: `geo-${fence.id}` });
      alertRef.current?.(fence, business, url);
    };
    const id = navigator.geolocation.watchPosition(check, () => {}, { enableHighAccuracy: true, maximumAge: 20000, timeout: 60000 });
    return () => navigator.geolocation.clearWatch(id);
  }, [enabled, hasFences]);
}
