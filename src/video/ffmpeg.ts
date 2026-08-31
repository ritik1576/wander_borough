export interface FFmpegEditor {
  concatenateScenes(scenePaths: string[], outputPath: string): Promise<void>;
  addAudio(videoPath: string, audioPath: string, outputPath: string): Promise<void>;
}

// Scaffolding for future phase
