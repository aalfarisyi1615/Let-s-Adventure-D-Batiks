import React, { useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';

interface VirtualJoystickProps {
  onVectorChange: (vec: { x: number; z: number }) => void;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onVectorChange }) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointer = useRef<number | null>(null);
  const maxRadius = 32;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onVectorChange({
      x: dx / maxRadius,
      z: dy / maxRadius,
    });
  };

  const resetStick = () => {
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    onVectorChange({ x: 0, z: 0 });
  };

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Touch Analog Joystick */}
      <div
        ref={padRef}
        role="application"
        aria-label="Kontrol Arah Sentuh"
        onPointerDown={(e) => {
          e.stopPropagation();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          activePointer.current = e.pointerId;
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointer.current !== e.pointerId) return;
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        className="relative w-24 h-24 rounded-full bg-[#FAF5EB]/95 border-2 border-[#7A4928]/45 shadow-md touch-none flex items-center justify-center"
      >
        <ChevronUp className="w-3.5 h-3.5 text-[#7A4928]/45 absolute top-1.5" />
        <ChevronDown className="w-3.5 h-3.5 text-[#7A4928]/45 absolute bottom-1.5" />
        <ChevronLeft className="w-3.5 h-3.5 text-[#7A4928]/45 absolute left-1.5" />
        <ChevronRight className="w-3.5 h-3.5 text-[#7A4928]/45 absolute right-1.5" />
        <div
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
          className="w-10 h-10 rounded-full bg-[#7A4928] border-2 border-[#F3E7CE] shadow-sm pointer-events-none transition-transform duration-75"
        />
      </div>
    </div>
  );
};
