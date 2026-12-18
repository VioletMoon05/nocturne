import * as THREE from 'three'
import { HALF, Draft, TAU, tint, sin, cos } from './draft.js'
import { cut, antique, copper, gilt, chrome, ivory, ice, pine, jet, midnight, stamp, piping,
  sides, stud, star, oval, arc, cabochon, fin } from './westBlockMetal.js'
import { casework, marquee } from './westBlockCase.js'
import { print } from './westBlockImprint.js'

const arm=4.585,base=4.748,pivot=base+.081
function meter(d,x){
  const w=2.293,h=1.269
  const shell=k=>cut(x,base-k,w+2*k,h+2*k,.073+k*.73)
  stamp(d,shell(.225),.481,.394,0x612f22,'walnut')
  stamp(d,shell(.181),.579,.139,pine)
  stamp(d,shell(.106),.615,.112,antique,'brass')
  piping(d,shell(.179),.582,.032,gilt,'inlay')
  piping(d,shell(.061),.644,.041,ivory,'inlay')
  print(d,'meter',x,base,.633,w,h,tint(0xffffff,.799))
  for(const side of sides)for(const t of sides){
    const u=x+side*1.236,v=base+.5*h+t*.605
    stud(d,u,v,.674,.042,ivory)
    d.rod([u-.016,v-.014,.677],[u+.016,v+.014,.677],.006,jet,'brass',4)
  }
  stamp(d,cut(x,pivot-.162,.479,.234,.061),.764,.162,pine)
  arc(d,x,pivot-.063,.771,.209,.181,.021,0,Math.PI,gilt,'inlay',13)
  cabochon(d,x,pivot,.792,.071,ice)
  for(let i=-5;i<=5;i++)d.block(x+i*.203,4.361,.427,.093,.114,.213,copper,'inlay',.022)
}

function knob(d,x,turn){
  const y=5.361
  stamp(d,oval(x,y,.92,.92),.413,.28,antique,'brass')
  stamp(d,oval(x,y,.812,.812),.429,.038,jet)
  arc(d,x,y,.437,.861,.861,.053,0,TAU,gilt,'inlay',28)
  arc(d,x,y,.451,.789,.789,.057,-.691,Math.PI+.691,ice,'shade',32)
  for(let i=0;i<=28;i++){
    const a=-.691+(Math.PI+1.382)*i/28
    const pt=r=>[x+cos(a)*r,y+sin(a)*r,.477]
    d.rod(pt(i%4?.661:.593),pt(.767),i%4?.013:.019,ivory,'shade',4)
  }
  const outer=oval(x,y,.487,.487,24)
  stamp(d,oval(x,y,.531,.531,24),.563,.121,copper,'brass')
  stamp(d,outer,.729,.183,pine)
  for(let i=0;i<24;i++){
    const [a,b]=outer[i]
    d.rod([a,b,.562],[a,b,.733],.018,gilt,'inlay',4)
  }
  arc(d,x,y,.74,.472,.472,.043,0,TAU,chrome,'inlay',24)
  const t=HALF+.602*turn,pt=r=>[x+cos(t)*r,y+sin(t)*r,.757]
  d.rod(pt(.136),pt(.498),.042,ivory,'shade',6)
  cabochon(d,x,y,.788,.174,gilt)
  star(d,x,y-.691,.463,.227,.158,gilt,8)
}

function radioPier(d,x){
  const rib=0x477681
  d.block(x,.451,.282,.238,2.651,.141,pine,'shell',.042)
  for(const s of sides)d.block(x+s*.094,.527,.358,.02,2.48,.039,copper,'inlay')
  d.panel(x,.651,.377,.066,2.201,rib,'inlay')
  for(let j=0;j<4;j++)for(const s of sides){
    const v=.755+j*.602
    d.chain([[x,v,.391],[x+.077*s,v+.217,.391],[x,v+.418,.391]],.013,gilt,'inlay',4)
  }
  for(const y of [.512,2.959])for(let j=0;j<3;j++)
    d.panel(x,y-.072+j*.066,.413,.275-j*.028,.024,j===1?ivory:copper,'inlay')
}

export function mixingDesk(d){
  marquee(d,'stardust',0,4.816,5.442,1.093,.872)
  for(const s of sides){
    meter(d,s*arm)
    knob(d,s*10.474,s)
    const x=s*7.54
    for(const y of [4.634,6.037])for(let i=0;i<3;i++)
      d.block(x,y+i*.078,.305,2.742-.241*i,.041,.181,i===0?chrome:copper,'inlay')
    for(const edge of sides){
      const u=x+edge*1.184
      d.block(u,4.646,.302,.122,1.437,.196,pine,'shell')
      for(let i=0;i<3;i++)fin(d,u+edge*(i-1)*.113,4.986-.141*i,.422,.096,.675+.28*i,gilt)
    }
    for(let i=0;i<3;i++)radioPier(d,s*3.017*(i+1))
  }
  // The blue lines travelling under the signs are the existing canopy.
  // Continue the transmitter step motif only on the fascia above them.
  for(let i=0;i<5;i++){
    const width=2.718-.35*i
    d.block(0,6.119+i*.099,.584,width,.071,.473,i%2?pine:antique,'brass',.048)
    d.panel(0,6.124+i*.099,.83,width-.091,.023,i%2?gilt:ivory,'inlay')
    d.panel(0,4.292+i*.07,.681,width,.028,i===2?ice:gilt,'shade')
  }
  casework(d,'programme',10.56,.789,.357,1.342,2.149,.771)
  casework(d,'studio',0,3.138,.184,1.183,.464,.843)
}

// The two indicators follow actual held notes of the Opal arrangement.
// Brass counterweights settle more slowly between attacks. Silence in
// the sound mixer always returns the pointers to the left-hand stops.
export function installMeters(surfaces,site){
  const d=new Draft(surfaces,'Grand • movement')
  d.face([[-.032,-.045,0],[.032,-.045,0],[.016,1.005,0],[-.016,1.005,0]],midnight,'shade')
  d.face([[-.032,.807,.006],[.032,.807,.006],[.021,1.002,.006],[-.021,1.002,.006]],0xc02516,'shade')
  const bezel=new THREE.Group(),armature=d.finish(bezel)
  armature.rotation.z=.985
  const second=bezel.clone(),other=second.children[0]
  for(const [frame,side] of [[bezel,-1],[second,1]]){
    frame.rotation.y=-HALF
    frame.position.set(-61.686,pivot,-48+side*arm)
    site.add(frame)
  }
  let bass=0,melody=0
  const damp=(x,target,dt)=>x+(target-x)*(1-Math.exp(-(target>x?21:6.8)*dt))
  return (dt,notes)=>{
    bass=damp(bass,notes?Math.min(1,notes.left*.888+notes.right*.198):0,dt)
    melody=damp(melody,notes?Math.min(1,notes.right*.761+notes.breath*.392):0,dt)
    armature.rotation.z=.985-bass*1.957
    other.rotation.z=.985-melody*1.957
  }
}
