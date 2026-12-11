import { readFile, mkdir, writeFile } from 'node:fs/promises';

// Use the low-level Emscripten factory from the pinned official npm package.
const source = await readFile(new URL('../node_modules/signalsmith-stretch/SignalsmithStretch.mjs', import.meta.url), 'utf8');
const start = source.indexOf('var SignalsmithStretch = (() => {');
const end = source.indexOf("if (typeof exports === 'object'", start);
if (start < 0 || end < 0) throw new Error('Unexpected Signalsmith Stretch distribution');
const dir = new URL('../dist/audio/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('stretch-core.mjs', dir), source.slice(start, end) + '\nexport default SignalsmithStretch;\n');
