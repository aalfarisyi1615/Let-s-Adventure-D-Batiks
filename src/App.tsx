import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Gamepad2,
  MapPin,
  Palette,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BatikWorldCanvas } from './components/BatikWorldCanvas';
import { MissionModal } from './components/MissionModal';
import { PatternStudioModal } from './components/PatternStudioModal';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { VirtualJoystick } from './components/VirtualJoystick';
import { STATION_ORDER, STATIONS } from './data/batikCurriculum';
import { BatikWorldController } from './three/batikWorld';
import { BatikArtworkId, GALLERY_ARTWORKS } from './three/proceduralTextures';
import { SavedDesign, StationId } from './types/game';
import { soundEngine } from './utils/sound';

const SAVED_DESIGNS_STORAGE_KEY = 'dbatiks_saved_designs_v1';

function loadSavedDesigns(): SavedDesign[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_DESIGNS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedDesign[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const worldCtrlRef = useRef<BatikWorldController | null>(null);

  const [nearbyStation, setNearbyStation] = useState<StationId | null>(null);
  const [activeMission, setActiveMission] = useState<StationId | null>(null);
  const [inspectedArtwork, setInspectedArtwork] = useState<BatikArtworkId | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() => loadSavedDesigns());

  const [completedStations, setCompletedStations] = useState<Record<StationId, boolean>>(() => ({
    gerbang: false,
    taman: false,
    sanggar: false,
    galeri: false,
    studio: loadSavedDesigns().length > 0,
  }));
  const [stationScores, setStationScores] = useState<Record<StationId, number>>({
    gerbang: 0,
    taman: 0,
    sanggar: 0,
    galeri: 0,
    studio: 0,
  });
  const [studioBonusAwarded, setStudioBonusAwarded] = useState(() => loadSavedDesigns().length > 0);

  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showJoystick, setShowJoystick] = useState<boolean>(false);
  const [joystickVector, setJoystickVector] = useState<{ x: number; z: number }>({ x: 0, z: 0 });
  const [bannerHintDismissed, setBannerHintDismissed] = useState(false);

  // Auto-enable virtual joystick on coarse pointer / narrow screens
  useEffect(() => {
    const isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);
    if (isTouchDevice) {
      setShowJoystick(true);
    }
  }, []);

  const completedCount = STATION_ORDER.filter((id) => completedStations[id]).length;
  const totalScore =
    Object.values(stationScores).reduce((sum, s) => sum + s, 0) + (studioBonusAwarded ? 50 : 0);

  const handleToggleMute = () => {
    const next = !muted;
    soundEngine.muted = next;
    setMuted(next);
    if (!next) soundEngine.playClick();
  };

  const handleCompleteStation = useCallback((id: StationId, earnedPoints: number) => {
    setCompletedStations((prev) => ({ ...prev, [id]: true }));
    setStationScores((prev) => ({
      ...prev,
      [id]: Math.max(prev[id], earnedPoints),
    }));
  }, []);

  const handleJumpToStation = (id: StationId) => {
    soundEngine.playClick();
    worldCtrlRef.current?.teleportNearStation(id);
  };

  const handleNavigateNextStation = (nextId: StationId) => {
    setActiveMission(null);
    worldCtrlRef.current?.teleportNearStation(nextId);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_DESIGNS_STORAGE_KEY, JSON.stringify(savedDesigns));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [savedDesigns]);

  const handlePatternMilestone = useCallback(() => {
    setStudioBonusAwarded(true);
    setCompletedStations((prev) => ({ ...prev, studio: true }));
  }, []);

  const handleSaveDesign = useCallback((design: SavedDesign) => {
    setSavedDesigns((prev) => [design, ...prev]);
    setStudioBonusAwarded(true);
    setCompletedStations((prev) => ({ ...prev, studio: true }));
    worldCtrlRef.current?.updateStudioEaselTexture(design.thumbnailDataUrl);
  }, []);

  const handleDeleteDesign = useCallback((id: string) => {
    setSavedDesigns((prev) => {
      const next = prev.filter((item) => item.id !== id);
      worldCtrlRef.current?.updateStudioEaselTexture(next[0]?.thumbnailDataUrl);
      return next;
    });
  }, []);

  const openStationActivity = useCallback((id: StationId) => {
    setInspectedArtwork(null);
    if (id === 'studio') {
      setActiveMission(null);
      setStudioOpen(true);
    } else {
      setStudioOpen(false);
      setActiveMission(id);
    }
  }, []);

  const modalOpen = Boolean(activeMission || studioOpen || guideOpen);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#2A221C] text-[#1E1915] select-none">
      {/* 3D RPG Game World Viewport */}
      <BatikWorldCanvas
        completedStations={completedStations}
        joystickVector={joystickVector}
        onNearbyStationChange={setNearbyStation}
        onStationClick={(id) => {
          soundEngine.playClick();
          openStationActivity(id);
        }}
        onArtworkClick={(artId) => {
          soundEngine.playClick();
          setInspectedArtwork(artId);
        }}
        onWorldReady={(ctrl) => {
          worldCtrlRef.current = ctrl;
          if (savedDesigns[0]?.thumbnailDataUrl) {
            ctrl.updateStudioEaselTexture(savedDesigns[0].thumbnailDataUrl);
          }
        }}
        modalOpen={modalOpen}
      />

      {/* Top Navigation Bar (Strict 3-Zone Contract, Zero backdrop-filter over WebGL) */}
      <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-3 bg-[#FAF5EB]/95 border-b border-[#7A4928]/25 shadow-sm">
        {/* Zone 1: Single-element Brand Wordmark */}
        <div className="font-display text-base sm:text-lg font-bold tracking-tight text-[#1E1915] whitespace-nowrap shrink-0">
          Let&apos;s Adventure D&apos;Batiks
        </div>

        {/* Zone 2: Clean single-line text nav links & unboxed tabular progress */}
        <nav className="hidden md:flex items-center gap-6 text-xs sm:text-sm font-medium text-[#5A4634]">
          <span className="font-mono-num text-[#1E1915] whitespace-nowrap shrink-0">
            Skor: {totalScore}
            <span className="mx-2 text-[#7A4928]/40" aria-hidden="true">
              ·
            </span>
            Pos: {completedCount}/{STATION_ORDER.length}
          </span>
          <button
            onClick={() => {
              soundEngine.playClick();
              setGuideOpen(true);
            }}
            className="hover:text-[#1E1915] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Panduan Guru
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setShowJoystick((v) => !v);
            }}
            className="hover:text-[#1E1915] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            {showJoystick ? 'Sembunyikan Joystick' : 'Joystick Layar'}
          </button>
          <button
            onClick={handleToggleMute}
            className="hover:text-[#1E1915] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {muted ? 'Suara Mati' : 'Suara Aktif'}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              soundEngine.playClick();
              setGuideOpen(true);
            }}
            aria-label="Buka Panduan Guru"
            className="md:hidden p-2 rounded-lg bg-[#EDE3D0] text-[#5A4634]"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            onClick={handleToggleMute}
            aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
            className="md:hidden p-2 rounded-lg bg-[#EDE3D0] text-[#5A4634]"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setStudioOpen(true);
            }}
            className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#FAF5EB] bg-[#1E3A5F] rounded-lg hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Palette className="w-3.5 h-3.5 text-[#F3E7CE]" />
            Studio Pola
          </button>
        </div>
      </header>

      {/* Brief Floating Orientation Bar (only until dismissed, unobtrusive at top-center below header) */}
      {!bannerHintDismissed && !modalOpen && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-10 max-w-[92vw] flex items-center gap-3 px-4 py-2 rounded-xl bg-[#FAF5EB]/95 border border-[#7A4928]/25 shadow-sm text-xs text-[#4A3B2C]">
          <Compass className="w-4 h-4 text-[#7A4928] shrink-0" />
          <span>
            Jelajahi ruang pameran batik dengan <strong>WASD / Panah</strong>, klik <strong>lukisan pameran</strong> untuk melihat jenis polanya, atau kunjungi 4 Pos Misi &amp; <strong>Pos 5 Studio Desain</strong>.
          </span>
          <button
            onClick={() => setBannerHintDismissed(true)}
            className="font-semibold text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0"
          >
            Mengerti
          </button>
        </div>
      )}

      {/* Subtle Curator Plaque Card when inspecting an exhibited Batik artwork */}
      {inspectedArtwork && !modalOpen && (
        <div className="fixed top-28 right-4 z-20 w-72 sm:w-80 p-4 rounded-xl bg-[#FAF5EB]/95 border-2 border-[#C58F2B] shadow-xl text-left">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold text-[#7A4928]">
                {GALLERY_ARTWORKS[inspectedArtwork].categoryLabel}
              </div>
              <h3 className="font-display text-base font-bold text-[#1E1915] mt-0.5">
                {GALLERY_ARTWORKS[inspectedArtwork].title}
              </h3>
            </div>
            <button
              onClick={() => setInspectedArtwork(null)}
              aria-label="Tutup info karya"
              className="p-1 rounded-md text-[#5A4634] hover:bg-[#7A4928]/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] font-semibold text-[#1E3A5F] mt-1.5">
            {GALLERY_ARTWORKS[inspectedArtwork].patternType}
          </p>
          <p className="text-xs text-[#4A3B2C] mt-1 leading-relaxed">
            {GALLERY_ARTWORKS[inspectedArtwork].description}
          </p>
        </div>
      )}

      {/* Contextual Proximity Prompt when Avatar is near a Pos */}
      {nearbyStation && !modalOpen && (
        <div className="fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#1E3A5F] text-[#FAF5EB] border-2 border-[#C58F2B] shadow-lg">
          <MapPin className="w-4 h-4 text-[#C58F2B] shrink-0" />
          <div className="text-left">
            <div className="text-[11px] text-[#F3E7CE]/80">
              Pos {STATIONS[nearbyStation].order} · {STATIONS[nearbyStation].subtitle}
            </div>
            <div className="text-xs sm:text-sm font-bold whitespace-nowrap">
              {STATIONS[nearbyStation].name}
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              openStationActivity(nearbyStation);
            }}
            className="ml-2 px-3.5 py-1.5 rounded-lg bg-[#C58F2B] text-[#1E1915] text-xs font-bold hover:bg-[#D5A03A] transition-colors whitespace-nowrap shrink-0"
          >
            {nearbyStation === 'studio' ? 'Buka Studio (E)' : 'Masuk Pos (E)'}
          </button>
        </div>
      )}

      {/* Mobile / Touch Virtual Joystick (Bottom-Left) */}
      {showJoystick && !modalOpen && (
        <div className="fixed bottom-20 sm:bottom-24 left-4 z-20">
          <VirtualJoystick onVectorChange={setJoystickVector} />
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock (Quest Tracker & Quick Pos Jump) */}
      <div
        className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[94vw] max-w-4xl transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center">
          <button
            onClick={() => {
              soundEngine.playClick();
              setDockCollapsed((v) => !v);
            }}
            className="px-3.5 py-1 rounded-t-lg bg-[#FAF5EB]/95 border border-b-0 border-[#7A4928]/30 text-[11px] font-semibold text-[#5A4634] flex items-center gap-1 hover:text-[#1E1915]"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Tampilkan Peta Misi ({completedCount}/{STATION_ORDER.length})
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                Sembunyikan Panel
              </>
            )}
          </button>
        </div>

        <div className="bg-[#FAF5EB]/95 border border-[#7A4928]/30 rounded-xl shadow-lg px-3 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          {/* Quest Progress Buttons for all 5 Stations */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 w-full">
            {STATION_ORDER.map((id) => {
              const st = STATIONS[id];
              const done = completedStations[id];
              const isNear = nearbyStation === id;
              return (
                <button
                  key={id}
                  onClick={() => handleJumpToStation(id)}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-1.5 ${
                    isNear
                      ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#FAF5EB]'
                      : done
                      ? 'bg-[#E3F2E8] border-[#2D7A4D]/40 text-[#1C4D31] hover:bg-[#D5ECDD]'
                      : 'bg-[#F2E9D8] border-[#7A4928]/20 text-[#1E1915] hover:bg-[#E8DBC2]'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`text-[10px] font-medium truncate ${
                        isNear ? 'text-[#F3E7CE]/80' : 'text-[#6E5640]'
                      }`}
                    >
                      Pos {st.order}
                    </div>
                    <div className="text-xs font-semibold truncate">{st.name}</div>
                  </div>
                  {done && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex md:hidden items-center justify-between w-full text-[11px] font-mono-num text-[#5A4634] pt-1 border-t border-[#7A4928]/15">
            <span>Skor: {totalScore}</span>
            <span>Misi Selesai: {completedCount}/{STATION_ORDER.length}</span>
            <button
              onClick={() => setShowJoystick((v) => !v)}
              className="font-sans font-semibold text-[#1E3A5F]"
            >
              {showJoystick ? 'Sembunyikan Joystick' : 'Tampilkan Joystick'}
            </button>
          </div>
        </div>
      </div>

      {/* Mission Learning & Activity Modal */}
      {activeMission && (
        <MissionModal
          stationId={activeMission}
          isCompleted={completedStations[activeMission]}
          totalScore={totalScore}
          completedCount={completedCount}
          studioCreated={studioBonusAwarded}
          onClose={() => setActiveMission(null)}
          onCompleteStation={handleCompleteStation}
          onOpenStudio={() => {
            setActiveMission(null);
            setStudioOpen(true);
          }}
          onNavigateNextStation={handleNavigateNextStation}
        />
      )}

      {/* Studio Eksplorasi & Simpan Desain Modal (Pos 5) */}
      {studioOpen && (
        <PatternStudioModal
          savedDesigns={savedDesigns}
          onSaveDesign={handleSaveDesign}
          onDeleteDesign={handleDeleteDesign}
          onClose={() => setStudioOpen(false)}
          onPatternSavedOrBuilt={handlePatternMilestone}
        />
      )}

      {/* Panduan Guru Modal */}
      {guideOpen && <TeacherGuideModal onClose={() => setGuideOpen(false)} />}
    </div>
  );
}
