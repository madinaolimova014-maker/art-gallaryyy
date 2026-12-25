import { useState } from 'react';
import type { ArtVisualMeta } from '../types.ts';

interface ArtworkVisualProps {
  src?: string | null;
  alt: string;
  visual: ArtVisualMeta;
  title?: string;
  className?: string;
  cropZoom?: boolean;
  isPortrait?: boolean;
  showMonogram?: boolean;
}

/**
 * Renders generated high-resolution museum paintings when available, and gracefully renders
 * a bespoke painterly oil/watercolor SVG study tailored to the artist's historical palette & movement
 * so no broken images ever appear.
 */
export function ArtworkVisual({
  src,
  alt,
  visual,
  title,
  className = '',
  cropZoom = false,
  isPortrait = false,
  showMonogram = false,
}: ArtworkVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [c0, c1, c2, c3] = visual.palette;
  const motif = visual.motif ?? 'horizon';

  // Smart slight zoom for Starry Night image so white edge border never shows inside frames
  const needsEdgeTrim = Boolean(src && src.includes('artwork_starry_night'));

  if (src && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#ebe4d7] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover ${
            isPortrait ? 'object-top' : 'object-center'
          } ${needsEdgeTrim || cropZoom ? 'scale-[1.24]' : ''} transition-transform duration-700 ease-out`}
        />
      </div>
    );
  }

  const gradId = `art-grad-${Math.abs(hashString(alt + c0 + c1 + motif))}`;
  const initials = (title ?? alt)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: c0 }}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 400 480"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${gradId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c0} />
            <stop offset="52%" stopColor={c1} />
            <stop offset="100%" stopColor={c3} />
          </linearGradient>
          <radialGradient id={`${gradId}-glow`} cx="58%" cy="32%" r="60%">
            <stop offset="0%" stopColor={c2} stopOpacity="0.88" />
            <stop offset="55%" stopColor={c1} stopOpacity="0.32" />
            <stop offset="100%" stopColor={c0} stopOpacity="0" />
          </radialGradient>
          <filter id={`${gradId}-soft`}>
            <feGaussianBlur stdDeviation="12" />
          </filter>
          <filter id={`${gradId}-brush`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.045" numOctaves="3" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="16" />
          </filter>
        </defs>

        <rect width="400" height="480" fill={`url(#${gradId}-bg)`} />
        <ellipse cx="220" cy="175" rx="220" ry="200" fill={`url(#${gradId}-glow)`} />

        {motif === 'spiral' && (
          <g filter={`url(#${gradId}-brush)`} opacity="0.85">
            <path d="M-20 180 Q 120 70, 210 160 T 430 130" fill="none" stroke={c2} strokeWidth="22" opacity="0.55" />
            <path d="M-20 230 Q 100 130, 240 210 T 430 170" fill="none" stroke={c1} strokeWidth="18" opacity="0.6" />
            <circle cx="295" cy="105" r="46" fill={c2} opacity="0.88" />
            <circle cx="115" cy="130" r="24" fill={c2} opacity="0.72" />
            <path d="M-10 385 Q 110 320, 220 365 T 420 340 L 420 500 L -10 500 Z" fill={c3} opacity="0.92" />
            <path d="M62 490 Q 48 310, 74 170 Q 104 310, 96 490 Z" fill={c3} opacity="0.96" />
          </g>
        )}

        {motif === 'floral' && (
          <g opacity="0.9">
            <ellipse cx="200" cy="240" rx="165" ry="155" fill={c1} opacity="0.35" filter={`url(#${gradId}-soft)`} />
            <ellipse cx="145" cy="215" rx="74" ry="52" transform="rotate(-18 145 215)" fill={c2} opacity="0.72" />
            <ellipse cx="255" cy="195" rx="68" ry="48" transform="rotate(24 255 195)" fill={c2} opacity="0.64" />
            <ellipse cx="200" cy="295" rx="92" ry="58" fill={c1} opacity="0.76" />
            <circle cx="200" cy="220" r="26" fill={c3} opacity="0.45" />
            <circle cx="132" cy="340" r="18" fill={c2} opacity="0.82" />
            <circle cx="272" cy="312" r="22" fill={c2} opacity="0.78" />
            <path d="M60 460 Q 160 360, 200 440 T 350 420" fill="none" stroke={c3} strokeWidth="6" opacity="0.45" />
          </g>
        )}

        {motif === 'waves' && (
          <g opacity="0.9">
            <circle cx="285" cy="130" r="54" fill={c2} opacity="0.58" />
            <path d="M-20 320 Q 95 200, 205 270 T 420 230 L 420 500 L -20 500 Z" fill={c1} opacity="0.82" />
            <path d="M-20 270 Q 100 130, 175 215 C 210 250, 165 300, 105 290 C 175 335, 290 255, 420 320 L 420 500 L -20 500 Z" fill={c0} opacity="0.94" />
            <path d="M12 245 Q 92 150, 172 212" fill="none" stroke={c2} strokeWidth="10" strokeLinecap="round" opacity="0.88" />
            <path d="M120 390 Q 220 340, 320 390 T 420 375" fill="none" stroke={c2} strokeWidth="6" opacity="0.52" />
          </g>
        )}

        {motif === 'arch' && (
          <g opacity="0.9">
            <path d="M55 480 L 55 205 A 145 145 0 0 1 345 205 L 345 480 Z" fill={c2} opacity="0.34" />
            <path d="M98 480 L 98 225 A 102 102 0 0 1 302 225 L 302 480 Z" fill={c1} opacity="0.46" />
            <rect x="0" y="340" width="400" height="140" fill={c3} opacity="0.42" />
            <line x1="200" y1="75" x2="200" y2="480" stroke={c2} strokeWidth="2" opacity="0.3" />
            <line x1="0" y1="340" x2="400" y2="340" stroke={c2} strokeWidth="2" opacity="0.35" />
          </g>
        )}

        {motif === 'geometric' && (
          <g opacity="0.9">
            <polygon points="0,480 185,90 400,320 400,480" fill={c3} opacity="0.55" />
            <rect x="64" y="108" width="150" height="220" transform="rotate(-9 139 218)" fill={c2} opacity="0.72" />
            <rect x="175" y="185" width="145" height="190" transform="rotate(11 247 280)" fill={c1} opacity="0.78" />
            <circle cx="240" cy="140" r="48" fill={c2} opacity="0.86" />
            <line x1="40" y1="380" x2="360" y2="85" stroke={c3} strokeWidth="4" opacity="0.45" />
          </g>
        )}

        {motif === 'figure' && (
          <g opacity="0.92">
            <ellipse cx="200" cy="190" rx="140" ry="155" fill={c2} opacity="0.28" filter={`url(#${gradId}-soft)`} />
            <ellipse cx="200" cy="168" rx="56" ry="70" fill={c2} opacity="0.84" />
            <path d="M90 480 C 96 340, 145 270, 200 270 C 255 270, 304 340, 310 480 Z" fill={c3} opacity="0.92" />
            <path d="M126 480 C 134 360, 165 305, 200 305 C 235 305, 266 360, 274 480 Z" fill={c1} opacity="0.45" />
          </g>
        )}

        {motif === 'sun' && (
          <g opacity="0.92">
            <circle cx="200" cy="215" r="88" fill={c2} opacity="0.86" />
            <circle cx="200" cy="215" r="132" fill={c2} opacity="0.22" filter={`url(#${gradId}-soft)`} />
            <rect x="0" y="305" width="400" height="175" fill={c3} opacity="0.65" />
            <path d="M120 330 Q 200 320, 280 330" fill="none" stroke={c2} strokeWidth="14" opacity="0.52" />
            <path d="M150 368 Q 200 362, 250 368" fill="none" stroke={c2} strokeWidth="8" opacity="0.42" />
          </g>
        )}

        {motif === 'still-life' && (
          <g opacity="0.9">
            <rect x="0" y="325" width="400" height="155" fill={c2} opacity="0.42" />
            <path d="M155 340 Q 130 265, 168 232 L 232 232 Q 270 265, 245 340 Z" fill={c1} opacity="0.88" />
            <ellipse cx="200" cy="232" rx="34" ry="10" fill={c3} opacity="0.5" />
            <circle cx="182" cy="182" r="28" fill={c2} opacity="0.84" />
            <circle cx="222" cy="195" r="22" fill={c2} opacity="0.72" />
            <circle cx="200" cy="150" r="24" fill={c3} opacity="0.58" />
            <circle cx="112" cy="350" r="22" fill={c3} opacity="0.75" />
          </g>
        )}

        {motif === 'horizon' && (
          <g opacity="0.9">
            <ellipse cx="270" cy="135" rx="120" ry="60" fill={c2} opacity="0.42" filter={`url(#${gradId}-soft)`} />
            <path d="M0 295 Q 110 220, 225 270 T 400 245 L 400 480 L 0 480 Z" fill={c1} opacity="0.75" />
            <path d="M0 345 Q 135 285, 270 330 T 400 310 L 400 480 L 0 480 Z" fill={c3} opacity="0.86" />
          </g>
        )}

        {/* Fine-art linen canvas weave overlay */}
        <rect
          width="400"
          height="480"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.14"
          strokeWidth="12"
        />
      </svg>

      {showMonogram && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className="font-serif text-2xl font-medium tracking-wider text-white/90 drop-shadow-md"
          >
            {initials}
          </span>
        </div>
      )}
    </div>
  );
}

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}
