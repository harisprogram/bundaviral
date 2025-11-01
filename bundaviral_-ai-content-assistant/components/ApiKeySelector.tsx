import React, { useState, useEffect } from 'react';
import type { ApiKeySelectorProps } from '../types';

// Fix: Removed conflicting global declaration for window.aistudio.
// The error messages indicate that this type is already declared elsewhere in the project,
// and redeclaring it here causes a conflict.

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
    const [isKeyRequired, setIsKeyRequired] = useState(false);

    useEffect(() => {
        const checkKey = async () => {
            if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
                const hasKey = await window.aistudio.hasSelectedApiKey();
                if (!hasKey) {
                    setIsKeyRequired(true);
                } else {
                    onKeySelected();
                }
            } else {
                 console.warn("aistudio functions not available. Assuming key is present.");
                 onKeySelected();
            }
        };
        checkKey();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSelectKey = async () => {
        try {
            await window.aistudio.openSelectKey();
            // Asumsi setelah dialog ditutup, kunci sudah terpilih.
            setIsKeyRequired(false);
            onKeySelected();
        } catch (error) {
            console.error("Error opening API key selection:", error);
        }
    };

    if (!isKeyRequired) {
        return null;
    }

    return (
        <div className="p-6 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg text-yellow-800">
            <h3 className="font-bold">Diperlukan Kunci API</h3>
            <p className="mt-2">Fitur video AI ini memerlukan Kunci API dari Google AI Studio untuk digunakan.</p>
            <p className="mt-1">Dengan mengklik tombol di bawah, Bunda akan diminta untuk memilih kunci API. Penggunaan API ini mungkin dikenakan biaya.</p>
            <p className="mt-2 text-sm">
                Informasi lebih lanjut tentang penagihan bisa dilihat di{' '}
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-yellow-900">
                    dokumentasi penagihan Gemini
                </a>.
            </p>
            <button
                onClick={handleSelectKey}
                className="mt-4 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-2 px-4 rounded-md transition"
            >
                Pilih Kunci API
            </button>
        </div>
    );
};

export default ApiKeySelector;
