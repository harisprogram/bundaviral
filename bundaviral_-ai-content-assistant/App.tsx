
import React, { useState } from 'react';
import { FeatureType } from './types';
import FeatureCard from './components/FeatureCard';
import PostTimePredictor from './components/PostTimePredictor';
import CaptionGenerator from './components/CaptionGenerator';
import ImageTemplateEditor from './components/ImageTemplateEditor';
import AIImageEditor from './components/AIImageEditor';
import AIImageGenerator from './components/AIImageGenerator';
import AIVideoGenerator from './components/AIVideoGenerator';

// Ikon-ikon untuk kartu fitur
const TimeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const TextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const ImageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const MagicIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v1.5M12 16.253v1.5M15.364 8.636l-1.06 1.06M8.636 15.364l-1.06 1.06M17.747 12h-1.5M7.747 12h-1.5M15.364 15.364l-1.06-1.06M8.636 8.636l-1.06-1.06M12 12a2 2 0 110-4 2 2 0 010 4z" /></svg>;
const VideoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>;

// Komponen utama aplikasi
const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<FeatureType>(FeatureType.HOME);

  // Fungsi untuk render komponen berdasarkan fitur yang aktif
  const renderActiveFeature = () => {
    switch (activeFeature) {
      case FeatureType.TIME_PREDICTOR:
        return <PostTimePredictor />;
      case FeatureType.CAPTION_GENERATOR:
        return <CaptionGenerator />;
      case FeatureType.IMAGE_TEMPLATE:
        return <ImageTemplateEditor />;
      case FeatureType.AI_IMAGE_EDITOR:
        return <AIImageEditor />;
      case FeatureType.AI_IMAGE_GENERATOR:
        return <AIImageGenerator />;
      case FeatureType.AI_VIDEO_GENERATOR:
        return <AIVideoGenerator />;
      case FeatureType.HOME:
      default:
        return <Dashboard onSelectFeature={setActiveFeature} />;
    }
  };

  return (
    <div className="min-h-screen bg-pink-50 text-gray-800">
      <Header onHomeClick={() => setActiveFeature(FeatureType.HOME)} showBackButton={activeFeature !== FeatureType.HOME} />
      <main className="p-4 sm:p-6 md:p-8">
        {renderActiveFeature()}
      </main>
      <Footer />
    </div>
  );
};


// Header aplikasi
const Header: React.FC<{ onHomeClick: () => void; showBackButton: boolean }> = ({ onHomeClick, showBackButton }) => (
  <header className="bg-white shadow-md">
    <div className="container mx-auto px-6 py-4 flex justify-between items-center">
      <div className="flex items-center">
        {showBackButton && (
          <button onClick={onHomeClick} className="mr-4 text-pink-500 hover:text-pink-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
        )}
        <h1 onClick={onHomeClick} className="text-2xl md:text-3xl font-bold text-pink-600 cursor-pointer">
          Bunda<span className="text-teal-500">Viral</span>
        </h1>
      </div>
      <p className="hidden md:block text-gray-600">Asisten Konten Cerdas Bunda</p>
    </div>
  </header>
);

// Dashboard dengan pilihan fitur
const Dashboard: React.FC<{ onSelectFeature: (feature: FeatureType) => void }> = ({ onSelectFeature }) => (
  <div className="container mx-auto">
    <div className="text-center mb-12">
      <h2 className="text-3xl md:text-4xl font-bold mb-2">Selamat Datang, Bunda Hebat!</h2>
      <p className="text-lg text-gray-600">Pilih alat bantu di bawah ini untuk mulai membuat konten viral.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <FeatureCard title="Generator Caption AI" description="Pilih gaya bahasa, buat caption & hashtag, lalu simpan ide favorit Bunda." icon={<TextIcon />} onClick={() => onSelectFeature(FeatureType.CAPTION_GENERATOR)} />
      <FeatureCard title="Generator Gambar AI" description="Buat gambar produk unik dari teks. Gunakan Asisten Ide untuk inspirasi." icon={<MagicIcon />} onClick={() => onSelectFeature(FeatureType.AI_IMAGE_GENERATOR)} />
      <FeatureCard title="Generator Video AI" description="Ubah foto jadi video promosi. Minta ide cerita dari Asisten AI." icon={<VideoIcon />} onClick={() => onSelectFeature(FeatureType.AI_VIDEO_GENERATOR)} />
      <FeatureCard title="Editor Gambar AI" description="Edit foto dengan perintah. Ganti background, perbaiki warna, plus undo/redo." icon={<ImageIcon />} onClick={() => onSelectFeature(FeatureType.AI_IMAGE_EDITOR)} />
      <FeatureCard title="Template Gambar Promo" description="Cara cepat buat gambar promosi dengan upload foto dan tambah tulisan." icon={<ImageIcon />} onClick={() => onSelectFeature(FeatureType.IMAGE_TEMPLATE)} />
      <FeatureCard title="Prediksi Waktu Posting" description="Cari tahu kapan jam terbaik untuk upload konten agar maksimal." icon={<TimeIcon />} onClick={() => onSelectFeature(FeatureType.TIME_PREDICTOR)} />
    </div>
  </div>
);

// Footer aplikasi
const Footer: React.FC = () => (
    <footer className="text-center py-6 mt-12">
        <p className="text-gray-500 text-sm">&copy; {new Date().getFullYear()} BundaViral. Dibuat dengan ❤️ untuk para Bunda tangguh.</p>
    </footer>
);

export default App;
