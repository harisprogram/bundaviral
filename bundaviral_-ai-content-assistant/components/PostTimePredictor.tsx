
import React, { useState } from 'react';

// Daftar waktu posting terbaik (simulasi, bukan data asli)
const bestTimes = [
  "Senin, 10:00 WIB (Orang mulai kerja)",
  "Selasa, 19:00 WIB (Orang istirahat malam)",
  "Rabu, 12:00 WIB (Jam makan siang)",
  "Kamis, 20:00 WIB (Malam santai)",
  "Jumat, 16:00 WIB (Menjelang akhir pekan)",
  "Sabtu, 11:00 WIB (Pagi santai di akhir pekan)",
  "Minggu, 19:30 WIB (Malam sebelum mulai kerja)",
];

// Komponen untuk fitur prediksi waktu posting
const PostTimePredictor: React.FC = () => {
  const [predictedTime, setPredictedTime] = useState<string | null>(null);

  const handlePredict = () => {
    // Pilih waktu secara acak dari daftar
    const randomIndex = Math.floor(Math.random() * bestTimes.length);
    setPredictedTime(bestTimes[randomIndex]);
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-lg mx-auto text-center">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Prediksi Waktu Viral</h2>
      <p className="text-gray-600 mb-6">Cari tahu kapan waktu terbaik untuk posting konten Bunda agar dilihat banyak orang!</p>
      
      <button
        onClick={handlePredict}
        className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105"
      >
        Cari Waktu Terbaik!
      </button>

      {predictedTime && (
        <div className="mt-8 p-6 bg-green-50 border-l-4 border-green-400 rounded-lg">
          <p className="text-gray-700">Waktu terbaik untuk posting adalah:</p>
          <p className="text-xl font-bold text-green-700 mt-2">{predictedTime}</p>
        </div>
      )}
    </div>
  );
};

export default PostTimePredictor;
