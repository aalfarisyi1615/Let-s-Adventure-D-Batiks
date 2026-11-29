import React, { useState } from 'react';
import { BookOpenCheck, Layers, Map, MessageSquareQuote, X } from 'lucide-react';
import { SOURCE_ATTRIBUTION } from '../data/batikCurriculum';
import { soundEngine } from '../utils/sound';

interface TeacherGuideModalProps {
  onClose: () => void;
}

type GuideTab = 'analisis' | 'alur' | 'storyboard' | 'umpan_balik';

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<GuideTab>('analisis');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1E1915]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#FAF5EB] text-[#1E1915] rounded-2xl border-2 border-[#7A4928]/40 shadow-2xl overflow-hidden">
        <div className="h-2 w-full batik-frame-border bg-[#7A4928]/15 border-b border-[#7A4928]/20 shrink-0" />

        <div className="flex items-start justify-between gap-4 px-5 py-4 bg-[#F4ECDC] border-b border-[#7A4928]/15 shrink-0">
          <div>
            <p className="text-xs font-medium text-[#7A4928]">
              Perangkat Rancangan MPI · Seni Rupa SMP Kelas VII (Fase D)
            </p>
            <h2 id="guide-modal-title" className="font-display text-xl font-bold text-[#1E1915] mt-0.5">
              Panduan Guru & Desain Pembelajaran
            </h2>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup Panduan Guru"
            className="p-2 rounded-lg text-[#5A4634] hover:bg-[#7A4928]/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#FAF5EB] border-b border-[#7A4928]/10 overflow-x-auto shrink-0">
          {[
            { id: 'analisis' as const, label: '1. Analisis Materi', icon: <BookOpenCheck className="w-3.5 h-3.5" /> },
            { id: 'alur' as const, label: '2. Alur Belajar', icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'storyboard' as const, label: '3. Storyboard 3D', icon: <Map className="w-3.5 h-3.5" /> },
            { id: 'umpan_balik' as const, label: '4. Aktivitas & Umpan Balik', icon: <MessageSquareQuote className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                soundEngine.playClick();
                setTab(t.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                tab === t.id
                  ? 'bg-[#1E3A5F] text-[#FAF5EB]'
                  : 'bg-[#EDE3D0] text-[#5A4634] hover:bg-[#E1D1B3]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 custom-scroll text-sm text-[#2C241D] space-y-4 leading-relaxed">
          {tab === 'analisis' && (
            <>
              <div className="p-3.5 rounded-xl bg-[#F2E9D8] border border-[#7A4928]/20 text-xs">
                <strong>Sumber Resmi Utama:</strong> {SOURCE_ATTRIBUTION.title} — {SOURCE_ATTRIBUTION.unit} ({SOURCE_ATTRIBUTION.publisher}).
              </div>
              <h3 className="font-display text-base font-bold text-[#1E1915]">Konsep Inti Materi</h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Pengertian Mendesain & Ragam Hias:</strong> Mendesain adalah merancang pola dengan unsur garis, bentuk, dan warna. Ragam hias (ornamen) adalah karya seni yang motifnya disusun berulang/teratur untuk menghias permukaan bidang.
                </li>
                <li>
                  <strong>Teknik Stilasi:</strong> Penggayaan atau penyederhanaan objek alam menjadi motif dekoratif tanpa menghilangkan ciri khas aslinya.
                </li>
                <li>
                  <strong>Empat Jenis Motif Ragam Hias Nusantara:</strong> Flora (tumbuhan), Fauna (hewan), Geometris (ilmu ukur: lingkaran, persegi, segitiga, belah ketupat, garis lengkung), dan Figuratif (manusia yang distilasi).
                </li>
                <li>
                  <strong>Pola Organis vs. Geometris & Simetri:</strong> Pola organis mengalir dari alam; pola geometris tersusun terukur melalui pengulangan kisi (grid), simetri cermin (mirror), dan memusat (radial).
                </li>
              </ul>
              <h3 className="font-display text-base font-bold text-[#1E1915] pt-2">
                Indikator Pemahaman Siswa (Usia 12–14 Tahun)
              </h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Menjelaskan tujuan mendesain ragam hias dan proses stilasi dengan tepat.</li>
                <li>Mengelompokkan contoh motif Nusantara ke dalam kategori flora, fauna, geometris, dan figuratif.</li>
                <li>Menerapkan konsep pengulangan simetris (cermin, kisi, radial) menggunakan bangun geometris dasar di Studio Pola.</li>
                <li>Menunjukkan sikap teliti, jujur, dan apresiatif terhadap warisan batik daerah.</li>
              </ul>
            </>
          )}

          {tab === 'alur' && (
            <div className="space-y-3">
              {[
                {
                  step: 'Tahap 1 · Orientasi (Pos 1: Gerbang Pengenalan)',
                  desc: 'Siswa mengenal tujuan petualangan di Kampung Galeri D’Batiks, memahami arti mendesain, ragam hias, dan teknik stilasi melalui diagram visual.',
                },
                {
                  step: 'Tahap 2 · Eksplorasi & Klasifikasi (Pos 2: Taman Motif)',
                  desc: 'Siswa menjelajahi empat jenis motif ragam hias (Flora, Fauna, Geometris, Figuratif) lalu mengelompokkan 5 kartu motif secara interaktif.',
                },
                {
                  step: 'Tahap 3 · Latihan & Kreasi Pola (Pos 3: Sanggar Pola & Studio)',
                  desc: 'Siswa membedakan pola organis dan pola geometris, menguji pemahaman garis bantu simetri, lalu langsung berkarya di Studio Eksplorasi Pola Geometris dan mengunduh karyanya (PNG).',
                },
                {
                  step: 'Tahap 4 · Evaluasi & Refleksi (Pos 4: Galeri Evaluasi)',
                  desc: 'Siswa menjawab soal pemahaman konsep serta studi kasus sikap apresiatif terhadap budaya batik, melihat rapor skor, dan menulis refleksi singkat.',
                },
              ].map((item) => (
                <div key={item.step} className="p-3.5 rounded-xl bg-[#F2E9D8] border border-[#7A4928]/20">
                  <div className="font-semibold text-[#1E3A5F] text-sm">{item.step}</div>
                  <p className="text-xs sm:text-sm text-[#4A3B2C] mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'storyboard' && (
            <div className="space-y-3">
              <p>
                Dunia 3D berbentuk halaman pendopo galeri batik bergaya <em>low-poly isometrik</em> hangat (palet sogan, krem gading, nila indigo) dengan 4 Pos utama yang terhubung jalur batu Kawung:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Pusat Plaza Kawung (Titik Awal):</strong> Avatar siswa berpakaian vest batik muncul di tengah plaza dengan panduan kontrol (WASD/Panah/Klik tanah di laptop, Joystick sentuh di ponsel).
                </li>
                <li>
                  <strong>Utara — Gapura Kawung (Pos 1):</strong> Gapura kayu jati berornamen kain Kawung dengan penanda kristal emas berputar. Mendekat atau klik gapura membuka modal materi dasar & kuis konsep.
                </li>
                <li>
                  <strong>Timur — Pendopo Empat Motif (Pos 2):</strong> Pendopo terbuka dengan 4 pilar dan 4 prasasti motif berwarna berbeda yang memicu tantangan klasifikasi.
                </li>
                <li>
                  <strong>Barat — Rumah Canting / Sanggar Pola (Pos 3):</strong> Bengkel batik dengan gawangan kain Parang dan kuali malam, menghubungkan siswa langsung ke Studio Eksplorasi Pola Geometris.
                </li>
                <li>
                  <strong>Selatan — Balai Apresiasi Nusantara (Pos 4):</strong> Galeri pameran bertingkat dengan 3 bingkai batik untuk evaluasi akhir, skor total, dan refleksi.
                </li>
              </ul>
            </div>
          )}

          {tab === 'umpan_balik' && (
            <div className="space-y-3">
              <p>
                Setiap tantangan dirancang memberikan <strong>umpan balik langsung (immediate feedback)</strong> baik saat jawaban benar maupun keliru:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Jawaban Benar:</strong> Menampilkan kotak konfirmasi hijau + suara gamelan pentatonik lembut + penguatan alasan konsep (+20 hingga +25 poin).
                </li>
                <li>
                  <strong>Jawaban Keliru:</strong> Menampilkan kotak arahan hangat + penjelasan kesalahan konsep tanpa menghakimi, serta tombol <em>Coba Pilih Lagi</em> agar siswa belajar tuntas.
                </li>
                <li>
                  <strong>Studio Pola Geometris:</strong> Memberikan pratinjau bayangan (<em>ghost preview</em>) langsung sebelum bentuk diletakkan sehingga siswa memahami efek simetri cermin, kisi 3×3, dan radial 8-arah secara visual, disertai fitur ekspor PNG bertanda nama siswa untuk dikumpulkan ke guru.
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
