// Download the 3D assets used by the 3D scenes (not committed: see licenses below).
//   node scripts/fetch-3d.mjs
//
// - Xbot.glb        Mixamo "X Bot" mannequin + mocap clips (idle, walk, run, agree, headShake, sad_pose, sneak_pose)

// Source: three.js examples (r170). These are Adobe Mixamo assets: free for commercial use in your videos,
// but the raw files must not be redistributed -> they are downloaded here and git-ignored.
// For more motions (boxing, jumps, sitting…): download FBX "Without Skin" from mixamo.com
// into public/3d/anims/ — see docs/3D.md.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './common.mjs';

const BASE = 'https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/models/';
// [remote path, local path]
const FILES = [
  ['gltf/Xbot.glb', 'Xbot.glb'],
  // demo of an external Mixamo FBX clip retargeted on the mannequin (Lab3D-fbx)
  ['fbx/Samba%20Dancing.fbx', 'anims/samba.fbx'],
];
const dir = path.join(ROOT, 'public', '3d');
fs.mkdirSync(path.join(dir, 'anims'), {recursive: true});
for (const [remote, f] of FILES) {
  const out = path.join(dir, f);
  if (fs.existsSync(out)) {
    console.log('ok      ', f);
    continue;
  }
  const res = await fetch(BASE + remote);
  if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log('fetched ', f);
}
