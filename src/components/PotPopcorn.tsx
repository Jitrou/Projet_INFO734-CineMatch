export function PotPopcorn() {
  return (
    <svg className="pot-popcorn" viewBox="0 0 48 58" aria-hidden="true">
      <defs>
        <clipPath id="forme-pot">
          <path d="M7 20h34l-5 36H12z" />
        </clipPath>
      </defs>
      <g fill="#fff6dd">
        <circle cx="13" cy="16" r="5" />
        <circle cx="20" cy="11" r="5.5" />
        <circle cx="28" cy="11" r="5.5" />
        <circle cx="35" cy="16" r="5" />
        <circle cx="24" cy="16" r="5" />
        <circle cx="9" cy="6" r="2" />
        <circle cx="40" cy="7" r="1.6" />
      </g>
      <g fill="none" stroke="#f2c14e" strokeWidth="1.2" strokeLinecap="round">
        <path d="M18 13.5q2-1.5 4 0" />
        <path d="M26 13.5q2-1.5 4 0" />
        <path d="M32 18q2-1.5 4 0" />
        <path d="M11 18q2-1.5 4 0" />
      </g>
      <g clipPath="url(#forme-pot)">
        <rect x="0" y="18" width="48" height="40" fill="#fff6dd" />
        <rect x="7" y="18" width="7" height="40" fill="#d7263d" />
        <rect x="20.5" y="18" width="7" height="40" fill="#d7263d" />
        <rect x="34" y="18" width="7" height="40" fill="#d7263d" />
      </g>
      <path d="M7 20h34l-5 36H12z" fill="none" stroke="#2b0a14" strokeWidth="1.5" />
      <rect x="5" y="18" width="38" height="5" rx="2" fill="#fff6dd" stroke="#2b0a14" strokeWidth="1.5" />
      <g className="yeux">
        <ellipse cx="18.5" cy="34" rx="5" ry="6" fill="#fff" stroke="#2b0a14" strokeWidth="1.5" />
        <ellipse cx="29.5" cy="34" rx="5" ry="6" fill="#fff" stroke="#2b0a14" strokeWidth="1.5" />
        <circle cx="16.6" cy="36.4" r="2.6" fill="#2b0a14" />
        <circle cx="27.6" cy="36.4" r="2.6" fill="#2b0a14" />
      </g>
      <path d="M20 44q4 3.5 8 0" fill="none" stroke="#2b0a14" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
