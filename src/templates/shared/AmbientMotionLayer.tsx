interface AmbientMotionLayerProps {
  variant: 'petals' | 'gold-dust' | 'jasmine' | 'emerald' | 'stars';
  active?: boolean;
}

const ITEMS = [
  { left: '8%', size: 8, duration: '12s', delay: '0s' },
  { left: '19%', size: 11, duration: '15s', delay: '2.1s' },
  { left: '34%', size: 7, duration: '13.5s', delay: '0.8s' },
  { left: '49%', size: 10, duration: '16s', delay: '3.4s' },
  { left: '63%', size: 8, duration: '12.8s', delay: '1.3s' },
  { left: '76%', size: 12, duration: '14.5s', delay: '2.8s' },
  { left: '88%', size: 9, duration: '13s', delay: '0.4s' },
  { left: '94%', size: 6, duration: '17s', delay: '4.2s' },
];

export function AmbientMotionLayer({ variant, active = true }: AmbientMotionLayerProps) {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
      aria-hidden="true"
    >
      {ITEMS.map((item, idx) => {
        if (variant === 'petals') {
          return (
            <span
              key={idx}
              className="animate-petal absolute -top-6 rounded-full bg-[#D9BFC0]/70"
              style={{
                left: item.left,
                width: `${item.size + 4}px`,
                height: `${item.size}px`,
                animationDuration: item.duration,
                animationDelay: item.delay,
              }}
            />
          );
        }
        if (variant === 'jasmine') {
          return (
            <span
              key={idx}
              className="animate-petal absolute -top-6 rounded-full bg-[#FFF9EA]/75 shadow-[0_0_8px_rgba(255,249,234,0.6)]"
              style={{
                left: item.left,
                width: `${item.size}px`,
                height: `${item.size}px`,
                animationDuration: item.duration,
                animationDelay: item.delay,
              }}
            />
          );
        }
        const dotColor =
          variant === 'emerald'
            ? 'rgba(220,192,126,0.75)'
            : variant === 'stars'
            ? 'rgba(248,244,236,0.75)'
            : 'rgba(216,184,120,0.85)';

        return (
          <span
            key={idx}
            className="animate-mote-rise absolute bottom-0 rounded-full"
            style={{
              left: item.left,
              width: `${item.size - 2}px`,
              height: `${item.size - 2}px`,
              backgroundColor: dotColor,
              boxShadow: `0 0 10px ${dotColor}`,
              animationDuration: item.duration,
              animationDelay: item.delay,
            }}
          />
        );
      })}
    </div>
  );
}
