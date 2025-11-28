import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getMathStory = async (a: number, b: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a very short, fun, 1-sentence story for a child that involves the multiplication math problem: ${a} x ${b}. Use emojis.`,
      config: {
        systemInstruction: "You are a cheerful math tutor for 7-year-olds.",
        temperature: 0.7,
      }
    });
    return response.text || "Let's multiply!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Math is fun! Can you solve this one?";
  }
};

export const getExplanation = async (a: number, b: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Explain how to solve ${a} x ${b} to a child using simple repeated addition or a visual grouping metaphor. Keep it under 20 words.`,
      config: {
        systemInstruction: "You are a helpful teacher.",
      }
    });
    return response.text || `${a} groups of ${b} makes ${a * b}!`;
  } catch (error) {
    console.error("Gemini Error:", error);
    return `Think of it as adding ${b}, ${a} times!`;
  }
};

export const getEncouragement = async (score: number, total: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Give a short, enthusiastic message for a child who got ${score} out of ${total} correct on a multiplication quiz. Use emojis.`,
    });
    return response.text || "Great job! Keep practicing!";
  } catch (error) {
    return "You did awesome! Keep it up!";
  }
};
