
import { GoogleGenAI } from "@google/genai";

export async function generateDeepAnalysis(quizTitle: string, resultTitle: string, score: number, lang: string = 'ar') {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `As a behavioral psychology expert, provide a deep and detailed analysis for someone who got the result "${resultTitle}" in the "${quizTitle}" quiz with a score of ${score} out of 400. 
    Write the response in the language with code: "${lang}". 
    Include hidden psychological strengths, challenges, and one practical piece of customized advice. Use a professional and empathetic tone.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        temperature: 0.8,
        topP: 0.95
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating analysis:", error);
    return "An error occurred during analysis.";
  }
}

export async function translateQuiz(quiz: any, targetLang: string) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Translate this JSON quiz object to the language with code "${targetLang}". Keep the JSON structure identical. Only translate the string values.
    Quiz: ${JSON.stringify(quiz)}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        responseMimeType: "application/json"
      }
    });
    
    const translated = JSON.parse(response.text || "{}");
    return translated;
  } catch (error) {
    console.error("Quiz translation error:", error);
    return quiz;
  }
}

export async function translateUIStrings(baseStrings: any, targetLang: string) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Translate this JSON object containing UI strings to the language with code "${targetLang}". 
    Ensure the tone is professional, psychological, and engaging. Keep keys identical.
    Object: ${JSON.stringify(baseStrings)}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        responseMimeType: "application/json"
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("UI Translation error:", error);
    return baseStrings;
  }
}
