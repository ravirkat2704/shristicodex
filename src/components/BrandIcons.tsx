interface IconProps {
  size?: number;
  className?: string;
}

export function WhatsAppIcon({ size = 17, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2C6.51 2 2.031 6.479 2.031 12c0 1.768.46 3.494 1.335 5.016L2 22l5.106-1.339A9.94 9.94 0 0 0 12.031 22c5.522 0 10-4.479 10-10S17.553 2 12.031 2Zm5.826 14.188c-.246.693-1.425 1.326-1.972 1.404-.502.072-1.137.102-1.833-.12-.422-.134-.965-.314-1.662-.615-2.927-1.263-4.838-4.212-4.984-4.407-.145-.194-1.189-1.582-1.189-3.018s.753-2.142 1.02-2.434c.267-.292.583-.365.777-.365.194 0 .389.002.559.01.18.009.42-.068.657.501.246.591.835 2.043.908 2.19.073.146.122.317.024.511-.097.195-.146.317-.292.487-.146.17-.307.38-.438.511-.146.146-.298.305-.128.597.17.292.756 1.248 1.624 2.022 1.116.995 2.057 1.304 2.349 1.45.292.146.462.122.632-.073.17-.195.73-.852.924-1.144.195-.292.39-.243.657-.146.267.097 1.699.802 1.991.948.292.146.486.219.559.34.073.122.073.706-.173 1.399Z" />
    </svg>
  );
}

export function IndiaFlagWave({ width = 26, height = 18 }: { width?: number; height?: number }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 36 24"
      fill="none"
      className="india-flag-wave"
      role="img"
      aria-label="India"
    >
      <defs>
        <clipPath id="india-flag-clip">
          <rect x="0" y="0" width="36" height="24" rx="3" />
        </clipPath>
      </defs>
      <g clipPath="url(#india-flag-clip)">
        <rect width="36" height="8" y="0" fill="#FF9933" />
        <rect width="36" height="8" y="8" fill="#FFFFFF" />
        <rect width="36" height="8" y="16" fill="#138808" />
        <circle cx="18" cy="12" r="3.1" stroke="#000080" strokeWidth="0.7" fill="none" />
        <circle cx="18" cy="12" r="0.6" fill="#000080" />
        <g stroke="#000080" strokeWidth="0.4">
          <line x1="18" y1="9" x2="18" y2="15" />
          <line x1="15" y1="12" x2="21" y2="12" />
          <line x1="15.9" y1="9.9" x2="20.1" y2="14.1" />
          <line x1="20.1" y1="9.9" x2="15.9" y2="14.1" />
        </g>
        <rect
          width="36"
          height="24"
          fill="url(#flag-sheen)"
          opacity="0.22"
        />
      </g>
      <defs>
        <linearGradient id="flag-sheen" x1="0" y1="0" x2="36" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.18" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="70%" stopColor="#000000" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.25" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function SantaCap({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className="santa-cap-svg"
      aria-hidden="true"
    >
      <path
        d="M6 22C7.5 11.5 15.5 5 25 7.5C28.5 8.4 31 11 32 14.5C28 13.5 24 14.5 21.5 17C19.5 19 18 20.5 17 22H6Z"
        fill="#DC2626"
      />
      <path
        d="M15 9.5C19 7.2 23.5 7 27 8.5"
        stroke="#FCA5A5"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="4" y="20" width="21" height="5.5" rx="2.75" fill="#FFFFFF" />
      <circle cx="31.5" cy="15.5" r="3.4" fill="#FFFFFF" />
    </svg>
  );
}

export function GmailIcon({ size = 17, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 6.5V18a2 2 0 0 0 2 2h2.5V10.5L2 7.1V6.5Z" fill="#4285F4" />
      <path d="M22 6.5V18a2 2 0 0 1-2 2h-2.5V10.5L22 7.1V6.5Z" fill="#34A853" />
      <path d="M17.5 10.5V20h-11v-9.5l5.5 4.125L17.5 10.5Z" fill="#FBBC05" opacity="0" />
      <path d="M2 6.5a2.5 2.5 0 0 1 4-2l6 4.5 6-4.5a2.5 2.5 0 0 1 4 2v.6l-4.5 3.4L12 14.625 6.5 10.5 2 7.1V6.5Z" fill="#EA4335" />
      <path d="M17.5 10.5 22 7.1V6.5a2.5 2.5 0 0 0-4-2l-.5.375V10.5Z" fill="#FBBC05" />
    </svg>
  );
}
