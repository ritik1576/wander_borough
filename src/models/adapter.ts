import { Character, Scene } from './schema';

export function normalizeScene(raw: any): Partial<Scene> {
  const scene: Partial<Scene> = { ...raw };

  // Map known LLM alternative field names
  if (scene.location === undefined) scene.location = raw.setting;
  if (scene.action === undefined) scene.action = raw.action_summary;
  if (scene.camera === undefined) scene.camera = raw.camera_directions;
  if (scene.purpose === undefined) scene.purpose = raw.scene_purpose;

  // Clean up hallucinated city designs per Requirement 9
  if (scene.visual_style) {
    scene.visual_style = scene.visual_style.replace(/Wander Borough is a charming, tiny modular town built on top of clockwork gears and brass wheels\./g, '').trim();
  }

  // Extract characters if missing or empty
  if (!scene.characters || !Array.isArray(scene.characters) || scene.characters.length === 0) {
    const chars = new Set<Character>();
    const rawString = JSON.stringify(raw);
    if (rawString.includes('Novi')) chars.add('Novi');
    if (rawString.includes('Tavi')) chars.add('Tavi');
    if (rawString.includes('Brix')) chars.add('Brix');
    scene.characters = Array.from(chars);
  }

  return scene;
}
