import { Smartphone } from 'lucide-react';
import { useApp } from '../context.js';

// En iPhone no existe el botón de instalar: se agrega a mano desde Compartir.
// Se oculta cuando la app ya está abierta como instalada.
export default function IphoneNote() {
  const { t, canInstall } = useApp();
  if (!canInstall) return null;
  return (
    <p className="iphone-note">
      <Smartphone size={22} />
      <span><b>{t('Para dispositivos iPhone: puedes descargar la app y colocarla como acceso directo.')}</b> {t('Toca Compartir y elige “Añadir a pantalla de inicio”.')}</span>
    </p>
  );
}
