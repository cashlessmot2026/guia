import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('./sw.js').catch((error) => console.warn('SW:', error));
    // Cuando se publica una versión nueva, recarga una sola vez para usarla.
    // Notificación tocada con la app abierta: el service worker pide abrir una pantalla.
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'open' && typeof event.data.url === 'string' && event.data.url.startsWith(window.location.origin)) window.location.href = event.data.url;
    });
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    });
  });
}
