export function KolamDivider({ color = '#D8B878', className = '' }: { color?: string; className?: string }) {
  return (
    <svg
      width="180"
      height="26"
      viewBox="0 0 180 26"
      fill="none"
      aria-hidden="true"
      className={`mx-auto ${className}`}
    >
      <line x1="0" y1="13" x2="66" y2="13" stroke={color} strokeWidth="1" opacity="0.55" />
      <line x1="114" y1="13" x2="180" y2="13" stroke={color} strokeWidth="1" opacity="0.55" />
      <path
        d="M90 3L100 13L90 23L80 13L90 3Z"
        stroke={color}
        strokeWidth="1.2"
      />
      <circle cx="90" cy="13" r="2.5" fill={color} />
      <circle cx="72" cy="13" r="2" fill={color} opacity="0.7" />
      <circle cx="108" cy="13" r="2" fill={color} opacity="0.7" />
    </svg>
  );
}

export function GaneshaEmblem({ color = '#9A3F12', accent = '#C98A1F', className = '' }: { color?: string; accent?: string; className?: string }) {
  return (
    <svg
      width="96"
      height="96"
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="48" cy="48" r="44" stroke={accent} strokeWidth="1.2" opacity="0.45" />
      <circle cx="48" cy="48" r="37" stroke={accent} strokeWidth="1" strokeDasharray="3 4" opacity="0.55" />
      {/* Crown */}
      <path
        d="M36 28L48 14L60 28C55 26 41 26 36 28Z"
        fill={accent}
        opacity="0.9"
      />
      {/* Stylized ears */}
      <path
        d="M32 34C21 33 19 46 28 53C31 55 34 54 35 51"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M64 34C75 33 77 46 68 53C65 55 62 54 61 51"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Face & trunk */}
      <path
        d="M35 32C40 28 56 28 61 32C63 39 59 49 52 54C49 56 49 63 53 66C57 69 52 74 47 71C42 68 42 60 44 54"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tilak */}
      <path d="M48 33L48 39" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="48" cy="41.5" r="1.4" fill={color} />
    </svg>
  );
}

export function IslamicGeometricStar({
  color = '#DCC07E',
  className = '',
  size = 110,
}: {
  color?: string;
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="24"
        y="24"
        width="72"
        height="72"
        stroke={color}
        strokeWidth="1.1"
        opacity="0.65"
      />
      <rect
        x="24"
        y="24"
        width="72"
        height="72"
        transform="rotate(45 60 60)"
        stroke={color}
        strokeWidth="1.1"
        opacity="0.65"
      />
      <circle cx="60" cy="60" r="24" stroke={color} strokeWidth="1" opacity="0.55" />
      <path
        d="M64 47C57 47 52 52.8 52 60C52 67.2 57 73 64 73C59 73 55 67.2 55 60C55 52.8 59 47 64 47Z"
        fill={color}
        opacity="0.85"
      />
      <path
        d="M67 54L68.3 57.5L72 57.6L69 59.8L70.1 63.3L67 61.2L63.9 63.3L65 59.8L62 57.6L65.7 57.5L67 54Z"
        fill={color}
      />
    </svg>
  );
}

export function CathedralArchMotif({
  color = '#C4A876',
  leafColor = '#4A554E',
  className = '',
}: {
  color?: string;
  leafColor?: string;
  className?: string;
}) {
  return (
    <svg
      width="160"
      height="120"
      viewBox="0 0 160 120"
      fill="none"
      aria-hidden="true"
      className={`mx-auto ${className}`}
    >
      <path
        d="M36 116V56C36 28 80 8 80 8C80 8 124 28 124 56V116"
        stroke={color}
        strokeWidth="1.3"
      />
      <path
        d="M46 116V60C46 37 80 20 80 20C80 20 114 37 114 60V116"
        stroke={color}
        strokeWidth="0.9"
        opacity="0.55"
      />
      {/* Delicate cross */}
      <line x1="80" y1="36" x2="80" y2="66" stroke={color} strokeWidth="1.4" />
      <line x1="69" y1="47" x2="91" y2="47" stroke={color} strokeWidth="1.4" />
      {/* Olive branches */}
      <path
        d="M48 96C58 92 68 88 76 80"
        stroke={leafColor}
        strokeWidth="1.1"
        opacity="0.7"
      />
      <path
        d="M112 96C102 92 92 88 84 80"
        stroke={leafColor}
        strokeWidth="1.1"
        opacity="0.7"
      />
      <ellipse cx="60" cy="87" rx="5" ry="2.2" transform="rotate(-25 60 87)" fill={leafColor} opacity="0.45" />
      <ellipse cx="100" cy="87" rx="5" ry="2.2" transform="rotate(25 100 87)" fill={leafColor} opacity="0.45" />
      <ellipse cx="68" cy="81" rx="4.5" ry="2" transform="rotate(-35 68 81)" fill={leafColor} opacity="0.45" />
      <ellipse cx="92" cy="81" rx="4.5" ry="2" transform="rotate(35 92 81)" fill={leafColor} opacity="0.45" />
    </svg>
  );
}

export function ArtDecoCrest({ color = '#D8B878', className = '' }: { color?: string; className?: string }) {
  return (
    <svg
      width="180"
      height="42"
      viewBox="0 0 180 42"
      fill="none"
      aria-hidden="true"
      className={`mx-auto ${className}`}
    >
      <path d="M10 21H72M108 21H170" stroke={color} strokeWidth="0.9" opacity="0.6" />
      <path d="M26 15H64M116 15H154" stroke={color} strokeWidth="0.7" opacity="0.35" />
      <path d="M26 27H64M116 27H154" stroke={color} strokeWidth="0.7" opacity="0.35" />
      <polygon points="90,4 106,21 90,38 74,21" stroke={color} strokeWidth="1.2" />
      <polygon points="90,11 99,21 90,31 81,21" stroke={color} strokeWidth="0.9" opacity="0.7" />
      <circle cx="90" cy="21" r="2.2" fill={color} />
    </svg>
  );
}
