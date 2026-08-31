import { VideoProvider } from './index';

export class ManualVeoProvider implements VideoProvider {
  async generateVideo(sceneId: string, prompt: string, references: string[]): Promise<void> {
    console.log(`\n==================================================`);
    console.log(`VEO GENERATION CARD`);
    console.log(`==================================================`);
    console.log(`SCENE: ${sceneId}`);
    console.log(`\nUpload references:`);
    references.forEach((ref) => console.log(`[ ] ${ref}`));
    
    console.log(`\nMODEL:\nVeo 3.1 Lite (Manual via Google Flow)`);
    
    console.log(`\nPROMPT:\n${prompt}`);
    
    console.log(`\nGeneration status:\nPENDING`);
    console.log(`--------------------------------------------------\n`);
  }
}
