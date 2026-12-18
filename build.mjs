import { build } from 'vite'
import { readdirSync,readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { root,manifest } from './tools/check-assets.mjs'
import { unpackWardrobe } from './people/wardrobe.js'

process.chdir(root)
await build({root})
const dist=join(root,'dist')
const files=readdirSync(dist,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
const hash=b=>createHash('sha256').update(b).digest('hex')
const raw=new Set(),cast=new Set()
for(const {path,group} of manifest) {
  const digest=hash(readFileSync(join(root,path)))
  raw.add(digest)
  if(group==='Cast')cast.add(digest)
}
const count=cast.size
for(const f of files){
  const bytes=readFileSync(join(f.parentPath,f.name))
  if(/\.(?:map|fbx|pem|wav|blend|bvh)$/i.test(f.name)||raw.has(hash(bytes)))
    throw Error('Unexpected standalone file in release: '+f.name)
  if(f.name.endsWith('.bin')&&bytes.toString('ascii',0,4)==='NCW1'){
    const original=await unpackWardrobe(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
    if(!cast.delete(hash(new Uint8Array(original))))throw Error('Unexpected wardrobe data: '+f.name)
  }
}
if(cast.size)throw Error('Incomplete production wardrobe. Missing '+cast.size+' unique outfits.')
console.log('Nocturne • Verified '+count+' wardrobe buffers and checked '+files.length+' game files.')
