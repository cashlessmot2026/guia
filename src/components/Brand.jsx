export function LogoMark({ className = '' }) {
  return (
    <svg className={`logo-mark ${className}`} viewBox="0 0 110 70" aria-hidden="true">
      <path d="M8 56c22-12 52-14 94-4" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M18 64c22-7 46-8 76-2" fill="none" stroke="#2fd3e0" strokeWidth="4" strokeLinecap="round" />
      <path d="M42 54c2-13 0-24-7-34" fill="none" stroke="#11a7b8" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M35 20c-8-7-18-7-25 0 9-2 17 0 25 0Z M35 20c-2-9-9-14-18-13 7 3 13 8 18 13Z M35 20c4-8 12-11 21-8-8 1-15 4-21 8Z M35 20c8-3 16 0 20 7-7-4-13-6-20-7Z M35 20c-7 0-13 5-15 12 4-6 9-10 15-12Z" fill="#27d38f" stroke="#18b87a" strokeWidth="1" strokeLinejoin="round" />
      <path d="M56 54c0-10 3-18 9-24" fill="none" stroke="#11a7b8" strokeWidth="4" strokeLinecap="round" />
      <path d="M65 30c-6-6-14-6-20-1 7-1 14 0 20 1Z M65 30c1-8 7-12 15-11-6 2-11 6-15 11Z M65 30c7-2 14 2 16 8-6-4-11-6-16-8Z M65 30c-5 1-9 6-10 11 3-5 6-8 10-11Z" fill="#3fe0a0" stroke="#18b87a" strokeWidth="1" strokeLinejoin="round" />
      <path d="M88 4a10 10 0 0 1 10 10c0 8-10 18-10 18S78 22 78 14A10 10 0 0 1 88 4Z" fill="#ffc928" stroke="#f2a900" strokeWidth="1.5" />
      <circle cx="88" cy="14" r="3.6" fill="#fff" />
    </svg>
  );
}

export function Logo({ variant = 'header' }) {
  return (
    <div className={`logo logo-${variant}`}>
      <LogoMark />
      <div className="logo-text"><b>Living<em>sai</em></b><small>San Andrés Islas</small></div>
    </div>
  );
}
