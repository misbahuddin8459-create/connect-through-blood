export function BrandMark({className = 'h-8 w-8'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="ctb-drop-grad" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ec6ead" />
          <stop offset="50%" stopColor="#6f0000" />
          <stop offset="100%" stopColor="#4568dc" />
        </linearGradient>
      </defs>
      <path
        d="M20 3C20 3 8 15.6 8 24.2C8 30.8 13.37 36 20 36C26.63 36 32 30.8 32 24.2C32 15.6 20 3 20 3Z"
        fill="url(#ctb-drop-grad)"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.5"
      />
      <path
        d="M12.5 24.5H16.2L18.4 19.8L21.5 28.2L23.8 23.2H27.5"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
