import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  Circle,
  Diamond,
  Download,
  Eye,
  EyeOff,
  Flower2,
  FolderOpen,
  Grid3X3,
  Paintbrush,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Square,
  Trash2,
  Triangle,
  Undo2,
  Waves,
  X,
} from 'lucide-react';
import { BATIK_PALETTE } from '../data/batikCurriculum';
import {
  FillStyleMode,
  GeometricShapeType,
  PlacedShape,
  SavedDesign,
  SymmetryMode,
} from '../types/game';
import { soundEngine } from '../utils/sound';

interface PatternStudioModalProps {
  savedDesigns: SavedDesign[];
  onSaveDesign: (design: SavedDesign) => void;
  onDeleteDesign: (id: string) => void;
  onClose: () => void;
  onPatternSavedOrBuilt: () => void;
}

const CANVAS_REF_SIZE = 600;

const SHAPE_OPTIONS: { id: GeometricShapeType; label: string; icon: React.ReactNode }[] = [
  { id: 'lingkaran', label: 'Lingkaran', icon: <Circle className="w-4 h-4" /> },
  { id: 'persegi', label: 'Persegi', icon: <Square className="w-4 h-4" /> },
  { id: 'segitiga', label: 'Segitiga', icon: <Triangle className="w-4 h-4" /> },
  { id: 'belah_ketupat', label: 'Belah Ketupat', icon: <Diamond className="w-4 h-4" /> },
  { id: 'garis_lengkung', label: 'Garis Lengkung', icon: <Waves className="w-4 h-4" /> },
  { id: 'kelopak_flora', label: 'Kelopak Flora', icon: <Flower2 className="w-4 h-4" /> },
  { id: 'sulur_organis', label: 'Sulur Organis', icon: <Paintbrush className="w-4 h-4" /> },
  { id: 'isen_titik', label: 'Isen Titik', icon: <Sparkles className="w-4 h-4" /> },
];

const SYMMETRY_OPTIONS: { id: SymmetryMode; label: string; desc: string }[] = [
  { id: 'tunggal', label: 'Tunggal', desc: '1 bentuk bebas' },
  { id: 'cermin', label: 'Cermin 4-Arah', desc: 'Simetri kiri-kanan-atas-bawah' },
  { id: 'kisi', label: 'Kisi 3×3', desc: 'Pengulangan berjajar rapi' },
  { id: 'radial', label: 'Memusat (Radial)', desc: 'Putaran 8-arah mengelilingi pusat' },
];

const BG_OPTIONS = [
  { id: '#F5EBD6', label: 'Krem Gading' },
  { id: '#1E3A5F', label: 'Nila Indigo' },
  { id: '#5A341B', label: 'Sogan Tua' },
];

function drawSinglePrimitive(
  ctx: CanvasRenderingContext2D,
  shape: GeometricShapeType,
  cx: number,
  cy: number,
  size: number,
  rotRad: number,
  color: string,
  fillStyle: FillStyleMode,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.085);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const r = size / 2;

  const tracePath = (scale = 1) => {
    const sr = r * scale;
    ctx.beginPath();
    if (shape === 'lingkaran') {
      ctx.arc(0, 0, sr, 0, Math.PI * 2);
    } else if (shape === 'persegi') {
      ctx.rect(-sr, -sr, sr * 2, sr * 2);
    } else if (shape === 'segitiga') {
      ctx.moveTo(0, -sr);
      ctx.lineTo(sr * 0.92, sr * 0.8);
      ctx.lineTo(-sr * 0.92, sr * 0.8);
      ctx.closePath();
    } else if (shape === 'belah_ketupat') {
      ctx.moveTo(0, -sr);
      ctx.lineTo(sr * 0.72, 0);
      ctx.lineTo(0, sr);
      ctx.lineTo(-sr * 0.72, 0);
      ctx.closePath();
    } else if (shape === 'garis_lengkung') {
      ctx.moveTo(-sr, sr * 0.25);
      ctx.bezierCurveTo(-sr * 0.35, -sr * 0.85, sr * 0.35, sr * 0.85, sr, -sr * 0.25);
    } else if (shape === 'kelopak_flora') {
      ctx.moveTo(0, sr);
      ctx.bezierCurveTo(-sr * 0.85, sr * 0.25, -sr * 0.65, -sr * 0.75, 0, -sr);
      ctx.bezierCurveTo(sr * 0.65, -sr * 0.75, sr * 0.85, sr * 0.25, 0, sr);
      ctx.closePath();
    } else if (shape === 'sulur_organis') {
      ctx.moveTo(-sr, sr * 0.6);
      ctx.bezierCurveTo(-sr * 0.4, -sr * 0.9, sr * 0.45, -sr * 0.9, sr * 0.75, -sr * 0.15);
      ctx.arc(sr * 0.45, 0, sr * 0.32, -0.3, Math.PI * 1.35);
    }
  };

  if (shape === 'isen_titik') {
    const dotR = Math.max(2, size * 0.09);
    const offsets: [number, number][] = [
      [0, 0],
      [-r * 0.48, -r * 0.48],
      [r * 0.48, -r * 0.48],
      [-r * 0.48, r * 0.48],
      [r * 0.48, r * 0.48],
    ];
    offsets.forEach(([ox, oy]) => {
      ctx.beginPath();
      ctx.arc(ox, oy, dotR, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (shape === 'garis_lengkung' || shape === 'sulur_organis') {
    tracePath(1);
    ctx.stroke();
    if (fillStyle === 'double') {
      ctx.save();
      ctx.translate(0, size * 0.16);
      ctx.lineWidth = Math.max(1.5, size * 0.045);
      tracePath(0.84);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    tracePath(1);
    if (fillStyle === 'solid') {
      ctx.fill();
    } else if (fillStyle === 'outline') {
      ctx.stroke();
    } else {
      ctx.stroke();
      tracePath(0.55);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPlacedWithSymmetry(
  ctx: CanvasRenderingContext2D,
  item: PlacedShape,
  w: number,
  h: number,
  alpha = 1
) {
  const px = item.x * w;
  const py = item.y * h;
  const scaleFactor = w / CANVAS_REF_SIZE;
  const size = item.size * scaleFactor;
  const rotRad = (item.rotation * Math.PI) / 180;

  if (item.symmetry === 'tunggal') {
    drawSinglePrimitive(ctx, item.shape, px, py, size, rotRad, item.color, item.fillStyle, alpha);
  } else if (item.symmetry === 'cermin') {
    const coords: [number, number, number][] = [
      [px, py, rotRad],
      [w - px, py, -rotRad],
      [px, h - py, Math.PI - rotRad],
      [w - px, h - py, Math.PI + rotRad],
    ];
    coords.forEach(([cx, cy, r]) => {
      drawSinglePrimitive(ctx, item.shape, cx, cy, size, r, item.color, item.fillStyle, alpha);
    });
  } else if (item.symmetry === 'kisi') {
    const cellW = w / 3;
    const cellH = h / 3;
    const localX = ((px % cellW) + cellW) % cellW;
    const localY = ((py % cellH) + cellH) % cellH;
    for (let gx = 0; gx < 3; gx++) {
      for (let gy = 0; gy < 3; gy++) {
        drawSinglePrimitive(
          ctx,
          item.shape,
          gx * cellW + localX,
          gy * cellH + localY,
          size * 0.72,
          rotRad,
          item.color,
          item.fillStyle,
          alpha
        );
      }
    }
  } else if (item.symmetry === 'radial') {
    const cx = w / 2;
    const cy = h / 2;
    const dx = px - cx;
    const dy = py - cy;
    const radius = Math.hypot(dx, dy);
    const baseAngle = Math.atan2(dy, dx);
    const sectors = 8;
    for (let i = 0; i < sectors; i++) {
      const a = baseAngle + (i * Math.PI * 2) / sectors;
      const sx = cx + Math.cos(a) * radius;
      const sy = cy + Math.sin(a) * radius;
      drawSinglePrimitive(
        ctx,
        item.shape,
        sx,
        sy,
        size * 0.85,
        rotRad + a + Math.PI / 2,
        item.color,
        item.fillStyle,
        alpha
      );
    }
  }
}

function renderPatternSceneToCtx(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgColor: string,
  items: PlacedShape[]
) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = bgColor === '#F5EBD6' ? 'rgba(110,63,32,0.035)' : 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let i = 0; i < w; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, h);
    ctx.stroke();
  }
  ctx.restore();

  items.forEach((item) => {
    drawPlacedWithSymmetry(ctx, item, w, h, 1);
  });
}

function exportDesignAsPng(design: {
  title: string;
  studentName: string;
  bgColor: string;
  items: PlacedShape[];
}) {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = 900;
  exportCanvas.height = 1000;
  const ctx = exportCanvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FAF5EB';
  ctx.fillRect(0, 0, 900, 1000);
  ctx.strokeStyle = '#7A4928';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 860, 960);

  ctx.save();
  ctx.translate(40, 40);
  const temp = document.createElement('canvas');
  temp.width = 820;
  temp.height = 820;
  const tCtx = temp.getContext('2d')!;
  renderPatternSceneToCtx(tCtx, 820, 820, design.bgColor, design.items);
  ctx.drawImage(temp, 0, 0);
  ctx.strokeStyle = '#C58F2B';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 820, 820);
  ctx.restore();

  ctx.fillStyle = '#1E1915';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(design.title.trim() || 'Pola Ragam Hias Nusantara', 44, 906);

  ctx.fillStyle = '#5A4634';
  ctx.font = '18px sans-serif';
  const authorLabel = design.studentName.trim() ? `Karya: ${design.studentName.trim()} · ` : '';
  ctx.fillText(`${authorLabel}Pos 5 Studio Desain — Let's Adventure D'Batiks`, 44, 940);

  const url = exportCanvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `pola-batik-${(design.studentName || 'siswa').toLowerCase().replace(/\s+/g, '-')}.png`;
  a.click();
}

export const PatternStudioModal: React.FC<PatternStudioModalProps> = ({
  savedDesigns,
  onSaveDesign,
  onDeleteDesign,
  onClose,
  onPatternSavedOrBuilt,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<'kanvas' | 'galeri'>('kanvas');

  const [selectedShape, setSelectedShape] = useState<GeometricShapeType>('belah_ketupat');
  const [selectedColor, setSelectedColor] = useState<string>(BATIK_PALETTE[0].hex);
  const [size, setSize] = useState<number>(48);
  const [rotation, setRotation] = useState<number>(0);
  const [fillStyle, setFillStyle] = useState<FillStyleMode>('double');
  const [symmetry, setSymmetry] = useState<SymmetryMode>('radial');
  const [bgColor, setBgColor] = useState<string>(BG_OPTIONS[0].id);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [studentName, setStudentName] = useState<string>('');
  const [patternTitle, setPatternTitle] = useState<string>('Pola Desain Batikkuku');

  const [history, setHistory] = useState<PlacedShape[][]>([[]]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);
  const [hoverNorm, setHoverNorm] = useState<{ x: number; y: number } | null>(null);
  const [milestoneAwarded, setMilestoneAwarded] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const currentItems = history[historyIdx] || [];

  const renderCanvas = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      includeGuides: boolean,
      previewPos: { x: number; y: number } | null
    ) => {
      renderPatternSceneToCtx(ctx, w, h, bgColor, currentItems);

      if (includeGuides) {
        ctx.save();
        ctx.strokeStyle = bgColor === '#F5EBD6' ? 'rgba(30,58,95,0.22)' : 'rgba(243,231,206,0.22)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 5]);
        if (symmetry === 'cermin') {
          ctx.beginPath();
          ctx.moveTo(w / 2, 0);
          ctx.lineTo(w / 2, h);
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();
        } else if (symmetry === 'kisi') {
          for (let i = 1; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo((w / 3) * i, 0);
            ctx.lineTo((w / 3) * i, h);
            ctx.moveTo(0, (h / 3) * i);
            ctx.lineTo(w, (h / 3) * i);
            ctx.stroke();
          }
        } else if (symmetry === 'radial') {
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(w / 2 - Math.cos(a) * w, h / 2 - Math.sin(a) * h);
            ctx.lineTo(w / 2 + Math.cos(a) * w, h / 2 + Math.sin(a) * h);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, w * 0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (previewPos) {
        drawPlacedWithSymmetry(
          ctx,
          {
            id: 'preview',
            shape: selectedShape,
            x: previewPos.x,
            y: previewPos.y,
            size,
            rotation,
            color: selectedColor,
            fillStyle,
            symmetry,
          },
          w,
          h,
          0.42
        );
      }
    },
    [bgColor, currentItems, fillStyle, rotation, selectedColor, selectedShape, size, symmetry]
  );

  useEffect(() => {
    if (activeTab !== 'kanvas') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderCanvas(ctx, canvas.width, canvas.height, showGuides, hoverNorm);
  }, [activeTab, renderCanvas, showGuides, hoverNorm]);

  const pushItems = (nextItems: PlacedShape[]) => {
    const sliced = history.slice(0, historyIdx + 1);
    const updated = [...sliced, nextItems];
    setHistory(updated);
    setHistoryIdx(updated.length - 1);

    if (!milestoneAwarded && nextItems.length >= 3) {
      setMilestoneAwarded(true);
      onPatternSavedOrBuilt();
    }
  };

  const getNormalizedCoords = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasClick = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const norm = getNormalizedCoords(ev);
    if (!norm) return;
    soundEngine.playStamp();
    const newItem: PlacedShape = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      shape: selectedShape,
      x: norm.x,
      y: norm.y,
      size,
      rotation,
      color: selectedColor,
      fillStyle,
      symmetry,
    };
    pushItems([...currentItems, newItem]);
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    soundEngine.playClick();
    setHistoryIdx((prev) => prev - 1);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    soundEngine.playClick();
    setHistoryIdx((prev) => prev + 1);
  };

  const handleReset = () => {
    if (currentItems.length === 0) return;
    soundEngine.playClick();
    pushItems([]);
  };

  const handleApplyInspirasi = () => {
    soundEngine.playCorrect();
    const preset: PlacedShape[] = [
      {
        id: 'p1',
        shape: 'lingkaran',
        x: 0.5,
        y: 0.5,
        size: 62,
        rotation: 0,
        color: '#C58F2B',
        fillStyle: 'double',
        symmetry: 'tunggal',
      },
      {
        id: 'p2',
        shape: 'kelopak_flora',
        x: 0.5,
        y: 0.31,
        size: 54,
        rotation: 0,
        color: '#1E3A5F',
        fillStyle: 'double',
        symmetry: 'radial',
      },
      {
        id: 'p3',
        shape: 'segitiga',
        x: 0.14,
        y: 0.14,
        size: 38,
        rotation: 135,
        color: '#7A4928',
        fillStyle: 'solid',
        symmetry: 'cermin',
      },
      {
        id: 'p4',
        shape: 'sulur_organis',
        x: 0.5,
        y: 0.15,
        size: 46,
        rotation: 0,
        color: '#B84A32',
        fillStyle: 'outline',
        symmetry: 'radial',
      },
    ];
    setBgColor('#F5EBD6');
    pushItems(preset);
  };

  const handleSaveToCollection = () => {
    if (currentItems.length === 0) {
      setSaveNotice('Tambahkan minimal 1 bentuk pada kanvas sebelum menyimpan.');
      setTimeout(() => setSaveNotice(null), 2600);
      return;
    }

    soundEngine.playZoneComplete();
    const thumb = document.createElement('canvas');
    thumb.width = 512;
    thumb.height = 512;
    const tCtx = thumb.getContext('2d')!;
    renderPatternSceneToCtx(tCtx, 512, 512, bgColor, currentItems);
    const thumbnailDataUrl = thumb.toDataURL('image/png');

    const saved: SavedDesign = {
      id: `design-${Date.now()}`,
      title: patternTitle.trim() || 'Pola Desain Batikkuku',
      studentName: studentName.trim() || 'Penjelajah Batik',
      bgColor,
      items: currentItems,
      thumbnailDataUrl,
      savedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    onSaveDesign(saved);
    onPatternSavedOrBuilt();
    setSaveNotice('Desain tersimpan ke Galeri Karyaku & dipajang di kanvas Pos 5!');
    setTimeout(() => setSaveNotice(null), 3200);
  };

  const handleDownloadPng = () => {
    soundEngine.playZoneComplete();
    exportDesignAsPng({
      title: patternTitle,
      studentName,
      bgColor,
      items: currentItems,
    });
    onPatternSavedOrBuilt();
  };

  const handleLoadSavedDesign = (design: SavedDesign) => {
    soundEngine.playClick();
    setBgColor(design.bgColor);
    setPatternTitle(design.title);
    setStudentName(design.studentName);
    setHistory([design.items]);
    setHistoryIdx(0);
    setActiveTab('kanvas');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#1E1915]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-title"
    >
      <div className="w-full max-w-6xl max-h-[94vh] flex flex-col bg-[#FAF5EB] text-[#1E1915] rounded-2xl border-2 border-[#7A4928]/45 shadow-2xl overflow-hidden">
        {/* Top Batik Strip */}
        <div className="h-2.5 w-full batik-frame-border bg-[#C58F2B]/20 border-b border-[#7A4928]/20 shrink-0" />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#F4ECDC] border-b border-[#7A4928]/15 shrink-0">
          <div>
            <p className="text-xs font-medium text-[#7A4928]">
              Pos 5 · Eksplorasi, Kreasi &amp; Simpan Desain Pola Batik
            </p>
            <h2 id="studio-title" className="font-display text-lg sm:text-xl font-bold text-[#1E1915]">
              Studio Eksplorasi &amp; Simpan Desain
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tab Switch: Kanvas vs Karya Tersimpan */}
            <div className="flex items-center p-1 rounded-lg bg-[#EAE0CC] border border-[#7A4928]/20">
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('kanvas');
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  activeTab === 'kanvas' ? 'bg-[#FAF5EB] text-[#1E1915] shadow-sm' : 'text-[#5A4634]'
                }`}
              >
                Kanvas Desain
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('galeri');
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  activeTab === 'galeri' ? 'bg-[#FAF5EB] text-[#1E1915] shadow-sm' : 'text-[#5A4634]'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                Karya Tersimpan ({savedDesigns.length})
              </button>
            </div>

            {activeTab === 'kanvas' && (
              <>
                <button
                  onClick={handleApplyInspirasi}
                  className="px-3 py-1.5 rounded-lg bg-[#EDE3D0] text-[#5A4634] hover:bg-[#E1D1B3] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C58F2B]" />
                  Contoh Pola
                </button>
                <button
                  onClick={handleSaveToCollection}
                  className="px-3.5 py-1.5 rounded-lg bg-[#C58F2B] text-[#1E1915] hover:bg-[#D49D37] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Desain
                </button>
                <button
                  onClick={handleDownloadPng}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] hover:bg-[#162C49] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh PNG
                </button>
              </>
            )}

            <button
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Tutup Studio Desain"
              className="p-2 rounded-lg text-[#5A4634] hover:bg-[#7A4928]/10 hover:text-[#1E1915]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Save confirmation banner */}
        {saveNotice && (
          <div className="px-5 py-2 bg-[#E3F2E8] border-b border-[#2D7A4D]/30 text-xs font-semibold text-[#1C4D31] flex items-center gap-2 shrink-0">
            <BookmarkCheck className="w-4 h-4 shrink-0" />
            <span>{saveNotice}</span>
          </div>
        )}

        {activeTab === 'galeri' ? (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 custom-scroll bg-[#F4ECDC]">
            {savedDesigns.length === 0 ? (
              <div className="max-w-md mx-auto text-center py-12 space-y-3">
                <FolderOpen className="w-10 h-10 mx-auto text-[#7A4928]/60" />
                <h3 className="font-display text-lg font-bold text-[#1E1915]">
                  Belum Ada Desain Tersimpan
                </h3>
                <p className="text-xs sm:text-sm text-[#5A4634]">
                  Kembali ke tab <strong>Kanvas Desain</strong>, rangkai motif geometris atau organis pilihanmu, lalu tekan <strong>Simpan Desain</strong> untuk menyimpannya di sini.
                </p>
                <button
                  onClick={() => setActiveTab('kanvas')}
                  className="px-4 py-2 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] text-xs font-semibold"
                >
                  Mulai Mendesain
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedDesigns.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#FAF5EB] border border-[#7A4928]/25 shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className="aspect-square bg-[#EAE0CC] border-b border-[#7A4928]/15">
                      <img
                        src={item.thumbnailDataUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-display text-sm font-bold text-[#1E1915] truncate">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-[#6E5640]">
                          {item.studentName} · {item.items.length} motif · {item.savedAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => handleLoadSavedDesign(item)}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#7A4928] text-[#FAF5EB] text-xs font-semibold hover:bg-[#62391E]"
                        >
                          Edit di Kanvas
                        </button>
                        <button
                          onClick={() => {
                            soundEngine.playClick();
                            exportDesignAsPng(item);
                          }}
                          aria-label={`Unduh ${item.title}`}
                          className="p-1.5 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] hover:bg-[#162C49]"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            soundEngine.playClick();
                            onDeleteDesign(item.id);
                          }}
                          aria-label={`Hapus ${item.title}`}
                          className="p-1.5 rounded-lg bg-[#FCEAEA] text-[#B83A32] hover:bg-[#F7D7D7]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Main 2-Zone Canvas Workspace */
          <div className="flex-1 overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row">
            {/* Left Stage: Interactive Pattern Canvas */}
            <div className="lg:flex-1 bg-[#EAE0CC] p-4 sm:p-6 flex flex-col items-center justify-center gap-3 min-h-[340px]">
              <div className="relative w-full max-w-[500px] aspect-square rounded-xl overflow-hidden shadow-lg border-2 border-[#7A4928]/35 bg-[#F5EBD6]">
                <canvas
                  ref={canvasRef}
                  width={CANVAS_REF_SIZE}
                  height={CANVAS_REF_SIZE}
                  onPointerDown={handleCanvasClick}
                  onPointerMove={(e) => setHoverNorm(getNormalizedCoords(e))}
                  onPointerLeave={() => setHoverNorm(null)}
                  className="w-full h-full cursor-crosshair touch-none block"
                />
              </div>

              {/* Canvas Toolbar */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                <button
                  disabled={historyIdx <= 0}
                  onClick={handleUndo}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF5EB] border border-[#7A4928]/25 font-semibold text-[#5A4634] hover:bg-[#F0E5D1] disabled:opacity-40 flex items-center gap-1.5"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Undo
                </button>
                <button
                  disabled={historyIdx >= history.length - 1}
                  onClick={handleRedo}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF5EB] border border-[#7A4928]/25 font-semibold text-[#5A4634] hover:bg-[#F0E5D1] disabled:opacity-40 flex items-center gap-1.5"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                  Redo
                </button>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setShowGuides((v) => !v);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF5EB] border border-[#7A4928]/25 font-semibold text-[#5A4634] hover:bg-[#F0E5D1] flex items-center gap-1.5"
                >
                  {showGuides ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  Garis Bantu
                </button>
                <button
                  disabled={currentItems.length === 0}
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF5EB] border border-[#B84A32]/35 font-semibold text-[#B84A32] hover:bg-[#FCEAEA] disabled:opacity-40 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
                <span className="font-mono-num text-[#5A4634] px-2">
                  Motif terpasang: {currentItems.length}
                </span>
              </div>
            </div>

            {/* Right Deck: Pattern Controls */}
            <div className="w-full lg:w-[370px] xl:w-[400px] bg-[#FAF5EB] border-t lg:border-t-0 lg:border-l border-[#7A4928]/15 p-4 sm:p-5 overflow-y-auto custom-scroll space-y-5 shrink-0">
              {/* 1. Mode Pengulangan / Simetri */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#1E1915] flex items-center gap-1.5">
                    <Grid3X3 className="w-3.5 h-3.5 text-[#1E3A5F]" />
                    1. Mode Simetri &amp; Pengulangan
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {SYMMETRY_OPTIONS.map((sym) => (
                    <button
                      key={sym.id}
                      onClick={() => {
                        soundEngine.playClick();
                        setSymmetry(sym.id);
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        symmetry === sym.id
                          ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#FAF5EB]'
                          : 'bg-[#F4ECDC] border-[#7A4928]/20 text-[#1E1915] hover:bg-[#EAE0CC]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{sym.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          symmetry === sym.id ? 'text-[#FAF5EB]/80' : 'text-[#6E5640]'
                        }`}
                      >
                        {sym.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Bentuk Geometris & Motif Organis */}
              <div>
                <span className="block text-xs font-bold text-[#1E1915] mb-2">
                  2. Bentuk Geometris &amp; Motif Batik
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {SHAPE_OPTIONS.map((sh) => (
                    <button
                      key={sh.id}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedShape(sh.id);
                      }}
                      className={`px-2 py-2 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 transition-colors ${
                        selectedShape === sh.id
                          ? 'bg-[#7A4928] border-[#7A4928] text-[#FAF5EB]'
                          : 'bg-[#F4ECDC] border-[#7A4928]/20 text-[#1E1915] hover:bg-[#EAE0CC]'
                      }`}
                    >
                      {sh.icon}
                      <span className="truncate max-w-full text-[10px]">{sh.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Palet Warna Khas Batik */}
              <div>
                <span className="block text-xs font-bold text-[#1E1915] mb-2">
                  3. Palet Warna Batik Nusantara
                </span>
                <div className="flex flex-wrap gap-2">
                  {BATIK_PALETTE.map((col) => (
                    <button
                      key={col.hex}
                      title={col.name}
                      aria-label={`Pilih warna ${col.name}`}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedColor(col.hex);
                      }}
                      className={`w-8 h-8 rounded-lg border-2 transition-transform ${
                        selectedColor === col.hex
                          ? 'border-[#1E1915] scale-110 shadow-sm'
                          : 'border-[#7A4928]/30 hover:scale-105'
                      }`}
                      style={{ backgroundColor: col.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* 4. Ukuran, Rotasi & Gaya Bentuk */}
              <div className="space-y-3 pt-1 border-t border-[#7A4928]/15">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#1E1915] mb-1">
                    <span>Ukuran Motif</span>
                    <span className="font-mono-num text-[#7A4928]">{size} px</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={92}
                    value={size}
                    onChange={(e) => setSize(Number(e.target.value))}
                    className="w-full accent-[#7A4928]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#1E1915] mb-1">
                    <span>Rotasi Bentuk</span>
                    <span className="font-mono-num text-[#7A4928]">{rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={15}
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full accent-[#1E3A5F]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#1E1915] mb-1.5">
                    Gaya Garis &amp; Isi
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'solid', label: 'Isi Penuh' },
                        { id: 'outline', label: 'Garis Tepi' },
                        { id: 'double', label: 'Ganda Isen' },
                      ] as { id: FillStyleMode; label: string }[]
                    ).map((st) => (
                      <button
                        key={st.id}
                        onClick={() => {
                          soundEngine.playClick();
                          setFillStyle(st.id);
                        }}
                        className={`py-1.5 px-2 rounded-lg border text-xs font-semibold transition-colors ${
                          fillStyle === st.id
                            ? 'bg-[#1E3A5F] border-[#1E3A5F] text-[#FAF5EB]'
                            : 'bg-[#F4ECDC] border-[#7A4928]/20 text-[#5A4634]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#1E1915] mb-1.5">
                    Warna Kain Latar
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {BG_OPTIONS.map((bg) => (
                      <button
                        key={bg.id}
                        onClick={() => {
                          soundEngine.playClick();
                          setBgColor(bg.id);
                        }}
                        className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold transition-colors ${
                          bgColor === bg.id
                            ? 'border-[#1E1915] ring-1 ring-[#1E1915]'
                            : 'border-[#7A4928]/25'
                        }`}
                        style={{
                          backgroundColor: bg.id,
                          color: bg.id === '#F5EBD6' ? '#1E1915' : '#FAF5EB',
                        }}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5. Identitas Karya */}
              <div className="space-y-2 pt-2 border-t border-[#7A4928]/15">
                <span className="block text-xs font-bold text-[#1E1915]">
                  Identitas Karya (Simpan &amp; Unduh PNG)
                </span>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Nama Siswa & Kelas (mis. Budi - 7A)"
                  className="w-full rounded-lg border border-[#7A4928]/25 bg-[#F4ECDC] px-3 py-1.5 text-xs text-[#1E1915] focus:outline-none focus:border-[#1E3A5F]"
                />
                <input
                  type="text"
                  value={patternTitle}
                  onChange={(e) => setPatternTitle(e.target.value)}
                  placeholder="Judul Pola Karyamu"
                  className="w-full rounded-lg border border-[#7A4928]/25 bg-[#F4ECDC] px-3 py-1.5 text-xs text-[#1E1915] focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
