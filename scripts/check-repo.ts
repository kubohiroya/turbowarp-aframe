// What only this extension needs. `turbowarp-extension-tools repo check` runs first and checks
// what the whole family shares.
import {readFile} from 'node:fs/promises';

const errors: string[] = [];

const notices = await readFile('THIRD_PARTY_NOTICES.md', 'utf8');
if (!notices.includes('@pixiv/three-vrm')) {
  errors.push('THIRD_PARTY_NOTICES.md must list the bundled @pixiv/three-vrm');
}
const bundle = await readFile('dist/turbowarp-aframe.js', 'utf8');
if (!bundle.includes('@pixiv/three-vrm is distributed under MIT License')) {
  errors.push('The bundle must keep the @pixiv/three-vrm license banner');
}

if (errors.length > 0) {
  throw new Error(`Repository policy check failed:\n- ${errors.join('\n- ')}`);
}
