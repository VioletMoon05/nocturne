import { TAU, cos, sin, tint } from './draft.js'

// Leaded glass tiles use the same batches as the rest of the room. Bake
// the light behind each recess into its vertices, letting a facet span the
// distance from the cold, dark came to the hot centre of a strip.
export function enamel(d,points,colors) {
  const batch=d.batch('shade')
  const start=batch.color.length
  d.face(points,0xffffff,'shade')
  if(start===batch.color.length) return
  const rgb=batch.color.data
  for(let i=0;i<points.length;i++){
    const c=colors[i],a=typeof c==='number'?tint(c,1):c
    rgb[start+i*3]=a[0]
    rgb[start+i*3+1]=a[1]
    rgb[start+i*3+2]=a[2]
  }
}

export function blend(a,b,t,z=0) {
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+z]
}

export function glassDrop(d,x,y,z,w,h,hot,cold=0x773547) {
  const a=[x,y+h*.43,z],b=[x+w*.5,y+h*.089,z],c=[x,y-h*.57,z],e=[x-w*.5,y+h*.089,z]
  const m=[x,y+.085*h,z+w*.407]
  enamel(d,[a,b,m],[cold,hot,tint(hot,2.35)])
  enamel(d,[a,m,e],[hot,tint(hot,.66),cold])
  enamel(d,[m,b,c],[tint(hot,.57),cold,hot])
  enamel(d,[m,c,e],[tint(hot,1.98),hot,tint(hot,.35)])
}

// An opaline boss with a raised table, faceted girdle, brass claws
// and an eight-pointed star captured just below the glass.
export function cabochon(d,x,y,z,w,h,gold,mint,stone,segments=16) {
  const p=(j,k,o)=>[x+w*k*sin(TAU*j/segments),y+h*k*cos(TAU*j/segments),z+o*w]
  for(let j=0;j<segments;j++){
    const a=p(j,1,0),b=p(j+1,1,0)
    const q=p(j,.759,.206),r=p(j+1,.759,.206)
    const m=p(j+.5,.374,.427)
    const color=j%2===0?0x81422f:gold
    enamel(d,[a,b,r,q],[0x532330,tint(color,.33),color,gold])
    enamel(d,[q,r,m],[stone,j%2?mint:stone,j%2?tint(mint,1.8):mint])
    enamel(d,[m,p(j+1.5,.374,.427),r],[mint,tint(mint,.92),j%2?mint:stone])
    enamel(d,[m,p(j+1.5,.374,.427),p(0,0,.5)],[mint,tint(mint,j%2?1.23:.84),tint(0xfff7e8,2.8)])
    if(j%2===0)d.rod(a,p(j,.726,.272),.026*w,0xffdb95,'metal',5)
  }
}

export function aureole(d,x,y,z,w,h,c,intensity) {
  d.panel(x,y-h*.5,z,w,h,tint(c,intensity),'bloom',[[0,0],[1,0],[1,1],[0,1]])
}
