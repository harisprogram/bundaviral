
import React from 'react';
import type { FeatureCardProps } from '../types';

// Komponen untuk menampilkan kartu fitur di halaman utama
const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, icon, onClick }) => (
  <div
    onClick={onClick}
    className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transform transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-pink-400"
  >
    <div className="flex items-center justify-center h-16 w-16 rounded-full bg-pink-100 text-pink-500 mb-4">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default FeatureCard;
