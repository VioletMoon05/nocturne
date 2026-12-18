import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { manifest, root } from '../tools/check-assets.mjs'
import { packWardrobe } from '../tools/wardrobe.mjs'
import { unpackWardrobe } from '../people/wardrobe.js'

const buffer=bytes=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const cast=manifest.filter(e=>e.group==='Cast')
const local=cast.every(e=>existsSync(join(root,e.path)))

// Two primitives share a subset of a larger view. The surrounding bytes
// stand in for opaque, non-geometry data and must survive the round trip.
function fixture(width,overflow=false) {
  const count=256
  const bin=Buffer.alloc(count*width+36,0xa5)
  for(let i=0;i<count;i++) {
    const value=i%3?i*9:2**(8*width)-1
    bin.writeUIntLE(value,20+i*width,width)
  }
  if(overflow)bin.writeUIntLE(2**(8*width-1),20,width)
  const description={
    asset:{version:'2.0'},
    buffers:[{byteLength:bin.length}],
    bufferViews:[{buffer:0,byteOffset:16,byteLength:count*width+4}],
    accessors:[{bufferView:0,byteOffset:4,type:'SCALAR',componentType:width===2?5123:5125,count}],
    meshes:[{primitives:[{indices:0},{indices:0}]}]
  }
  let json=JSON.stringify(description)
  json=json.padEnd(Math.ceil(json.length/4)*4)
  const glb=Buffer.alloc(28+json.length+bin.length)
  glb.write('glTF')
  glb.writeUInt32LE(2,4)
  glb.writeUInt32LE(glb.length,8)
  glb.writeUInt32LE(json.length,12)
  glb.write('JSON',16)
  glb.write(json,20)
  glb.writeUInt32LE(bin.length,20+json.length)
  glb.write('BIN\0',24+json.length)
  bin.copy(glb,28+json.length)
  return glb
}

test('development GLBs pass through by identity and replacements round-trip bit for bit',async()=>{
  for(const width of [2,4])for(const overflow of [false,true]) {
    const raw=fixture(width,overflow)
    const original=buffer(raw)
    assert.equal(await unpackWardrobe(original),original)
    const packed=packWardrobe(raw)
    assert.ok(raw.equals(Buffer.from(original)))
    assert.equal(packed.toString('ascii',0,4),'NCW1')
    // Shared indices transform once. A delta too large for the plane
    // encoding stays in its original form within the gzip payload.
    const body=gunzipSync(packed.subarray(4))
    assert.equal(body.length-raw.length,overflow?0:12)
    assert.ok(Buffer.from(await unpackWardrobe(buffer(packed))).equals(raw))
  }
})

test('bad signatures, truncated downloads and out-of-range index records fail closed',async()=>{
  const packed=packWardrobe(fixture(2))
  await assert.rejects(unpackWardrobe(new ArrayBuffer(16)),/Unrecognized wardrobe/)
  await assert.rejects(unpackWardrobe(buffer(packed.subarray(0,-8))))
  const body=gunzipSync(packed.subarray(4))
  body.writeUInt32LE(body.length,body.length-12)
  const bad=Buffer.concat([packed.subarray(0,4),gzipSync(body)])
  await assert.rejects(unpackWardrobe(buffer(bad)),/Invalid wardrobe index range/)
})

test('every local cast member is byte-identical after production decoding',{skip:!local},async t=>{
  let original=0,transfer=0
  for(const {path} of cast) {
    const raw=readFileSync(join(root,path))
    const packed=packWardrobe(raw)
    const decoded=await unpackWardrobe(buffer(packed))
    assert.ok(Buffer.from(decoded).equals(raw),path)
    original+=raw.length
    transfer+=packed.length
  }
  t.diagnostic(cast.length+' outfits, '+original+' original bytes, '+transfer+' packed bytes')
})
