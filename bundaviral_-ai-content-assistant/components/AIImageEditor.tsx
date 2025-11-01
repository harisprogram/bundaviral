import React, { useState, useRef } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { editImage } from '../services/geminiService';
import AIResultDisplay from './AIResultDisplay';

const AIImageEditor: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editPrompt, setEditPrompt] = useLocalStorage('editPrompt', 'buat warnanya lebih cerah dan tajam');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State untuk riwayat (history)
  const [history, setHistory] = useState<string[]>([]);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState<number>(-1);

  // Ambil URL gambar berdasarkan state riwayat
  const originalImageUrl = history[0] || null;
  const currentImageUrl = history[currentHistoryIndex] || null;
  const canUndo = currentHistoryIndex > 0;
  const canRedo = currentHistoryIndex < history.length - 1;
  
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setImageFile(file);
      // Reset riwayat dengan gambar yang baru di-upload
      setHistory([objectUrl]);
      setCurrentHistoryIndex(0);
      setError(null);
    }
  };

  const handleGenerate = async () => {
    if (!imageFile) {
      setError("Pilih gambar yang mau diedit dulu, Bunda.");
      return;
    }
    if (!editPrompt.trim()) {
      setError("Tulis perintah editnya ya, Bunda.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const resultUrl = await editImage(editPrompt, imageFile);
      // Jika ada undo, hapus riwayat "redo" sebelum menambah editan baru
      const newHistory = history.slice(0, currentHistoryIndex + 1);
      newHistory.push(resultUrl);
      setHistory(newHistory);
      setCurrentHistoryIndex(newHistory.length - 1);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat mengedit gambar.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleUndo = () => {
    if (canUndo) {
      setCurrentHistoryIndex(currentHistoryIndex - 1);
    }
  };

  const handleRedo = () => {
    if (canRedo) {
      setCurrentHistoryIndex(currentHistoryIndex + 1);
    }
  };

  const triggerFileInput = () => {
      fileInputRef.current?.click();
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Editor Gambar AI</h2>
      <p className="text-gray-600 mb-6 text-center">Upload gambar produk, lalu tulis perintah untuk mengubahnya. Ajaib!</p>
      
      <div className="mb-4">
        <label className="block text-gray-700 font-medium mb-2">1. Upload Gambar Bunda</label>
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
        <button onClick={triggerFileInput} className="w-full bg-pink-100 text-pink-700 font-semibold py-3 px-4 rounded-lg hover:bg-pink-200 transition">
          {imageFile ? `Mengganti: ${imageFile.name}` : "Pilih Gambar..."}
        </button>
        {/* Tampilkan gambar yang aktif di riwayat */}
        {currentImageUrl && <img src={currentImageUrl} alt="Preview" className="mt-4 rounded-lg max-h-60 mx-auto" />}
      </div>

      <div className="mb-6">
        <label htmlFor="editPrompt" className="block text-gray-700 font-medium mb-2">
          2. Tulis Perintah Edit (contoh: 'ganti background jadi taman bunga')
        </label>
        <input
          id="editPrompt"
          type="text"
          value={editPrompt}
          onChange={(e) => setEditPrompt(e.target.value)}
          placeholder="Tulis perintah di sini..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent transition"
        />
      </div>

      <button
        onClick={handleGenerate}
        disabled={isLoading || !imageFile}
        className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-6 rounded-full transition-all duration-300 flex items-center justify-center disabled:bg-pink-300 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Sedang Mengedit...' : 'Edit dengan AI!'}
      </button>

      {/* Kontrol Undo/Redo */}
      {history.length > 1 && (
        <div className="mt-6 flex items-center justify-center space-x-4">
            <button
                onClick={handleUndo}
                disabled={!canUndo || isLoading}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" /></svg>
                <span>Undo</span>
            </button>
            <button
                onClick={handleRedo}
                disabled={!canRedo || isLoading}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
                <span>Redo</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.933 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.333-4zM19.933 12.8a1 1 0 000-1.6l-5.333-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.333-4z" /></svg>
            </button>
        </div>
      )}

      {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

      <AIResultDisplay
        originalImageUrl={originalImageUrl}
        generatedImageUrl={currentHistoryIndex > 0 ? currentImageUrl : null}
        isLoading={isLoading}
      />
    </div>
  );
};

export default AIImageEditor;
