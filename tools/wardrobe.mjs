import { readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { manifest, root } from './check-assets.mjs'

// Only tightly packed triangle indices benefit consistently across this cast.
// Leave images, arbitrary interleaved attributes and sparse accessors intact.
function indexRanges(bytes) {
  const jsonEnd=20+bytes.readUInt32LE(12)
  const json=JSON.parse(bytes.toString('utf8',20,jsonEnd))
  const base=jsonEnd+8
  if(base>bytes.length||bytes.readUInt32LE(jsonEnd+4)!==0x004e4942)return []
  const end=Math.min(bytes.length,base+bytes.readUInt32LE(jsonEnd))
  const ranges=[]
  for(const mesh of json.meshes??[])for(const primitive of mesh.primitives) {
    const a=json.accessors?.[primitive.indices]
    if(!a||a.type!=='SCALAR'||a.sparse||a.count<64)continue
    const width=a.componentType===5123?2:a.componentType===5125?4:0
    const view=json.bufferViews?.[a.bufferView]
    if(!width||view?.buffer!==0||(view.byteStride&&view.byteStride!==width))continue
    const offset=base+(view.byteOffset??0)+(a.byteOffset??0)
    const length=a.count*width
    if(offset<base||offset+length>end||(a.byteOffset??0)+length>view.byteLength)continue
    ranges.push({offset,count:a.count,width})
  }
  return ranges.sort((a,b)=>a.offset-b.offset)
}

// Neighbouring triangles tend to share vertices. Use codes 0..63 for the
// previous 64 entries and a zigzag delta otherwise. Then split byte planes
// so gzip can collapse long runs of zeros in the high bytes.
function indexPlanes(bytes,{offset,count,width}) {
  const planes=Buffer.allocUnsafe(count*width)
  const shift=32-width*8
  let previous=0
  for(let i=0;i<count;i++) {
    const value=bytes.readUIntLE(offset+i*width,width)
    let code=0
    while(code<64&&code<i&&bytes.readUIntLE(offset+(i-code-1)*width,width)!==value)code++
    if(code===64||code===i) {
      const delta=(value-previous)<<shift>>shift
      code=64+(((delta<<1)^(delta>>31))>>>0)
      // A replacement mesh may use the entire delta range. Keep that
      // accessor in its original form if a code would need another byte.
      if(code>=2**(8*width))return
    }
    for(let j=0;j<width;j++)planes[j*count+i]=code>>>(8*j)
    previous=value
  }
  return planes
}

export function packWardrobe(input) {
  const bytes=Buffer.from(input)
  const parts=[bytes]
  let end=0
  for(const range of indexRanges(bytes)) {
    const {offset,count,width}=range
    if(offset<end)continue // shared index buffer
    const planes=indexPlanes(bytes,range)
    if(!planes)continue
    planes.copy(bytes,offset)
    end=offset+planes.length
    const record=Buffer.alloc(12)
    record.writeUInt32LE(offset,0)
    record.writeUInt32LE(count,4)
    record.writeUInt32LE(width,8)
    parts.push(record)
  }
  // The GLB length field locates the trailing records. Keep those inside
  // gzip's checksum and give the whole asset its own versioned signature.
  return Buffer.concat([Buffer.from('NCW1'),gzipSync(Buffer.concat(parts),{level:9})])
}

// Replace just manifest-owned static URL expressions before Vite imports
// the underlying files. Rollup emits one hashed, relative URL per outfit.
export function wardrobePlugin() {
  const allowed=new Set(manifest.filter(e=>e.group==='Cast').map(e=>resolve(root,e.path)))
  const folders=new Set([...allowed].map(file=>dirname(file)))
  const assets=new Map()
  return {
    name:'nocturne-wardrobe',apply:'build',enforce:'pre',
    buildStart(){assets.clear()},
    transform(code,id) {
      if(!id.endsWith('.js')||!code.includes('.glb')||!folders.has(resolve(dirname(id))))return
      const edits=[]
      const visit=node=>{
        if(!node||typeof node!=='object')return
        if(node.type==='MemberExpression'&&!node.computed&&node.property.name==='href'&&
            node.object.type==='NewExpression'&&node.object.callee.name==='URL') {
          const [file,base]=node.object.arguments
          if(file?.type==='Literal'&&typeof file.value==='string'&&base&&
              code.slice(base.start,base.end).replace(/\s/g,'')==='import.meta.url') {
            const path=resolve(dirname(id),file.value)
            if(allowed.has(path)) {
              this.addWatchFile(path)
              if(!assets.has(path))assets.set(path,this.emitFile({
                type:'asset',name:basename(path,'.glb')+'.bin',source:packWardrobe(readFileSync(path))
              }))
              edits.push({start:node.start,end:node.end,ref:assets.get(path)})
              return
            }
          }
        }
        for(const child of Object.values(node))if(typeof child==='object')visit(child)
      }
      visit(this.parse(code))
      if(!edits.length)return
      for(const {start,end,ref} of edits.sort((a,b)=>b.start-a.start)) {
        code=code.slice(0,start)+'import.meta.ROLLUP_FILE_URL_'+ref+code.slice(end)
      }
      return {code,map:null}
    }
  }
}
