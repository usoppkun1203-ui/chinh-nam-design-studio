import { GoogleGenAI } from "@google/genai";
import { GenerationConfig, ImageSize, AspectRatio } from '../types';
import { GEMINI_MODEL } from '../constants';

export const generateImage = async (config: GenerationConfig): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const parts: any[] = [];

  // Add reference image if present (as inline data)
  if (config.referenceImage) {
    // Remove data URI scheme if present to get raw base64
    const base64Data = config.referenceImage.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
    
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: 'image/png', // Assuming PNG or standard image type
      },
    });
  }

  // Add the text prompt
  parts.push({
    text: config.prompt,
  });

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
          imageSize: config.imageSize,
        },
      },
    });

    // Extract the generated image
    // The response structure for images in Gemini 3.0 Pro might contain inlineData
    for (const candidate of response.candidates || []) {
      for (const part of candidate.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image generated in the response.");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
