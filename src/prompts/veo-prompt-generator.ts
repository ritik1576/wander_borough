import { Scene } from '../models/schema';

export class VeoPromptGenerator {
  static generate(scene: Scene): string {
    const consistencyBlocks: Record<string, string> = {
      Novi: "Novi is a teal explorer character in a green explorer outfit with an orange scarf and brown backpack.",
      Tavi: "Tavi is a lavender/purple owl character with round gold glasses, a purple coat, and a teal feather accessory. She carries a notebook and pencil.",
      Brix: "Brix is an orange/brown beaver-like character in blue overalls with blue goggles on top of his head, a brown tool belt, a wrench, and a large beaver tail."
    };

    const chars = scene.characters || [];
    const charactersBlock = chars.map(c => `- ${consistencyBlocks[c]}`).join('\n');

    const sections: string[] = [];

    if (scene.purpose) {
      sections.push(`SCENE PURPOSE:\n${scene.purpose}`);
    }

    if (charactersBlock) {
      sections.push(`CHARACTER CONSISTENCY:\n${charactersBlock}`);
    }

    if (scene.action) {
      sections.push(`ACTION:\n${scene.action}`);
    }

    if (scene.location) {
      sections.push(`ENVIRONMENT & LOCATION:\n${scene.location}\nMaintain a sense of scale (tiny characters in a gigantic human world).`);
    }

    if (scene.camera || scene.visual_style) {
      const cam = [scene.camera, scene.visual_style].filter(Boolean).join('\n');
      sections.push(`CAMERA & ANIMATION:\n${cam}`);
    }

    if (scene.audio) {
      sections.push(`AUDIO:\n${scene.audio}`);
    }

    if (scene.dialogue && scene.dialogue.length > 0) {
      sections.push(`DIALOGUE:\n${JSON.stringify(scene.dialogue, null, 2)}`);
    }

    if (scene.continuity_from_previous_scene) {
      sections.push(`CONTINUITY (From previous scene):\n${scene.continuity_from_previous_scene}`);
    }

    const brixConstraint = chars.includes('Brix') ? "\n- Brix MUST NOT wear a yellow construction helmet. Keep his blue goggles permanently strapped on top of his head." : "";
    
    sections.push(`NEGATIVE CONSTRAINTS (CRITICAL):
- Use the uploaded Wander Borough master reference as the authoritative visual reference. Preserve its exact visual identity. Do not redesign, rebuild, recolor, or invent physical details for the city.
- Never redesign the characters.
- Never introduce unrequested characters.
- Never add clothing/accessories not specified.
- Never change character colors.${brixConstraint}`);

    const promptText = sections.join('\n\n').trim();
    this.validateScene(scene, promptText);
    return promptText;
  }

  static validateScene(scene: Scene, promptText: string) {
    const errors: string[] = [];
    
    // 1. Undefined values
    if (!scene.purpose || scene.purpose === 'undefined') errors.push('Scene purpose is missing or undefined.');
    if (!scene.action || scene.action === 'undefined') errors.push('Scene action is missing or undefined.');
    if (!scene.location || scene.location === 'undefined') errors.push('Scene environment/location is missing or undefined.');
    if (!scene.camera || scene.camera === 'undefined') errors.push('Scene camera is missing or undefined.');

    // 2. Conflicting character pronouns
    if (scene.characters?.includes('Tavi')) {
      const textToSearch = [scene.action, scene.purpose, scene.camera, ...(scene.dialogue || []).map(d => d.animation_hint)].join(' ');
      if (/\bTavi\b.{0,50}\b(he|him|his)\b/i.test(textToSearch)) {
        errors.push('Conflicting pronouns detected for Tavi (she/her expected).');
      }
    }

    // 3. Characters appearing in dialogue but not in the scene
    if (scene.dialogue) {
      scene.dialogue.forEach(d => {
        if (!scene.characters?.includes(d.character as any)) {
          errors.push(`Character ${d.character} is in dialogue but not in scene.characters.`);
        }
      });
    }

    // 4 & 5. Character reference checks
    const allowedChars = ['Novi', 'Tavi', 'Brix'];
    scene.characters?.forEach(c => {
      if (!allowedChars.includes(c)) {
        errors.push(`Character ${c} is in scene without a known reference.`);
      }
    });

    // 6. Newly invented clothing/accessories
    const textLower = promptText.toLowerCase();
    if (textLower.includes('helmet') && !scene.characters?.includes('Brix')) {
      errors.push('Unauthorized character accessory (helmet).');
    }
    // Only check clothing in action/descriptions, not blindly everywhere to avoid false positives on 'that', 'what', etc.
    const descriptionsLower = [scene.action, scene.camera, scene.purpose, scene.location, scene.visual_style].join(' ').toLowerCase();
    if (/\b(hat|shoes|jacket|boots)\b/i.test(descriptionsLower)) {
      errors.push('Unauthorized character accessories (hat, shoes, jacket, or boots).');
    }

    // 7. Contradictory character descriptions
    if (textLower.includes('yellow coat') || textLower.includes('red scarf')) {
      errors.push('Contradictory character description (colors do not match standard).');
    }

    // 8. Footprint and World Constraints
    if (/\b(boot|shoe|human footprint|human-shaped footprint)\b/i.test(descriptionsLower)) {
      errors.push('Invalid footprint description. Must be an animal footprint.');
    }
    if (/\b(brass treads|wooden gears)\b/i.test(descriptionsLower)) {
      errors.push('Invented mechanical construction details (brass treads, wooden gears) for Wander Borough.');
    }
    if (/\b(giant, glowing dandelions)\b/i.test(descriptionsLower)) {
      errors.push('Invalid environmental details (giant glowing dandelions).');
    }

    if (errors.length > 0) {
      throw new Error(`\n=== VALIDATION FAILURES ===\n- ${errors.join('\n- ')}\n===========================\n`);
    }
  }
}
