import { useState } from 'react';
import { Flame } from 'lucide-react';

interface TempleBlessingLampProps {
  coupleLabel: string;
  accent?: string;
  textColor?: string;
  tamil?: boolean;
}

export function TempleBlessingLamp({
  coupleLabel,
  accent = '#D8B878',
  textColor = '#F8F4EC',
  tamil = false,
}: TempleBlessingLampProps) {
  const [lit, setLit] = useState(false);

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center text-center">
      <button
        type="button"
        onClick={() => setLit(true)}
        className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label={lit ? 'Temple lamp lit with blessing' : 'Tap to light brass lamp and bless the couple'}
      >
        {/* Warm aura when lit */}
        <div
          className={`pointer-events-none absolute -top-6 h-28 w-28 rounded-full transition-opacity duration-700 ${
            lit ? 'opacity-100' : 'opacity-20'
          }`}
          style={{
            background: `radial-gradient(circle, ${accent}66 0%, transparent 72%)`,
          }}
        />

        {/* Original bespoke SVG South Indian Kuthuvilakku Brass Lamp */}
        <svg
          width="112"
          height="136"
          viewBox="0 0 112 136"
          fill="none"
          aria-hidden="true"
          className="relative z-10"
        >
          {/* Animated flames when lit */}
          {lit && (
            <g className="animate-lamp-flicker" style={{ transformOrigin: '56px 26px' }}>
              <path
                d="M56 6C52 14 48 19 48 24C48 28.4 51.6 31 56 31C60.4 31 64 28.4 64 24C64 19 60 14 56 6Z"
                fill="#FFBA49"
              />
              <path
                d="M56 13C53.8 18 52 21 52 24C52 26.2 53.8 28 56 28C58.2 28 60 26.2 60 24C60 21 58.2 18 56 13Z"
                fill="#FFF3C4"
              />
              {/* Left & right side flames */}
              <path d="M26 30C23.5 34.5 22 37.5 22 40C22 42.2 23.8 44 26 44C28.2 44 30 42.2 30 40C30 37.5 28.5 34.5 26 30Z" fill="#FFBA49" />
              <path d="M86 30C83.5 34.5 82 37.5 82 40C82 42.2 83.8 44 86 44C88.2 44 90 42.2 90 40C90 37.5 88.5 34.5 86 30Z" fill="#FFBA49" />
            </g>
          )}
          {/* Oil basin with five spouts */}
          <path
            d="M18 48C22 57 38 61 56 61C74 61 90 57 94 48L84 44H28L18 48Z"
            fill={accent}
            stroke="#5C4018"
            strokeWidth="1"
          />
          {/* Finial top */}
          <path d="M56 29L62 44H50L56 29Z" fill={accent} />
          {/* Tall carved brass stem */}
          <path
            d="M50 61H62L60 77H63L59 88H64L59 102H53L48 88H53L49 77H52L50 61Z"
            fill={accent}
            stroke="#5C4018"
            strokeWidth="0.9"
          />
          {/* Circular stepped pedestal base */}
          <ellipse cx="56" cy="111" rx="22" ry="5.5" fill={accent} />
          <path d="M28 124C34 115 78 115 84 124H28Z" fill={accent} stroke="#5C4018" strokeWidth="1" />
          <rect x="24" y="124" width="64" height="5" rx="2.5" fill={accent} />
        </svg>
      </button>

      <div className="mt-3 flex items-center gap-2 text-xs font-medium" style={{ color: accent }}>
        <Flame className={`h-3.5 w-3.5 ${lit ? 'text-amber-400' : 'opacity-65'}`} />
        <span>
          {lit
            ? tamil
              ? `${coupleLabel} மணமக்களுக்கு உங்கள் தீப ஆசீர்வாதம் சேர்ந்தது`
              : `Thank you for lighting the lamp to bless ${coupleLabel}`
            : tamil
            ? 'மணமக்களை வாழ்த்த விளக்கை ஏற்றுங்கள்'
            : 'Tap the brass lamp to light a blessing'}
        </span>
      </div>
      {!lit && (
        <p className="mt-1 text-[11px] opacity-60" style={{ color: textColor }}>
          {tamil ? 'பாரம்பரிய திருவிளக்கு ஆசி' : 'Traditional Kuthuvilakku gesture'}
        </p>
      )}
    </div>
  );
}
