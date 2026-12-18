import {Draft, TAU, sin, cos, tint} from './draft.js'
import {openingTime, wheel, hoop} from './movement.js'
import {lamp, diffuser} from './ornament.js'
import {print, printUV} from './terminalPrint.js'

export const ink=0x111728,iron=0x304059,glaze=0x205465,shale=0x40435b
export const brass=0xd99a5b,oak=0x693836,bright=0xffdf91,gold=0xf8af59,copper=0x955445
export const ice=0x9ad5ea, cream=0xffebbc, cherry=0xb53332
export const sides=[-1,1]
export function bend(d,path,radius,color,surface,closed){
  // A mitred strip around the bisector keeps each bend continuous when
  // viewed from below or from the return side of a projecting sign.
  const n=path.length
  function side(i) {
    const [x,y]=path[i], [u,v]=path[(i+1)%n]
    const length=Math.hypot(u-x,v-y)
    return [(y-v)/length,(u-x)/length]
  }
  const rings=path.map(([x,y,z],i)=>{
    const [p,q]=side(i===0&&!closed?0:(i+n-1)%n)
    const [u,v]=side(i===n-1&&!closed?n-2:i)
    const k=radius/(1+p*u+q*v)
    return Array.from({length:8},(_,j)=>{
      const c=k*cos(j*TAU/8)
      return [x+(p+u)*c,y+(q+v)*c,z+radius*sin(j*TAU/8)]
    })
  })
  for(let i=0;i<n-(closed?0:1);i++){
    const a=rings[i],b=rings[(i+1)%n]
    for(let j=0;j<8;j++)d.face([a[j],a[(j+1)%8],b[(j+1)%8],b[j]],color,surface)
  }
}
export function arc(d,x,y,z,rx,ry,r,c=brass,m='metal',n=28,start=0,angle=Math.PI) {
  // A bent tube has one continuous section at a bend. Separate rods leave
  // a wedge at every elbow, especially visible on the customer side of the
  // ticket grille. Keep the longitudinal texture at the true arclength.
  if(r>=.019&&angle>0){
    const batch=d.batch(m),color=tint(c,1)
    const around=rx<.75?8:6,row=around+1
    let u=.18*x+.11*z,prevX,prevY
    for(let i=0;i<=n;i++){
      const a=start+angle*i/n,ca=cos(a),sa=sin(a)
      const px=x+rx*ca,py=y+ry*sa
      const h=1/Math.hypot(ry*ca,rx*sa),nx=ry*ca*h,ny=rx*sa*h
      if(i)u+=.48*Math.hypot(px-prevX,py-prevY)
      prevX=px
      prevY=py
      const first=batch.p.length/3
      for(let k=0;k<=around;k++){
        const t=TAU*k/around+Math.PI*.5,cs=cos(t),sn=sin(t)
        const dx=nx*cs,dy=ny*cs
        d.vertex(batch,px+r*dx,py+r*dy,z+r*sn,dx,dy,sn,color,u,.27*y+.48*r*t)
        if(i&&k<around){
          const p=first-row+k
          batch.i.push(p,p+row,p+row+1,p,p+row+1,p+1)
        }
      }
    }
    return
  }
  const a=Array.from({length:n+1},(_,i)=>[x+rx*cos(start+angle*i/n),y+ry*sin(start+angle*i/n),z])
  d.chain(a,r,c,m,5)
}
export function lozenge(d,x,y,z,a,b,c,m='metal') {
  d.face([[x,y-b,z],[x+a,y,z],[x,y+b,z],[x-a,y,z]],c,m)
}
export function badge(d,id,x,y,z,w,h,base=ink,c=0xffffff) {
  d.block(x,y,z,w,h,.087,base,'metal',.023)
  for(const k of sides) {
    d.rod([x+k*(w*.5-.024),y,z+.046],[x+k*(w*.5-.024),y+h,z+.046],.024,brass)
    const v=y+(k>0?h-.026:.026)
    d.rod([x-w*.5,v,z+.046],[x+w*.5,v,z+.046],.024,brass)
  }
  // Delicate cast screw heads and a setback inside the enamel. The
  // separate rails on the narrow boards hold up in a close profile.
  if(w>2){
    for(const j of sides) {
      const u=x+j*(w*.5-.069)
      for(const v of [y+.078,y+h-.078])wheel(d,u,v,z+.081,.029,.036,bright,'metal',7)
      d.block(x,y+.052+(j>0?h-.119:0),z+.056,w-.178,.011,.014,copper,'metal')
    }
  }
  print(d,id,x,y+h*.088,z+.078,w*.898,h*.801,c)
}
export function light(ctx,d,x,y,z,size,tall,color=cream,strength=1) {
  const w=size,h=tall
  for(const j of sides) {
    const v=y+j*h*.5
    d.column(x,v-.051,z,w*1.12,.102,brass,'metal',w*1.12,10)
    d.column(x,v+j*.076-.034,z,w*1.26,.068,iron,'metal',w*1.26,10)
  }
  diffuser(d,x,y-h*.5,z,w,h,w,8,color)
  for(let i=0;i<8;i++){
    const a=i*TAU/8,u=x+w*cos(a),v=z+w*sin(a)
    d.rod([u,y-h*.5,v],[u,y+h*.5,v],.0131,ink,'metal',4)
  }
  lamp(ctx,...d.world(x,y,z),color,w*6+h*1.7,.198,strength>0?5.6:0,strength,'pendant')
}
export function framed(d,id,x,y,z,w,h) {
  d.block(x,y-.07,z,w+.14,h+.14,.095,ink,'metal')
  d.block(x,y-.03,z+.041,w+.06,h+.06,.073,brass,'metal')
  print(d,id,x,y,z+.084,w,h,tint(0xffffff,.65))
}
export function clock(ctx,d,parent,x,y,z,r) {
  wheel(d,x,y,z,r*1.1,r*.217,ink,'metal',48)
  const disc=(u,v)=>[x+u*r,y+v*r,z+.012]
  const uv=(u,v)=>printUV('clock',.5+.5*u,.5+.5*v)
  for(let i=0;i<48;i++) {
    const a=TAU*i/48,b=a+TAU/48
    d.face([disc(0,0),disc(cos(a),sin(a)),disc(cos(b),sin(b))],0xffffff,'terminalInk',[uv(0,0),uv(cos(a),sin(a)),uv(cos(b),sin(b))])
  }
  for(const [a,t,c,m] of [[1.13,.048,gold,'metal'],[1.053,.018,bright,'lamp'],[1.01,.046,copper,'metal']])
    hoop(d,x,y,z+.018,r*a,t*r,c,m,64)
  arc(d,x,y,z+.017,r*1.082,r*1.082,r*.025,brass,'metal',56,0,TAU)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    d.ball(x+cos(a)*r*1.083,y+sin(a)*r*1.083,z+.037,.015*r,.015*r,.017*r,bright,'lamp',5)
  }
  wheel(d,x,y,z+.166,r*.096,.132,copper,'metal',14)
  wheel(d,x,y,z+.191,r*.039,.061,bright,'lamp',12)
  const hands=[]
  for(const [len,w,c,period] of [[.505,.041,ink,43200],[.852,.029,ink,3600],[.903,.014,cherry,60]]) {
    const h=new Draft(d.materials,'Central • clock hand')
    h.rod([0,-r*.217,0],[0,len*r,0],w*r,c,'metal',6,w*r*.38,true)
    lozenge(h,0,len*r*.8,0,w*r*1.54,len*r*.21,c)
    const mesh=h.finish(parent)
    mesh.position.set(...d.world(x,y,z+.055+hands.length*.038))
    hands.push({mesh,period})
  }
  ctx.updates.push(()=>{
    if(!parent.visible)return
    for(const {mesh,period} of hands)
      mesh.rotation.z=-TAU*(openingTime+(period===60?ctx.clock.tick:ctx.clock.elapsed))/period
  })
}
