#!/usr/bin/env node
import 'dotenv/config';
import { Command } from 'commander';
import { createEpisodeCommand } from './create-episode';
import { promptSceneCommand } from './prompt-scene';

const program = new Command();

program
  .name('wander-borough')
  .description('Wander Borough AI Production Pipeline CLI')
  .version('1.0.0');

program.addCommand(createEpisodeCommand);
program.addCommand(promptSceneCommand);

program.parse(process.argv);
