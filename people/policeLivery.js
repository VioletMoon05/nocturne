import * as THREE from 'three'
import { Form, TAU, sin, cos } from './form.js'
import { atSide } from './coach.js'
import { stripe, lettering, disc } from './coachTrim.js'
import { patrolLens } from '../render/patrolLamp.js'

const black=0x0a101f,blue=0x1b253c,brass=0xd09a53,bevel=0x96613a,gold=0xf7d88e

// Each wing follows the rolled face of the actual openable door. Spaces in
// the grille reveal the coach lacquer between the gold and enamel ribs.
function wings(s){
  const f=new Form()
  const at=d=>(u,v)=>{
    const z=-.132-s*u
    return [s*(atSide(z)[0]+d),v+.732,z]
  }
  const fill=at(.006),edge=at(.008),ink=at(.011),foil=at(.014)
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const h=.072-.049*i,w=.519-.059*i
      const q=[[.109*side,h-.047],[w*side,h+.012],[(w-.046)*side,h-.031],[.107*side,h-.077]]
      f.patch(q.map(p=>fill(...p)),blue,side===1)
      f.patch([q[0],q[1],[(w-.017)*side,h],[.106*side,h-.061]].map(p=>edge(...p)),brass,side===1)
      stripe(f,ink,[q[0],q[1]],.0048,gold)
    }
  }
  disc(f,ink,0,0,.176,.176,bevel,32)
  disc(f,foil,0,0,.17,.17,black,36)
  const loop=(r,n=32)=>Array.from({length:n+1},(_,i)=>[r*sin(TAU*i/n),r*cos(TAU*i/n)])
  stripe(f,at(.015),loop(.162),.005,gold)
  stripe(f,at(.016),loop(.151),.003,brass)
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    const pt=(r,t)=>[r*sin(a+t),r*cos(a+t)]
    const tip=pt(.142,0),base=pt(.023,0)
    f.patch([tip,pt(.073,-.467),base].map(p=>at(.019)(...p)),brass)
    f.patch([base,pt(.073,.467),tip].map(p=>at(.019)(...p)),gold)
    disc(f,at(.02),...tip,.007,.007,brass)
  }
  disc(f,at(.023),0,0,.061,.061,blue,24)
  stripe(f,at(.024),loop(.056),.004,gold)
  lettering(f,at(.025),'N',0,0,.044,.059,.008,gold)
  return f.surface()
}

function roof(){
  const f=new Form()
  for(const s of [-1,1]){
    const x=s*.36
    f.loft([[1.612,.11,.087,-.27,x],[1.654,.093,.084,-.27,x],[1.706,.056,.061,-.27,x]],blue,14)
    f.loft([[1.65,.096,.088,-.27,x],[1.659,.094,.081,-.27,x]],brass,14)
    f.oval(s*.57,.848,2.237,.089,.088,.018,0xffeac1)
  }
  f.loft([[1.681,.482,.092,-.27],[1.694,.521,.123,-.27],[1.713,.517,.122,-.27],
    [1.723,.457,.088,-.27]],brass,24)
  // A cast sign box, rolled upper edge, endcaps and two red jewels.
  const rings=[[1.708,.46,.089],[1.73,.49,.096],[1.857,.49,.096],[1.88,.468,.086]]
  for(let i=1;i<rings.length;i++){
    const [y,x,z]=rings[i-1],[v,u,w]=rings[i]
    for(const side of [-1,1]){
      f.patch([[-x,y,-.27+side*z],[x,y,-.27+side*z],[u,v,-.27+side*w],[-u,v,-.27+side*w]],i===2?black:brass,side===-1)
      f.patch([[x*side,y,-.27-z],[x*side,y,-.27+z],[u*side,v,-.27+w],[u*side,v,-.27-w]],i===2?blue:brass,side===1)
    }
  }
  f.patch([[-.469,1.88,-.356],[-.469,1.88,-.184],[.469,1.88,-.184],[.469,1.88,-.356]],black)
  for(const s of [-1,1]){
    f.oval(.486*s,1.794,-.27,.017,.052,.052,brass,12,8)
    f.oval(.501*s,1.794,-.27,.014,.037,.037,0xc63325,12,8)
    for(const wing of [-1,1])for(let i=0;i<3;i++){
      const x=.358+.023*i,h=.023+.011*i
      f.patch([[x*wing,1.79-h,-.27+s*.098],[(x+.017)*wing,1.79-h,-.27+s*.098],
        [(x+.022)*wing,1.79+h,-.27+s*.098],[x*wing,1.79+h,-.27+s*.098]],brass,s*wing===-1)
    }
    const at=(u,v)=>[u*s,v,-.27+s*.099]
    lettering(f,at,'POLIC',-.054,1.794,.496,.087,.011,gold)
    stripe(f,at,[[.299,1.838],[.231,1.838],[.231,1.75],[.299,1.75]],.011,gold)
    stripe(f,at,[[.23,1.796],[.29,1.796]],.011,gold)
  }
  f.loft([[1.88,.135,.135,-.27],[1.906,.118,.118,-.27]],blue,20)
  f.loft([[1.899,.131,.131,-.27],[1.922,.131,.131,-.27]],gold,20)
  f.loft([[1.921,.116,.116,-.27],[2.049,.11,.11,-.27],[2.087,.079,.079,-.27],[2.101,.01,.01,-.27]],0x9f1512,32)
  // Moulded glass and a knurled keeper under the polished crown.
  for(const y of [1.941,1.963,1.985,2.007,2.029]){
    const r=.119-(y-1.941)*.051
    f.loft([[y-.004,r-.003,r-.003,-.27],[y,r,r,-.27],[y+.003,r-.002,r-.002,-.27]],0xd22d1d,32)
  }
  f.loft([[2.036,.113,.113,-.27],[2.045,.112,.112,-.27]],brass,24)
  f.loft([[2.091,.058,.058,-.27],[2.101,.044,.044,-.27],[2.106,.01,.01,-.27]],brass,22)
  f.oval(0,2.106,-.27,.013,.007,.013,gold,10,6)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    f.stroke([[.116*cos(a),1.929,-.27+.116*sin(a)],[.112*cos(a),2.046,-.27+.112*sin(a)]],.0029,0xd74726,5)
    f.oval(.106*cos(a),1.923,-.27+.106*sin(a),.006,.006,.006,bevel,6,4)
  }
  return f.surface()
}

// Project the pair of opposed reflectors across the curved glass. The
// bright stripe and small filament sweep with the same shaft as the halo.
function reflector(){
  const f=new Form()
  for(const s of [-1,1]){
    f.grid(24,18,(_a,j,i)=>{
      const angle=(i-12)*.084,y=(j-9)*.00573,r=.121-y*.052
      return [s*r*sin(angle),1.985+y,s*r*cos(angle)]
    },(_a,j,i)=>{
      const x=(i-12)/12,y=(j-9)/9
      const edge=(1-x*x)*(1-y*y)
      const rib=.793+.207*cos((j-9)*TAU/4)
      const red=edge*Math.exp(-3.87*x*x-.4*y*y)
      const hot=edge*Math.exp(-19.6*x*x-2.89*y*y)*rib
      return [red+.53*hot,.11*red+.625*hot,.012*red+.297*hot]
    },false)
  }
  return f.surface()
}

export function equipment(ink){
  const metal=ink(0xffffff,{vertexColors:true,metal:.56,lit:.94,rim:.47,side:THREE.DoubleSide})
  const fittings=new THREE.Mesh(roof(),metal)
  const sides=[-1,1].map(side=>new THREE.Mesh(wings(side),metal))
  const prism=new THREE.Mesh(reflector(),patrolLens(ink))
  prism.position.z=-.27
  prism.visible=false
  fittings.add(...sides,prism)
  return {fittings,dispose(){
    for(const item of sides)item.geometry.dispose()
    prism.geometry.dispose()
    prism.material.dispose()
    fittings.geometry.dispose()
    metal.dispose()
  }}
}

export function dressCar(trim,c,spin,alert){
  c.body.updateWorldMatrix(true,false)
  c.body.matrixWorld.decompose(trim.position,trim.quaternion,trim.scale)
  trim.children[2].visible=alert
  trim.children[2].rotation.y=spin
  for(let i=0;i<2;i++){
    const badge=trim.children[i],panel=c.panels?.[i]
    if(!panel)continue
    badge.visible=!panel.scars
    badge.position.copy(panel.leaf.position)
    badge.quaternion.copy(panel.leaf.quaternion)
  }
}
