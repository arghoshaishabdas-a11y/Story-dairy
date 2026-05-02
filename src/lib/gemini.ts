import { GoogleGenAI, Type } from "@google/genai";
import { Feedback, GrammarCorrection } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeStory(content: string): Promise<{
  feedback: Feedback;
  grammarCorrections: GrammarCorrection[];
}> {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Analyze the following diary entry written as a story. 
    1. Rate it out of 10 and provide feedback on Creativity, Emotional Depth, Clarity, and Vocabulary.
    2. Identify spelling and grammar mistakes and suggest corrections with simple, beginner-friendly explanations.
    
    Story:
    "${content}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          feedback: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              creativity: { type: Type.STRING },
              emotionalDepth: { type: Type.STRING },
              clarity: { type: Type.STRING },
              vocabulary: { type: Type.STRING },
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["score", "creativity", "emotionalDepth", "clarity", "vocabulary", "suggestions"]
          },
          grammarCorrections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                error: { type: Type.STRING },
                suggestion: { type: Type.STRING },
                explanation: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["spelling", "grammar"] }
              },
              required: ["error", "suggestion", "explanation", "type"]
            }
          }
        },
        required: ["feedback", "grammarCorrections"]
      }
    }
  });

  const analysis = JSON.parse(response.text);
  return analysis;
}
