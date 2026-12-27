import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { formatReadableDate, getHeadingFontClass } from '../../utils/format.ts';

interface ScratchRevealCardProps {
  groomName: string;
  brideName: string;
  weddingDate: string;
  weddingTime?: string;
  accent: string;
  backgroundColor: string;
  textColor: string;
  headingFont: string;
  label?: string;
  foilStyle?: 'gold' | 'rose' | 'silver' | 'copper';
}

export function ScratchRevealCard({
  groomName,
  brideName,
  weddingDate,
  weddingTime,
  accent,
  backgroundColor,
  textColor,
  headingFont,
  label = 'Scratch the foil to reveal the names',
  foilStyle = 'gold',
}: ScratchRevealCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);
  const [percent, setPercent] = useState(0);
  const headingClass = getHeadingFontClass(headingFont);

  const foilColors =
    foilStyle === 'rose'
      ? ['#E6C4C6', '#C89296', '#F1D8D9']
      : foilStyle === 'silver'
      ? ['#D9DDE0', '#A4ADB5', '#EDF0F2']
      : foilStyle === 'copper'
      ? ['#D8A06D', '#A76B37', '#EAC093']
      : ['#E5C98B', '#B8924B', '#F2DFB0'];

  const paintFoil = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, foilColors[0]);
    grad.addColorStop(0.5, foilColors[1]);
    grad.addColorStop(1, foilColors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle metallic sheen diagonal bands
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = -h; i < w + h; i += 38) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 14, 0);
      ctx.lineTo(i - h + 14, h);
      ctx.lineTo(i - h, h);
      ctx.closePath();
      ctx.fill();
    }

    // Center prompt printed on foil
    ctx.fillStyle = 'rgba(23,23,23,0.72)';
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCRATCH HERE', w / 2, h / 2 - 12);
    ctx.font = '500 12px sans-serif';
    ctx.fillText('to uncover the couple & wedding date', w / 2, h / 2 + 14);
  };

  useEffect(() => {
    if (!revealed) {
      paintFoil();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foilStyle, revealed]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const total = data.length / 4;
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] === 0) cleared += 1;
    }
    const pct = Math.min(100, Math.round((cleared / (total / 4)) * 100));
    setPercent(pct);
    if (pct >= 42) {
      setRevealed(true);
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
    checkProgress();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleReset = () => {
    setRevealed(false);
    setPercent(0);
    window.setTimeout(paintFoil, 30);
  };

  return (
    <div className="mx-auto w-full max-w-md text-center">
      <p className="text-[11px] font-medium tracking-[0.2em] uppercase opacity-80" style={{ color: accent }}>
        {label}
      </p>

      <div
        className="relative mt-4 overflow-hidden border p-6"
        style={{
          borderColor: `${accent}88`,
          backgroundColor,
          minHeight: '176px',
        }}
      >
        {/* Revealed Content Underneath */}
        <div className="flex h-[130px] flex-col items-center justify-center px-3 text-center">
          <p className="text-[10px] tracking-[0.24em] uppercase opacity-75" style={{ color: accent }}>
            Save The Auspicious Moment
          </p>
          <p
            className={`${headingClass} mt-2 text-2xl font-semibold leading-tight sm:text-3xl`}
            style={{ color: textColor }}
          >
            {groomName.split(' ')[0]} & {brideName.split(' ')[0]}
          </p>
          <p className="mt-2 text-xs font-medium" style={{ color: accent }}>
            {formatReadableDate(weddingDate)}
          </p>
          {weddingTime && (
            <p className="mt-0.5 text-[11px] opacity-75" style={{ color: textColor }}>
              {weddingTime}
            </p>
          )}
        </div>

        {/* Interactive Scratch Foil Canvas */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            width={520}
            height={220}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            aria-label="Scratch card surface to reveal couple names and wedding date"
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none select-none transition-opacity duration-500"
          />
        )}
      </div>

      <div className="mt-3 flex items-center justify-center gap-4 text-[11px]">
        {!revealed ? (
          <>
            <span className="tabular-nums opacity-65" style={{ color: textColor }}>
              {percent > 0 ? `${percent}% revealed` : 'Use finger or mouse'}
            </span>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex cursor-pointer items-center gap-1 underline underline-offset-4 opacity-80 hover:opacity-100"
              style={{ color: accent }}
            >
              <Sparkles className="h-3 w-3" />
              Reveal Now
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer underline underline-offset-4 opacity-70 hover:opacity-100"
            style={{ color: accent }}
          >
            Scratch again
          </button>
        )}
      </div>
    </div>
  );
}
