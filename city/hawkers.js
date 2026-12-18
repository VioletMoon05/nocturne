import * as THREE from 'three'
import { Draft, HALF, TAU, cos, sin } from './draft.js'
import { WALK } from './navigation.js'
import { makeLabels } from './hawkersPrint.js'
import { halfMoon } from './hawkersCoffee.js'
import { flowerBarrow } from './hawkersFlowers.js'
import { luggage } from './hawkersLuggage.js'
import { courier } from './hawkersCycle.js'
import { mothLantern } from './hawkersMoth.js'

// The fronts face the passers-by. Keep the rims and both shafts inside the
// curb strip, behind the two counterflow lanes and clear of the tram markers.
const pitches=[
  ['coffee',52.95,16.436,Math.PI,halfMoon],
  ['flowers',16.436,-3.4,-HALF,flowerBarrow],
  ['luggage',-31.56,-53.83,HALF,luggage],
  // West of all seven possible West 96 tram dismounts.
  ['courier',-101.94,31.56,0,courier],
  ['lantern',-86.2,-112.27,0,mothLantern]
]

function tire(d,x,r,z,s,wood) {
  const iron=0x121224,brass=0xb57952
  const n=24,h=.065*r,w=.088*r
  for(let i=0;i<n;i++) {
    const a=i*TAU/n,b=(i+1)*TAU/n
    const pt=(a,t,v)=>[x+t*cos(a),r+t*sin(a),s*(z+v)]
    const strip=(u,v,p,q,col,sign=1)=>{
      const points=[pt(a,u,v),pt(b,u,v),pt(b,p,q),pt(a,p,q)]
      d.face(s*sign>0?points:points.reverse(),col,'metal')
    }
    for(const sign of [-1,1]){
      strip(r,sign*h,r*.967,sign*w,iron,sign)
      strip(r*.967,sign*w,r*.919,sign*w,wood,sign)
      strip(r*.919,sign*w,r*.903,sign*h,brass,sign)
    }
    strip(r,-h,r,h,iron)
    strip(r*.903,h,r*.903,-h,iron)
    if(i%2===0)d.rod(pt(a,.074*r,0),pt(a+.075,.91*r,0),r*.034,wood,'metal',5,r*.024)
  }
  const hub=(a,b,radius,c)=>d.rod([x,r,s*(z+a)],[x,r,s*(z+b)],radius*r,c,'metal',12,radius*r,true)
  hub(-.093*r,.126*r,.157,wood)
  hub(.112*r,.167*r,.112,brass)
  hub(.157*r,.182*r,.073,iron)
}

export function buildHawkers(ctx) {
  const materials={...ctx.materials,
    crust:ctx.ink(0xffffff,{vertexColors:true,lit:.33,rim:.081}),
    lettering:ctx.ink(0xffffff,{map:makeLabels(),vertexColors:true}),
    shadeContact:ctx.ink(0x020312,{map:ctx.materials.bloom.map,transparent:true,depthWrite:false,opacity:.8})
  }
  const carts=pitches.map(([name,x,z,yaw,draw])=>{
    const group=new THREE.Group()
    group.name='Night service • '+name
    ctx.scene.add(group)
    const main=new Draft(materials,name+' • outline')
    const close=new Draft(materials,name+' • trim')
    const side=Math.abs(sin(yaw))>.5
    function wall(u,y,v,w,h,b,round=false) {
      const [X,Y,Z]=main.world(u,y,v)
      ctx.nav.wall(X,Y,Z,side?b:w,h,side?w:b,round)
    }
    function shadow(u,v,w,b) {
      const p=(a,t)=>[u+a*w,.005,v+t*b]
      close.face([p(-1,1),p(1,1),p(1,-1),p(-1,-1)],0xffffff,'shadeContact',[[0,0],[1,0],[1,1],[0,1]])
    }
    function wheels(u,r,b,col) {
      main.rod([u,r,-b],[u,r,b],.018,0x151327,'metal',8)
      for(const s of [-1,1]){
        tire(main,u,r,b,s,col)
        shadow(u,b*s,.236,.091)
      }
    }
    let animate
    main.at(x,WALK,z,yaw,()=>close.at(x,WALK,z,yaw,()=>{
      animate=draw({ctx,group,main,close,wheels,shadow,wall})
    }))
    main.finish(group)
    const detail=close.finish(group)
    ctx.reflectionLimits.push({mesh:group,x,z,range:45},{mesh:detail,x,z,range:14})
    return {x,z,group,detail,animate}
  })
  ctx.updates.push((dt,time,people)=>{
    const eye=ctx.camera.position
    for(const cart of carts){
      const d2=(eye.x-cart.x)**2+(eye.z-cart.z)**2+eye.y*eye.y
      cart.group.visible=d2<92**2&&eye.y<43
      cart.detail.visible=d2<29**2
      cart.animate?.(time,d2,dt,people)
    }
  })
}
