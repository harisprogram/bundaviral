
import React, { useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { generateImage, generateVisualIdeas } from '../services/geminiService';
import AIResultDisplay from './AIResultDisplay';
import LoadingSpinner from './LoadingSpinner';

const aspectRatios = ["1:1", "16:9", "9:16", "4:3", "3:4"];

const AIImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useLocalStorage('imageGenPrompt', 'foto produk jilbab di atas meja kayu dengan hiasan bunga kering');
  const [aspectRatio, setAspectRatio] = useLocalStorage('imageGenAspectRatio', '1:1');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // State untuk Asisten Ide Visual
  const [ideaProduct, setIdeaProduct] = useState('');
  const [visualIdeas, setVisualIdeas] = useState('');
  const [isIdeaLoading, setIsIdeaLoading] = useState(false);

  const handleGenerateIdeas = async () => {
    if (!ideaProduct.trim()) return;
    setIsIdeaLoading(true);
    setVisualIdeas('');
    const ideas = await generateVisualIdeas(ideaProduct);
    setVisualIdeas(ideas);
    setIsIdeaLoading(false);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Jelaskan gambar yang Bunda inginkan.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedImageUrl(null);

    try {
      const resultUrl = await generateImage(prompt, aspectRatio);
      setGeneratedImageUrl(resultUrl);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat membuat gambar.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Generator Gambar AI</h2>
      <p className="text-gray-600 mb-6 text-center">Jelaskan maunya Bunda, atau minta ide dari Asisten AI, lalu biarkan AI yang buatkan gambarnya.</p>
      
      {/* Asisten Ide Visual */}
      <div className="mb-6 p-4 bg-pink-50 rounded-lg border border-pink-200">
        <h3 className="font-semibold text-pink-800 mb-2">Butuh Ide Visual?</h3>
        <p className="text-sm text-gray-600 mb-2">Ketik produk Bunda, nanti AI kasih ide promptnya.</p>
        <div className="flex gap-2">
            <input
                type="text"
                value={ideaProduct}
                onChange={(e) => setIdeaProduct(e.target.value)}
                placeholder="Contoh: Baju gamis lebaran"
                className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm"
            />
            <button onClick={handleGenerateIdeas} disabled={isIdeaLoading} className="bg-pink-200 text-pink-800 font-semibold px-4 rounded-md disabled:opacity-50">
                {isIdeaLoading ? <LoadingSpinner/> : 'Beri Aku Ide!'}
            </button>
        </div>
        {visualIdeas && <div className="mt-3 text-sm text-gray-700 whitespace-pre-wrap p-3 bg-white rounded-md">{visualIdeas}</div>}
      </div>

      <div className="mb-4">
        <label htmlFor="prompt" className="block text-gray-700 font-medium mb-2">
          1. Jelaskan gambar yang diinginkan (bisa salin dari ide di atas)
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Contoh: 'kue ulang tahun warna pink dengan hiasan unicorn di atas meja'"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
          rows={3}
        />
      </div>

      <div className="mb-6">
        <label className="block text-gray-700 font-medium mb-2">2. Pilih Ukuran Gambar (Aspek Rasio)</label>
        <div className="flex flex-wrap gap-2">
          {aspectRatios.map(ar => (
            <button
              key={ar}
              onClick={() => setAspectRatio(ar)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                aspectRatio === ar ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {ar}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={isLoading}
        className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-6 rounded-full transition-all duration-300 flex items-center justify-center disabled:bg-pink-300"
      >
        {isLoading ? 'Sedang Menggambar...' : 'Buatkan Gambar!'}
      </button>

      {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

      <AIResultDisplay
        generatedImageUrl={generatedImageUrl}
        isLoading={isLoading}
        loadingText="AI sedang menggambar, harap tunggu..."
      />
    </div>
  );
};

export default AIImageGenerator;
