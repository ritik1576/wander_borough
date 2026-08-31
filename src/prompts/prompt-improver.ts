import { LLMProvider } from '../providers';

export class PromptImprover {
  constructor(private llm: LLMProvider) {}

  async improvePrompt(originalPrompt: string, problems: string[], recommendations: string[]): Promise<string> {
    const prompt = `
The previous Veo prompt generated a video that failed QA.

Original Prompt:
${originalPrompt}

Problems Identified:
${problems.map(p => `- ${p}`).join('\n')}

Recommended Changes:
${recommendations.map(r => `- ${r}`).join('\n')}

Rewrite the prompt. Preserve everything that worked, and specifically incorporate the recommended changes to fix the problems. Output ONLY the new prompt text.
    `;

    return await this.llm.generateText(prompt, "You are an expert video generation prompt engineer.");
  }
}
