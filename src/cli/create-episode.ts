import fs from 'fs';
import path from 'path';
import { Command } from 'commander';
import { GoogleGenAIProvider } from '../providers/google-genai';
import { EpisodePlanner } from '../episode/planner';
import { ScenePlanner } from '../episode/scene-planner';
import { Scene } from '../models/schema';

export const createEpisodeCommand = new Command('create-episode')
  .description('Create a new episode and generate its scenes')
  .requiredOption('--title <title>', 'The idea or title of the episode')
  .action(async (options) => {
    try {
      console.log(`Creating episode from idea: "${options.title}"...`);
      const llmProvider = new GoogleGenAIProvider();
      const episodePlanner = new EpisodePlanner(llmProvider);
      
      const episodeDirId = 'episode-' + Date.now();
      const episodeDir = path.join(process.cwd(), episodeDirId);
      
      // 1. Generate Episode Plan
      const episode = await episodePlanner.createEpisodePlan(options.title, episodeDir);
      console.log(`Episode generated! Title: ${episode.title}`);
      
      // 2. Generate Scenes
      const scenePlanner = new ScenePlanner(llmProvider);
      const scenesDir = path.join(episodeDir, 'scenes');
      fs.mkdirSync(scenesDir, { recursive: true });

      let prevSceneId: string | null = null;
      
      for (let i = 0; i < episode.scene_list.length; i++) {
        const sceneDesc = episode.scene_list[i];
        if (!sceneDesc) continue;
        const sceneId = `scene-${String(i + 1).padStart(2, '0')}`;
        console.log(`Generating ${sceneId}...`);
        
        const sceneContext = JSON.stringify({
          title: episode.title,
          premise: episode.premise,
          characters: episode.characters,
        });

        const scene = await scenePlanner.planScene(sceneContext, sceneDesc, sceneId, prevSceneId);
        scene.scene_id = sceneId; // force match ID
        
        const scenePathDir = path.join(scenesDir, sceneId);
        fs.mkdirSync(scenePathDir, { recursive: true });
        
        fs.writeFileSync(path.join(scenePathDir, 'scene.json'), JSON.stringify(scene, null, 2), 'utf-8');
        
        prevSceneId = sceneId;
      }

      console.log(`Success! Episode created at ./${episodeDirId}`);
    } catch (err) {
      console.error('Error creating episode:', err);
    }
  });
