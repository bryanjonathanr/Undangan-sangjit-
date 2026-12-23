import React, { useMemo } from 'react';

export interface BloomBurst {
  id: number;
  x: number;
  y: number;
}

interface FloatingAtmosphereProps {
  bursts: BloomBurst[];
  showAmbient?: boolean;
}

/**
 * Continuous falling plum/cherry petals, rising gold dust sparkles,
 * and interactive tap-to-bloom bursts.
 */
export const FloatingAtmosphere: React.FC<FloatingAtmosphereProps> = ({
  bursts,
  showAmbient = true,
}) => {
  const petals = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 4) % 98}%`,
        size: 8 + (i % 4) * 3.5,
        delay: `${-(i * 1.45) % 14}s`,
        duration: `${11 + (i % 5) * 2.6}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (28 + (i % 4) * 16)}px`,
        opacity: 0.48 + (i % 3) * 0.16,
        color:
          i % 3 === 0
            ? 'linear-gradient(135deg, #FDE4EA 0%, #E989A1 100%)'
            : i % 3 === 1
              ? 'linear-gradient(135deg, #F8CDD8 0%, #C93D57 100%)'
              : 'linear-gradient(135deg, #FFF2EA 0%, #F1A4B4 100%)',
      })),
    []
  );

  const motes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${(i * 23 + 7) % 94}%`,
        bottom: `${(i * 17) % 85}%`,
        size: 3 + (i % 3) * 1.6,
        delay: `${-(i * 0.9) % 8}s`,
        duration: `${6.5 + (i % 4) * 1.8}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 3) * 10)}px`,
      })),
    []
  );

  return (
    <>
      {/* Continuous ambient falling petals & champagne gold motes */}
      {showAmbient && (
      <div
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden"
        aria-hidden="true"
      >
        {petals.map((petal) => (
          <span
            key={petal.id}
            style={
              {
                position: 'absolute',
                top: '-40px',
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size * 0.68}px`,
                borderRadius: '70% 10% 70% 10%',
                background: petal.color,
                boxShadow: '0 2px 6px rgba(143, 22, 29, 0.12)',
                animation: `petal-fall ${petal.duration} linear infinite`,
                animationDelay: petal.delay,
                '--petal-drift': petal.drift,
                '--petal-opacity': petal.opacity,
              } as React.CSSProperties
            }
          />
        ))}

        {motes.map((mote) => (
          <span
            key={mote.id}
            style={
              {
                position: 'absolute',
                left: mote.left,
                bottom: mote.bottom,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                borderRadius: '9999px',
                background:
                  'radial-gradient(circle, #FFF5D2 0%, #D9AE57 60%, transparent 100%)',
                boxShadow: '0 0 8px rgba(231, 203, 139, 0.85)',
                animation: `mote-rise ${mote.duration} ease-in-out infinite`,
                animationDelay: mote.delay,
                '--mote-drift': mote.drift,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      )}

      {/* Tap-to-bloom bursts */}
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
        {bursts.map((burst) => (
          <div key={burst.id} style={{ position: 'fixed', left: burst.x, top: burst.y }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => {
              const dist = 34 + (idx % 2) * 18;
              const rad = (angle * Math.PI) / 180;
              const bx = Math.cos(rad) * dist;
              const by = Math.sin(rad) * dist;
              const isGold = idx % 2 === 1;
              return (
                <span
                  key={angle}
                  style={
                    {
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      width: isGold ? '6px' : '11px',
                      height: isGold ? '6px' : '7px',
                      borderRadius: isGold ? '9999px' : '70% 10% 70% 10%',
                      background: isGold
                        ? 'radial-gradient(circle, #FFF3C4, #C69749)'
                        : 'linear-gradient(135deg, #FCE0E8, #C93D57)',
                      boxShadow: isGold ? '0 0 8px rgba(231,203,139,0.9)' : 'none',
                      animation: 'tap-bloom 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                      '--bx': `${bx}px`,
                      '--by': `${by}px`,
                      '--br': `${angle + 90}deg`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};
