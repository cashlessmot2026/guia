import logoUrl from '../assets/logo.webp';

// Logo oficial (llavero "San Andrés · Take the Island with you") con fondo transparente.
export function Logo({ variant = 'header' }) {
  return (
    <div className={`logo logo-${variant}`}>
      <img className="logo-img" src={logoUrl} alt="Livingsai · San Andrés" width="602" height="720" decoding="async" />
    </div>
  );
}
