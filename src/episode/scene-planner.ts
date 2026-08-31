import { LLMProvider } from '../providers';
import { Scene } from '../models/schema';

export class ScenePlanner {
  constructor(private llm: LLMProvider) {}

  async planScene(
    episodeContext: string,
    sceneDescription: string,
    sceneId: string,
    previousSceneId: string | null
  ): Promise<Scene> {
    const prompt = `
Generate a detailed scene JSON for a children's cartoon called "Wander Borough".

Episode Context:
${episodeContext}

This Scene's Description:
${sceneDescription}

Previous Scene: ${previousSceneId || 'None (First Scene)'}

Characters available: Novi, Tavi, Brix.
The target length is roughly 8-10 seconds.
Provide visual style, camera directions, and a summary of the action.
Return valid JSON matching the schema.

CONTENT RULES:
1. CANONICAL vs CREATIVE CONTENT
   - CANONICAL (Never change): Character appearance/accessories, Wander Borough visual identity, recurring props.
   - CREATIVE (You can invent): Garden plants, weather, background scenery, temporary objects, scene-specific actions.
   - NEVER invent mechanical construction details (e.g., gears, treads, tracks) or architectural details for Wander Borough unless specifically defined.
2. If this is Scene 1, establish the world first. The scene MUST begin with:
   - Tiny Wander Borough traveling slowly
   - Enormous garden surrounding it
   - Clear scale difference
   - Novi, Tavi and Brix traveling together
   - Then the city encounters the footprint.
   (Do NOT begin the scene with characters already standing at the footprint unless specifically designed as a continuation).
3. FOOTPRINT RULE (If applicable):
   - The object is a giant ANIMAL footprint. Use exactly: "large natural animal footprint".
   - Specify: three rounded toe impressions, large central pad, soft soil, natural indentation.
   - NEVER describe it as a boot, shoe, human footprint, or human-shaped footprint.
4. Dialogue MUST be appropriate for children aged 6-9.
   - Use short, natural spoken English.
   - AVOID unnecessarily sophisticated phrases like "According to my calculations" or "truly colossal proportions".
5. Maintain character personalities:
   - Novi: curious, brave, energetic.
   - Tavi: smart, observant, calm, clue-focused.
   - Brix: funny, creative, slightly nervous, optimistic.
6. Tavi must consistently be referred to as "she/her".
    `;

    const systemInstruction = `You are a scriptwriter for Wander Borough. You must return valid JSON that conforms exactly to the provided structure requirements. No markdown code blocks, just raw JSON. The purpose field is REQUIRED and must never be undefined.`;
    
    // We don't have a rigid way to pass Zod to generateJSON natively without explicit JSON schema translation,
    // so we rely on the prompt instructing it. The generic <Scene> ensures TypeScript typings.
    return await this.llm.generateJSON<Scene>(prompt, null, systemInstruction);
  }
}
