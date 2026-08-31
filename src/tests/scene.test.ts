/// <reference types="jest" />
import { normalizeScene } from '../models/adapter';
import { validateSceneForPrompt } from '../models/validator';
import { VeoPromptGenerator } from '../prompts/veo-prompt-generator';
import { ReferenceManager } from '../references/reference-manager';
import { Character } from '../models/schema';

describe('Scene Pipeline Fixes', () => {
  it('A. Scene with Novi + Tavi + Brix', () => {
    const raw = {
      action_summary: 'Novi, Tavi, and Brix are here.',
      setting: 'The Edge',
      camera_directions: 'Pan left'
    };
    const scene = normalizeScene(raw);
    expect(scene.characters).toContain('Novi');
    expect(scene.characters).toContain('Tavi');
    expect(scene.characters).toContain('Brix');
    expect(scene.characters?.length).toBe(3);
  });

  it('B. Scene with only Novi', () => {
    const raw = {
      action_summary: 'Novi stands alone.',
      setting: 'The Edge',
      camera_directions: 'Static'
    };
    const scene = normalizeScene(raw);
    expect(scene.characters).toEqual(['Novi']);
  });

  it('C. Scene with no characters', () => {
    const raw = {
      action_summary: 'The city moves.',
      setting: 'Wander Borough',
      camera_directions: 'Wide shot'
    };
    const scene = normalizeScene(raw);
    expect(scene.characters).toEqual([]);
  });

  it('D. Missing action throws validation error', () => {
    const raw = {
      setting: 'The Edge',
      camera_directions: 'Pan left',
      characters: ['Novi']
    };
    const scene = normalizeScene(raw);
    expect(() => validateSceneForPrompt(scene)).toThrow('Validation failed. Missing required fields: action');
  });

  it('E. Missing camera throws validation error', () => {
    const raw = {
      action_summary: 'Novi runs',
      setting: 'The Edge',
      characters: ['Novi']
    };
    const scene = normalizeScene(raw);
    expect(() => validateSceneForPrompt(scene)).toThrow('Validation failed. Missing required fields: camera');
  });

  it('F. Reference mapping correctly includes character assets', () => {
    const refs = ReferenceManager.getReferences(['Novi', 'Brix'] as Character[]);
    expect(refs).toContain('assets/characters/novi/master.png');
    expect(refs).toContain('assets/characters/brix/master.png');
    expect(refs).toContain('assets/world/wander-borough-master.png');
    expect(refs).not.toContain('assets/characters/tavi/master.png');
  });

  it('G. No undefined values in generated prompt', () => {
    const raw = {
      action_summary: 'Novi runs',
      setting: 'The Edge',
      camera_directions: 'Static',
      visual_style: 'Wander Borough is a charming, tiny modular town built on top of clockwork gears and brass wheels. Nice style.'
    };
    const scene = normalizeScene(raw);
    validateSceneForPrompt(scene);
    
    const prompt = VeoPromptGenerator.generate(scene as any);
    
    expect(prompt).not.toContain('undefined');
    expect(prompt).toContain('ACTION:\nNovi runs');
    expect(prompt).toContain('ENVIRONMENT & LOCATION:\nThe Edge');
    expect(prompt).toContain('Use the uploaded Wander Borough master reference as the authoritative visual reference. Do not redesign the city.');
    
    // Ensure the hallucination was stripped
    expect(prompt).not.toContain('Wander Borough is a charming, tiny modular town built on top of clockwork gears and brass wheels.');
    expect(prompt).toContain('Nice style.');
  });
});
