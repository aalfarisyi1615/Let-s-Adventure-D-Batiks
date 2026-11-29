import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Palette,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { SOURCE_ATTRIBUTION, STATION_ORDER, STATIONS } from '../data/batikCurriculum';
import { MotifCategory, StationId } from '../types/game';
import { soundEngine } from '../utils/sound';
import { ClassificationMotifSvg, SlideVisualDiagram } from './MotifIllustrations';

interface MissionModalProps {
  stationId: StationId;
  isCompleted: boolean;
  totalScore: number;
  completedCount: number;
  studioCreated: boolean;
  onClose: () => void;
  onCompleteStation: (stationId: StationId, earnedPoints: number) => void;
  onOpenStudio: () => void;
  onNavigateNextStation: (nextId: StationId) => void;
}

const NEXT_STATION: Record<StationId, StationId | null> = {
  gerbang: 'taman',
  taman: 'sanggar',
  sanggar: 'galeri',
  galeri: 'studio',
  studio: null,
};

export const MissionModal: React.FC<MissionModalProps> = ({
  stationId,
  isCompleted,
  totalScore,
  completedCount,
  studioCreated,
  onClose,
  onCompleteStation,
  onOpenStudio,
  onNavigateNextStation,
}) => {
  const station = STATIONS[stationId];
  const [phase, setPhase] = useState<'materi' | 'aktivitas' | 'selesai'>('materi');
  const [slideIdx, setSlideIdx] = useState(0);

  // Quiz state
  const [qIdx, setQIdx] = useState(0);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [wrongAttemptsOnCurrent, setWrongAttemptsOnCurrent] = useState(false);

  // Classification state (Pos 2)
  const [cIdx, setCIdx] = useState(0);
  const [chosenCategory, setChosenCategory] = useState<MotifCategory | null>(null);
  const [classCorrectCount, setClassCorrectCount] = useState(0);

  // Reflection note (Pos 4)
  const [reflectionText, setReflectionText] = useState('');

  const slides = station.slides;
  const currentSlide = slides[slideIdx];
  const questions = station.questions || [];
  const currentQuestion = questions[qIdx];
  const classItems = station.classificationItems || [];
  const currentClassItem = classItems[cIdx];

  const handleResetActivity = () => {
    soundEngine.playClick();
    setQIdx(0);
    setSelectedOptId(null);
    setEarnedPoints(0);
    setWrongAttemptsOnCurrent(false);
    setCIdx(0);
    setChosenCategory(null);
    setClassCorrectCount(0);
    setPhase('aktivitas');
  };

  const handleSelectOption = (optId: string, isCorrect: boolean) => {
    if (selectedOptId !== null) return;
    setSelectedOptId(optId);
    if (isCorrect) {
      soundEngine.playCorrect();
      const pts = wrongAttemptsOnCurrent ? 15 : 25;
      setEarnedPoints((prev) => prev + pts);
    } else {
      soundEngine.playWrong();
      setWrongAttemptsOnCurrent(true);
    }
  };

  const handleRetryQuestion = () => {
    soundEngine.playClick();
    setSelectedOptId(null);
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (qIdx < questions.length - 1) {
      setQIdx((prev) => prev + 1);
      setSelectedOptId(null);
      setWrongAttemptsOnCurrent(false);
    } else {
      soundEngine.playZoneComplete();
      onCompleteStation(stationId, earnedPoints);
      setPhase('selesai');
    }
  };

  const handleSelectCategory = (cat: MotifCategory) => {
    if (chosenCategory !== null || !currentClassItem) return;
    setChosenCategory(cat);
    if (cat === currentClassItem.correctCategory) {
      soundEngine.playCorrect();
      setClassCorrectCount((prev) => prev + 1);
      setEarnedPoints((prev) => prev + 20);
    } else {
      soundEngine.playWrong();
      setEarnedPoints((prev) => prev + 5);
    }
  };

  const handleNextClassification = () => {
    soundEngine.playClick();
    if (cIdx < classItems.length - 1) {
      setCIdx((prev) => prev + 1);
      setChosenCategory(null);
    } else {
      soundEngine.playZoneComplete();
      onCompleteStation(stationId, earnedPoints);
      setPhase('selesai');
    }
  };

  const selectedOptionObj = useMemo(
    () => currentQuestion?.options.find((o) => o.id === selectedOptId),
    [currentQuestion, selectedOptId]
  );

  const nextStationId = NEXT_STATION[stationId];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#1E1915]/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-modal-title"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-[#FAF5EB] text-[#1E1915] rounded-2xl border-2 border-[#7A4928]/40 shadow-2xl overflow-hidden">
        {/* Top Batik Accent Strip */}
        <div className="h-2.5 w-full batik-frame-border bg-[#7A4928]/15 border-b border-[#7A4928]/20 shrink-0" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#7A4928]/15 bg-[#F4ECDC] shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#7A4928]">
              <span>Pos {station.order}</span>
              <span aria-hidden="true">·</span>
              <span>{station.subtitle}</span>
              {isCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#2D7A4D] font-semibold">Tuntas</span>
                </>
              )}
            </div>
            <h2 id="mission-modal-title" className="font-display text-xl sm:text-2xl font-bold text-[#1E1915] mt-0.5">
              {station.name}: {station.zoneTitle}
            </h2>
          </div>

          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup jendela misi"
            className="p-2 rounded-lg text-[#5A4634] hover:bg-[#7A4928]/10 hover:text-[#1E1915] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Navigation Tabs */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#FAF5EB] border-b border-[#7A4928]/10 shrink-0 overflow-x-auto">
          <button
            onClick={() => {
              soundEngine.playClick();
              setPhase('materi');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              phase === 'materi'
                ? 'bg-[#1E3A5F] text-[#FAF5EB]'
                : 'bg-[#EDE3D0] text-[#5A4634] hover:bg-[#E2D3B8]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            1. Eksplorasi Materi
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setPhase('aktivitas');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
              phase === 'aktivitas'
                ? 'bg-[#1E3A5F] text-[#FAF5EB]'
                : 'bg-[#EDE3D0] text-[#5A4634] hover:bg-[#E2D3B8]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            2. Tantangan Interaktif
          </button>
          {stationId === 'sanggar' && (
            <button
              onClick={() => {
                soundEngine.playClick();
                onOpenStudio();
              }}
              className="ml-auto px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 bg-[#C58F2B] text-[#1E1915] hover:bg-[#B27E20] transition-colors"
            >
              <Palette className="w-3.5 h-3.5" />
              Buka Studio Pola
            </button>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 custom-scroll">
          {phase === 'materi' && currentSlide && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6E5640]">
                <span>{currentSlide.kicker}</span>
                <span className="font-mono-num">
                  Halaman {slideIdx + 1} / {slides.length}
                </span>
              </div>

              <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E1915]">
                {currentSlide.title}
              </h3>

              <SlideVisualDiagram type={currentSlide.visualType} />
              <p className="text-xs text-[#6E5640] italic">{currentSlide.caption}</p>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#2C241D]">
                {currentSlide.summary}
              </p>

              <ul className="space-y-2 pt-1">
                {currentSlide.keyPoints.map((pt, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[#2C241D] bg-[#F2E9D8] px-3.5 py-2.5 rounded-lg border border-[#7A4928]/15"
                  >
                    <span className="font-mono-num text-xs font-bold text-[#7A4928] mt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>

              <p className="text-[11px] text-[#7A6652] pt-2 border-t border-[#7A4928]/10">
                Sumber Materi: {SOURCE_ATTRIBUTION.title} — {SOURCE_ATTRIBUTION.unit} ({SOURCE_ATTRIBUTION.publisher}).
              </p>
            </div>
          )}

          {phase === 'aktivitas' && station.activityType === 'classification' && currentClassItem && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6E5640]">
                <span>Misi Klasifikasi 4 Motif Ragam Hias</span>
                <span className="font-mono-num">
                  Kartu {cIdx + 1} / {classItems.length} · Poin Pos: {earnedPoints}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-[#F2E9D8] border border-[#7A4928]/20">
                <ClassificationMotifSvg svgType={currentClassItem.svgType} />
                <div className="text-center sm:text-left">
                  <h3 className="font-display text-lg font-bold text-[#1E1915]">
                    {currentClassItem.title}
                  </h3>
                  <p className="text-sm text-[#4A3B2C] mt-1">{currentClassItem.description}</p>
                </div>
              </div>

              <p className="text-sm font-semibold text-[#1E1915]">
                Termasuk jenis motif ragam hias manakah gambar di atas?
              </p>

              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { id: 'flora', label: 'Flora (Tumbuhan)' },
                    { id: 'fauna', label: 'Fauna (Hewan)' },
                    { id: 'geometris', label: 'Geometris (Ilmu Ukur)' },
                    { id: 'figuratif', label: 'Figuratif (Manusia)' },
                  ] as { id: MotifCategory; label: string }[]
                ).map((cat) => {
                  const isPicked = chosenCategory === cat.id;
                  const isRight = currentClassItem.correctCategory === cat.id;
                  let btnStyle =
                    'bg-[#FAF5EB] border-[#7A4928]/25 text-[#1E1915] hover:bg-[#EDE3D0]';
                  if (chosenCategory !== null) {
                    if (isRight) {
                      btnStyle = 'bg-[#E3F2E8] border-[#2D7A4D] text-[#1C4D31]';
                    } else if (isPicked) {
                      btnStyle = 'bg-[#FCEAEA] border-[#B83A32] text-[#7D221D]';
                    } else {
                      btnStyle = 'bg-[#FAF5EB]/60 border-[#7A4928]/15 text-[#7A6652]';
                    }
                  }
                  return (
                    <button
                      key={cat.id}
                      disabled={chosenCategory !== null}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`p-3.5 rounded-xl border-2 text-left text-sm font-semibold transition-colors ${btnStyle}`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {chosenCategory !== null && (
                <div
                  className={`p-4 rounded-xl border text-sm flex items-start gap-3 ${
                    chosenCategory === currentClassItem.correctCategory
                      ? 'bg-[#E3F2E8] border-[#2D7A4D]/40 text-[#1C4D31]'
                      : 'bg-[#FFF3E0] border-[#C58F2B]/50 text-[#66410B]'
                  }`}
                >
                  {chosenCategory === currentClassItem.correctCategory ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#2D7A4D]" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#B84A32]" />
                  )}
                  <div className="flex-1">
                    <p className="font-semibold mb-0.5">
                      {chosenCategory === currentClassItem.correctCategory
                        ? 'Tepat Sekali!'
                        : 'Ayo Amati Lagi'}
                    </p>
                    <p>
                      {chosenCategory === currentClassItem.correctCategory
                        ? currentClassItem.feedbackCorrect
                        : currentClassItem.feedbackWrong}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === 'aktivitas' && station.activityType !== 'classification' && currentQuestion && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6E5640]">
                <span>{currentQuestion.context || 'Uji Pemahaman Konsep'}</span>
                <span className="font-mono-num">
                  Soal {qIdx + 1} / {questions.length} · Poin Pos: {earnedPoints}
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-[#1E1915] leading-snug">
                {currentQuestion.question}
              </h3>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isPicked = selectedOptId === opt.id;
                  let style =
                    'bg-[#FAF5EB] border-[#7A4928]/25 text-[#1E1915] hover:bg-[#F0E5D1]';
                  if (selectedOptId !== null) {
                    if (isPicked && opt.isCorrect) {
                      style = 'bg-[#E3F2E8] border-[#2D7A4D] text-[#1C4D31]';
                    } else if (isPicked && !opt.isCorrect) {
                      style = 'bg-[#FCEAEA] border-[#B83A32] text-[#7D221D]';
                    } else {
                      style = 'bg-[#FAF5EB]/70 border-[#7A4928]/15 text-[#7A6652]';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      disabled={selectedOptId !== null}
                      onClick={() => handleSelectOption(opt.id, opt.isCorrect)}
                      className={`w-full p-3.5 rounded-xl border-2 text-left text-sm flex items-start gap-3 transition-colors ${style}`}
                    >
                      <span className="font-mono-num font-bold text-xs px-2 py-0.5 rounded bg-[#7A4928]/10 text-[#7A4928] shrink-0 mt-0.5">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-relaxed font-medium">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOptionObj && (
                <div
                  className={`p-4 rounded-xl border text-sm flex items-start gap-3 ${
                    selectedOptionObj.isCorrect
                      ? 'bg-[#E3F2E8] border-[#2D7A4D]/40 text-[#1C4D31]'
                      : 'bg-[#FFF3E0] border-[#C58F2B]/50 text-[#66410B]'
                  }`}
                >
                  {selectedOptionObj.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#2D7A4D]" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#B84A32]" />
                  )}
                  <div className="flex-1">
                    <p className="font-semibold mb-0.5">
                      {selectedOptionObj.isCorrect ? 'Jawaban Benar!' : 'Belum Tepat, Coba Lagi'}
                    </p>
                    <p>{selectedOptionObj.feedback}</p>
                  </div>
                </div>
              )}

              {stationId === 'sanggar' && (
                <div className="p-3.5 rounded-xl bg-[#1E3A5F]/10 border border-[#1E3A5F]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-[#1E3A5F] font-medium">
                    Ingin mempraktikkan langsung pengulangan simetris (cermin, kisi, radial)?
                  </p>
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenStudio();
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#162C49]"
                  >
                    Coba Studio Pola
                  </button>
                </div>
              )}
            </div>
          )}

          {phase === 'selesai' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#E3F2E8] border-2 border-[#2D7A4D] flex items-center justify-center text-[#2D7A4D]">
                <Award className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#2D7A4D]">Misi Pos {station.order} Tuntas</p>
                <h3 className="font-display text-2xl font-bold text-[#1E1915] mt-1">
                  Selamat, Penjelajah D&apos;Batiks!
                </h3>
                <p className="text-sm text-[#5A4634] mt-1 max-w-lg mx-auto">
                  {station.activityType === 'classification'
                    ? `Kamu berhasil mengelompokkan ${classCorrectCount} dari ${classItems.length} motif dengan tepat dan meraih ${earnedPoints} poin.`
                    : `Kamu telah menuntaskan tantangan di ${station.name} dan meraih ${earnedPoints} poin pemahaman.`}
                </p>
              </div>

              {stationId === 'galeri' && (
                <div className="text-left max-w-lg mx-auto p-4 rounded-xl bg-[#F2E9D8] border border-[#C58F2B]/40 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#7A4928]">
                    <span>Rapor Petualangan Batik</span>
                    <span className="font-mono-num">
                      {completedCount} / {STATION_ORDER.length} Pos · Total Skor {totalScore}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A3B2C]">
                    Status Studio Pola Geometris:{' '}
                    <strong className="text-[#1E3A5F]">
                      {studioCreated ? 'Sudah Berkarya di Studio' : 'Belum Berkarya — Yuk coba Studio Pola!'}
                    </strong>
                  </p>
                  <div>
                    <label htmlFor="refleksi-siswa" className="block text-xs font-semibold text-[#1E1915] mb-1">
                      Refleksi Singkatmu: Apa motif ragam hias favoritmu hari ini dan mengapa?
                    </label>
                    <textarea
                      id="refleksi-siswa"
                      rows={2}
                      value={reflectionText}
                      onChange={(e) => setReflectionText(e.target.value)}
                      placeholder="Contoh: Saya suka motif Kawung karena bentuk geometris lingkarannya simetris dan bermakna harmonis..."
                      className="w-full rounded-lg border border-[#7A4928]/30 bg-[#FAF5EB] px-3 py-2 text-xs text-[#1E1915] focus:outline-none focus:border-[#1E3A5F]"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleResetActivity}
                  className="px-4 py-2 rounded-lg border border-[#7A4928]/30 text-xs font-semibold text-[#5A4634] hover:bg-[#EDE3D0] flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi Tantangan
                </button>
                {stationId === 'sanggar' && (
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenStudio();
                    }}
                    className="px-4 py-2 rounded-lg bg-[#C58F2B] text-[#1E1915] text-xs font-semibold hover:bg-[#B27E20] flex items-center gap-1.5"
                  >
                    <Palette className="w-3.5 h-3.5" />
                    Buka Studio Pola Geometris
                  </button>
                )}
                {nextStationId ? (
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onNavigateNextStation(nextStationId);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] text-xs font-semibold hover:bg-[#162C49] flex items-center gap-1.5"
                  >
                    Lanjut ke Pos {STATIONS[nextStationId].order}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onClose();
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] text-xs font-semibold hover:bg-[#162C49]"
                  >
                    Kembali ke Peta 3D
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        {phase !== 'selesai' && (
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#F4ECDC] border-t border-[#7A4928]/15 shrink-0">
            {phase === 'materi' ? (
              <>
                <button
                  disabled={slideIdx === 0}
                  onClick={() => {
                    soundEngine.playClick();
                    setSlideIdx((prev) => Math.max(0, prev - 1));
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#5A4634] hover:bg-[#7A4928]/10 disabled:opacity-40 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Sebelumnya
                </button>

                {slideIdx < slides.length - 1 ? (
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      setSlideIdx((prev) => prev + 1);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#7A4928] text-[#FAF5EB] text-xs font-semibold hover:bg-[#61381D] flex items-center gap-1.5"
                  >
                    Materi Berikutnya
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      setPhase('aktivitas');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] text-xs font-semibold hover:bg-[#162C49] flex items-center gap-1.5"
                  >
                    Mulai Tantangan Pos {station.order}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </>
            ) : station.activityType === 'classification' ? (
              <>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setPhase('materi');
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#5A4634] hover:bg-[#7A4928]/10 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Lihat Materi
                </button>
                <button
                  disabled={chosenCategory === null}
                  onClick={handleNextClassification}
                  className="px-4 py-2 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] text-xs font-semibold hover:bg-[#162C49] disabled:opacity-40 flex items-center gap-1.5"
                >
                  {cIdx < classItems.length - 1 ? 'Kartu Berikutnya' : 'Selesaikan Misi'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setPhase('materi');
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#5A4634] hover:bg-[#7A4928]/10 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Lihat Materi
                </button>
                <div className="flex items-center gap-2">
                  {selectedOptionObj && !selectedOptionObj.isCorrect && (
                    <button
                      onClick={handleRetryQuestion}
                      className="px-4 py-2 rounded-lg bg-[#C58F2B] text-[#1E1915] text-xs font-semibold hover:bg-[#B27E20] flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Coba Pilih Lagi
                    </button>
                  )}
                  {selectedOptionObj && selectedOptionObj.isCorrect && (
                    <button
                      onClick={handleNextQuestion}
                      className="px-4 py-2 rounded-lg bg-[#1E3A5F] text-[#FAF5EB] text-xs font-semibold hover:bg-[#162C49] flex items-center gap-1.5"
                    >
                      {qIdx < questions.length - 1 ? 'Soal Berikutnya' : 'Selesaikan Pos'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
