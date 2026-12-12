interface CompanyLogoProps {
  variant?: 'dark' | 'light';
}

export function CompanyLogo({ variant = 'dark' }: CompanyLogoProps) {
  const isLight = variant === 'light';

  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="32"
        height="32"
        rx="7"
        fill={isLight ? '#1D4ED8' : '#0F172A'}
      />
      {/* Cartridge & D-pad inspired geometric monogram */}
      <path
        d="M8.5 9.5H12.2V19.5H17.5V22.5H8.5V9.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M19 12.2L21.5 9.5H24V22.5H20.6V14.2L19 15.6V12.2Z"
        fill={isLight ? '#93C5FD' : '#60A5FA'}
      />
      <rect
        x="8.5"
        y="24.5"
        width="15.5"
        height="1.6"
        rx="0.8"
        fill={isLight ? '#BFDBFE' : '#3B82F6'}
      />
    </svg>
  );
}
