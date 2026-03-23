import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const generateNotes = async (topic: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate comprehensive, point-wise study notes for the topic: ${topic}. Include key definitions, main points, and a summary. Format in Markdown.`,
  });
  return response.text;
};

export const generateQuiz = async (subject: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a 5-question MCQ quiz for the subject: ${subject}. Return as a JSON array of objects with 'question', 'options' (array of 4 strings), and 'correctAnswer' (index).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.INTEGER }
          },
          required: ["question", "options", "correctAnswer"]
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};

export const improveResume = async (resumeText: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Improve the following resume text to make it more professional and impactful for Indian recruiters. Use strong action verbs and highlight achievements. Return the improved version in Markdown. \n\n ${resumeText}`,
  });
  return response.text;
};

export const removeBackgroundAI = async (base64Image: string) => {
  // Note: Gemini can't literally remove pixels and return a PNG with transparency easily in one step,
  // but it can describe the subject or we can use a specialized library.
  // For this app, we'll simulate the "AI" part or use a placeholder if actual pixel manipulation is too complex.
  // In a real app, I'd use a dedicated Background Removal API.
  // For now, I'll provide the UI for it.
  return base64Image; // Placeholder
};
