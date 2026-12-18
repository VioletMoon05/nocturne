import * as THREE from 'three'

// Sample the walkable sheet below the actor. Unlike a single horizontal
// plane, this receiver can cross a lowered curb and follow a sloping
// arcade. Cells are anchored in the district, so tread edges stay still
// as the character walks. The other shadow receivers are unaffected.
const step=.18, radius=20, side=radius*2+1
const {abs,min,max,round}=Math
function pile(x,z){
  // Carpet and mosaic tops lie slightly above the pavement datum.
  if(x>33.58 && x<35.85 && z> -7.22 && z< -3.39)return .024
  if(x>35.28 && x<58.2 && z> -7.02 && z< -3.58)return .026
  if(x>35.14 && x<58.31 && z> -8.6 && z<6.04)return .008
  if(x>44.69 && x<51.31 && z>33.62 && z<45.95)return .027
  if(abs(abs(x-48)-4.63)<.911 && z>43.81 && z<54.51)return .026
  if(x>38.43 && x<57.76 && z>36 && z<58.65)return .008
  return 0
}
export function streetSheet(floor) {
  const sheet=new THREE.BufferGeometry()
  const vertices=new Float32Array(side*side*3)
  const index=new Uint16Array((side-1)*(side-1)*6)
  const points=new THREE.BufferAttribute(vertices,3).setUsage(THREE.DynamicDrawUsage)
  const faces=new THREE.BufferAttribute(index,1).setUsage(THREE.DynamicDrawUsage)
  sheet.setAttribute('position',points)
  sheet.setIndex(faces)
  let u=Infinity,v=Infinity,level=Infinity
  function sample(p){
    if(abs(p.x-u)<.345 && abs(p.z-v)<.345 && abs(p.y-level)<.18)return
    level=p.y
    u=step*round(p.x/step)
    v=step*round(p.z/step)
    let k=0
    for(let i=-radius;i<=radius;i++){
      const z=v+i*step
      for(let j=-radius;j<=radius;j++){
        const x=u+j*step
        const y=floor(x,level,z)
        vertices[k++]=x
        vertices[k++]=z
        vertices[k++]=y+(y>.08&&y<.153?pile(x,z):0)
      }
    }
    // Do not project across empty space between a gallery and the
    // street. A folded triangle there would appear as a dark curtain.
    k=0
    for(let i=0;i<side-1;i++)for(let j=0;j<side-1;j++){
      const a=i*side+j,b=a+side
      const y=vertices[3*a+2],w=vertices[3*b+2]
      const x=vertices[3*a+5],z=vertices[3*b+5]
      if(abs(y-level)>1.15||max(x,y,z,w)-min(x,y,z,w)>.227)continue
      index[k++]=a;index[k++]=b;index[k++]=b+1
      index[k++]=a;index[k++]=b+1;index[k++]=a+1
    }
    sheet.setDrawRange(0,k)
    points.needsUpdate=faces.needsUpdate=true
  }
  return {sheet,sample}
}
