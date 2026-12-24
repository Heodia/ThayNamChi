import { useEffect, useRef, useState } from 'react';
import { playMysticSelect } from '../utils/mysticSound';

interface SmokeBurst {
  id: number;
  x: number;
  y: number;
  driftX: number;
  scale: number;
}

interface MysticSmokeOverlayProps {
  soundEnabled: boolean;
}

/**
 * Hiệu ứng khói trầm bốc nhẹ tại vị trí người dùng chọn/nhấn, kèm âm thanh chuông dịu.
 * Chỉ dùng transform & opacity để mượt 60fps và không chặn thao tác (pointer-events-none).
 */
export function MysticSmokeOverlay({ soundEnabled }: MysticSmokeOverlayProps) {
  const [bursts, setBursts] = useState<SmokeBurst[]>([]);
  const nextIdRef = useRef(1);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest(
        'button, a, select, input[type="checkbox"], input[type="radio"], [role="tab"], [data-mystic-interactive="true"], article.cursor-pointer'
      );
      if (!interactive) return;

      if (soundEnabledRef.current && !interactive.hasAttribute('data-silent-click')) {
        playMysticSelect();
      }

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const id = nextIdRef.current++;
      const driftX = (Math.random() - 0.5) * 26;
      const scale = 0.9 + Math.random() * 0.25;

      setBursts((prev) => [...prev.slice(-7), { id, x: e.clientX, y: e.clientY, driftX, scale }]);

      window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, 1150);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  if (bursts.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[70] overflow-hidden" aria-hidden="true">
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="fixed"
          style={{
            left: `${burst.x}px`,
            top: `${burst.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {/* Main rising translucent incense wisp */}
          <span
            className="mystic-smoke-puff block w-12 h-12 rounded-full"
            style={
              {
                '--drift-x': `${burst.driftX}px`,
                '--smoke-scale': burst.scale,
                background:
                  'radial-gradient(circle, rgba(235, 220, 192, 0.42) 0%, rgba(212, 164, 76, 0.16) 45%, rgba(212, 164, 76, 0) 75%)',
                filter: 'blur(6px)',
              } as React.CSSProperties
            }
          />
          {/* Secondary trailing curl */}
          <span
            className="mystic-smoke-puff-secondary block w-9 h-9 rounded-full -mt-10 ml-2"
            style={
              {
                '--drift-x': `${-burst.driftX * 0.85}px`,
                background:
                  'radial-gradient(circle, rgba(245, 232, 206, 0.36) 0%, rgba(196, 178, 148, 0.12) 52%, transparent 78%)',
                filter: 'blur(5px)',
              } as React.CSSProperties
            }
          />
          {/* Tiny warm golden incense spark */}
          <span
            className="mystic-ember block w-1.5 h-1.5 rounded-full -mt-7 ml-5"
            style={
              {
                '--drift-x': `${burst.driftX * 0.6}px`,
                background: '#F5D68E',
                boxShadow: '0 0 8px rgba(245, 214, 142, 0.85)',
              } as React.CSSProperties
            }
          />
        </div>
      ))}
    </div>
  );
}
