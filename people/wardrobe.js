// NCW1 is the production wardrobe container. Development assets and the
// showroom car stay ordinary GLBs and do not need a decompression stream.
export async function unpackWardrobe(input) {
  const signature=new DataView(input).getUint32(0)
  if(signature===0x676c5446)return input // glTF
  if(signature!==0x4e435731)throw Error('Unrecognized wardrobe file')
  const gzip=new Blob([new Uint8Array(input,4)]).stream()
  const bytes=await new Response(gzip.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const data=new DataView(bytes)
  const size=data.getUint32(8,true)
  if(data.getUint32(0)!==0x676c5446||size<20||size>bytes.byteLength||(bytes.byteLength-size)%12)
    throw Error('Invalid wardrobe file')
  let end=20
  for(let at=size;at<bytes.byteLength;at+=12) {
    const offset=data.getUint32(at,true)
    const count=data.getUint32(at+4,true)
    const width=data.getUint32(at+8,true)
    if(offset<end||(width!==2&&width!==4)||offset+count*width>size)
      throw Error('Invalid wardrobe index range')
    end=offset+count*width
    const planes=new Uint8Array(bytes,offset,count*width)
    const indices=new DataView(new ArrayBuffer(planes.length))
    let value=0
    for(let i=0;i<count;i++) {
      let code=planes[i]|(planes[count+i]<<8)
      if(width===4)code=(code|(planes[2*count+i]<<16)|(planes[3*count+i]<<24))>>>0
      if(code<64) {
        if(code>=i)throw Error('Invalid wardrobe index reference')
        const previous=(i-code-1)*width
        value=width===2?indices.getUint16(previous,true):indices.getUint32(previous,true)
      } else {
        code-=64
        value+=((code>>>1)^-(code&1))
      }
      if(width===2)indices.setUint16(i*width,value,true)
      else indices.setUint32(i*width,value,true)
    }
    planes.set(new Uint8Array(indices.buffer))
  }
  return size===bytes.byteLength?bytes:bytes.slice(0,size)
}
