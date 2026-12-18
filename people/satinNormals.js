// The two evening dresses were cut with separate normals at the UV
// seams, including across the fingers and face. Recover the continuous
// surface there before upload. Keep the creases of the skirt, the backs
// of thin details and every texture coordinate and rig weight untouched.
export function satinNormals(geometry) {
  const {position,normal}=geometry.attributes
  const p=position.array,n=normal.array
  const mask=(1<<Math.ceil(Math.log2(position.count)))-1
  // Group exact positions. A short chain joins copies from neighbouring
  // patches only if their normals face the same side of the surface.
  const heads=new Uint32Array(mask+1),next=new Uint32Array(position.count)
  // Give the broad skin patch more weight than a single sliver of
  // texture atlas which happens to meet it at the tip of a triangle.
  const degree=new Uint8Array(position.count),corners=geometry.index.array
  for(let i=0;i<corners.length;i++)degree[corners[i]]++
  for(let v=0;v<position.count;v++) {
    const i=3*v
    const x=p[i],y=p[i+1],z=p[i+2]
    if(y<1.29 && Math.abs(x)<.30)continue
    let key=(Math.imul(x*32768,1973) ^ Math.imul(y*32768,9277) ^ Math.imul(z*32768,5953))&mask
    while(heads[key]){
      const h=heads[key]-1,t=3*h
      let shared=p[t]===x && p[t+1]===y && p[t+2]===z
      for(let a=h;shared&&a>=0;a=next[a]-1){
        const j=3*a
        shared=n[j]*n[i]+n[j+1]*n[i+1]+n[j+2]*n[i+2]>.22
      }
      if(shared) {
        next[v]=next[h]
        next[h]=v+1
        break
      }
      key=(key+1)&mask
    }
    if(!heads[key])heads[key]=v+1
  }
  for(let k=0;k<heads.length;k++){
    const h=heads[k]-1
    if(h<0||!next[h])continue
    let x=0,y=0,z=0
    for(let v=h;v>=0;v=next[v]-1){
      const j=3*v,w=degree[v]||1
      x+=n[j]*w;y+=n[j+1]*w;z+=n[j+2]*w
    }
    const s=1/Math.sqrt(x*x+y*y+z*z)
    for(let v=h;v>=0;v=next[v]-1){
      const j=3*v
      n[j]=x*s;n[j+1]=y*s;n[j+2]=z*s
    }
  }
}
