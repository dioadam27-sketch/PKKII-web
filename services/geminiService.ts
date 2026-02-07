import { GoogleGenAI } from "@google/genai";

// Initialize the client securely
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Analyzes the sentiment and provides constructive feedback for Monev inputs.
 */
export const analyzeMonevFeedback = async (feedback: string, category: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Maaf, layanan AI tidak tersedia saat ini (API Key missing).";

  try {
    const prompt = `
      Bertindaklah sebagai konsultan HR dan manajemen profesional.
      Analisis umpan balik berikut dari karyawan mengenai kategori "${category}".
      
      Umpan balik: "${feedback}"
      
      Tugas:
      1. Tentukan sentimen (Positif/Netral/Negatif).
      2. Berikan 1-2 saran tindakan perbaikan atau respons manajemen yang profesional dan empatik dalam bahasa Indonesia.
      
      Format output: Ringkas dan langsung pada inti saran.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Tidak dapat menghasilkan analisis.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan saat menghubungi layanan AI.";
  }
};

/**
 * Generates a business insight or summary for the Web App Dashboard.
 */
export const generateBusinessInsight = async (dataContext: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "AI Service Unavailable";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Buatkan insight bisnis singkat (max 50 kata) yang motivasional berdasarkan konteks ini: ${dataContext}. Gunakan Bahasa Indonesia formal.`,
    });
    return response.text || "Data tidak tersedia.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Gagal memuat insight.";
  }
};