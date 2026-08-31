import fs from 'fs';
import path from 'path';
import { LLMProvider } from '../providers';
import { Episode } from '../models/schema';
import { saveStory } from './story';

export class EpisodePlanner {
  constructor(private llm: LLMProvider) {}

  async createEpisodePlan(idea: string, episodeDir: string): Promise<Episode> {
    const prompt = `
Create an episode plan for a children's cartoon "Wander Borough".
Idea: "${idea}"

Brand Concept: A tiny mobile city travels through a gigantic human world and encounters mysteries, adventures and unusual situations.
Characters: 
- Novi (Explorer, brave, curious, teal, green outfit, orange scarf)
- Tavi (Thinker/clue finder, intelligent, lavender owl, round gold glasses, purple coat)
- Brix (Builder/comic relief, orange/brown beaver, blue overalls, blue goggles on head, wrench)

The output must be JSON with title, target_age (6-9 years old), premise, characters array, story_arc (beginning, middle, ending), viewer_interaction_moments array, and scene_list array (8 to 12 brief scene descriptions for a 60-90s pilot).
    `;

    const systemInstruction = `You are the lead writer. Output only raw, valid JSON.`;
    const episode = await this.llm.generateJSON<Episode>(prompt, null, systemInstruction);

    // Save outputs
    if (!fs.existsSync(episodeDir)) {
      fs.mkdirSync(episodeDir, { recursive: true });
    }
    fs.writeFileSync(path.join(episodeDir, 'episode.json'), JSON.stringify(episode, null, 2), 'utf-8');
    saveStory(episodeDir, episode);

    return episode;
  }
}
