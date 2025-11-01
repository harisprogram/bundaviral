import type { ReactElement } from 'react';

// Mendefinisikan 'tipe' fitur yang ada di aplikasi.
// Ini membantu kita mengelola fitur mana yang sedang aktif.
export enum FeatureType {
  HOME = 'HOME',
  TIME_PREDICTOR = 'TIME_PREDICTOR',
  CAPTION_GENERATOR = 'CAPTION_GENERATOR',
  IMAGE_TEMPLATE = 'IMAGE_TEMPLATE',
  AI_IMAGE_EDITOR = 'AI_IMAGE_EDITOR',
  AI_IMAGE_GENERATOR = 'AI_IMAGE_GENERATOR',
  AI_VIDEO_GENERATOR = 'AI_VIDEO_GENERATOR',
}

// Mendefinisikan properti untuk setiap kartu fitur di halaman utama.
export interface FeatureCardProps {
  title: string;
  description: string;
  // Fix: The JSX namespace was not available in this .ts file.
  // Using ReactElement and importing it from 'react' solves the issue.
  icon: ReactElement;
  onClick: () => void;
}

// Properti untuk komponen yang menampilkan hasil gambar dari AI
export interface AIResultDisplayProps {
    originalImageUrl?: string | null;
    generatedImageUrl?: string | null;
    isLoading: boolean;
    loadingText?: string;
}

// Properti untuk komponen pemilih kunci API
export interface ApiKeySelectorProps {
  onKeySelected: () => void;
}
