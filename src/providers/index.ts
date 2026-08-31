export interface LLMProvider {
  generateText(prompt: string, systemInstruction?: string): Promise<string>;
  generateJSON<T>(prompt: string, schema: any, systemInstruction?: string): Promise<T>;
}

export interface VideoProvider {
  generateVideo(sceneId: string, prompt: string, references: string[]): Promise<void>;
}
