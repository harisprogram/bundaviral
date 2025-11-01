
import React, { useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { generateCaption } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

const tones = ["Lucu & Santai", "Informatif & Elegan", "Trendi & Gaul", "Menyentuh Hati"];

const CaptionGenerator: React.FC = () => {
  const [productInfo, setProductInfo] = useLocalStorage('productInfo', '');
  const [selectedTone, setSelectedTone] = useLocalStorage('selectedTone', 'Lucu & Santai');
  const [generatedCaption, setGeneratedCaption] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [savedCaptions, setSavedCaptions] = useLocalStorage<string[]>('savedCaptions', []);

  const handleGenerate = async () => {
    if (!productInfo.trim()) {
      setError("Mohon isi informasi produknya dulu ya, Bunda.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedCaption('');

    try {
      const result = await generateCaption(productInfo, selectedTone);
      setGeneratedCaption(result);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCopy = (type: 'caption' | 'hashtags') => {
    let textToCopy = '';
    if (type === 'caption') {
      // Menghapus hashtag dari teks
      textToCopy = generatedCaption.replace(/#\w+/g, '').replace(/[*#]/g, '').trim();
    } else {
      // Mengekstrak hanya hashtag
      const hashtags = generatedCaption.match(/#\w+/g);
      textToCopy = hashtags ? hashtags.join(' ') : '';
    }
    navigator.clipboard.writeText(textToCopy);
    alert(`${type === 'caption' ? 'Caption' : 'Hashtag'} berhasil disalin!`);
  }

  const saveCaption = () => {
    if (generatedCaption && !savedCaptions.includes(generatedCaption)) {
      setSavedCaptions([generatedCaption, ...savedCaptions].slice(0, 10)); // Simpan 10 terbaru
      alert('Hasil caption berhasil disimpan!');
    }
  };

  const removeSavedCaption = (index: number) => {
    setSavedCaptions(savedCaptions.filter((_, i) => i !== index));
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Generator Caption Ajaib</h2>
      <p className="text-gray-600 mb-6 text-center">Bingung mau nulis apa? Pilih gaya bahasa dan biarkan AI bantu Bunda!</p>
      
      <div className="mb-4">
        <label htmlFor="productInfo" className="block text-gray-700 font-medium mb-2">
          1. Ceritakan tentang produk Bunda
        </label>
        <textarea
          id="productInfo"
          value={productInfo}
          onChange={(e) => setProductInfo(e.target.value)}
          placeholder="Contoh: Jilbab instan bahan adem, banyak warna"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
          rows={3}
        ></textarea>
      </div>

      <div className="mb-6">
        <label className="block text-gray-700 font-medium mb-2">2. Pilih Gaya Bahasa</label>
        <div className="flex flex-wrap gap-2">
          {tones.map(tone => (
            <button
              key={tone}
              onClick={() => setSelectedTone(tone)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                selectedTone === tone ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {tone}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleGenerate}
        disabled={isLoading}
        className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-6 rounded-full transition-all duration-300 flex items-center justify-center disabled:bg-pink-300"
      >
        {isLoading ? <LoadingSpinner /> : 'Buatkan Caption!'}
      </button>

      {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

      {generatedCaption && (
        <div className="mt-8 p-6 bg-gray-50 rounded-lg border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Ini dia hasilnya, Bunda!</h3>
          <div className="whitespace-pre-wrap text-gray-700 p-4 bg-white rounded-md border" dangerouslySetInnerHTML={{ __html: generatedCaption.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }} />
           <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => handleCopy('caption')} className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-full">Salin Caption</button>
            <button onClick={() => handleCopy('hashtags')} className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-full">Salin Hashtag</button>
            <button onClick={saveCaption} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-full">Simpan Hasil</button>
          </div>
        </div>
      )}
      
      {savedCaptions.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Ide Caption Tersimpan</h3>
          <div className="space-y-4">
            {savedCaptions.map((caption, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg border relative">
                <button onClick={() => removeSavedCaption(index)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500">&times;</button>
                <div className="whitespace-pre-wrap text-gray-600 text-sm" dangerouslySetInnerHTML={{ __html: caption.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CaptionGenerator;
