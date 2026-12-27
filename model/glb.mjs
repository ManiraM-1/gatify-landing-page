import fs from 'fs'; import { Document, NodeIO } from '@gltf-transform/core'; import { quantize, reorder, meshopt } from '@gltf-transform/functions'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptEncoder } from 'meshoptimizer'; import sharp from 'sharp'
const raw = './raw/', out = process.argv[2]; const man = JSON.parse(fs.readFileSync(raw + 'man.json'))
const T = { float32: Float32Array, uint32: Uint32Array, uint8: Uint8Array }, S = { p: 'POSITION', n: 'NORMAL', c: 'COLOR_0', uv: 'TEXCOORD_0', state: '_STATE' }
const doc = new Document(); const buf = doc.createBuffer(); const scene = doc.createScene()
for (const [name, parts] of Object.entries(man)) { const prim = doc.createPrimitive()
  for (const [k, [t, shape]] of Object.entries(parts)) { const b = fs.readFileSync(raw + name + '.' + k + '.bin'); const arr = new T[t](b.buffer.slice(b.byteOffset, b.byteOffset + b.length))
    const acc = doc.createAccessor().setBuffer(buf).setArray(arr); if (k === 'i') { acc.setType('SCALAR'); prim.setIndices(acc) } else { acc.setType('VEC' + shape[1]); if (t === 'uint8') acc.setNormalized(true); prim.setAttribute(S[k], acc) } }
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim))) }
await MeshoptEncoder.ready

await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 16, quantizeTexcoord: 13, quantizationVolume: 'mesh' }))
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
await io.write(out + '/society.glb', doc)
for (const p of ['base', 'court', 'lamp']) if (fs.existsSync(raw + p + '.png')) { await sharp(raw + p + '.png').webp({ quality: p === 'base' ? 88 : 80, smartSubsample: true }).toFile(`${out}/light-${p}.webp`) }
await sharp(raw + 'sky.png').webp({ quality: 86, smartSubsample: true }).toFile(`${out}/sky.webp`)
for (const f of fs.readdirSync(out)) console.log(f, fs.statSync(out + '/' + f).size)
