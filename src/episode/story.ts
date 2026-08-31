import fs from 'fs';
import path from 'path';
import { Episode } from '../models/schema';

export function saveStory(episodeDir: string, episode: Episode): void {
  const storyPath = path.join(episodeDir, 'story.md');
  const content = `# ${episode.title}

## Premise
${episode.premise}

## Target Age
${episode.target_age}

## Characters
${episode.characters.join(', ')}

## Story Arc
**Beginning:**
${episode.story_arc.beginning}

**Middle:**
${episode.story_arc.middle}

**Ending:**
${episode.story_arc.ending}

## Viewer Interaction Moments
${episode.viewer_interaction_moments.map(v => `- ${v}`).join('\n')}

## Scenes Overview
${episode.scene_list.map((s, i) => `${i + 1}. ${s}`).join('\n')}
`;

  fs.writeFileSync(storyPath, content, 'utf-8');
}
