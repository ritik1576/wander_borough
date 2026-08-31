export interface AudioPlan {
  narrator_lines: string[];
  character_dialogue: { character: string; line: string; timing_seconds: number }[];
  sfx: string[];
  ambience: string;
  music_mood: string;
}

// Scaffolding for future phase
