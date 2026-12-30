import React, { useEffect, useState } from 'react';

interface ReadingRulerProps {
  enabled: boolean;
  heightPreset?: 'narrow' | 'medium' | 'wide';
}

export const ReadingRuler: React.FC<ReadingRulerProps> = ({
  enabled,
  heightPreset = 'medium',
}) => {
  const [mouseY, setMouseY] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMouseY(e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        setMouseY(e.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  // Height of the clear reading window
  const bandHeight = heightPreset === 'narrow' ? 44 : heightPreset === 'wide' ? 110 : 72;
  const currentY = mouseY !== null ? mouseY : window.innerHeight / 2;
  const topCutoff = Math.max(0, currentY - bandHeight / 2);
  const bottomCutoff = currentY + bandHeight / 2;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none select-none transition-opacity duration-150"
    >
      {/* Top Dimming Mask */}
      <div
        className="absolute left-0 right-0 top-0 bg-[#141A24]/35 backdrop-blur-[0.5px]"
        style={{ height: `${topCutoff}px` }}
      />

      {/* Focus Clear Reading Band */}
      <div
        className="absolute left-0 right-0 border-y-2 border-[#B5651D]/70 bg-[#B5651D]/5 shadow-xs"
        style={{
          top: `${topCutoff}px`,
          height: `${bandHeight}px`,
        }}
      >
        {/* Subtle left indicator */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 opacity-60">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B5651D]" />
          <span className="text-[10px] font-sans font-semibold tracking-wider uppercase text-[#B5651D]">
            Focus Guide
          </span>
        </div>
      </div>

      {/* Bottom Dimming Mask */}
      <div
        className="absolute left-0 right-0 bottom-0 bg-[#141A24]/35 backdrop-blur-[0.5px]"
        style={{ top: `${bottomCutoff}px` }}
      />
    </div>
  );
};
