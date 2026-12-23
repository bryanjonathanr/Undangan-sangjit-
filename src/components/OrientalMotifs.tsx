import React from 'react';

interface ShuangXiCrestProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  withHalo?: boolean;
  className?: string;
}

/**
 * Slender, feminine Double Happiness (囍 / Shuang Xi) emblem rendered in
 * ultra-light Noto Serif SC typography for crisp, graceful hairline strokes.
 */
export const ShuangXiCrest: React.FC<ShuangXiCrestProps> = ({
  size = 'lg',
  withHalo = true,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const haloGradId = `haloGold-${uid}`;
  const glyphSize = {
    sm: 'text-[38px]',
    md: 'text-[58px]',
    lg: 'text-[82px]',
    xl: 'text-[104px] sm:text-[116px]',
  }[size];
  const boxSize = {
    sm: 'w-12 h-12',
    md: 'w-[72px] h-[72px]',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32',
  }[size];

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {withHalo && (
        <>
          {/* Soft warm gold aura */}
          <div
            className="animate-crest-halo pointer-events-none absolute -inset-5 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(231,203,139,0.45) 0%, rgba(229,169,178,0.22) 48%, transparent 72%)',
            }}
            aria-hidden="true"
          />
          {/* Delicate fine rotating ring */}
          <svg
            viewBox="0 0 140 140"
            className="animate-spin-slow pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] opacity-75"
            aria-hidden="true"
          >
            <circle
              cx="70"
              cy="70"
              r="60"
              fill="none"
              stroke={`url(#${haloGradId})`}
              strokeWidth="0.7"
              strokeDasharray="2 7"
            />
            <circle
              cx="70"
              cy="70"
              r="55"
              fill="none"
              stroke="var(--crimson, #8F161D)"
              strokeWidth="0.45"
              strokeOpacity="0.28"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const cx = 70 + 60 * Math.cos(rad);
              const cy = 70 + 60 * Math.sin(rad);
              return (
                <circle
                  key={angle}
                  cx={cx}
                  cy={cy}
                  r={angle % 90 === 0 ? 1.8 : 1.1}
                  fill={angle % 90 === 0 ? 'var(--gold, #C69749)' : 'var(--crimson, #8F161D)'}
                  fillOpacity="0.78"
                />
              );
            })}
            <defs>
              <linearGradient id={haloGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--gold, #9C722D)" />
                <stop offset="50%" stopColor="#F4E2B2" />
                <stop offset="100%" stopColor="var(--gold, #9C722D)" />
              </linearGradient>
            </defs>
          </svg>
        </>
      )}

      <div
        className={`relative flex items-center justify-center overflow-hidden ${boxSize}`}
        role="img"
        aria-label="Lambang Shuang Xi (Double Happiness)"
      >
        <span
          className={`select-none leading-none font-extralight drop-shadow-[0_2px_8px_rgba(143,22,29,0.16)] ${glyphSize}`}
          style={{
            fontFamily: "'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif",
            fontWeight: 200,
            color: 'var(--crimson, #8F161D)',
            letterSpacing: '-0.02em',
          }}
        >
          囍
        </span>

        {/* Soft specular glint sweep */}
        <div
          className="animate-crest-glint pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, transparent 36%, rgba(255,246,222,0.58) 50%, transparent 64%)',
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};

/**
 * Ornate notched double-line corner filigree reminiscent of classic Sangjit cards.
 */
export const OrnateCorner: React.FC<{ position: 'tl' | 'tr' | 'bl' | 'br' }> = ({
  position,
}) => {
  const transform = {
    tl: '',
    tr: 'scaleX(-1)',
    bl: 'scaleY(-1)',
    br: 'scale(-1)',
  }[position];

  const posClass = {
    tl: 'top-2.5 left-2.5',
    tr: 'top-2.5 right-2.5',
    bl: 'bottom-2.5 left-2.5',
    br: 'bottom-2.5 right-2.5',
  }[position];

  return (
    <svg
      viewBox="0 0 64 64"
      className={`pointer-events-none absolute h-11 w-11 sm:h-14 sm:w-14 ${posClass}`}
      style={{ transform }}
      aria-hidden="true"
    >
      <path
        d="M2 22 C2 10 10 2 22 2 H62 M2 22 V62"
        fill="none"
        stroke="var(--crimson, #8F161D)"
        strokeWidth="1.6"
        strokeOpacity="0.82"
      />
      <path
        d="M7 23 C7 14 14 7 23 7 H58 M7 23 V58"
        fill="none"
        stroke="var(--gold, #C69749)"
        strokeWidth="1.1"
        strokeOpacity="0.9"
      />
      {/* Traditional corner knot */}
      <rect
        x="11"
        y="11"
        width="10"
        height="10"
        rx="2"
        fill="none"
        stroke="var(--crimson, #8F161D)"
        strokeWidth="1.1"
        strokeOpacity="0.72"
      />
      <circle cx="16" cy="16" r="2.2" fill="var(--gold, #C69749)" />
      <path
        d="M21 16 H29 M16 21 V29"
        stroke="var(--crimson, #8F161D)"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
};

/**
 * Full-height scalloped crimson & antique-gold invitation frame wrapper.
 */
export const CeremonialFrame: React.FC<{
  children: React.ReactNode;
  className?: string;
  showFrame?: boolean;
}> = ({ children, className = '', showFrame = true }) => (
  <div className={`relative ${className}`}>
    {showFrame && (
      <>
        {/* Outer hairline border */}
        <div
          className="pointer-events-none absolute inset-2.5 rounded-[4px] border opacity-70"
          style={{ borderColor: 'var(--crimson, #8F161D)' }}
          aria-hidden="true"
        />
        {/* Inner antique gold border */}
        <div
          className="pointer-events-none absolute inset-[15px] rounded-[2px] border opacity-75"
          style={{ borderColor: 'var(--gold, #C69749)' }}
          aria-hidden="true"
        />
        {/* Faint delicate lace border */}
        <div
          className="pointer-events-none absolute inset-[20px] rounded-[1px] border opacity-20"
          style={{ borderColor: 'var(--crimson, #8F161D)' }}
          aria-hidden="true"
        />
        <OrnateCorner position="tl" />
        <OrnateCorner position="tr" />
        <OrnateCorner position="bl" />
        <OrnateCorner position="br" />
      </>
    )}
    <div className="relative z-10">{children}</div>
  </div>
);

/**
 * Auspicious hanging silk lantern (Lampion) with golden tassel and soft candle glow.
 */
export const SilkLantern: React.FC<{
  className?: string;
  size?: 'sm' | 'md';
  delay?: number;
  alt?: boolean;
}> = ({ className = '', size = 'md', delay = 0, alt = false }) => {
  const widthClass = size === 'sm' ? 'w-10 sm:w-12' : 'w-12 sm:w-16';
  return (
    <div
      className={`pointer-events-none select-none ${widthClass} ${
        alt ? 'animate-lantern-alt' : 'animate-lantern'
      } ${className}`}
      style={{ animationDelay: `${delay}s` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 155" className="h-auto w-full drop-shadow-[0_6px_14px_rgba(143,22,29,0.28)]">
        <defs>
          <radialGradient id={`lanternGlow-${size}-${alt ? 'a' : 'b'}`} cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor="#FDE29B" stopOpacity="0.95" />
            <stop offset="38%" stopColor="#D6333B" stopOpacity="0.96" />
            <stop offset="85%" stopColor="#8F161D" stopOpacity="1" />
            <stop offset="100%" stopColor="#630B11" stopOpacity="1" />
          </radialGradient>
          <linearGradient id="goldCap" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9B6E24" />
            <stop offset="50%" stopColor="#F0D48C" />
            <stop offset="100%" stopColor="#9B6E24" />
          </linearGradient>
        </defs>
        {/* Hanging silk cord */}
        <line x1="40" y1="0" x2="40" y2="28" stroke="#8F161D" strokeWidth="1.8" />
        <circle cx="40" cy="24" r="3.2" fill="url(#goldCap)" />
        {/* Top cap */}
        <rect x="27" y="28" width="26" height="7" rx="2.5" fill="url(#goldCap)" />
        {/* Lantern body */}
        <ellipse
          cx="40"
          cy="64"
          rx="27"
          ry="30"
          fill={`url(#lanternGlow-${size}-${alt ? 'a' : 'b'})`}
        />
        {/* Bamboo ribs */}
        <ellipse cx="40" cy="64" rx="19" ry="29.5" fill="none" stroke="#680E14" strokeWidth="0.9" strokeOpacity="0.45" />
        <ellipse cx="40" cy="64" rx="10" ry="29.8" fill="none" stroke="#680E14" strokeWidth="0.85" strokeOpacity="0.42" />
        <path d="M16 51 Q40 57 64 51" fill="none" stroke="#F0D48C" strokeWidth="0.7" strokeOpacity="0.45" />
        <path d="M16 77 Q40 71 64 77" fill="none" stroke="#F0D48C" strokeWidth="0.7" strokeOpacity="0.45" />
        {/* Subtle gold diamond medallion */}
        <rect
          x="33.5"
          y="57.5"
          width="13"
          height="13"
          rx="1.5"
          transform="rotate(45 40 64)"
          fill="#8F161D"
          stroke="#F0D48C"
          strokeWidth="1.1"
        />
        <circle cx="40" cy="64" r="2.2" fill="#FDE29B" />
        {/* Bottom cap */}
        <rect x="28" y="92" width="24" height="6.5" rx="2.5" fill="url(#goldCap)" />
        {/* Knot bead */}
        <circle cx="40" cy="105" r="4" fill="#8F161D" stroke="#F0D48C" strokeWidth="1" />
        {/* Golden-crimson silk tassels */}
        <path d="M36 109 L33 145" stroke="#B6232B" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M38.5 109 L37.5 149" stroke="#C69749" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M40 109 L40 151" stroke="#8F161D" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M41.5 109 L42.5 149" stroke="#C69749" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M44 109 L47 145" stroke="#B6232B" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    </div>
  );
};

/**
 * Helper: render a delicate 5-petal plum/cherry blossom (Mei Hua).
 */
const MeiBlossom: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  tone?: 'deep' | 'mid' | 'soft';
}> = ({ x, y, scale = 1, rotate = 0, tone = 'mid' }) => {
  const fills = {
    deep: ['#9E1F36', '#C93D57'],
    mid: ['#D24D6A', '#F197AC'],
    soft: ['#EC89A0', '#FCE0E6'],
  }[tone];

  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${rotate})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-9.5"
          rx="6.2"
          ry="8.2"
          transform={`rotate(${deg})`}
          fill={fills[1]}
          stroke={fills[0]}
          strokeWidth="0.65"
          strokeOpacity="0.45"
        />
      ))}
      <circle cx="0" cy="0" r="3.4" fill="#9E1F36" fillOpacity="0.8" />
      {[0, 52, 104, 156, 208, 260, 312].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const sx = Math.cos(rad) * 5.8;
        const sy = Math.sin(rad) * 5.8;
        return (
          <g key={deg}>
            <line x1="0" y1="0" x2={sx} y2={sy} stroke="#FCE8B2" strokeWidth="0.6" />
            <circle cx={sx} cy={sy} r="1.05" fill="#E7C266" />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Sweeping plum/cherry blossom (Mei Hua) branch echoing the upper-right motif in the reference.
 */
export const BlossomBranch: React.FC<{
  side?: 'right' | 'left';
  className?: string;
}> = ({ side = 'right', className = '' }) => (
  <svg
    viewBox="0 0 320 260"
    className={`pointer-events-none select-none ${
      side === 'right' ? 'animate-branch' : 'animate-branch-left -scale-x-100'
    } ${className}`}
    aria-hidden="true"
  >
    {/* Main dark plum wood branches */}
    <path
      d="M325 14 Q265 36 218 68 Q170 100 112 118 Q76 128 38 148"
      fill="none"
      stroke="#4D2126"
      strokeWidth="5.2"
      strokeLinecap="round"
    />
    <path
      d="M270 36 Q240 76 226 126 Q216 156 196 184"
      fill="none"
      stroke="#5A272D"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
    <path
      d="M206 76 Q172 62 134 52 Q108 46 86 38"
      fill="none"
      stroke="#5A272D"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M150 106 Q138 140 124 166"
      fill="none"
      stroke="#5A272D"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* Tiny twig shoots */}
    <path
      d="M238 100 Q268 108 292 122 M218 148 Q190 152 168 164 M106 118 Q84 96 66 86"
      fill="none"
      stroke="#6B3137"
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    {/* Buds */}
    <circle cx="88" cy="40" r="4" fill="#B62D48" />
    <circle cx="66" cy="86" r="3.6" fill="#C93D57" />
    <circle cx="168" cy="164" r="3.8" fill="#D24D6A" />
    <circle cx="292" cy="122" r="4.2" fill="#B62D48" />
    <circle cx="42" cy="146" r="3.5" fill="#D24D6A" />

    {/* Layered Mei Hua blossoms */}
    <MeiBlossom x={282} y={32} scale={1.15} rotate={14} tone="deep" />
    <MeiBlossom x={246} y={54} scale={1.32} rotate={36} tone="mid" />
    <MeiBlossom x={212} y={40} scale={0.92} rotate={8} tone="soft" />
    <MeiBlossom x={198} y={82} scale={1.18} rotate={24} tone="deep" />
    <MeiBlossom x={162} y={58} scale={0.95} rotate={54} tone="soft" />
    <MeiBlossom x={136} y={50} scale={1.08} rotate={18} tone="mid" />
    <MeiBlossom x={154} y={108} scale={1.24} rotate={40} tone="mid" />
    <MeiBlossom x={118} y={118} scale={0.96} rotate={12} tone="deep" />
    <MeiBlossom x={84} y={128} scale={0.86} rotate={62} tone="soft" />
    <MeiBlossom x={238} y={106} scale={1.12} rotate={28} tone="soft" />
    <MeiBlossom x={222} y={146} scale={1.02} rotate={46} tone="deep" />
    <MeiBlossom x={198} y={180} scale={0.88} rotate={16} tone="mid" />
    <MeiBlossom x={126} y={162} scale={0.92} rotate={32} tone="soft" />
    <MeiBlossom x={274} y={96} scale={0.84} rotate={20} tone="mid" />
    <MeiBlossom x={302} y={66} scale={1.05} rotate={48} tone="deep" />

    {/* Detached fluttering petals */}
    <ellipse cx="144" cy="188" rx="4.5" ry="2.6" transform="rotate(-28 144 188)" fill="#EC89A0" opacity="0.82" />
    <ellipse cx="96" cy="176" rx="4" ry="2.3" transform="rotate(24 96 176)" fill="#F3B3C1" opacity="0.8" />
    <ellipse cx="64" cy="196" rx="3.8" ry="2.2" transform="rotate(-15 64 196)" fill="#D85B77" opacity="0.7" />
    <ellipse cx="176" cy="218" rx="3.6" ry="2" transform="rotate(42 176 218)" fill="#F197AC" opacity="0.78" />
    <ellipse cx="256" cy="168" rx="4.2" ry="2.3" transform="rotate(-38 256 168)" fill="#EC89A0" opacity="0.74" />
  </svg>
);

/**
 * Swirling auspicious cloud divider (Xiangyun).
 */
export const CloudDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <div className="gold-rule h-px w-16 sm:w-24" />
    <svg viewBox="0 0 92 26" className="h-5 w-18 shrink-0">
      <path
        d="M6 17 C14 17 18 10 26 10 C32 10 34 16 40 16 C43 16 44 13 46 10 C48 13 49 16 52 16 C58 16 60 10 66 10 C74 10 78 17 86 17"
        fill="none"
        stroke="var(--gold, #C69749)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M46 4 L51 12 L46 21 L41 12 Z"
        fill="var(--crimson, #8F161D)"
        stroke="var(--gold, #E7CB8B)"
        strokeWidth="1.1"
      />
      <circle cx="26" cy="14" r="1.8" fill="var(--crimson, #8F161D)" fillOpacity="0.75" />
      <circle cx="66" cy="14" r="1.8" fill="var(--crimson, #8F161D)" fillOpacity="0.75" />
    </svg>
    <div className="gold-rule h-px w-16 sm:w-24" />
  </div>
);

/**
 * Detailed layered Peony bloom helper.
 */
const PeonyBloom: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  palette: 'crimson' | 'blush' | 'peach';
}> = ({ cx, cy, r = 34, palette }) => {
  const colors = {
    crimson: {
      outer: '#7E1422',
      mid: '#B5293B',
      inner: '#DC6171',
      tip: '#F4A6B1',
      core: '#F4D58D',
    },
    blush: {
      outer: '#C86D82',
      mid: '#E59AA9',
      inner: '#F5C4CE',
      tip: '#FDE8EC',
      core: '#EBC574',
    },
    peach: {
      outer: '#C66A56',
      mid: '#E4957A',
      inner: '#F5C2AA',
      tip: '#FCE4D6',
      core: '#F4DC8D',
    },
  }[palette];

  return (
    <g transform={`translate(${cx} ${cy})`}>
      {/* Outer petals */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={`o-${deg}`}
          cx="0"
          cy={-r * 0.56}
          rx={r * 0.42}
          ry={r * 0.5}
          transform={`rotate(${deg})`}
          fill={colors.outer}
        />
      ))}
      {/* Mid petals */}
      {[22, 67, 112, 157, 202, 247, 292, 337].map((deg) => (
        <ellipse
          key={`m-${deg}`}
          cx="0"
          cy={-r * 0.42}
          rx={r * 0.34}
          ry={r * 0.38}
          transform={`rotate(${deg})`}
          fill={colors.mid}
        />
      ))}
      {/* Inner ruffled petals */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={`i-${deg}`}
          cx="0"
          cy={-r * 0.25}
          rx={r * 0.24}
          ry={r * 0.27}
          transform={`rotate(${deg})`}
          fill={colors.inner}
        />
      ))}
      {/* Soft luminous center */}
      <circle cx="0" cy="0" r={r * 0.22} fill={colors.tip} fillOpacity="0.88" />
      <circle cx="0" cy="0" r={r * 0.12} fill={colors.core} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <circle
            key={`s-${deg}`}
            cx={Math.cos(rad) * r * 0.17}
            cy={Math.sin(rad) * r * 0.17}
            r={r * 0.036}
            fill="#B88028"
          />
        );
      })}
    </g>
  );
};

/**
 * Rich overflowing peony, rose & gold botanical bed for framing section bottoms.
 */
export const PeonyGarden: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 460 120"
    className={`animate-blossom-breathe pointer-events-none select-none ${className}`}
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    {/* Jade & sage botanical leaves */}
    <g fill="#2F6B64" opacity="0.88">
      <ellipse cx="32" cy="96" rx="28" ry="11" transform="rotate(-24 32 96)" />
      <ellipse cx="88" cy="100" rx="26" ry="10" transform="rotate(18 88 100)" />
      <ellipse cx="145" cy="102" rx="24" ry="9" transform="rotate(-15 145 102)" />
      <ellipse cx="315" cy="100" rx="26" ry="10" transform="rotate(16 315 100)" />
      <ellipse cx="378" cy="98" rx="28" ry="11" transform="rotate(-20 378 98)" />
      <ellipse cx="430" cy="96" rx="26" ry="10" transform="rotate(24 430 96)" />
    </g>
    <g fill="#5C8C78" opacity="0.72">
      <ellipse cx="64" cy="88" rx="22" ry="8" transform="rotate(-48 64 88)" />
      <ellipse cx="182" cy="104" rx="20" ry="7.5" transform="rotate(10 182 104)" />
      <ellipse cx="272" cy="104" rx="20" ry="7.5" transform="rotate(-12 272 104)" />
      <ellipse cx="394" cy="86" rx="22" ry="8" transform="rotate(42 394 86)" />
    </g>

    {/* Golden berry sprigs */}
    <g stroke="#C69749" strokeWidth="1.2" fill="#E7CB8B">
      <path d="M118 108 Q128 80 138 64" fill="none" />
      <circle cx="138" cy="64" r="2.6" />
      <circle cx="130" cy="72" r="2.1" />
      <circle cx="143" cy="73" r="2" />
      <path d="M336 108 Q328 82 318 66" fill="none" />
      <circle cx="318" cy="66" r="2.6" />
      <circle cx="326" cy="74" r="2.1" />
      <circle cx="312" cy="75" r="2" />
    </g>

    {/* Blooming layered peonies & buds */}
    <PeonyBloom cx={42} cy={92} r={40} palette="crimson" />
    <PeonyBloom cx={98} cy={102} r={28} palette="peach" />
    <PeonyBloom cx={158} cy={106} r={25} palette="blush" />
    <PeonyBloom cx={208} cy={112} r={22} palette="crimson" />
    <PeonyBloom cx={256} cy={110} r={24} palette="blush" />
    <PeonyBloom cx={304} cy={104} r={27} palette="peach" />
    <PeonyBloom cx={362} cy={102} r={30} palette="blush" />
    <PeonyBloom cx={418} cy={92} r={40} palette="crimson" />
  </svg>
);

/**
 * Ornate pair of iridescent blue-teal peacocks echoing the reference invitation's
 * signature lower-left illustration, elevated with golden ocelli tail plumes.
 */
export const PeacockPair: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 280 205"
    className={`animate-peacock pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="peacockBody1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1D6FA5" />
        <stop offset="50%" stopColor="#0E6F7B" />
        <stop offset="100%" stopColor="#10445B" />
      </linearGradient>
      <linearGradient id="peacockBody2" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#2687A8" />
        <stop offset="55%" stopColor="#0D6373" />
        <stop offset="100%" stopColor="#164E6B" />
      </linearGradient>
      <linearGradient id="tailPlumeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1B8F8C" />
        <stop offset="55%" stopColor="#2B6CB0" />
        <stop offset="100%" stopColor="#0F4C5C" />
      </linearGradient>
      <radialGradient id="ocellusGrad" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stopColor="#162952" />
        <stop offset="40%" stopColor="#249EA8" />
        <stop offset="72%" stopColor="#E4BF66" />
        <stop offset="100%" stopColor="#1C6B67" />
      </radialGradient>
    </defs>

    {/* Flowing peacock tail train sweeping behind to the right */}
    <path
      d="M112 138 Q162 128 214 148 Q248 160 274 190 Q218 198 160 192 Q118 186 92 162 Z"
      fill="url(#tailPlumeGrad)"
      opacity="0.92"
    />
    {/* Fine feather shafts */}
    <g stroke="#E4BF66" strokeWidth="0.7" strokeOpacity="0.6" fill="none">
      <path d="M116 144 Q168 142 222 164" />
      <path d="M114 152 Q166 156 238 178" />
      <path d="M110 160 Q158 170 202 184" />
      <path d="M126 140 Q186 138 250 170" />
    </g>
    {/* Shimmering peacock eyespots (ocelli) */}
    {[
      [158, 152, 7.2, 5.2],
      [184, 154, 7.8, 5.5],
      [212, 162, 8.2, 5.8],
      [238, 174, 7.8, 5.5],
      [148, 170, 6.8, 4.9],
      [176, 174, 7.5, 5.2],
      [204, 180, 7.6, 5.4],
      [256, 184, 6.6, 4.6],
    ].map(([cx, cy, rx, ry], idx) => (
      <g key={idx}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#ocellusGrad)" />
        <ellipse cx={cx - 1.2} cy={cy - 0.6} rx={rx * 0.32} ry={ry * 0.36} fill="#102142" />
        <circle cx={cx - 2} cy={cy - 1.4} r="0.9" fill="#FFF7D6" />
      </g>
    ))}

    {/* LEFT PEACOCK (facing right gently toward its mate) */}
    <g>
      {/* Tail drop behind left peacock */}
      <path
        d="M42 128 Q26 152 12 188 Q36 184 54 156 Z"
        fill="#0F5A69"
        opacity="0.88"
      />
      {/* Body & neck */}
      <path
        d="M40 144 C30 128 32 106 42 88 C50 74 62 66 64 56 C65 48 60 40 62 34 C65 26 78 26 83 32 C85 35 83 41 79 44 C76 46 74 52 72 60 C70 72 64 82 62 96 C66 102 74 114 78 128 C82 142 74 158 58 160 C48 161 44 152 40 144 Z"
        fill="url(#peacockBody1)"
      />
      {/* Wing iridescence */}
      <path
        d="M42 122 C44 106 54 100 66 112 C74 122 72 138 58 144 C48 142 40 132 42 122 Z"
        fill="#2C9EA2"
        fillOpacity="0.65"
        stroke="#E4BF66"
        strokeWidth="0.65"
        strokeOpacity="0.7"
      />
      {/* Beak facing right */}
      <path d="M83 33 L91 36 L82 39 Z" fill="#E4BF66" />
      {/* Eye & white cheek patch */}
      <ellipse cx="75" cy="34" rx="4.2" ry="2.7" fill="#F8FAFC" opacity="0.92" />
      <circle cx="76" cy="34" r="1.4" fill="#102142" />
      {/* Crown crest */}
      <g stroke="#1D6FA5" strokeWidth="1" fill="#32A8B8">
        <line x1="70" y1="27" x2="60" y2="14" />
        <line x1="73" y1="26" x2="68" y2="11" />
        <line x1="76" y1="27" x2="77" y2="12" />
        <circle cx="60" cy="14" r="2.2" />
        <circle cx="68" cy="11" r="2.3" />
        <circle cx="77" cy="12" r="2.1" />
      </g>
    </g>

    {/* RIGHT PEACOCK (gracefully arched neck gazing toward mate) */}
    <g>
      <path
        d="M118 164 C96 164 84 148 88 128 C92 108 106 94 110 78 C114 64 110 54 116 48 C122 42 132 44 136 50 C138 54 134 60 130 62 C126 65 124 72 122 82 C120 96 124 106 136 118 C148 130 152 146 142 158 C134 164 126 165 118 164 Z"
        fill="url(#peacockBody2)"
      />
      {/* Layered wing highlight */}
      <path
        d="M106 126 C112 110 128 112 136 126 C142 138 134 152 118 152 C108 148 102 136 106 126 Z"
        fill="#39A9B5"
        fillOpacity="0.62"
        stroke="#E4BF66"
        strokeWidth="0.65"
        strokeOpacity="0.72"
      />
      {/* Delicate scalloped chest feathers */}
      <path
        d="M98 116 Q106 120 112 114 M95 126 Q104 130 110 124 M94 136 Q102 140 108 134"
        fill="none"
        stroke="#E7CB8B"
        strokeWidth="0.8"
        strokeOpacity="0.65"
      />
      {/* Beak facing left toward left mate */}
      <path d="M115 50 L106 54 L115 56 Z" fill="#E4BF66" />
      {/* Eye & cheek */}
      <ellipse cx="123" cy="51" rx="4" ry="2.6" fill="#F8FAFC" opacity="0.92" />
      <circle cx="122" cy="51" r="1.4" fill="#102142" />
      {/* Crown crest */}
      <g stroke="#164E6B" strokeWidth="1" fill="#46B8C2">
        <line x1="126" y1="44" x2="132" y2="30" />
        <line x1="129" y1="45" x2="140" y2="32" />
        <line x1="132" y1="46" x2="147" y2="38" />
        <circle cx="132" cy="30" r="2.2" />
        <circle cx="140" cy="32" r="2.4" />
        <circle cx="147" cy="38" r="2.1" />
      </g>
    </g>
  </svg>
);

/**
 * Misty watercolor Shanshui mountain silhouettes across the silk canvas.
 */
export const MistyMountains: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 600 220"
    preserveAspectRatio="none"
    className={`animate-cloud-drift pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M0 160 Q85 95 170 130 T350 98 T530 126 L600 112 L600 220 L0 220 Z"
      fill="#EAD2D8"
      fillOpacity="0.46"
    />
    <path
      d="M0 185 Q120 120 240 158 T460 132 T600 150 L600 220 L0 220 Z"
      fill="#DFC0C8"
      fillOpacity="0.34"
    />
    <path
      d="M0 202 Q160 168 320 186 T600 172 L600 220 L0 220 Z"
      fill="#F4E2E6"
      fillOpacity="0.55"
    />
  </svg>
);

/**
 * Ornate traditional Chinese Paifang ceremonial archway illustration rendered
 * in the 55% ivory / 35% pinkish red / 10% antique gold palette.
 */
export const PaifangGate: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  const roofGrad = `paifangRoof-${uid}`;
  const pillarGrad = `paifangPillar-${uid}`;
  const goldGrad = `paifangGold-${uid}`;

  return (
    <svg
      viewBox="0 0 360 225"
      className={`pointer-events-none select-none ${className}`}
      role="img"
      aria-label="Ilustrasi Gerbang Paifang Chinese"
    >
      <defs>
        <linearGradient id={roofGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--crimson, #3E6247)" />
          <stop offset="55%" stopColor="color-mix(in srgb, var(--crimson, #3E6247) 84%, black)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--crimson, #3E6247) 68%, black)" />
        </linearGradient>
        <linearGradient id={pillarGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="color-mix(in srgb, var(--crimson, #3E6247) 74%, black)" />
          <stop offset="42%" stopColor="var(--crimson, #3E6247)" />
          <stop offset="72%" stopColor="color-mix(in srgb, var(--crimson, #3E6247) 78%, white)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--crimson, #3E6247) 70%, black)" />
        </linearGradient>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E9CF8D" />
          <stop offset="50%" stopColor="var(--gold, #C99D47)" />
          <stop offset="100%" stopColor="#9C722D" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow & stepped ivory terrace */}
      <ellipse cx="180" cy="211" rx="142" ry="7" fill="var(--crimson, #B93753)" fillOpacity="0.14" />
      <rect x="44" y="202" width="272" height="8" rx="3" fill="var(--silk-ivory, #FCF8F2)" stroke={`url(#${goldGrad})`} strokeWidth="1" />
      <rect x="64" y="196" width="232" height="6" rx="2" fill="#F5E5E8" stroke={`url(#${goldGrad})`} strokeWidth="0.9" />

      {/* Outer stone pillar bases */}
      {[72, 134, 214, 276].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="182" width="18" height="14" rx="2.5" fill="var(--silk-ivory, #FCF8F2)" stroke={`url(#${goldGrad})`} strokeWidth="1.1" />
          <rect x={x - 1} y="177" width="14" height="5" rx="1" fill="#F3DFE4" stroke={`url(#${goldGrad})`} strokeWidth="0.8" />
        </g>
      ))}

      {/* Main four crimson pillars */}
      <rect x="74" y="96" width="8" height="82" fill={`url(#${pillarGrad})`} />
      <rect x="136" y="72" width="10" height="106" fill={`url(#${pillarGrad})`} />
      <rect x="216" y="72" width="10" height="106" fill={`url(#${pillarGrad})`} />
      <rect x="278" y="96" width="8" height="82" fill={`url(#${pillarGrad})`} />

      {/* Gold pillar collar bands */}
      {[104, 171].map((y) => (
        <g key={`band-${y}`} fill={`url(#${goldGrad})`}>
          <rect x="73" y={y} width="10" height="2.4" rx="0.8" />
          <rect x="135" y={y} width="12" height="2.8" rx="0.8" />
          <rect x="215" y={y} width="12" height="2.8" rx="0.8" />
          <rect x="277" y={y} width="10" height="2.4" rx="0.8" />
        </g>
      ))}

      {/* Crossbeams (lower side bays + main center beam) */}
      <rect x="66" y="102" width="76" height="8" rx="1.5" fill={`url(#${roofGrad})`} stroke={`url(#${goldGrad})`} strokeWidth="0.9" />
      <rect x="220" y="102" width="76" height="8" rx="1.5" fill={`url(#${roofGrad})`} stroke={`url(#${goldGrad})`} strokeWidth="0.9" />
      <rect x="128" y="84" width="106" height="12" rx="1.5" fill={`url(#${roofGrad})`} stroke={`url(#${goldGrad})`} strokeWidth="1" />

      {/* Decorative ivory fretwork inside side & center lintels */}
      <g fill="none" stroke="var(--silk-ivory, #FCF8F2)" strokeWidth="0.95" strokeOpacity="0.88">
        <rect x="86" y="110" width="46" height="13" rx="1" fill="var(--silk-ivory, #FCF8F2)" fillOpacity="0.9" stroke={`url(#${goldGrad})`} strokeWidth="0.9" />
        <rect x="228" y="110" width="46" height="13" rx="1" fill="var(--silk-ivory, #FCF8F2)" fillOpacity="0.9" stroke={`url(#${goldGrad})`} strokeWidth="0.9" />
        <path d="M90 116.5 H128 M232 116.5 H270" stroke="var(--gold, #C99D47)" strokeWidth="0.7" strokeDasharray="3 3" />
      </g>

      {/* Hanging miniature corner lanterns inside archway */}
      {[106, 254].map((cx) => (
        <g key={`l-${cx}`}>
          <line x1={cx} y1="123" x2={cx} y2="132" stroke={`url(#${goldGrad})`} strokeWidth="0.9" />
          <ellipse cx={cx} cy="138" rx="4.5" ry="5.5" fill="var(--crimson, #B93753)" stroke={`url(#${goldGrad})`} strokeWidth="0.8" />
          <ellipse cx={cx} cy="138" rx="2" ry="5.2" fill="none" stroke="#F4DFAC" strokeWidth="0.45" />
          <line x1={cx} y1="143.5" x2={cx} y2="150" stroke={`url(#${goldGrad})`} strokeWidth="1" strokeLinecap="round" />
        </g>
      ))}

      {/* Central ornamental bracket & Double Happiness plaque */}
      <rect x="148" y="96" width="64" height="22" rx="2" fill="var(--silk-ivory, #FCF8F2)" stroke={`url(#${goldGrad})`} strokeWidth="1.2" />
      <rect x="151" y="99" width="58" height="16" rx="1" fill="none" stroke="var(--crimson, #B93753)" strokeWidth="0.7" strokeOpacity="0.55" />
      <text
        x="180"
        y="112"
        textAnchor="middle"
        fill="var(--crimson, #B93753)"
        fontSize="13"
        fontWeight="300"
        style={{ fontFamily: "'Noto Serif SC', 'Songti SC', Georgia, serif" }}
      >
        囍
      </text>

      {/* Side curved roofs (left & right lower eaves) */}
      <path
        d="M36 92 Q50 96 66 86 Q88 73 108 72 L140 72 L140 94 Q102 92 66 96 Q47 98 34 95 Z"
        fill={`url(#${roofGrad})`}
        stroke={`url(#${goldGrad})`}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M324 92 Q310 96 294 86 Q272 73 252 72 L220 72 L220 94 Q258 92 294 96 Q313 98 326 95 Z"
        fill={`url(#${roofGrad})`}
        stroke={`url(#${goldGrad})`}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Roof rib accents on side eaves */}
      <g stroke="#F0D79A" strokeWidth="0.65" strokeOpacity="0.65" fill="none">
        <path d="M56 91 Q78 86 96 74 M78 93 Q96 86 112 73 M100 93 Q114 85 126 73" />
        <path d="M304 91 Q282 86 264 74 M282 93 Q264 86 248 73 M260 93 Q246 85 234 73" />
      </g>

      {/* Main sweeping central upper roof */}
      <path
        d="M92 52 Q114 58 134 45 Q158 29 180 28 Q202 29 226 45 Q246 58 268 52 L262 66 Q224 68 180 68 Q136 68 98 66 Z"
        fill={`url(#${roofGrad})`}
        stroke={`url(#${goldGrad})`}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Gold upturned roof ridge & central pearl finial */}
      <path
        d="M86 50 Q114 56 138 42 Q160 28 180 26 Q200 28 222 42 Q246 56 274 50"
        fill="none"
        stroke={`url(#${goldGrad})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="180" cy="20" r="4.2" fill={`url(#${goldGrad})`} />
      <path d="M174 26 Q180 18 186 26" fill="none" stroke={`url(#${goldGrad})`} strokeWidth="1.4" />
      {/* Center roof tile lines */}
      <g stroke="#F0D79A" strokeWidth="0.65" strokeOpacity="0.65" fill="none">
        <path d="M114 66 Q128 56 136 44" />
        <path d="M134 66 Q144 52 152 36" />
        <path d="M156 67 Q162 49 166 30" />
        <path d="M180 67 V28" />
        <path d="M204 67 Q198 49 194 30" />
        <path d="M226 66 Q216 52 208 36" />
        <path d="M246 66 Q232 56 224 44" />
      </g>

      {/* Delicate cloud curls hugging the gate base */}
      <g fill="none" stroke={`url(#${goldGrad})`} strokeWidth="1.1" strokeLinecap="round" opacity="0.72">
        <path d="M36 188 Q44 180 54 184 Q60 176 70 182" />
        <path d="M290 182 Q300 176 306 184 Q316 180 324 188" />
      </g>
    </svg>
  );
};

