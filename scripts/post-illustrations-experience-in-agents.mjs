#!/usr/bin/env node
// Renders the static experience-loop diagram for the "Experience in Agents"
// post from the same geometry the interactive <xp-loop> uses, then embeds the
// font subset. The interactive version swaps this image out when JavaScript
// runs; feed readers and no-JS visitors keep it.
//
//   node scripts/post-illustrations-experience-in-agents.mjs
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { LOOP_LAYOUTS, loopSVG } from '../public/scripts/posts/experience-in-agents.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public/images/posts/experience-in-agents-loop.svg');

writeFileSync(out, loopSVG(LOOP_LAYOUTS.wide, { card: true, label: 'ONLY GRADED EPISODES BECOME LESSONS', id: 'loop' }) + '\n');
execFileSync('uv', ['run', join(root, 'scripts/svg-font.py'), out], { stdio: 'inherit' });
