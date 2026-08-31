import { GoogleGenerativeAI } from '@google/generative-ai';
import { LLMProvider } from './index';

export class GoogleGenAIProvider implements LLMProvider {
  private genAI: GoogleGenerativeAI;
  private modelName: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing in environment variables.');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.modelName = 'gemini-3.5-flash'; // or the requested model for JSON generation
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const model = this.genAI.getGenerativeModel({
      model: this.modelName,
      ...(systemInstruction && { systemInstruction }),
    });

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  async generateJSON<T>(prompt: string, schema?: any, systemInstruction?: string): Promise<T> {
    const model = this.genAI.getGenerativeModel({
      model: this.modelName,
      generationConfig: {
        responseMimeType: 'application/json',
      },
      ...(systemInstruction && { systemInstruction }),
    });

    // If using gemini-2.5-pro, it handles JSON reasonably well.
    // We could pass responseSchema if we mapped Zod to OpenAPI schema, but for now we rely on the prompt instructing it.
    const fullPrompt = `${prompt}\n\nPlease respond ONLY with valid JSON.`;
    const result = await model.generateContent(fullPrompt);
    const text = result.response.text();
    try {
      return JSON.parse(text) as T;
    } catch (e) {
      console.error("Failed to parse JSON response:", text);
      throw e;
    }
  }
}
