import { GoogleGenAI, Type } from "@google/genai";
import { Translation } from '../types';
import { ApiKeyError, TranslationError } from '../lib/errors';

export const translateText = async (text: string, languages: string[]): Promise<Translation[]> => {
  try {
    if (!process.env.API_KEY) {
      throw new ApiKeyError("API key is not configured.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `Translate the following text into these languages: ${languages.join(', ')}. Respond with ONLY a valid JSON array where each object has a "language" key (the name of the language in English) and a "translation" key (the translated text).

Text to translate:
---
${text}
---
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                language: {
                  type: Type.STRING,
                  description: 'The language of the translation.',
                },
                translation: {
                  type: Type.STRING,
                  description: 'The translated text.',
                },
              },
              required: ['language', 'translation'],
            },
          },
        },
    });

    const jsonString = response.text;
    const translations: Translation[] = JSON.parse(jsonString);
    
    const languageOrder = languages.reduce((acc, lang, index) => {
        acc[lang.toLowerCase()] = index;
        return acc;
    }, {} as Record<string, number>);

    translations.sort((a, b) => {
        const indexA = languageOrder[a.language.toLowerCase()] ?? Infinity;
        const indexB = languageOrder[b.language.toLowerCase()] ?? Infinity;
        return indexA - indexB;
    });

    return translations;

  } catch (error) {
    console.error("Error in translateText:", error);
    if (error instanceof ApiKeyError) {
        throw error;
    }
    
    let errorMessage = "An unknown error occurred while generating the translation.";
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            throw new ApiKeyError('Your API key is invalid. Please check your configuration.');
        }
        errorMessage = `Failed to generate translation. Details: ${error.message}`;
    }
    
    throw new TranslationError(errorMessage);
  }
};

export const summarizeText = async (text: string): Promise<string> => {
    try {
        if (!process.env.API_KEY) {
          throw new ApiKeyError("API key is not configured.");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
        const prompt = `Summarize the following text concisely and clearly:

        ---
        ${text}
        ---
        `;
    
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
    
        return response.text;
    
      } catch (error) {
        console.error("Error in summarizeText:", error);
        if (error instanceof ApiKeyError) {
            throw error;
        }
        
        let errorMessage = "An unknown error occurred while generating the summary.";
        if (error instanceof Error) {
            if (error.message.includes('API key not valid')) {
                throw new ApiKeyError('Your API key is invalid. Please check your configuration.');
            }
            errorMessage = `Failed to generate summary. Details: ${error.message}`;
        }
        
        throw new TranslationError(errorMessage);
      }
};

export const proofreadText = async (text: string): Promise<string> => {
    try {
        if (!process.env.API_KEY) {
          throw new ApiKeyError("API key is not configured.");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
        const prompt = `Correct any spelling and grammar mistakes in the following text. Return only the corrected text without any introductory phrases, explanations, or markdown formatting.

Original Text:
---
${text}
---

Corrected Text:`;
    
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
    
        return response.text.trim();
    
      } catch (error) {
        console.error("Error in proofreadText:", error);
        if (error instanceof ApiKeyError) {
            throw error;
        }
        
        let errorMessage = "An unknown error occurred while proofreading the text.";
        if (error instanceof Error) {
            if (error.message.includes('API key not valid')) {
                throw new ApiKeyError('Your API key is invalid. Please check your configuration.');
            }
            errorMessage = `Failed to proofread text. Details: ${error.message}`;
        }
        
        throw new TranslationError(errorMessage);
      }
};

export const extractTextFromImage = async (imageBase64: string, mimeType: string): Promise<string> => {
    try {
      if (!process.env.API_KEY) {
        throw new ApiKeyError("API key is not configured.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
      const imagePart = {
        inlineData: {
          data: imageBase64,
          mimeType: mimeType,
        },
      };
  
      const textPart = {
        text: "Extract all text from this image. If there is no text, return an empty string.",
      };
  
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: { parts: [imagePart, textPart] },
      });
  
      return response.text.trim();
  
    } catch (error) {
      console.error("Error in extractTextFromImage:", error);
      if (error instanceof ApiKeyError) {
          throw error;
      }
      
      let errorMessage = "An unknown error occurred while extracting text from the image.";
      if (error instanceof Error) {
          if (error.message.includes('API key not valid')) {
              throw new ApiKeyError('Your API key is invalid. Please check your configuration.');
          }
          errorMessage = `Failed to extract text. Details: ${error.message}`;
      }
      
      throw new TranslationError(errorMessage);
    }
  };