import { Character } from '../models/schema';

export class ReferenceManager {
  static getReferences(characters: Character[] = []): string[] {
    const refs: string[] = [];

    // Always include the world
    refs.push('assets/world/wander-borough-master.png');

    for (const char of characters) {
      refs.push(`assets/characters/${char.toLowerCase()}/master.png`);
    }

    return refs;
  }
}
