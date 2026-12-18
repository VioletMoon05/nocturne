import { terraceParty } from './terraceParty.js'
import { cushions, loungeMaterial } from './meridianLoggia.js'
import { bay } from './sight.js'
import { TAU, sin, cos, tint, random, rounded } from './draft.js'
import { patch } from './pigment.js'
import { stands, seats } from './pavers.js'
import { ROOF } from './navigation.js'
import { blade, underplant } from './gardenFoliage.js'
import { meridianCrown } from './gardenCrown.js'

// The palms grow together, or apart, in front of the lit loggia. The outer
// leaves carry little more than a low, violet reflection of the city light.
const silver=0x395d61, amber=0x835145, black=0x060818
const blue=(k=1)=>[.842*k,1.231*k,1.941*k]
const gold=0x9f6747,bronze=0x55313b,iron=0x251627

function frond(d,r,head,k,bearing,f) {
  // Each rachis gains height near the trunk, then lets the tip drop
  // progressively farther down as the frond ages. Oval sweep in plan.
  const dir=cos(bearing),across=sin(bearing)
  const span=k*(.514+.953*f)*(.849+.237*r())
  const lift=k*(1.33-.691*f)*(.843+.26*r())
  const drop=k*(.196+.851*f)*(.882+.338*r())
  const bow=(r()-.5)*.582
  const turn=r()*2-1, twist=(r()-.5)*.911
  const baseH=head[1]-.197*f
  const point=(u,v=0,w=0)=>{
    const a=span*(u*(1.381-.381*u)),b=bow*sin(2.391*u)+v
    return [head[0]+dir*a-across*b,baseH+lift*sin(u*1.812)-drop*u*u*u+w,head[2]+across*a+dir*b]
  }
  const sun=(.873-.417*across+.156*dir)*(1.146-.493*f)
  const inner=tint(0x2e483f,sun*.459)
  const stem=tint(0x635747,sun*.27)
  for(let i=0;i<12;i++)
    d.rod(point(i/12),point((i+1)/12),k*(.018-i*.00139),i<3?stem:inner,'paint',4,k*(.018-(i+1)*.00139))

  const count=13+Math.floor(4*f)
  const hue=[0x193339,0x143443,0x0e2439,0x193940][Math.floor(4*r())]
  for(const sign of [-1,1])for(let j=0;j<count;j++) {
    const u=.144+(.82*(j+r()*.424+(sign>0?.331:0))/count)
    const sw=Math.pow(sin(Math.PI*((u-.09)/.91)),.721)
    const length=k*(.067+sw*(.214+.132*f))*(.883+.233*r())
    const angle=turn*.119+twist*u
    const v=length*sign*(.892+.135*r())
    const h=length*(.23*sign-.126+.611*angle*sign-.391*f)
    const tipH=h-length*(.57+.338*f+.371*r())
    const co=.93+.089*r()+.1*sign*turn
    const luma=co*sun*(.556+.493*r())*(.844+.349*u)
    const w=.009+.013*sw
    const reach=Math.min(1.063-u,.064+.105*u+sw*.031)
    const edge=j%3===1&&across<-.23&&sign>0?0x6e5641:silver
    blade(d,(t,s,z)=>point(u+reach*t*(.75+.25*t)+w*s,
      v*t*(1.18-.18*t),h*t*(1.48-.48*t)+(tipH-h)*t*t*t+.029*z),
      hue,edge,luma*(.83+.31*r()),angle*sign+.29*turn)
  }
}

// Close bronze strands set in the recesses of a carved lapis bowl.
function planter(d,r) {
  const layers=[[.006,.368,.416,.055,iron],[.051,.414,.389,.031,gold],
    [.077,.394,.341,.042,black],[.111,.354,.31,.035,bronze],
    [.145,.309,.277,.044,black],[.187,.294,.312,.024,amber],
    [.209,.302,.428,.397,iron],[.606,.439,.427,.032,black],
    [.635,.431,.475,.054,bronze],[.687,.477,.48,.033,black],
    [.719,.484,.477,.014,gold],[.733,.467,.45,.011,bronze]]
  for(const [y,r0,r1,h,c] of layers)d.column(0,y,0,r0,h,c,'metal',r1,40,0,false)
  d.disc(0,.736,0,.464,.464,0x090610,'paint',40)
  d.column(0,.744,0,.45,.011,0x754338,'metal',.438,40,0,false)
  d.column(0,.729,0,.438,.026,0x351825,'metal',.438,40,0,false)
  underplant(d,.757,Math.round(d.ox*847+d.oz*291))
  for(let j=0;j<20;j++){
    const a=TAU*(j+.5)/20
    d.at(0,0,0,a,()=>{
      const w=.041,m=.055,l=.302,u=.429
      const tone=.659+.25*cos(a+.891)+.138*r()
      patch(d,[[-w,.221,l],[w,.221,l],[m,.593,u],[-m,.593,u]],
        [blue(tone*.624),blue(tone*.776),blue(tone*1.38),blue(tone)],'slate')
      d.rod([w,.223,l],[m,.593,u],.005,tint(0x86543e,tone),'paint',4,.007)
      d.rod([-w,.221,l],[-m,.593,u],.009,iron,'paint',4,.011)
      if(j%2===0){
        const p=(x,y,z=0)=>[x,y,l+.008+(y-.221)*.342+z]
        d.face([p(0,.257),p(.02,.529),p(0,.572),p(-.02,.529)],tint(0x815446,tone),'paint')
        d.face([p(0,.352,.004),p(.011,.521,.004),p(0,.555,.004),p(-.011,.521,.004)],black,'paint')
        d.ball(...p(0,.517,.008),.012,.023,.008,0xb77942,'metal',6)
      }
    })
  }
  for(let i=0;i<40;i++){
    const a=TAU*r(),l=.381*Math.sqrt(r())
    d.column(cos(a)*l,.733,sin(a)*l,.038+r()*.049,.013+r()*.039,
      tint(0x201925,.567+.763*r()),'paint',.009,5,0,false)
  }
}
function palm(d,r,k) {
  planter(d,r)
  const h=.775+k*1.182
  const a=TAU*r(), bend=(.104+.08*r())*k
  const core=u=>[bend*sin(a)*u*Math.sqrt(Math.abs(u)),.745+(h-.745)*u,bend*cos(a)*u*Math.sqrt(Math.abs(u))]
  for(let i=0;i<12;i++){
    const u=i/12
    const radius=(.108-.068*u+.086*u**4)*k
    d.rod(core(u),core(u+.099),radius,0x312431,'stone',8,radius*.824)
    for(let j=0;j<7;j++){
      const phase=TAU*(j+(i%2?.5:0))/7
      const p=(off,level,m)=>{
        const [x,y,z]=core(u+level)
        return [x+m*radius*cos(phase+off),y,z+m*radius*sin(phase+off)]
      }
      const light=.61-.289*sin(phase+.51)+r()*.181
      const x=p(-.46,.065,1.012),y=p(.46,.065,1.012),top=p(0,.112,1.137),bottom=p(0,-.016,.939)
      patch(d,[bottom,x,top,y],[black,tint(0x493036,light),tint(0x694b3b,light),tint(0x39242c,light)])
    }
  }
  const n=16+Math.floor(3*r())
  for(let i=0;i<n;i++)frond(d,r,core(1),k,a+i*2.399+.28*r(),(i+.5)/n)
}

// Wine mohair over a rounded ebonized frame with curled brass armrests.
function settee(d) {

  for(const s of [-1,1]){
    const x=1.242*s
    for(const sign of [-1,1]){
      const z=.276*sign
      const toe=[x+s*.05,.001,z+sign*.017],knee=[x,.381,z]
      d.column(toe[0],.001,toe[2],.064,.023,0x130c19,'paint',.059,8)
      d.column(toe[0],.024,toe[2],.06,.008,0x935d40,'metal',.059,8)
      d.rod(toe,knee,.042,iron,'metal',8,.082)
      d.rod(toe,[x+s*.041,.11,z+sign*.013],.057,0x68403c,'metal',8,.061,true)
      d.rod([x-s*.049,.368,z],[x-s*.316,.368,z],.036,bronze,'metal',6,.01)

    }
    d.block(x,.291,0,.147,.164,.712,0x0a0b1a,'paint',.038)
    d.block(x,.293,0,.151,.023,.727,bronze,'metal',.036)
    const arm=[[.334,.791],[.128,.736],[-.107,.74],[-.219,.768],[-.311,.752],
      [-.354,.711],[-.351,.659],[-.302,.623],[-.267,.64],[-.266,.674],[-.287,.698]]
    for(const off of [-1,1]){
      const u=s*1.439+off*.031
      const points=arm.map(([z,y])=>[u,y,z])
      d.chain(points,.022,0x3e222d,'paint',7)
      d.chain(points.map(([x,y,z])=>[x+.008,y+.019,z]),.004,0xab6f47,'paint',4)
      d.rod(points[4],[u,.399,-.221],.026,0x311e2b,'metal',7,.042)
      d.rod(points[1],[u,.399,.231],.022,bronze,'metal',7,.053)
      d.rod(points[2],[u,.399,.002],.008,bronze,'metal',6,.008)
    }
    d.rod([s*1.439,.806,.309],[s*1.439,.77,-.234],.053,0x2a0f21,'velvet',8,.057,true)
    d.rod([s*1.439+.048,.818,.301],[s*1.439+.048,.781,-.18],.006,0x3b1822,'paint',6)
    d.rod([s*1.439,.841,.308],[s*1.439,.808,-.209],.009,0x693640,'paint',5)
    d.ball(s*1.439,.77,-.234,.057,.057,.057,0x633d3d,'metal',8)
  }

  d.solid(0,.34,0,rounded(3.006,.769,.096,3),.061,0x060514,'paint')
  d.solid(0,.399,0,rounded(2.993,.761,.094,3),.016,0x885642,'metal')
  d.solid(0,.415,0,rounded(2.891,.752,.106,3),.029,iron,'paint')
  // The rounded corners dip below the gold edge, leaving a fine welt.
  d.solid(0,.442,-.047,rounded(2.765,.673,.072,4),.017,0x522334,'paint')
  cushions(d)
}

export function glasshouse(ctx,d) {
  const r=random(71332)
  for(const [x,z]of stands){
    bay(d,()=>d.at(x,0,z,0,()=>palm(d,r,.857+.258*r())))
    ctx.nav.wall(x,ROOF,z,.971,2.39,.971,true)
  }
  terraceParty(ctx,d)
  bay(d,()=>meridianCrown(ctx,d))
  loungeMaterial(ctx,d)
  for(const x of seats) {
    bay(d,()=>d.at(x,0,9.078,0,()=>settee(d)))
    ctx.nav.wall(x,ROOF,9.078,3.011,.96,.772)
  }
}
