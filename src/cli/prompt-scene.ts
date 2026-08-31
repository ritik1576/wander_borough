import fs from 'fs';
import path from 'path';
import { Command } from 'commander';
import { VeoPromptGenerator } from '../prompts/veo-prompt-generator';
import { ReferenceManager } from '../references/reference-manager';
import { ManualVeoProvider } from '../providers/manual-veo';
import { Scene } from '../models/schema';

import { normalizeScene } from '../models/adapter';
import { validateSceneForPrompt } from '../models/validator';

export const promptSceneCommand = new Command('prompt-scene')
  .description('Generate a Veo Generation Card for a specific scene')
  .requiredOption('--episode <dir>', 'The episode directory name')
  .requiredOption('--scene <id>', 'The scene ID (e.g. scene-01)')
  .action(async (options) => {
    try {
      const sceneDir = path.join(process.cwd(), options.episode, 'scenes', options.scene);
      const sceneJsonPath = path.join(sceneDir, 'scene.json');
      
      if (!fs.existsSync(sceneJsonPath)) {
        throw new Error(`Scene not found at ${sceneJsonPath}`);
      }

      const rawScene = JSON.parse(fs.readFileSync(sceneJsonPath, 'utf-8'));
      const scene = normalizeScene(rawScene);
      validateSceneForPrompt(scene);
      
      const prompt = VeoPromptGenerator.generate(scene);
      const refs = ReferenceManager.getReferences(scene.characters);
      
      fs.writeFileSync(path.join(sceneDir, 'prompt.txt'), prompt, 'utf-8');
      fs.writeFileSync(path.join(sceneDir, 'references.json'), JSON.stringify(refs, null, 2), 'utf-8');
      
      const veoProvider = new ManualVeoProvider();
      await veoProvider.generateVideo(scene.scene_id, prompt, refs);
      
    } catch (err) {
      console.error('Error prompting scene:', err);
    }
  });
