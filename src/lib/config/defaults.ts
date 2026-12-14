// The documented example file is the single source of defaults, so docs and code cannot drift apart.
import example from '../../../config/gi4nny.config.example.json';
import type { Config } from './types';

export const defaults = example as unknown as Config;
