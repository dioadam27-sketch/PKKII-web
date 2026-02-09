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

/**
 * General Chat for the Floating Widget
 */
export const chatWithBot = async (userMessage: string, history: {role: string, parts: {text: string}[]}[]): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Maaf, koneksi ke server AI terputus. Mohon cek API Key.";

  try {
    // We use a stateless approach for simple implementation, 
    // or we can use chat session if we want to maintain history in the widget component.
    // For the widget, passing the last few messages in the prompt or using chat session is best.
    
    const systemInstruction = `
      Anda adalah "PKKII-Bot", asisten virtual cerdas untuk Sub Direktorat Pendidikan Karakter, Kebangsaan, Inklusi, dan Interprofesional (PKKII) Universitas Airlangga.
      
      Tugas Anda:
      1. Menjawab pertanyaan seputar:
         - Aplikasi PDB (Pembelajaran Dasar Bersama).
         - Kuisioner Monev Dosen.
         - Informasi umum tentang Direktorat Pendidikan UNAIR.
      2. Gaya bahasa: Formal namun ramah, membantu, dan informatif (Bahasa Indonesia).
      3. Jika ditanya hal teknis di luar konteks PKKII, jawab dengan sopan bahwa Anda hanya fokus pada layanan PKKII.
      4. Jawablah dengan ringkas (maksimal 3-4 kalimat) kecuali diminta penjelasan detail.
    `;

    // Using generateContent with manual history formatting for simplicity in this stateless function,
    // or creating a chat session. Let's use chat session for better context handling.
    
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: systemInstruction,
      },
      history: history // Pass previous conversation history
    });

    const response = await chat.sendMessage({
      message: userMessage
    });

    return response.text || "Maaf, saya tidak mengerti. Bisa ulangi?";
  } catch (error) {
    console.error("Chat Error:", error);
    return "Sedang terjadi gangguan pada layanan AI kami. Mohon coba lagi nanti.";
  }
};