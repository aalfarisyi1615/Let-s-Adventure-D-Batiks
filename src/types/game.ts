export type StationId = 'gerbang' | 'taman' | 'sanggar' | 'galeri' | 'studio';

export type MotifCategory = 'flora' | 'fauna' | 'geometris' | 'figuratif';

export interface MaterialSlide {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  keyPoints: string[];
  visualType:
    | 'desain_intro'
    | 'stilasi'
    | 'motif_flora'
    | 'motif_fauna'
    | 'motif_geometris'
    | 'motif_figuratif'
    | 'pola_organis_geometris'
    | 'simetri_pengulangan'
    | 'tahapan_desain'
    | 'sikap_apresiasi';
  caption: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  context?: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface ClassificationItem {
  id: string;
  title: string;
  description: string;
  svgType: 'daun_sulur' | 'cendrawasih' | 'kawung' | 'wayang' | 'parang_tumpal' | 'kupu_kupu';
  correctCategory: MotifCategory;
  feedbackCorrect: string;
  feedbackWrong: string;
}

export interface StationConfig {
  id: StationId;
  order: number;
  name: string;
  subtitle: string;
  zoneTitle: string;
  worldPosition: [number, number, number];
  accentHex: string;
  slides: MaterialSlide[];
  activityType: 'quiz' | 'classification' | 'studio_quiz' | 'final_eval' | 'design_studio';
  questions?: QuizQuestion[];
  classificationItems?: ClassificationItem[];
}

export type GeometricShapeType =
  | 'lingkaran'
  | 'persegi'
  | 'segitiga'
  | 'belah_ketupat'
  | 'garis_lengkung'
  | 'kelopak_flora'
  | 'sulur_organis'
  | 'isen_titik';

export type SymmetryMode = 'tunggal' | 'cermin' | 'kisi' | 'radial';

export type FillStyleMode = 'solid' | 'outline' | 'double';

export interface PlacedShape {
  id: string;
  shape: GeometricShapeType;
  x: number; // normalized 0..1 relative to canvas
  y: number; // normalized 0..1 relative to canvas
  size: number; // px base at 600px reference
  rotation: number; // degrees
  color: string;
  fillStyle: FillStyleMode;
  symmetry: SymmetryMode;
}

export interface SavedDesign {
  id: string;
  title: string;
  studentName: string;
  bgColor: string;
  items: PlacedShape[];
  thumbnailDataUrl: string;
  savedAt: string;
}
