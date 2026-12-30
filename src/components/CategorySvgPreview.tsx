import type { AssetCategory } from '../types';

interface CategorySvgPreviewProps {
  category: AssetCategory;
  paused?: boolean;
  className?: string;
}

/**
 * Animated SVG category artwork modeled closely after the Diginurz mobile reference.
 * Each category renders a deep atmospheric radial backdrop with smooth compositor animations.
 */
export function CategorySvgPreview({
  category,
  paused = false,
  className = '',
}: CategorySvgPreviewProps) {
  const pausedClass = paused ? 'dz-paused' : '';

  return (
    <div
      className={`relative h-full w-full overflow-hidden select-none ${pausedClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 210"
        className="h-full w-full object-cover"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* GAME: Emerald dark vignette */}
          <radialGradient id="dz-bg-game" cx="50%" cy="48%" r="68%">
            <stop offset="0%" stopColor="#0f3f36" />
            <stop offset="55%" stopColor="#091f1d" />
            <stop offset="100%" stopColor="#050b0d" />
          </radialGradient>
          <linearGradient id="dz-cube-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e6fff9" />
            <stop offset="100%" stopColor="#8ce8d5" />
          </linearGradient>
          <linearGradient id="dz-cube-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#0d7a67" />
          </linearGradient>
          <linearGradient id="dz-cube-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#3b5bdb" />
          </linearGradient>

          {/* APLIKASI: Cyan dark vignette */}
          <radialGradient id="dz-bg-app" cx="52%" cy="45%" r="70%">
            <stop offset="0%" stopColor="#0d3545" />
            <stop offset="55%" stopColor="#081a24" />
            <stop offset="100%" stopColor="#05090e" />
          </radialGradient>

          {/* CANVA: Plum indigo vignette */}
          <radialGradient id="dz-bg-canva" cx="50%" cy="46%" r="72%">
            <stop offset="0%" stopColor="#331e42" />
            <stop offset="58%" stopColor="#171024" />
            <stop offset="100%" stopColor="#080a10" />
          </radialGradient>

          {/* VECTOR: Warm amber espresso vignette */}
          <radialGradient id="dz-bg-vector" cx="50%" cy="48%" r="70%">
            <stop offset="0%" stopColor="#3e2612" />
            <stop offset="58%" stopColor="#1d120a" />
            <stop offset="100%" stopColor="#090707" />
          </radialGradient>
          <linearGradient id="dz-bezier" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>

          {/* EXCEL: Forest green vignette */}
          <radialGradient id="dz-bg-excel" cx="50%" cy="54%" r="72%">
            <stop offset="0%" stopColor="#124228" />
            <stop offset="58%" stopColor="#092115" />
            <stop offset="100%" stopColor="#050b08" />
          </radialGradient>

          {/* PROMPT AI: Deep cosmic violet vignette */}
          <radialGradient id="dz-bg-ai" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#261c47" />
            <stop offset="58%" stopColor="#120f24" />
            <stop offset="100%" stopColor="#07080e" />
          </radialGradient>

          {/* ANIMASI & ICON: Ocean indigo vignette */}
          <radialGradient id="dz-bg-motion" cx="50%" cy="48%" r="70%">
            <stop offset="0%" stopColor="#12304a" />
            <stop offset="58%" stopColor="#0a1929" />
            <stop offset="100%" stopColor="#050910" />
          </radialGradient>

          {/* SFX & MUSIK: Rose crimson plum vignette */}
          <radialGradient id="dz-bg-sfx" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#421629" />
            <stop offset="58%" stopColor="#1f0d18" />
            <stop offset="100%" stopColor="#09070b" />
          </radialGradient>

          {/* TEMPLATE WEB: Slate sapphire vignette */}
          <radialGradient id="dz-bg-web" cx="50%" cy="45%" r="70%">
            <stop offset="0%" stopColor="#11314b" />
            <stop offset="58%" stopColor="#091826" />
            <stop offset="100%" stopColor="#050a10" />
          </radialGradient>

          {/* ZIP & GITHUB: Deep teal slate vignette */}
          <radialGradient id="dz-bg-git" cx="50%" cy="48%" r="70%">
            <stop offset="0%" stopColor="#13333b" />
            <stop offset="58%" stopColor="#0a1b21" />
            <stop offset="100%" stopColor="#050a0d" />
          </radialGradient>

          {/* Soft glow filter */}
          <filter id="dz-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle technical grid lines inside every preview */}
        {category === 'game' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-game)" />
            <path
              d="M0 52 H320 M0 104 H320 M0 156 H320 M80 0 V210 M160 0 V210 M240 0 V210"
              stroke="rgba(45,212,191,0.06)"
              strokeWidth="1"
            />
            {/* Rotating dashed hexagon orbit */}
            <g className="dz-spin-slow">
              <polygon
                points="160,34 222,70 222,140 160,176 98,140 98,70"
                fill="none"
                stroke="#34d399"
                strokeOpacity="0.42"
                strokeWidth="1.6"
                strokeDasharray="8 6"
              />
            </g>
            {/* Floating sparkles/diamonds */}
            <polygon
              className="dz-float-slow"
              points="76,78 82,85 76,92 70,85"
              fill="#60a5fa"
              opacity="0.85"
            />
            <polygon
              className="dz-float"
              style={{ animationDelay: '0.7s' }}
              points="246,124 254,132 246,140 238,132"
              fill="#a78bfa"
              opacity="0.9"
            />
            <circle className="dz-pulse" cx="222" cy="60" r="3" fill="#5eead4" />
            {/* Isometric 3D cube */}
            <g className="dz-float">
              <polygon
                points="160,56 206,82 160,108 114,82"
                fill="url(#dz-cube-top)"
                stroke="#e6fff9"
                strokeWidth="1.4"
              />
              <polygon
                points="114,82 160,108 160,156 114,130"
                fill="url(#dz-cube-left)"
                stroke="#a7f3d0"
                strokeWidth="1.2"
              />
              <polygon
                points="206,82 160,108 160,156 206,130"
                fill="url(#dz-cube-right)"
                stroke="#bfdbfe"
                strokeWidth="1.2"
              />
              <line x1="160" y1="108" x2="160" y2="156" stroke="#ecfdf5" strokeWidth="1.4" opacity="0.85" />
            </g>
          </g>
        )}

        {category === 'aplikasi' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-app)" />
            <path
              d="M0 70 H320 M0 140 H320 M106 0 V210 M214 0 V210"
              stroke="rgba(34,211,238,0.06)"
              strokeWidth="1"
            />
            {/* Desktop window behind */}
            <g className="dz-float-slow">
              <rect
                x="44"
                y="46"
                width="196"
                height="118"
                rx="14"
                fill="#071923"
                stroke="#22d3ee"
                strokeWidth="2.2"
                strokeOpacity="0.85"
              />
              {/* Traffic lights */}
              <circle cx="64" cy="64" r="4.5" fill="#fb7185" />
              <circle cx="78" cy="64" r="4.5" fill="#fbbf24" />
              <circle cx="92" cy="64" r="4.5" fill="#34d399" />
              {/* Skeleton content bars */}
              <rect x="64" y="86" width="84" height="10" rx="5" fill="#1e3a4c" />
              <rect x="64" y="106" width="102" height="8" rx="4" fill="#152c3b" />
              <rect x="64" y="124" width="66" height="8" rx="4" fill="#2563eb" fillOpacity="0.45" />
              <rect x="64" y="142" width="44" height="7" rx="3.5" fill="#0d9488" fillOpacity="0.55" />
            </g>
            {/* Mobile phone frame overlapping right */}
            <g className="dz-float">
              <rect
                x="184"
                y="54"
                width="92"
                height="116"
                rx="16"
                fill="#041118"
                stroke="#2dd4bf"
                strokeWidth="2.6"
              />
              <rect x="216" y="64" width="28" height="4" rx="2" fill="#1e3a4c" />
              <circle
                cx="230"
                cy="116"
                r="26"
                fill="none"
                stroke="#0f3d44"
                strokeWidth="7"
              />
              <g className="dz-spin-medium">
                <circle
                  cx="230"
                  cy="116"
                  r="26"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray="110 60"
                  filter="url(#dz-soft-glow)"
                />
              </g>
              <circle cx="230" cy="116" r="10" fill="#0d2f36" />
            </g>
          </g>
        )}

        {category === 'canva' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-canva)" />
            {/* Left blue artboard */}
            <g className="dz-card-a">
              <rect
                x="62"
                y="46"
                width="102"
                height="122"
                rx="8"
                fill="#2563eb"
                stroke="#60a5fa"
                strokeWidth="1.2"
              />
              <circle cx="108" cy="108" r="24" fill="#facc15" />
              <rect x="78" y="62" width="44" height="6" rx="3" fill="rgba(255,255,255,0.4)" />
              <rect x="78" y="144" width="58" height="5" rx="2.5" fill="rgba(255,255,255,0.35)" />
            </g>
            {/* Right dark artboard with cyan selection bounding box */}
            <g className="dz-card-b">
              <rect
                x="148"
                y="40"
                width="112"
                height="130"
                rx="6"
                fill="#0b0f19"
                stroke="#22d3ee"
                strokeWidth="2.4"
              />
              {/* Inner coral hero block */}
              <rect x="164" y="56" width="80" height="56" rx="5" fill="#fb7185" />
              <rect x="164" y="124" width="52" height="8" rx="4" fill="#f8fafc" />
              <rect x="164" y="140" width="68" height="6" rx="3" fill="#64748b" />
              {/* Anchor squares on bounding box */}
              <rect x="143" y="35" width="10" height="10" fill="#22d3ee" rx="2" />
              <rect x="255" y="35" width="10" height="10" fill="#22d3ee" rx="2" />
              <rect x="143" y="165" width="10" height="10" fill="#22d3ee" rx="2" />
              <rect x="255" y="165" width="10" height="10" fill="#22d3ee" rx="2" />
              <circle cx="204" cy="24" r="5" fill="none" stroke="#22d3ee" strokeWidth="2" />
              <line x1="204" y1="29" x2="204" y2="40" stroke="#22d3ee" strokeWidth="2" />
            </g>
          </g>
        )}

        {category === 'vector' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-vector)" />
            {/* Translucent coral triangle */}
            <polygon
              className="dz-pulse"
              points="116,52 246,120 112,162"
              fill="#fb7185"
              fillOpacity="0.22"
              stroke="#fb7185"
              strokeWidth="1.4"
              strokeOpacity="0.55"
            />
            {/* Handle lines */}
            <line x1="68" y1="138" x2="108" y2="52" stroke="#22d3ee" strokeWidth="2" />
            <line x1="252" y1="84" x2="204" y2="174" stroke="#22d3ee" strokeWidth="2" />
            <circle cx="108" cy="52" r="7" fill="#18120c" stroke="#22d3ee" strokeWidth="2.4" />
            <circle cx="204" cy="174" r="7" fill="#18120c" stroke="#22d3ee" strokeWidth="2.4" />
            {/* Bezier curve animated flow */}
            <path
              d="M68,138 C118,56 184,184 252,84"
              fill="none"
              stroke="url(#dz-bezier)"
              strokeWidth="6"
              strokeLinecap="round"
              filter="url(#dz-soft-glow)"
            />
            <path
              className="dz-dash"
              d="M68,138 C118,56 184,184 252,84"
              fill="none"
              stroke="#fff7ed"
              strokeWidth="1.5"
              strokeDasharray="6 10"
              opacity="0.7"
            />
            {/* Square yellow anchor endpoints */}
            <rect className="dz-node" x="60" y="130" width="16" height="16" rx="2" fill="#facc15" stroke="#fef9c3" strokeWidth="2" />
            <rect className="dz-node" style={{ animationDelay: '1.1s' }} x="244" y="76" width="16" height="16" rx="2" fill="#facc15" stroke="#fef9c3" strokeWidth="2" />
          </g>
        )}

        {category === 'excel' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-excel)" />
            {/* Outer rounded sheet frame */}
            <rect
              x="44"
              y="34"
              width="232"
              height="146"
              rx="14"
              fill="rgba(7, 24, 16, 0.72)"
              stroke="#22c55e"
              strokeWidth="2.2"
              strokeOpacity="0.65"
            />
            {/* Horizontal grid lines */}
            <line x1="62" y1="68" x2="258" y2="68" stroke="#166534" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="62" y1="100" x2="258" y2="100" stroke="#166534" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="62" y1="132" x2="258" y2="132" stroke="#166534" strokeWidth="1" strokeDasharray="4 4" />
            {/* Animated bars */}
            <rect className="dz-bar" x="72" y="128" width="22" height="36" rx="4" fill="#22c55e" style={{ animationDelay: '0s' }} />
            <rect className="dz-bar" x="108" y="106" width="22" height="58" rx="4" fill="#34d399" style={{ animationDelay: '0.3s' }} />
            <rect className="dz-bar" x="144" y="118" width="22" height="46" rx="4" fill="#16a34a" style={{ animationDelay: '0.6s' }} />
            <rect className="dz-bar" x="180" y="84" width="22" height="80" rx="4" fill="#4ade80" style={{ animationDelay: '0.9s' }} />
            <rect className="dz-bar" x="216" y="70" width="22" height="94" rx="4" fill="#86efac" style={{ animationDelay: '1.2s' }} />
            {/* Trendline */}
            <polyline
              points="76,120 119,92 155,104 191,68 232,58"
              fill="none"
              stroke="#5eead4"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#dz-soft-glow)"
            />
            <polyline
              className="dz-dash"
              points="76,120 119,92 155,104 191,68 232,58"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeDasharray="6 10"
            />
            <circle cx="232" cy="58" r="5" fill="#5eead4" className="dz-pulse" />
          </g>
        )}

        {category === 'prompt_ai' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-ai)" />
            {/* Concentric orbital rings */}
            <g className="dz-spin-slow">
              <circle cx="160" cy="105" r="58" fill="none" stroke="#8b5cf6" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="10 6" />
            </g>
            <g className="dz-spin-reverse">
              <circle cx="160" cy="105" r="36" fill="none" stroke="#a78bfa" strokeOpacity="0.5" strokeWidth="1.4" />
            </g>
            {/* Spoke lines connecting nodes to center */}
            <g stroke="#c4b5fd" strokeOpacity="0.55" strokeWidth="1.6">
              <line x1="160" y1="105" x2="108" y2="52" />
              <line x1="160" y1="105" x2="212" y2="50" />
              <line x1="160" y1="105" x2="236" y2="112" />
              <line x1="160" y1="105" x2="160" y2="168" />
              <line x1="160" y1="105" x2="88" y2="118" />
            </g>
            {/* Satellite colored nodes */}
            <circle className="dz-node" cx="108" cy="52" r="9" fill="#22d3ee" style={{ animationDelay: '0s' }} />
            <circle className="dz-node" cx="212" cy="50" r="9" fill="#f59e0b" style={{ animationDelay: '0.5s' }} />
            <circle className="dz-node" cx="236" cy="112" r="8" fill="#34d399" style={{ animationDelay: '1.0s' }} />
            <circle className="dz-node" cx="160" cy="168" r="8" fill="#60a5fa" style={{ animationDelay: '1.4s' }} />
            <circle className="dz-node" cx="88" cy="118" r="9" fill="#fb923c" style={{ animationDelay: '0.8s' }} />
            {/* Central star spark */}
            <g className="dz-pulse" filter="url(#dz-soft-glow)">
              <path
                d="M160 72 L169 96 L193 105 L169 114 L160 138 L151 114 L127 105 L151 96 Z"
                fill="#86efac"
              />
              <circle cx="160" cy="105" r="7" fill="#ffffff" />
            </g>
          </g>
        )}

        {category === 'animasi_icon' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-motion)" />
            {/* Motion easing arc */}
            <path
              className="dz-dash"
              d="M46 150 C 96 48, 224 48, 274 150"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.4"
              strokeDasharray="6 6"
              opacity="0.7"
            />
            {/* Three morphing keyframe icon tiles */}
            <g className="dz-float">
              <rect x="64" y="82" width="46" height="46" rx="12" fill="#0f2942" stroke="#38bdf8" strokeWidth="2.2" />
              <polygon points="81,95 99,105 81,115" fill="#7dd3fc" />
            </g>
            <g className="dz-spin-slow">
              <circle cx="160" cy="105" r="34" fill="#0d314d" stroke="#2dd4bf" strokeWidth="2.5" strokeDasharray="16 8" />
            </g>
            <g className="dz-pulse">
              <circle cx="160" cy="105" r="14" fill="#2dd4bf" fillOpacity="0.85" />
            </g>
            <g className="dz-float-slow">
              <rect x="210" y="82" width="46" height="46" rx="12" fill="#0f2942" stroke="#818cf8" strokeWidth="2.2" />
              <rect x="223" y="95" width="20" height="20" rx="4" fill="#a5b4fc" />
            </g>
            {/* Keyframe diamonds on bottom rail */}
            <line x1="60" y1="164" x2="260" y2="164" stroke="#334155" strokeWidth="2" />
            <polygon points="87,157 94,164 87,171 80,164" fill="#38bdf8" />
            <polygon points="160,157 167,164 160,171 153,164" fill="#2dd4bf" />
            <polygon points="233,157 240,164 233,171 226,164" fill="#818cf8" />
          </g>
        )}

        {category === 'sfx_musik' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-sfx)" />
            <circle cx="160" cy="105" r="68" fill="none" stroke="#fb7185" strokeOpacity="0.22" strokeWidth="1.5" className="dz-pulse" />
            <circle cx="160" cy="105" r="46" fill="none" stroke="#fda4af" strokeOpacity="0.32" strokeWidth="1.5" className="dz-pulse" style={{ animationDelay: '0.6s' }} />
            {/* Animated equalizer bars */}
            {[
              { x: 76, h: 48, c: '#f43f5e', d: '0.1s' },
              { x: 96, h: 78, c: '#fb7185', d: '0.35s' },
              { x: 116, h: 102, c: '#fda4af', d: '0.0s' },
              { x: 136, h: 66, c: '#fb923c', d: '0.5s' },
              { x: 156, h: 118, c: '#facc15', d: '0.2s' },
              { x: 176, h: 86, c: '#fb923c', d: '0.65s' },
              { x: 196, h: 108, c: '#fb7185', d: '0.15s' },
              { x: 216, h: 64, c: '#f43f5e', d: '0.45s' },
              { x: 236, h: 42, c: '#e11d48', d: '0.25s' },
            ].map((bar) => (
              <rect
                key={bar.x}
                className="dz-wave"
                style={{ animationDelay: bar.d }}
                x={bar.x}
                y={105 - bar.h / 2}
                width="10"
                height={bar.h}
                rx="5"
                fill={bar.c}
                filter="url(#dz-soft-glow)"
              />
            ))}
          </g>
        )}

        {category === 'template_web' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-web)" />
            <g className="dz-float">
              <rect
                x="44"
                y="34"
                width="232"
                height="144"
                rx="12"
                fill="#071522"
                stroke="#38bdf8"
                strokeWidth="2.2"
              />
              {/* Top browser bar */}
              <line x1="44" y1="60" x2="276" y2="60" stroke="#1e3a5f" strokeWidth="1.5" />
              <circle cx="62" cy="47" r="4" fill="#fb7185" />
              <circle cx="75" cy="47" r="4" fill="#fbbf24" />
              <circle cx="88" cy="47" r="4" fill="#34d399" />
              <rect x="112" y="42" width="110" height="10" rx="5" fill="#16324f" />
              {/* Hero block */}
              <rect x="60" y="74" width="128" height="44" rx="7" fill="#0ea5e9" fillOpacity="0.22" stroke="#38bdf8" strokeWidth="1.2" />
              <rect x="72" y="86" width="66" height="7" rx="3.5" fill="#e0f2fe" />
              <rect x="72" y="100" width="92" height="5" rx="2.5" fill="#7dd3fc" fillOpacity="0.7" />
              <rect className="dz-pulse" x="198" y="74" width="62" height="44" rx="7" fill="#2dd4bf" fillOpacity="0.28" stroke="#2dd4bf" strokeWidth="1.2" />
              {/* 3 column bento row */}
              <rect x="60" y="130" width="60" height="32" rx="6" fill="#16324f" />
              <rect x="130" y="130" width="60" height="32" rx="6" fill="#16324f" />
              <rect x="200" y="130" width="60" height="32" rx="6" fill="#1d4ed8" fillOpacity="0.45" />
            </g>
          </g>
        )}

        {category === 'zip_github' && (
          <g>
            <rect width="320" height="210" fill="url(#dz-bg-git)" />
            {/* Branch curve */}
            <path
              className="dz-dash"
              d="M96 56 V154 M96 120 C 138 120, 148 76, 198 76 H228"
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="10 6"
            />
            <path
              d="M96 90 C 148 90, 152 138, 206 138 H228"
              fill="none"
              stroke="#60a5fa"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Commit nodes */}
            <circle className="dz-node" cx="96" cy="56" r="10" fill="#2dd4bf" />
            <circle cx="96" cy="105" r="8" fill="#0f2933" stroke="#2dd4bf" strokeWidth="3" />
            <circle className="dz-node" style={{ animationDelay: '0.6s' }} cx="96" cy="154" r="10" fill="#34d399" />
            <circle className="dz-node" style={{ animationDelay: '0.9s' }} cx="228" cy="76" r="11" fill="#facc15" />
            <circle className="dz-node" style={{ animationDelay: '1.2s' }} cx="228" cy="138" r="10" fill="#60a5fa" />
            {/* Stylized ZIP archive box badge */}
            <g className="dz-float">
              <rect x="136" y="84" width="44" height="44" rx="10" fill="#081c22" stroke="#5eead4" strokeWidth="2" />
              <path d="M158 92 V120 M153 96 H163 M153 103 H163 M153 110 H163" stroke="#5eead4" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
