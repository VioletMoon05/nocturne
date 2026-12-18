import {TAU, random, sin, cos, tint} from './draft.js'

// Same cargo at the point of arrival and on the delivery cart. The timber
// follows a bent stave from end to end, rather than a stack of painted rings.
export function cooperage(d,x,y,z,r,h,wood,iron,kind='metal'){
  const rng=random(Math.round(1747*x+8593*z)),n=24
  const stations=[0,.155,.36,.5,.64,.845,1]
  const radius=t=>r*(1-.205*(2*t-1)**2)
  const point=(i,t,offset=0)=>[(radius(t)+offset)*cos(TAU*i/n),t*h,(radius(t)+offset)*sin(TAU*i/n)]
  d.at(x,y,z,rng()*TAU,()=>{
    for(let i=0;i<n;i++){
      const tone=tint(wood,.66+.64*rng()),u=rng(),v=rng()
      for(let k=1;k<stations.length;k++){
        const a=stations[k-1],b=stations[k],span=TAU*r/n
        const strip=(l,s,color)=>d.face(
          [point(l,a),point(l,b),point(s,b),point(s,a)],color,kind,
          [[u,v+a*h],[u,v+b*h],[u+span,v+b*h],[u+span,v+a*h]])
        strip(i,i+.947,tint(tone,k===1?.62:k===6?.84:1))
        strip(i+.947,i+1,0x281926)
      }
    }
    // Chased upper lips, broad blackened hoops and paired peened heads.
    for(const t of [.046,.242,.758,.954]){
      const a=t-.023,b=t+.023
      d.column(0,a*h,0,radius(a)+.009,(b-a)*h,iron,'metal',radius(b)+.009,n,0,false)
      d.column(0,b*h,0,radius(b)+.009,.005,0x958471,'metal',radius(b+.005/h)+.001,n,0,false)
      for(const side of [0,12])for(const j of [.29,.72]){
        const idx=side+Math.round(t*8)+j
        d.rod(point(idx,t,.001),point(idx,t,.014),.008,0xb48d65,'metal',7,.006,true)
      }
    }
    const end=radius(1)
    d.disc(0,h,0,end,end,tint(wood,1.24),kind,n)
    // Flush plank seams cut to the chord of the lid.
    for(let j=-2;j<=2;j++){
      const z=j*end*.326,w=2*Math.sqrt((end*.92)**2-z*z)
      d.block(0,h+.001,z,w,.002,.005,0x241626,kind)
    }
    d.column(end*.39,h+.003,end*.182,.041,.005,iron,'metal',.037,12)
    d.disc(end*.39,h+.009,end*.182,.028,.028,0xc38b54,kind,12)
  })
}

// Split boards and tapered knots stay in the existing street material batches.
export function planking(d,width,height,depth,count,wood,kind,seed){
  const rng=random(Math.round(341*seed)),size=height/count
  for(let i=0;i<count;i++){
    const y=i*size,tone=tint(wood,.78+.4*rng())
    d.panel(0,y+.006,depth,width,size-.009,tone,kind)
    const a=(rng()-.5)*width*.6,b=y+size*(.29+.46*rng()),m=width*(.061+.086*rng())
    d.face([[a-m,b,depth+.001],[a,b-.006,depth+.001],[a+m*.8,b+.004,depth+.001],[a,b+.007,depth+.001]],tint(tone,.43),kind)
    d.panel(a,b-.001,depth+.002,m*.164,.004,tint(tone,1.72),kind)
  }
}
