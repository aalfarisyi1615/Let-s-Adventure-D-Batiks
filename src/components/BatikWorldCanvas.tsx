import React, { useEffect, useRef, useState } from 'react';
import { BatikWorldController, initBatikWorld } from '../three/batikWorld';
import { BatikArtworkId } from '../three/proceduralTextures';
import { StationId } from '../types/game';

interface BatikWorldCanvasProps {
  completedStations: Record<StationId, boolean>;
  joystickVector: { x: number; z: number };
  onNearbyStationChange: (id: StationId | null) => void;
  onStationClick: (id: StationId) => void;
  onArtworkClick?: (id: BatikArtworkId) => void;
  onWorldReady?: (ctrl: BatikWorldController) => void;
  modalOpen: boolean;
}

export const BatikWorldCanvas: React.FC<BatikWorldCanvasProps> = ({
  completedStations,
  joystickVector,
  onNearbyStationChange,
  onStationClick,
  onArtworkClick,
  onWorldReady,
  modalOpen,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<BatikWorldController | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const callbacksRef = useRef({ onNearbyStationChange, onStationClick, onArtworkClick, onWorldReady });
  callbacksRef.current = { onNearbyStationChange, onStationClick, onArtworkClick, onWorldReady };

  const nearbyRef = useRef<StationId | null>(null);
  const modalOpenRef = useRef(modalOpen);
  modalOpenRef.current = modalOpen;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const ctrl = initBatikWorld(container, {
      onNearbyStationChange: (id) => {
        nearbyRef.current = id;
        callbacksRef.current.onNearbyStationChange(id);
      },
    });
    controllerRef.current = ctrl;
    callbacksRef.current.onWorldReady?.(ctrl);

    const canvas = container.querySelector('canvas');
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    canvas?.addEventListener('webglcontextlost', onLost);
    canvas?.addEventListener('webglcontextrestored', onRestored);

    let lastMoveCheck = 0;
    const handlePointerMove = (ev: PointerEvent) => {
      if (modalOpenRef.current || !canvas) return;
      const now = performance.now();
      if (now - lastMoveCheck < 70) return;
      lastMoveCheck = now;

      const rect = canvas.getBoundingClientRect();
      const ndcX = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      const hit = ctrl.raycastTargetClick(ndcX, ndcY);
      ctrl.setHoveredStation(hit.stationId || null);
      canvas.style.cursor = hit.stationId || hit.artworkId ? 'pointer' : 'default';
    };

    const handlePointerDown = (ev: PointerEvent) => {
      if (modalOpenRef.current || !canvas) return;
      if (ev.target !== canvas) return;

      const rect = canvas.getBoundingClientRect();
      const ndcX = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      const hit = ctrl.raycastTargetClick(ndcX, ndcY);
      if (hit.stationId) {
        if (nearbyRef.current === hit.stationId) {
          callbacksRef.current.onStationClick(hit.stationId);
        } else {
          ctrl.teleportNearStation(hit.stationId);
        }
      } else if (hit.artworkId) {
        callbacksRef.current.onArtworkClick?.(hit.artworkId);
      } else if (hit.groundPoint) {
        ctrl.setTargetPosition(hit.groundPoint);
      }
    };

    const handleInteractKey = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return;
      if ((e.code === 'KeyE' || e.code === 'Space') && nearbyRef.current) {
        e.preventDefault();
        callbacksRef.current.onStationClick(nearbyRef.current);
      }
    };

    canvas?.addEventListener('pointermove', handlePointerMove);
    canvas?.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleInteractKey);

    return () => {
      canvas?.removeEventListener('pointermove', handlePointerMove);
      canvas?.removeEventListener('pointerdown', handlePointerDown);
      canvas?.removeEventListener('webglcontextlost', onLost);
      canvas?.removeEventListener('webglcontextrestored', onRestored);
      window.removeEventListener('keydown', handleInteractKey);
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Sync completion visual markers
  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    (['gerbang', 'taman', 'sanggar', 'galeri', 'studio'] as StationId[]).forEach((id) => {
      ctrl.markStationCompleted(id, Boolean(completedStations[id]));
    });
  }, [completedStations]);

  // Sync virtual joystick vector
  useEffect(() => {
    controllerRef.current?.setActiveInputVector(joystickVector.x, joystickVector.z);
  }, [joystickVector]);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF5EB] text-[#1E1915] p-6 text-center z-20">
          <p className="font-display text-xl font-bold mb-2">Tampilan 3D Dijeda</p>
          <p className="text-sm text-[#5A4634] max-w-md">
            Konteks grafis WebGL sedang memulihkan diri. Kamu tetap dapat mengakses Pos Misi atau Studio Pola melalui menu di bawah.
          </p>
        </div>
      )}
    </div>
  );
};
