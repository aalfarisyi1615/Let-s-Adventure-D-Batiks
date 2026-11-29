import React from 'react';
import { MaterialSlide, ClassificationItem } from '../types/game';

export const SlideVisualDiagram: React.FC<{ type: MaterialSlide['visualType'] }> = ({ type }) => {
  switch (type) {
    case 'desain_intro':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#F6EFE2] rounded-lg border border-[#D8C7AE]">
          {/* Step 1: Garis + Bentuk */}
          <g transform="translate(26, 22)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#FAF5EB" stroke="#C58F2B" strokeWidth="1.5" />
            <circle cx="42" cy="42" r="22" fill="none" stroke="#7A4928" strokeWidth="2.5" />
            <path d="M20 42 L64 42 M42 20 L42 64" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="42" y="102" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              1. Garis & Bentuk
            </text>
          </g>
          <path d="M122 64 L138 64 M133 59 L138 64 L133 69" stroke="#C58F2B" strokeWidth="2" fill="none" />
          {/* Step 2: Pengulangan Ragam Hias */}
          <g transform="translate(148, 22)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#FAF5EB" stroke="#C58F2B" strokeWidth="1.5" />
            {[28, 56].map((cx) =>
              [28, 56].map((cy) => (
                <g key={`${cx}-${cy}`} transform={`translate(${cx},${cy})`}>
                  <ellipse cx="0" cy="-7" rx="4" ry="7" fill="#7A4928" opacity="0.85" />
                  <ellipse cx="0" cy="7" rx="4" ry="7" fill="#7A4928" opacity="0.85" />
                  <ellipse cx="-7" cy="0" rx="7" ry="4" fill="#1E3A5F" opacity="0.85" />
                  <ellipse cx="7" cy="0" rx="7" ry="4" fill="#1E3A5F" opacity="0.85" />
                </g>
              ))
            )}
            <text x="42" y="102" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              2. Susunan Pola
            </text>
          </g>
          <path d="M244 64 L260 64 M255 59 L260 64 L255 69" stroke="#C58F2B" strokeWidth="2" fill="none" />
          {/* Step 3: Aplikasi Batik */}
          <g transform="translate(270, 22)">
            <rect x="0" y="0" width="68" height="84" rx="8" fill="#1E3A5F" stroke="#C58F2B" strokeWidth="1.5" />
            <path d="M10 18 Q34 6 58 18 M10 42 Q34 30 58 42 M10 66 Q34 54 58 66" stroke="#F3E7CE" strokeWidth="3" fill="none" />
            <circle cx="34" cy="24" r="3" fill="#C58F2B" />
            <circle cx="34" cy="48" r="3" fill="#C58F2B" />
            <text x="34" y="102" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              3. Karya Hias
            </text>
          </g>
        </svg>
      );

    case 'stilasi':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#F6EFE2] rounded-lg border border-[#D8C7AE]">
          {/* Natural Leaf */}
          <g transform="translate(40, 20)">
            <rect x="0" y="0" width="110" height="90" rx="8" fill="#FAF5EB" stroke="#D8C7AE" />
            <path d="M55 75 C32 62 28 32 55 15 C82 32 78 62 55 75 Z" fill="#4E7A51" />
            <path d="M55 75 L55 20 M55 55 L42 45 M55 42 L68 33" stroke="#E8F0E4" strokeWidth="1.5" fill="none" />
            <text x="55" y="106" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              Objek Asli (Daun)
            </text>
          </g>
          <path d="M164 64 L196 64 M190 58 L196 64 L190 70" stroke="#7A4928" strokeWidth="2.5" fill="none" />
          <text x="180" y="53" textAnchor="middle" fontSize="9.5" fill="#7A4928" fontWeight="700">
            STILASI
          </text>
          {/* Stylized Leaf */}
          <g transform="translate(210, 20)">
            <rect x="0" y="0" width="110" height="90" rx="8" fill="#1E3A5F" stroke="#C58F2B" strokeWidth="1.5" />
            <path
              d="M55 74 C28 65 24 35 55 16 C86 35 82 65 55 74 Z"
              fill="none"
              stroke="#F3E7CE"
              strokeWidth="2.5"
            />
            <path d="M55 74 C45 55 45 36 55 22 C65 36 65 55 55 74" fill="#C58F2B" opacity="0.85" />
            <circle cx="38" cy="48" r="2.5" fill="#F3E7CE" />
            <circle cx="72" cy="48" r="2.5" fill="#F3E7CE" />
            <text x="55" y="106" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              Motif Stilasi Dekoratif
            </text>
          </g>
        </svg>
      );

    case 'motif_flora':
    case 'motif_fauna':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#F6EFE2] rounded-lg border border-[#D8C7AE]">
          {/* Flora */}
          <g transform="translate(24, 18)">
            <rect x="0" y="0" width="142" height="94" rx="8" fill="#2A4A38" stroke="#C58F2B" strokeWidth="1.5" />
            <path d="M22 76 Q55 62 71 42 Q88 22 120 26" stroke="#F3E7CE" strokeWidth="2.5" fill="none" />
            <circle cx="71" cy="42" r="10" fill="#C58F2B" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="71"
                cy="25"
                rx="5"
                ry="9"
                fill="#F3E7CE"
                transform={`rotate(${deg} 71 42)`}
              />
            ))}
            <circle cx="71" cy="42" r="5" fill="#7A4928" />
            <text x="71" y="110" textAnchor="middle" fontSize="10.5" fill="#3A6347" fontWeight="700">
              FLORA (Tumbuhan)
            </text>
          </g>
          {/* Fauna */}
          <g transform="translate(194, 18)">
            <rect x="0" y="0" width="142" height="94" rx="8" fill="#7A4928" stroke="#C58F2B" strokeWidth="1.5" />
            {/* Stylized Butterfly/Bird */}
            <path d="M71 48 C48 16 20 28 32 52 C42 68 62 58 71 52 Z" fill="#F3E7CE" />
            <path d="M71 48 C94 16 122 28 110 52 C100 68 80 58 71 52 Z" fill="#F3E7CE" />
            <path d="M71 52 C52 58 40 76 58 78 C68 78 71 62 71 52 Z" fill="#C58F2B" />
            <path d="M71 52 C90 58 102 76 84 78 C74 78 71 62 71 52 Z" fill="#C58F2B" />
            <line x1="71" y1="30" x2="71" y2="74" stroke="#1E1915" strokeWidth="3" strokeLinecap="round" />
            <text x="71" y="110" textAnchor="middle" fontSize="10.5" fill="#7A4928" fontWeight="700">
              FAUNA (Hewan)
            </text>
          </g>
        </svg>
      );

    case 'motif_geometris':
    case 'motif_figuratif':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#F6EFE2] rounded-lg border border-[#D8C7AE]">
          {/* Geometris */}
          <g transform="translate(24, 18)">
            <rect x="0" y="0" width="142" height="94" rx="8" fill="#1E3A5F" stroke="#C58F2B" strokeWidth="1.5" />
            <polygon points="71,14 104,47 71,80 38,47" fill="none" stroke="#F3E7CE" strokeWidth="2.5" />
            <circle cx="71" cy="47" r="14" fill="#C58F2B" />
            <polygon points="18,80 34,54 50,80" fill="#F3E7CE" opacity="0.7" />
            <polygon points="92,80 108,54 124,80" fill="#F3E7CE" opacity="0.7" />
            <text x="71" y="110" textAnchor="middle" fontSize="10.5" fill="#1E3A5F" fontWeight="700">
              GEOMETRIS (Ilmu Ukur)
            </text>
          </g>
          {/* Figuratif */}
          <g transform="translate(194, 18)">
            <rect x="0" y="0" width="142" height="94" rx="8" fill="#8F3926" stroke="#C58F2B" strokeWidth="1.5" />
            {/* Stylized Figurative Mask / Wayang silhouette */}
            <circle cx="71" cy="30" r="13" fill="#F3E7CE" />
            <path d="M55 20 L71 8 L87 20 Z" fill="#C58F2B" />
            <path d="M46 78 L54 46 L88 46 L96 78 Z" fill="#F3E7CE" />
            <circle cx="66" cy="29" r="2" fill="#1E1915" />
            <circle cx="76" cy="29" r="2" fill="#1E1915" />
            <text x="71" y="110" textAnchor="middle" fontSize="10.5" fill="#8F3926" fontWeight="700">
              FIGURATIF (Manusia)
            </text>
          </g>
        </svg>
      );

    case 'pola_organis_geometris':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#F6EFE2] rounded-lg border border-[#D8C7AE]">
          <g transform="translate(24, 18)">
            <rect x="0" y="0" width="142" height="94" rx="8" fill="#FAF5EB" stroke="#3A6347" strokeWidth="1.5" />
            <path d="M16 70 C36 25 60 75 84 32 C102 8 118 45 128 24" stroke="#3A6347" strokeWidth="3" fill="none" />
            <path d="M22 80 C55 50 85 84 125 56" stroke="#C58F2B" strokeWidth="2" fill="none" />
            <text x="71" y="110" textAnchor="middle" fontSize="10.5" fill="#3A6347" fontWeight="700">
              Pola Organis (Mengalir)
            </text>
          </g>
          <g transform="translate(194, 18)">
            <rect x="0" y="0" width="142" height="94" rx="8" fill="#FAF5EB" stroke="#1E3A5F" strokeWidth="1.5" />
            {[35, 71, 107].map((cx) =>
              [30, 64].map((cy) => (
                <polygon
                  key={`${cx}-${cy}`}
                  points={`${cx},${cy - 12} ${cx + 12},${cy} ${cx},${cy + 12} ${cx - 12},${cy}`}
                  fill="none"
                  stroke="#1E3A5F"
                  strokeWidth="2"
                />
              ))
            )}
            <text x="71" y="110" textAnchor="middle" fontSize="10.5" fill="#1E3A5F" fontWeight="700">
              Pola Geometris (Terukur)
            </text>
          </g>
        </svg>
      );

    case 'simetri_pengulangan':
    case 'tahapan_desain':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#F6EFE2] rounded-lg border border-[#D8C7AE]">
          {/* Mirror */}
          <g transform="translate(18, 18)">
            <rect x="0" y="0" width="96" height="90" rx="8" fill="#FAF5EB" stroke="#C58F2B" />
            <line x1="48" y1="8" x2="48" y2="82" stroke="#B84A32" strokeDasharray="3 3" />
            <polygon points="24,25 42,45 24,65" fill="#1E3A5F" />
            <polygon points="72,25 54,45 72,65" fill="#1E3A5F" />
            <text x="48" y="106" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              Simetri Cermin
            </text>
          </g>
          {/* Grid */}
          <g transform="translate(132, 18)">
            <rect x="0" y="0" width="96" height="90" rx="8" fill="#FAF5EB" stroke="#C58F2B" />
            {[24, 48, 72].map((x) =>
              [24, 45, 66].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#7A4928" />)
            )}
            <text x="48" y="106" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              Pengulangan Kisi
            </text>
          </g>
          {/* Radial */}
          <g transform="translate(246, 18)">
            <rect x="0" y="0" width="96" height="90" rx="8" fill="#FAF5EB" stroke="#C58F2B" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse
                key={a}
                cx="48"
                cy="25"
                rx="4.5"
                ry="11"
                fill="#C58F2B"
                transform={`rotate(${a} 48 45)`}
              />
            ))}
            <circle cx="48" cy="45" r="7" fill="#1E3A5F" />
            <text x="48" y="106" textAnchor="middle" fontSize="10" fill="#5A4634" fontWeight="600">
              Memusat (Radial)
            </text>
          </g>
        </svg>
      );

    case 'sikap_apresiasi':
    default:
      return (
        <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#1E3A5F] rounded-lg border border-[#C58F2B]">
          <g transform="translate(180, 75)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-32"
                rx="10"
                ry="22"
                fill="#F3E7CE"
                opacity="0.9"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="16" fill="#C58F2B" />
            <circle cx="0" cy="0" r="7" fill="#7A4928" />
          </g>
        </svg>
      );
  }
};

export const ClassificationMotifSvg: React.FC<{ svgType: ClassificationItem['svgType'] }> = ({ svgType }) => {
  switch (svgType) {
    case 'daun_sulur':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20 rounded-md bg-[#2A4A38] border border-[#C58F2B]/60 shrink-0">
          <path d="M18 72 Q52 55 62 40 Q74 22 102 22" stroke="#F3E7CE" strokeWidth="2.5" fill="none" />
          <path d="M40 58 C26 48 30 32 45 40" fill="#8CC084" />
          <circle cx="76" cy="36" r="11" fill="#F3E7CE" />
          <circle cx="76" cy="36" r="4" fill="#C58F2B" />
        </svg>
      );
    case 'kawung':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20 rounded-md bg-[#4E2D18] border border-[#C58F2B]/60 shrink-0">
          <g transform="translate(60, 45)">
            {[45, 135, 225, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-18"
                rx="9"
                ry="16"
                fill="#F3E7CE"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="4" fill="#C58F2B" />
          </g>
        </svg>
      );
    case 'cendrawasih':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20 rounded-md bg-[#1E3A5F] border border-[#C58F2B]/60 shrink-0">
          <path d="M38 48 C48 22 72 22 78 36 C68 50 54 58 38 48 Z" fill="#C58F2B" />
          <circle cx="76" cy="28" r="7" fill="#F3E7CE" />
          <path d="M82 28 L92 26 L82 31 Z" fill="#B84A32" />
          <path d="M38 48 Q20 64 14 76 M44 50 Q28 70 25 80" stroke="#F3E7CE" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'wayang':
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20 rounded-md bg-[#8F3926] border border-[#C58F2B]/60 shrink-0">
          <path d="M48 20 L60 8 L72 20 Z" fill="#C58F2B" />
          <circle cx="60" cy="28" r="10" fill="#F3E7CE" />
          <path d="M40 78 L48 44 L72 44 L80 78 Z" fill="#F3E7CE" />
          <circle cx="56" cy="27" r="1.5" fill="#1E1915" />
          <circle cx="64" cy="27" r="1.5" fill="#1E1915" />
        </svg>
      );
    case 'parang_tumpal':
    default:
      return (
        <svg viewBox="0 0 120 90" className="w-28 h-20 rounded-md bg-[#231D18] border border-[#C58F2B]/60 shrink-0">
          <polygon points="15,72 35,34 55,72" fill="#C58F2B" />
          <polygon points="65,72 85,34 105,72" fill="#C58F2B" />
          <polygon points="60,12 72,26 60,40 48,26" fill="#F3E7CE" />
        </svg>
      );
  }
};
