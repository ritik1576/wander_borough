import fs from 'fs';
import path from 'path';
import { ContinuityState } from '../models/schema';

export function saveContinuity(episodeDir: string, state: ContinuityState): void {
  const p = path.join(episodeDir, 'continuity.json');
  fs.writeFileSync(p, JSON.stringify(state, null, 2), 'utf-8');
}

export function loadContinuity(episodeDir: string): ContinuityState | null {
  const p = path.join(episodeDir, 'continuity.json');
  if (fs.existsSync(p)) {
    return JSON.parse(fs.readFileSync(p, 'utf-8')) as ContinuityState;
  }
  return null;
}
