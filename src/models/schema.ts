import { z } from 'zod';

export const CharacterSchema = z.enum(['Novi', 'Tavi', 'Brix']);
export type Character = z.infer<typeof CharacterSchema>;

export const SceneSchema = z.object({
  scene_id: z.string(),
  duration_seconds: z.number(),
  purpose: z.string(),
  location: z.string(),
  characters: z.array(CharacterSchema),
  action: z.string(),
  dialogue: z.array(z.object({
    character: z.string(),
    line: z.string(),
    animation_hint: z.string().optional()
  })).optional(),
  camera: z.string(),
  visual_style: z.string(),
  audio: z.string().optional(),
  viewer_interaction: z.string().nullable().optional(),
  continuity_from_previous_scene: z.string().optional(),
  references: z.array(z.string()),
  veo_prompt: z.string().optional(),
});
export type Scene = z.infer<typeof SceneSchema>;

export const EpisodeSchema = z.object({
  title: z.string(),
  target_age: z.string(),
  premise: z.string(),
  characters: z.array(CharacterSchema),
  story_arc: z.object({
    beginning: z.string(),
    middle: z.string(),
    ending: z.string(),
  }),
  viewer_interaction_moments: z.array(z.string()),
  scene_list: z.array(z.string()), // e.g. scene IDs or brief descriptions
});
export type Episode = z.infer<typeof EpisodeSchema>;

export const QAScoreSchema = z.object({
  character_consistency: z.number().min(0).max(10),
  environment: z.number().min(0).max(10),
  animation: z.number().min(0).max(10),
  camera: z.number().min(0).max(10),
  story_clarity: z.number().min(0).max(10),
  audio: z.number().min(0).max(10).optional(),
  continuity: z.number().min(0).max(10),
  overall: z.number().min(0).max(10),
  approved: z.boolean(),
  problems: z.array(z.string()),
  recommended_changes: z.array(z.string()),
});
export type QAScore = z.infer<typeof QAScoreSchema>;

export const ContinuityStateSchema = z.object({
  characters: z.record(z.string(), z.any()), // Can be more strictly typed later
  location: z.string(),
  time: z.string(),
  clues_discovered: z.array(z.string()),
  current_objective: z.string(),
  previous_scene: z.string().nullable(),
});
export type ContinuityState = z.infer<typeof ContinuityStateSchema>;
