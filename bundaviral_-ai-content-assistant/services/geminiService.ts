
import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { GenerateContentResponse, GenerateVideosOperation } from "@google/genai";

// Fungsi helper untuk mengubah file menjadi string base64
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                reject(new Error("Failed to read file as base64 string."));
            }
        };
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
};

// Fungsi untuk membuat instance GoogleGenAI dengan API key terbaru.
// Ini penting, terutama untuk VEO, agar selalu menggunakan kunci yang dipilih pengguna.
const getAiClient = () => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};


// Membuat caption dan hashtag promosi menggunakan AI
export const generateCaption = async (productInfo: string, tone: string): Promise<string> => {
    try {
        const ai = getAiClient();
        const prompt = `Buatkan 5 pilihan caption promosi yang menarik untuk produk '${productInfo}' untuk TikTok dan Facebook. Gunakan gaya bahasa yang ${tone}. Sertakan juga 10 hashtag yang relevan dan viral untuk setiap caption. Buat seolah-olah yang menulis adalah seorang ibu yang juga pengusaha. Format respons dalam Markdown.`;
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.8,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error generating caption:", error);
        return "Maaf, terjadi kesalahan saat membuat caption. Coba lagi nanti.";
    }
};

// Fungsi baru untuk memberikan ide visual
export const generateVisualIdeas = async (productInfo: string): Promise<string> => {
    try {
        const ai = getAiClient();
        const prompt = `Berikan 3 ide visual kreatif untuk promosi produk '${productInfo}' di media sosial seperti TikTok dan Facebook. Jelaskan idenya dalam satu kalimat singkat untuk setiap ide, cocok untuk dijadikan prompt di AI Image Generator.`;
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.9,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error generating visual ideas:", error);
        return "Gagal mendapatkan ide. Coba lagi.";
    }
};

// Mengedit gambar berdasarkan perintah teks
export const editImage = async (prompt: string, imageFile: File): Promise<string> => {
    const ai = getAiClient();
    const base64Data = await fileToBase64(imageFile);

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: base64Data,
                        mimeType: imageFile.type,
                    },
                },
                {
                    text: prompt,
                },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error("Tidak dapat menghasilkan gambar. Coba lagi dengan prompt yang berbeda.");
};


// Membuat gambar baru dari teks
export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
        },
    });

    const generatedImage = response.generatedImages[0];
    if (generatedImage?.image?.imageBytes) {
        return `data:image/png;base64,${generatedImage.image.imageBytes}`;
    }
    throw new Error("Tidak dapat menghasilkan gambar. Coba lagi dengan prompt yang berbeda.");
};


// Membuat video dari gambar dan teks
export const generateVideo = async (
    prompt: string,
    imageFile: File,
    aspectRatio: '16:9' | '9:16',
    onProgress: (message: string) => void
): Promise<string> => {
    const ai = getAiClient();
    onProgress("Mengubah gambar menjadi format yang sesuai...");
    const base64Data = await fileToBase64(imageFile);

    onProgress("Mengirim permintaan pembuatan video ke AI...");
    let operation: GenerateVideosOperation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        image: {
            imageBytes: base64Data,
            mimeType: imageFile.type,
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio,
        }
    });

    onProgress("Video sedang diproses oleh AI. Ini mungkin butuh beberapa menit...");
    const pollInterval = 10000; // Poll every 10 seconds

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        onProgress("Memeriksa status video... Harap bersabar ya, Bunda.");
        try {
          operation = await ai.operations.getVideosOperation({ operation: operation });
        } catch(e: any) {
            if (e.message?.includes("Requested entity was not found")) {
                throw new Error("API key not found. Please re-select your API key.");
            }
            throw e;
        }
    }

    onProgress("Video berhasil dibuat! Mengunduh video...");
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!downloadLink) {
        throw new Error("Gagal mendapatkan link download video dari AI.");
    }
    
    // API key harus ditambahkan ke URL download
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!response.ok) {
        throw new Error(`Gagal mengunduh video: ${response.statusText}`);
    }

    const videoBlob = await response.blob();
    return URL.createObjectURL(videoBlob);
};
