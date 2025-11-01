
import React, { useState, useRef } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { generateVideo, generateVisualIdeas } from '../services/geminiService';
import ApiKeySelector from './ApiKeySelector';
import LoadingSpinner from './LoadingSpinner';

const aspectRatios: ('16:9' | '9:16')[] = ["16:9", "9:16"];

const AIVideoGenerator: React.FC = () => {
  const [isKeySelected, setIsKeySelected] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useLocalStorage('videoGenPrompt', 'buat gambar ini bergerak, daunnya bergoyang dan ada kupu-kupu terbang');
  const [aspectRatio, setAspectRatio] = useLocalStorage<'16:9' | '9:16'>('videoGenAspectRatio', '16:9');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State untuk Asisten Ide Visual
  const [ideaProduct, setIdeaProduct] = useState('');
  const [visualIdeas, setVisualIdeas] = useState('');
  const [isIdeaLoading, setIsIdeaLoading] = useState(false);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageUrl(URL.createObjectURL(file));
      setGeneratedVideoUrl(null);
    }
  };

  const handleProgress = (message: string) => {
    setLoadingMessage(message);
  };
  
  const resetKeySelection = () => {
      setIsKeySelected(false);
  }

  const handleGenerateIdeas = async () => {
    if (!ideaProduct.trim()) return;
    setIsIdeaLoading(true);
    setVisualIdeas('');
    const ideas = await generateVisualIdeas(ideaProduct);
    setVisualIdeas(ideas.replace(/gambar/gi, 'video')); // Ganti kata 'gambar' jadi 'video'
    setIsIdeaLoading(false);
  };

  const handleGenerate = async () => {
    if (!imageFile) {
      setError("Pilih gambar untuk memulai video dulu, Bunda.");
      return;
    }
    if (!prompt.trim()) {
      setError("Jelaskan video seperti apa yang Bunda inginkan.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedVideoUrl(null);
    setLoadingMessage("Mempersiapkan pembuatan video...");

    try {
      const resultUrl = await generateVideo(prompt, imageFile, aspectRatio, handleProgress);
      setGeneratedVideoUrl(resultUrl);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat membuat video.");
      if (err.message?.includes("API key not found")) {
        resetKeySelection();
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const triggerFileInput = () => {
      fileInputRef.current?.click();
  }

  if (!isKeySelected) {
    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Generator Video AI</h2>
            <p className="text-gray-600 mb-6 text-center">Ubah gambar statis menjadi video menarik dengan kekuatan AI!</p>
            <ApiKeySelector onKeySelected={() => setIsKeySelected(true)} />
        </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Generator Video AI</h2>
      <p className="text-gray-600 mb-6 text-center">Upload gambar, jelaskan maunya Bunda, dan biarkan AI membuat videonya!</p>
      
       {/* Asisten Ide Visual */}
      <div className="mb-6 p-4 bg-pink-50 rounded-lg border border-pink-200">
        <h3 className="font-semibold text-pink-800 mb-2">Butuh Ide Video?</h3>
        <p className="text-sm text-gray-600 mb-2">Ketik produk Bunda, AI akan kasih ide gerakan atau ceritanya.</p>
        <div className="flex gap-2">
            <input
                type="text"
                value={ideaProduct}
                onChange={(e) => setIdeaProduct(e.target.value)}
                placeholder="Contoh: Kopi susu dingin"
                className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm"
            />
            <button onClick={handleGenerateIdeas} disabled={isIdeaLoading} className="bg-pink-200 text-pink-800 font-semibold px-4 rounded-md disabled:opacity-50">
                {isIdeaLoading ? <LoadingSpinner/> : 'Beri Aku Ide!'}
            </button>
        </div>
        {visualIdeas && <div className="mt-3 text-sm text-gray-700 whitespace-pre-wrap p-3 bg-white rounded-md">{visualIdeas}</div>}
      </div>
      
      <div className="mb-4">
        <label className="block text-gray-700 font-medium mb-2">1. Upload Gambar Awal</label>
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
        <button onClick={triggerFileInput} className="w-full bg-pink-100 text-pink-700 font-semibold py-3 px-4 rounded-lg hover:bg-pink-200 transition">
            {imageFile ? `Mengganti: ${imageFile.name}` : "Pilih Gambar..."}
        </button>
        {imageUrl && <img src={imageUrl} alt="Preview" className="mt-4 rounded-lg max-h-60 mx-auto" />}
      </div>

      <div className="mb-4">
        <label htmlFor="prompt" className="block text-gray-700 font-medium mb-2">2. Jelaskan Gerakan atau Cerita Video</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Contoh: 'awan bergerak perlahan, air terjun mengalir deras'"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
          rows={3}
        />
      </div>

      <div className="mb-6">
        <label className="block text-gray-700 font-medium mb-2">3. Pilih Ukuran Video</label>
        <div className="flex gap-2">
          {aspectRatios.map(ar => (
            <button
              key={ar}
              onClick={() => setAspectRatio(ar)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                aspectRatio === ar ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {ar === '16:9' ? 'Landscape (FB/YT)' : 'Portrait (TikTok/IG)'}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={isLoading || !imageFile}
        className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-6 rounded-full transition-all duration-300 flex items-center justify-center disabled:bg-pink-300 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Sedang Membuat Video...' : 'Buatkan Video!'}
      </button>

      {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

      {isLoading && (
        <div className="mt-8 p-6 bg-blue-50 rounded-lg border flex flex-col items-center justify-center">
          <LoadingSpinner />
          <p className="text-blue-700 mt-4 font-semibold text-center">{loadingMessage}</p>
        </div>
      )}

      {generatedVideoUrl && !isLoading && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Video Bunda sudah jadi! 🎉</h3>
          <video src={generatedVideoUrl} controls className="w-full rounded-lg shadow-md"></video>
          <a href={generatedVideoUrl} download="video-ai-bunda-viral.mp4" className="mt-4 inline-block w-full text-center bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-full transition-all duration-300">
            Download Video
          </a>
        </div>
      )}

    </div>
  );
};

export default AIVideoGenerator;
