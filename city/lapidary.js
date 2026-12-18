import { TAU, HALF, tint, sin, cos } from './draft.js'
import { lamp } from './ornament.js'

// Recesses are deliberately deeper than their highlights. The blue on a
// sill should only show from above it, like the ledge beside the loggia.
export const black=0x040910, navy=0x0b1525, slate=0x182447, edge=0x31436a

export function paint(d,points,colors,kind='shade',uv) {
  const b=d.batch(kind),n=b.color.length
  d.face(points,0xffffff,kind,uv)
  if(n===b.color.length)return
  const a=b.color.data
  for(let i=0;i<colors.length;i++) {
    const c=colors[i],v=typeof c==='number'?tint(c,1):c,j=n+3*i
    a[j]=v[0];a[j+1]=v[1];a[j+2]=v[2]
  }
}

export function wash(d,x,y,z,w,h,low,high,kind='shade') {
  const l=x-w*.5,r=x+w*.5
  paint(d,[[l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z]],[low,low,high,high],kind)
}

export function stroke(d,x,y,u,v,z,t,color,kind='shade') {
  const w=t*.5/Math.hypot(x-u,y-v)
  const p=(u-x)*w,q=(v-y)*w
  d.face([[x+q,y-p,z],[u+q,v-p,z],[u-q,v+p,z],[x-q,y+p,z]],color,kind)
}

const rebated=[[0,0],[.021,.008,0x060c19],[.052,.038,0x283654],
  [.107,.038,0x0b1121],[.146,.013,0x0b1425],[.16,.009,0x2c3b60]]
const inner=[[0,0],[.035,.032,0x15203f],[.059,.037,0x060916],[.073,.017,0x233250]]
export function frame(d,x,y,z,w,h,small=false) {
  let prev
  for(const [t,k,c] of (small?inner:rebated)) {
    const a=x-w*.5+t,b=x+w*.5-t,u=y+t,v=y+h-t,l=z+k
    if(a>=b||u>=v)break
    const next=[[a,u,l],[b,u,l],[b,v,l],[a,v,l]]
    if(prev)for(let j=0;j<4;j++){
      const i=(j+1)&3
      d.face([prev[j],prev[i],next[i],next[j]],j===0?tint(c,1.64):j===2?tint(c,.35):c,'marble')
    }
    prev=next
  }
}

// A faceted lozenge of ivory glass. The short lead diamonds on the cap
// meet the wide iron band; three long ribs descend to the lower point.
export function lancet(ctx,d,x,y,z,h=1.33) {
  const r=.123*h
  const p=(u,v,w)=>[x+r*u,y+h*v,z+r*w]
  const lower=p(0,-.5,0),tip=p(0,.5,0)
  const ray=(j,v,w)=>p(sin(j*TAU/6)*w,v,cos(j*TAU/6)*w)
  d.block(x,y-h*.298,z-r*1.496,r*.948,h*.603,r*.56,navy,'metal',r*.11)
  for(const s of [-1,1])d.rod(p(0,.246*s,-1.601),p(0,.305*s,0),.021,black,'dark',5)
  for(let i=0;i<6;i++) {
    const a=ray(i,.034,.973),b=ray(i+1,.034,.973)
    const c=ray(i,.152,.969),e=ray(i+1,.152,.969)
    const f=ray(i,-.188,.737),g=ray(i+1,-.188,.737)
    const k=ray(i,.341,.433),l=ray(i+1,.341,.433)
    paint(d,[lower,g,f],[0xffe2ab,0xffcd7d,0xffc274])
    paint(d,[f,g,b,a],[0xffc274,0xffcd7d,0xffb45b,0xffb865])
    paint(d,[c,e,l,k],[0xf6b756,0xf9b757,0xffc673,0xfaba5a])
    paint(d,[k,l,tip],[0xffc673,0xfaba5a,0xf9a63a])
    d.face([a,b,e,c],0x120f1c,'shade')
    d.chain([lower,f,a],.0111*h,black,'dark',5)
    d.chain([c,k,tip],.009*h,black,'dark',5)
    d.rod(c,l,.0088*h,black,'dark',4)
    d.rod(e,k,.0088*h,black,'dark',4)
  }
  lamp(ctx,...d.world(x,y,z+r),0xff9948,2.023*h,.412,2.84*h,1.17)
}

// Deep piers with the setback plinth, two returns and the shadow fillets
// on either side of a broad shaft.
export function pier(d,x,z,w,height) {
  d.block(x,0,z-.318,w*.932,height,.62,navy,'marble',.046)
  for(const [y,h,off,k,c] of [[.001,.171,.114,1.149,black],[.172,.053,.094,1.117,slate],
    [.225,.719,.033,1.051,navy],[.944,.053,.061,1.087,0x334268],
    [.997,.081,.167,1.211,0x1d2846],[1.078,.093,.088,1.132,black],
    [1.171,.043,.114,1.148,edge],[1.214,.084,.138,1.173,0x10182d],[1.298,.112,.031,1.02,slate]]) {
    const depth=off+.499
    d.block(x,y,z+off-depth*.5,w*k,h,depth,c,'marble',.041)
  }
  frame(d,x,.261,z+.037,w*.856,.626,true)
  d.panel(x,.332,z+.047,w*.856-.129,.483,0x162448,'marble')
  const h=height-1.403
  d.block(x,1.403,z-.021,w*.861,h-.012,.125,0x0f1831,'marble',.048)
  for(const s of [-1,1]) {
    d.block(x+s*w*.372,1.399,z+.01,w*.147,h-.017,.157,0x1a2a50,'marble',.029)
    d.panel(x+s*w*.349,1.42,z+.092,.018,h-.019,0x344878,'marble')
    d.panel(x+s*w*.227,1.433,z+.056,.044,h-.037,black,'dark')
  }
}

export function sill(d,x,y,z,w,tall=false) {
  d.block(x,y,z,w,.124,.308,navy,'marble',.029)
  d.block(x,y+.124,z+.043,w+.044,.047,.275,0x243053,'marble')
  d.block(x,y+.171,z+.037,w,.064,.223,black,'stone')
  if(tall){
    d.block(x,y+.239,z+.024,w+.031,.038,.276,slate,'marble')
    d.block(x,y+.273,z-.033,w-.042,.139,.172,nightStone,'marble')
  }
}
const nightStone=0x121c36

// The window return keeps an opaque blue-black core and a fine warm edge.
export function ironWindow(d,x,y,z,w,h,rails=true) {
  for(const s of [-1,1]) {
    const a=x+s*w*.394,b=x+s*w*.463
    d.block(a,y,z,.058,h,.078,0x080b15,'dark')
    d.block(b,y,z,.027,h,.062,0x1b1526,'metal')
    for(const t of [-1,1]) {
      const v=y+h*(t<0?.099:.908)
      d.block((a+b)*.5,v,z,Math.abs(b-a),.043,.071,black,'dark')
      stroke(d,a,v,a-s*.231,v+t*.223,z+.016,.041,black)
    }
    if(rails)for(const f of [.221,.597])d.block((a+b)*.5,y+f*h,z,Math.abs(b-a),.029,.063,black,'dark')
  }
  for(const f of [.034,.955])d.block(x,y+h*f,z,w,.052,.091,black,'dark')
}

const p=(r,t,z)=>[r*sin(t),r*cos(t),z]
function arc(d,r,outer,z,v,n,c) {
  for(let i=0;i<n;i++) {
    const a=(i/n-.5)*Math.PI,b=((i+1)/n-.5)*Math.PI
    d.face([p(r,a,z),p(r,b,z),p(outer,b,v),p(outer,a,v)],c,'shade')
  }
}

// A semicircular lunette with the heavy radial bars and slender inner
// light from the balcony. The masonry of the arch extends up to 'cap'.
export function lunette(d,x,y,z,w,cap,col=0xa4254c,rose=true) {
  const r=w*.5,n=32,gap=.222
  d.at(x,y,z,0,()=>{
    for(let i=0;i<n;i++) {
      const a=(i/n-.5)*Math.PI,b=((i+1)/n-.5)*Math.PI
      const c=j=>tint(col,.614+.232*cos(j*8)+.214*sin(j*3.71))
      paint(d,[[0,0,0],p(r,a,0),p(r,b,0)],[col,c(a),c(b)])
      const t=r+.327
      const u=p(t,a,gap),v=p(t,b,gap)
      paint(d,[u,v,[v[0],cap-y,gap],[u[0],cap-y,gap]],
        [0x182442,0x182442,0x0a1124,0x0a1124],'marble')
    }
    for(let i=1;i<8;i++){
      const a=(i/8-.5)*Math.PI
      const q=p(r,a,.039)
      d.rod([0,0,.039],q,.0138*w,black,'dark',5)
    }
    // Very fine triangular leadwork sits between the thicker spokes.
    // The short points are visible against the glass at an oblique angle.
    if(rose)for(let j=0;j<8;j++) {
      const a=(j/8-.5)*Math.PI,b=((j+1)/8-.5)*Math.PI
      const m=(a+b)*.5
      for(const angle of [a,b]) {
        const u=p(.897*r,angle,0),v=p(.657*r,m,0)
        stroke(d,u[0],u[1],v[0],v[1],.028,w*.006,0x180b1b)
      }
    }
    arc(d,r*.638,r*.672,.043,.045,n,black)
    arc(d,r*.805,r*.832,.038,.039,n,black)
    arc(d,r*.931,r+.044,.022,.068,n,black)
    arc(d,r+.044,r+.044,.068,gap,n,rose?0x42222b:0x2d2022)
    arc(d,r+.044,r+.074,gap,gap+.034,n,rose?0x3d1d27:0x27162b)
    arc(d,r+.074,r+.177,gap+.034,gap+.036,n,0x060916)
    arc(d,r+.177,r+.234,gap+.036,gap+.043,n,rose?0x252747:0x203052)
    arc(d,r+.234,r+.287,gap+.043,gap+.045,n,black)
    arc(d,r+.287,r+.327,gap+.045,gap,n,nightStone)
    d.block(0,-.09,.046,w+.03,.142,.142,black,'dark',.024)
  })
}
