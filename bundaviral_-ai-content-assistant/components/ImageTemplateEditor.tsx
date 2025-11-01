
import React, { useState, useRef, useEffect } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

// Komponen untuk membuat template gambar promosi sederhana
const ImageTemplateEditor: React.FC = () => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [productName, setProductName] = useLocalStorage('templateProductName', 'Produk Unggulan');
  const [price, setPrice] = useLocalStorage('templatePrice', 'Rp 100.000');
  const [promoText, setPromoText] = useLocalStorage('templatePromoText', 'Diskon 50%!');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Bersihkan canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Latar belakang default
    ctx.fillStyle = '#fce7f3'; // Warna pink muda
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Gambar produk jika ada
    if (image) {
      const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
      const x = (canvas.width / 2) - (image.width / 2) * scale;
      const y = (canvas.height / 2) - (image.height / 2) * scale;
      ctx.drawImage(image, x, y, image.width * scale, image.height * scale);
    } else {
      ctx.fillStyle = '#be185d';
      ctx.font = "20px Poppins";
      ctx.textAlign = "center";
      ctx.fillText("Upload gambar produk Bunda di sini", canvas.width / 2, canvas.height / 2);
    }

    // Tambahkan overlay semi-transparan untuk teks agar mudah dibaca
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(0, canvas.height - 150, canvas.width, 150);

    // Teks Promo
    ctx.fillStyle = '#be185d'; // Warna pink tua
    ctx.font = 'bold 36px Poppins';
    ctx.textAlign = 'left';
    ctx.fillText(promoText, 20, canvas.height - 100);

    // Teks Nama Produk
    ctx.fillStyle = '#374151'; // Warna abu-abu tua
    ctx.font = '24px Poppins';
    ctx.fillText(productName, 20, canvas.height - 60);

    // Teks Harga
    ctx.fillStyle = '#16a34a'; // Warna hijau
    ctx.font = 'bold 28px Poppins';
    ctx.fillText(price, 20, canvas.height - 25);
  };

  useEffect(() => {
    drawCanvas();
  }, [image, productName, price, promoText]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
        };
        img.src = e.target.result as string;
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'promosi-bunda-viral.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };
  
  const triggerFileInput = () => {
      fileInputRef.current?.click();
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Template Gambar Promosi</h2>
      <div className="grid md:grid-cols-2 gap-8">
        {/* Kolom kontrol */}
        <div className="flex flex-col space-y-4">
          <div>
            <label className="font-medium text-gray-700">Upload Gambar Produk</label>
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            <button onClick={triggerFileInput} className="mt-2 w-full bg-pink-100 text-pink-700 font-semibold py-2 px-4 rounded-lg hover:bg-pink-200 transition">Pilih Gambar</button>
          </div>
          <div>
            <label htmlFor="productName" className="font-medium text-gray-700">Nama Produk</label>
            <input id="productName" type="text" value={productName} onChange={(e) => setProductName(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500" />
          </div>
          <div>
            <label htmlFor="price" className="font-medium text-gray-700">Harga</label>
            <input id="price" type="text" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500" />
          </div>
          <div>
            <label htmlFor="promoText" className="font-medium text-gray-700">Teks Promo</label>
            <input id="promoText" type="text" value={promoText} onChange={(e) => setPromoText(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500" />
          </div>
          <button onClick={handleDownload} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-full transition-all duration-300">
            Download Gambar
          </button>
        </div>
        {/* Kolom canvas */}
        <div>
          <canvas ref={canvasRef} width={500} height={500} className="w-full h-auto border-2 border-gray-300 rounded-lg"></canvas>
        </div>
      </div>
    </div>
  );
};

export default ImageTemplateEditor;
