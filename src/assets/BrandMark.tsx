interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

export function BrandMark({ className = 'h-9 w-9', inverted = false }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill={inverted ? '#1D4ED8' : '#0F1F3D'} />
      <path d="M20 9.5L31.5 15.25L20 21L8.5 15.25L20 9.5Z" fill="#FFFFFF" />
      <path
        d="M12.5 19V25.1C12.5 27 15.85 29 20 29C24.15 29 27.5 27 27.5 25.1V19L20 22.7L12.5 19Z"
        fill="#5EEAD4"
        fillOpacity="0.92"
      />
      <path d="M31.2 15.5V22" stroke="#93C5FD" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="31.2" cy="23.6" r="2.1" fill="#5EEAD4" />
    </svg>
  );
}
