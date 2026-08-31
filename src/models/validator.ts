import { Scene } from './schema';

export function validateSceneForPrompt(scene: Partial<Scene>): asserts scene is Scene {
  const missing: string[] = [];
  
  if (!scene.purpose) missing.push('purpose');
  if (!scene.action) missing.push('action');
  if (!scene.location) missing.push('location');
  if (!scene.camera) missing.push('camera');
  
  if (!scene.characters || !Array.isArray(scene.characters)) {
    missing.push('characters');
  }
  
  if (missing.length > 0) {
    throw new Error(`Validation failed. Missing required fields: ${missing.join(', ')}`);
  }
}
