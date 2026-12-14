// node concept-src/build.mjs [path to zig]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'dx-flow-'));
const wasm = join(temp, 'flow.wasm');
const object = join(temp, 'flow.o');
const zig = process.argv[2] || 'zig';
const options = { cwd: root, stdio: 'inherit' };
execFileSync(zig, ['cc', '-target', 'wasm32-freestanding', '-Oz', '-nostdlib',
  '-c', 'concept-src/flow.cpp', '-o', object], options);
execFileSync(zig, ['wasm-ld', '--no-entry', '--strip-all',
  ...['init','frame','route_count','samples','light_count'].map(fn => '--export='+fn),
  object, '-o', wasm], options);
const bytes = readFileSync(wasm);
new WebAssembly.Module(bytes);
// Embed the small binary so the preview works directly from file:// as well.
writeFileSync(join(root,'assets/dx/flow.js'),
  '// Generated from concept-src/flow.cpp via build.mjs\nwindow.dxFlow = "' + bytes.toString('base64') + '";\n');
unlinkSync(wasm);
unlinkSync(object);
rmdirSync(temp);
