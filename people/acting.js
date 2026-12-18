import * as THREE from 'three'
import { abs, atan2, clamp, cos, max, sin, smooth, sqrt, tint } from './form.js'

// The whites and upper line follow the blink together. The irises slide
// independently over the two curved orbital planes, under the lash line.
export function expressions(rig,joint) {
  const face=rig.face
  face.iris={}
  for(const s of [-1,1])face.iris[s]=joint(s<0?'Iris.R':'Iris.L',face.lids,0,1.654,.113)
  face.smile=joint('Smile',rig.head,0,1.586,.124)
}

export function eyes(f,c,style,rig,s) {
  const w=style.woman?.93:1
  const y=1.655
  const orbit=x=>.01965+.102*sqrt(1-(x/.087)**2)+.0012*sin(24*x)**2
  const {lids,iris,brow}=rig.face
  const line=(t,k)=>{
    const x=.0146+.0485*t
    const arc=Math.sin(Math.PI*t)
    return [s*w*x,y+.004*t+arc*((k-.45)*.0133+.0003),orbit(x)+.0008*arc]
  }
  f.at(lids)
  f.grid(14,2,(a,j,i)=>line(s<0?1-i/14:i/14,j/2),
    (a,j)=>tint(c.skin,0xe3cbb8,j===2?.28:.566),false)
  const upper=[],lower=[],arch=[]
  for(let i=0;i<=14;i++) {
    const t=i/14,a=Math.PI*t
    const [x,u,z]=line(t,1)
    upper.push([x,u,z+.0006,.00073+.00146*sin(a*.73)])
    const [v,h,d]=line(t,0)
    lower.push([v,h,d+.0002,.00032+.00047*sin(a)])
    const b=.014+.054*t
    arch.push([s*w*b,1.68+.0047*sin(a)-.0061*t*t,
      orbit(b)+.0032,.00092+.003*(1-t)*(.76+.58*sin(a))])
  }
  if(style.woman)upper.push([s*.068*w,1.664,.092,.00034])
  f.sweep(upper,.002,0x110e17,7)
  f.sweep(lower,.001,tint(c.shade,0x431624,.34),5)
  f.at(iris[s])
  const cx=s*.0374*w
  const sphere=p=>{p[2]-=.53*s*(p[0]-cx)}
  f.oval(cx,y+.00085,.1148,.0065,.00565,.00195,
    (a,j)=>tint(0x090912,0x773928,.44*max(0,1-j/5)),12,8,sphere)
  f.oval(cx,y+.00114,.1163,.00365,.0042,.00133,0x060812,10,6,sphere)
  f.oval(cx-.00175,y+.00301,.11782,.00162,.00155,.00084,0xffe6bc,8,5,sphere)
  f.at(brow)
  f.sweep(arch,.002,tint(c.hair,0x21101b,.35),8)
  f.at(rig.head)
}

// Two drawn contours meet at a curved mouth seam. The outer corners are
// weighted separately, so a small, uneven smile never lifts the whole jaw.
export function lips(f,c,style,rig) {
  const woman=style.woman
  const upper=woman?0x81192a:tint(c.shade,0x6b3431,.58)
  const lower=woman?0xa93640:tint(c.skin,0x8f4242,.5)
  const width=woman?.0262:.028
  const point=(t,h,d)=>{
    const arc=1-t*t
    return [t*width,1.5853+.00355*t*t+arc*h,.122-.003*t*t+arc*d,
      [h<0&&style.social?rig.face.lip:rig.head,rig.face.smile,t*t*(.95+.045*t)]]
  }
  for(const sign of [-1,1]) {
    f.grid(24,4,(a,j,i)=>{
      const t=i/12-1
      const u=sign<0?1-j/4:j/4
      const lobe=.0082-.0026*Math.exp(-t*t*39)
      const h=.00092+u*(sign<0?.0073:lobe)
      return point(t,sign*h,.0068-.006*u*u+.0011*sin(Math.PI*u))
    },(a,j,i)=>sign>0?upper:tint(lower,0xf19686,
      .24*max(0,1-abs(i-10)/6)*max(0,1-abs(j-2)*.73)),false)
  }
  f.grid(24,1,(a,j,i)=>point(i/12-1,(2*j-1)*.00099,.00627),0x1c0c18,false)
}

const local=new THREE.Vector3(),inverse=new THREE.Quaternion()
function locate(actor) {
  const {frame:f,bones,rig}=actor
  const head=bones[rig.head]
  f.face??=new THREE.Quaternion()
  f.eye??=new THREE.Vector3()
  f.face.multiplyQuaternions(f.spin,f.chestQ).multiply(head.quaternion)
  f.eye.copy(head.position).applyQuaternion(f.chestQ).add(f.chest).applyQuaternion(f.spin)
  f.eye.add(local.set(0,.12,.099).applyQuaternion(f.face)).multiplyScalar(f.size).add(actor.position)
}
export function glance(actor,x,y,smile) {
  const {bones,rig}=actor
  const {iris}=rig.face
  const horizontal=clamp(.0147*sin(x),-.0046,.0046)
  const vertical=clamp(.0118*sin(y),-.00156,.00191)
  for(const s of [-1,1]){
    const u=horizontal-.00063*s
    bones[iris[s]].position.set(u,vertical,-.505*s*u)
  }
  const corner=bones[rig.face.smile]
  corner.position.y=.05+.00433*smile
  corner.scale.x=1+.109*smile
}
function attend(actor,partner,fig) {
  const {frame:f,bones,rig}=actor
  const head=bones[rig.head]
  const woman=actor.style.woman
  // Spot the turn with the head. Otherwise let it lead the gaze part
  // way, leaving the smaller tracking corrections to the pupils.
  local.subVectors(partner.frame.eye,f.eye).applyQuaternion(inverse.copy(f.face).invert()).normalize()
  const weight=1-fig.release
  const yaw=atan2(local.x,local.z)*weight
  const upward=atan2(local.y,Math.hypot(local.x,local.z))*weight
  const turn=clamp(.451*yaw,-.134,.134),nod=clamp(.454*upward,-.17,.142)
  head.rotation.y+=turn
  head.rotation.x-=nod
  const time=fig.beat-(woman?0:.57)
  const delight=smooth((sin(.701*time-.25)+.349)*.8)
  const smile=weight*(.369+.58*delight)*(woman?1:.67)
  bones[rig.face.brow].position.y=.142+.00164*smile
  glance(actor,yaw-turn,upward-nod,smile)
}
export function connection(man,woman,fig) {
  locate(man)
  locate(woman)
  attend(man,woman,fig)
  attend(woman,man,fig)
}