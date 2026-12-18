import { HALF, cos, sin, random, rectangle, tint } from './draft.js'
import { Tidal } from './tideSkin.js'
import { quayFoundry } from './quayFoundry.js'
import { hawser, lifeRing, span } from './quayCordage.js'
import { shoreLamp } from './quayLights.js'
import { launchWorks } from './quayLaunch.js'
import { starRail } from './quayStarRail.js'
import { bays } from './riverBays.js'
import { scupper, festoonPin } from './quayDrain.js'
import { quayFenders, heavingLine } from './quayFenders.js'

const pitch=0x181e27,oil=0x224248,sea=0x36645c,oak=0x97523a
const bronze=0x94523d,gilt=0xd38d54,honey=0xf7c680,cream=0xe2af75
const signs=[-1,1]
const edge=211.926
// Replace the first twelve bays. The remainder of the old balustrade
// keeps its exact pitch and the plinths beyond it remain undisturbed.
export const starRailEnd=155-(155-50.252)*69/81

// A rolled, elliptical cap protects the end grain of the oak. The
// underside is in shadow and has its own drip groove in the brass shoe.
function handrail(d,x,y,w,r,c,kind){
  const profile=[[.054,.125],[.075,.107],[.078,.076],[.07,.047],[.047,.029],[0,.026],
    [-.047,.029],[-.07,.047],[-.078,.076],[-.075,.107],[-.054,.125],[-.024,.131],[.024,.131]]
  const p=(i,s)=>[x+s*w*.5,y+profile[i][1]*r,profile[i][0]*r]
  for(let j=0;j<profile.length;j++){
    const i=(1+j)%profile.length
    d.face([p(j,-1),p(j,1),p(i,1),p(i,-1)],tint(c,j===3||j===6?.569:1),kind)
  }
}

// Low-relief scallops. Each flute has a sunlit cheek, a central fold
// and a much darker return. Two interlocking ribbons rise from the shell.
function shell(d,x,h,z,r){
  const parts=9
  for(let j=0;j<parts;j++){
    const a=(j/parts-.5)*2.371,b=a+2.371/parts
    const pos=(t,n,l)=>[x+r*sin(t)*n,h+r*cos(t)*n,z+r*l]
    const root=[x,h,z],m=(a+b)*.5
    const crest=pos(m,1,.184),groove=pos(m,.238,.206)
    for(const s of signs){
      const k=s>0?b:a
      const p=pos(k,.966,0),q=pos(k,.22,.099)
      d.face([p,crest,groove,q],s>0?gilt:bronze,'brass')
      d.face([root,q,groove],s>0?bronze:cream,'brass')
      d.face([p,crest,pos(m,1,-.066)],s>0?honey:bronze,'brass')
    }
  }
  d.button(x,h+.079*r,z+.123*r,.156*r,honey)
}

function bay(d,w,main){
  d.block(0,.408,0,.043,.677,.048,oil,'iron',.007)
  d.block(0,.393,.009,.165,.076,.093,bronze,'brass',.014)
  d.block(0,.441,.002,.118,.039,.097,gilt,'brass',.012)
  for(const s of signs){
    const x=s*w*.5
    d.rod([x*.043,.447,.012],[x*.891,1.026,.012],.031,oil,'enamel',5,.023)
    d.ridge([x*.053,.464,.037],[x*.857,1.024,.037],.011,honey)
    d.ridge([x*.131,.513,.004],[x*.476,1.007,.004],.012,bronze)
    const crest=span(8,t=>[x*(.146+t*.854),.497+.308*t+.112*sin(Math.PI*t),-.022])
    hawser(d,crest,.019,gilt,5,'brass')
    const spire=[x*.77,.673,.007]
    d.rod([x*.192,.462,.004],spire,.017,oil,'iron',5,.019)
    d.rod(spire,[x*.77,.813,.007],.02,bronze,'brass',5,.016)
    d.button(...spire,.022,gilt)
    const line=[x*.226,.969,.034]
    d.rod([x*.018,.777,.024],line,.013,sea,'enamel',5,.019)
    d.ridge([x*.013,.776,.039],[line[0],line[1],.048],.008,honey)
    d.ridge([line[0],line[1],.048],[x*.506,1.016,.029],.012,bronze)
    d.rod([x*.232,.958,.029],[x*.276,1.021,.027],.015,gilt,'brass',5,.018)
    d.rod([x*.386,.674,-.025],[x*.386,.684,.052],.018,bronze,'brass',6,.014,true)
    const apex=[0,1.045,.027],q=[x*.076,.833,.051],r=[0,.646,.017]
    d.face([apex,q,r],s>0?oil:sea,'enamel')
    d.face([q,[x*.087,.793,.012],r],s>0?bronze:gilt,'brass')
    d.ridge([0,.683,.046],[s*.062,.82,.052],.007,gilt)
    d.ridge([s*.061,.819,.052],[s*.005,1.01,.042],.006,bronze)
    d.button(x*.683,1.063,.039,.0133,honey)
  }
  d.button(0,.827,.044,.031,gilt)
  d.button(0,.829,.059,.021,sea,'enamel')
  if(main)shell(d,0,.492,.047,.221)
  else shell(d,0,.486,.047,.166)
}

function newel(d,main){
  const scale=main?1:.552
  const base=main?.241:.153
  d.block(0,.303,0,base+.033,.049,base+.018,pitch,'iron',.018)
  d.solid(0,.348,0,rectangle(base,base,.031),.064,oil,'enamel',.815)
  d.solid(0,.401,0,rectangle(base*.81,base*.785,.018),.674,oil,'enamel',.818)
  d.block(0,.409,0,base*.865,.026,base*.824,gilt,'brass',.026)
  d.block(0,.996,0,base*.802,.107,base*.793,pitch,'iron',.026)
  d.block(0,1.032,0,base*.856,.027,base*.817,gilt,'brass',.021)
  for(const s of signs){
    d.rod([base*.266*s,.431,base*.395],[base*.213*s,1.012,base*.316],.009,bronze,'brass',6,.006)
    d.rod([base*.263*s,.446,-base*.392],[base*.205*s,.993,-base*.318],.008,sea,'enamel',5,.006)
    if(main){
      const a=[0,.486,.112],b=[s*.054,.695,.096],c=[0,.911,.085],m=[0,.667,.143]
      d.face([a,b,m],s>0?bronze:gilt,'brass')
      d.face([c,b,m],s>0?gilt:honey,'brass')
      d.ridge([s*.039,.797,.097],[s*.019,.943,.105],.0054,cream)
    }
  }
  if(!main)d.button(0,.709,.056,.023,bronze)
  d.block(0,1.091,0,base*.892,.044,base*.884,bronze,'brass',.031)
  handrail(d,0,1.053,.245*scale,1.116,main?bronze:oil,main?'brass':'iron')
  if(main){
    for(const s of signs)handrail(d,.099*s,1.049,.014,1.157,gilt,'brass')
    d.button(0,1.137,.088,.033,gilt)
    d.button(0,1.137,.102,.021,sea,'enamel')
  }
}

function coping(d,lo,hi){
  const rng=random(5732),count=Math.round((hi-lo)/.825)
  const width=(hi-lo)/count
  d.block((lo+hi)*.5,.128,.085,hi-lo,.151,.333,pitch,'ashlar')
  for(let j=0;j<count;j++){
    const x=lo+(j+.5)*width,c=tint(0x766461,.599+rng()*.451)
    d.block(x,.129,.086,width-.014,.141,.359,c,'ashlar',.013)
    d.solid(x,.263,.081,rectangle(width-.014,.396,.018),.033,tint(c,1.331),'ashlar',.959)
    d.block(x,.296,.079,width-.03,.015,.339,tint(c,1.698),'ashlar',.011)
  }
  d.block((lo+hi)*.5,.227,.271,hi-lo-.012,.016,.019,bronze,'brass')
  return rng
}

function parapet(d,lo,hi,stops){
  const rng=coping(d,lo,hi)
  // Boundary and lamp posts correspond to the existing openings.
  for(let j=0;j<stops.length;j++){
    d.at(stops[j],0,0,0,()=>newel(d,true))
    if(!j)continue
    const a=stops[j-1],b=stops[j],w=b-a,x=(a+b)*.5
    const n=w>3?3:2
    handrail(d,x,1.041,w-.211,1,tint(oak,.815+rng()*.356),'oak')
    for(const [h,height,u,c] of [[.349,.052,.066,oil],[.397,.014,.07,gilt],
      [1.003,.018,.061,honey],[1.021,.056,.079,oil],[1.074,.019,.121,gilt]])
      d.block(x,h,0,w-.187-u*.109,height,u,c,c===oil?'iron':'brass')
    for(let i=0;i<n;i++){
      const t=a+i*w/n
      if(i)d.at(t,0,0,0,()=>newel(d,false))
      d.at(t+.5*w/n,0,0,0,()=>bay(d,w/n,i%2===0))
    }
  }
  for(const x of [stops[0],stops.at(-1)]){
    const s=x===stops[0]?-1:1
    d.block(x+.118*s,1.066,0,.022,.132,.159,oil,'enamel',.006)
  }
}

export function shoreWorks(ctx,root){
  const foundry=quayFoundry(ctx)
  const d=new Tidal(foundry,'the Lamplighter’s Shell')
  d.at(edge,0,0,-HALF,()=>{
    parapet(d,18.5,45.731,[18.805,21.434,24.25,27.835,31.447,34.61,37.75,41.74,45.582])
    parapet(d,6.41,15.09,[6.714,9.631,12.22,14.79])
    festoonPin(d,25.867,4.489)
    festoonPin(d,9.631,4.638)
    d.at(29.083,.742,.153,0,()=>lifeRing(d))
    heavingLine(d,29.638,1.054,.085)
  })
  for(const z of [8.962,21.314,28.487,33.211])scupper(d,211.174,z)
  for(const z of [24.25,37.75])d.at(211.619,0,z,-HALF,()=>shoreLamp(d))
  const rail=d.finish(root)
  const landing=new Tidal(foundry,'the Vesper landing')
  launchWorks(landing)
  landing.at(edge,0,0,-HALF,()=>{
    parapet(landing,50.252,53.504,[50.414,53.348])
    coping(landing,53.504,61.507)
    landing.at(57.511,0,0,0,()=>starRail(landing))
    parapet(landing,61.507,starRailEnd,[61.654,starRailEnd-.183])
  })
  for(const z of [51.25,64.75])landing.at(211.619,0,z,-HALF,()=>shoreLamp(landing))
  const platform=landing.finish(root)
  const timber=new Tidal(foundry,'the tide marks')
  quayFenders(timber)
  const wall=timber.finish(root)
  bays(rail.children,20,13,26)
  bays(platform.children,10.3,8,55.8)
  bays(wall.children,13.8,8,32.1)
  let animal
  ctx.updates.push(()=>{
    // Reuse the live lift/dive state. Light travels from the exposed
    // flank and leaves the quay as the last fins dip below the surface.
    animal??=root.children.find(o=>o.userData.sounding)?.userData.sounding
    if(animal)foundry.uniforms.undertow.value.set(animal.position.x,animal.position.z,animal.rise)
    const p=ctx.camera.position
    const d2=(p.x-212)**2+(p.z-32)**2+p.y**2
    rail.visible=d2<158**2
    platform.visible=(p.x-219.5)**2+(p.z-48)**2+p.y**2<143**2
    wall.visible=p.x>210&&d2<87**2
  })
  return foundry
}