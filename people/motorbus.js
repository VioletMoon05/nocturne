import * as THREE from 'three'
import { Form, tint, abs, max, cos, sin, TAU, smooth, clamp } from './form.js'
import { disc, lettering, rim, stripe } from './coachTrim.js'
import { noticeboards } from './busPanel.js'
import { passengers, busCompany } from './busSeats.js'
import { coatPaint } from './tramPortraits.js'
import { localPoint } from './fleet.js'
import { busAxles as axles, busWheelRadius as radius } from './busService.js'

const peacock=0x07515a, green=0x0c6c69, dark=0x092635, black=0x0a111d
const brass=0xc78a47, gold=0xffcf76, ivory=0xf5d6a0, nickel=0x9397a2
const teak=0x67372a, pine=0x14373b, glass=0x31434a, cream=0xe7bf89
const sides=[-1,1],lane=.938,frontLane=.817,frontWidth=.74
const pillar=[-3.274,-2.309,-1.441,-.573,.295,1.163,2.291]

function box(f,x,y,z,w,h,d,c) {
  const a=w*.5,b=h*.5,k=d*.5
  const pts=[[x-a,y-b,z-k],[x+a,y-b,z-k],[x+a,y-b,z+k],[x-a,y-b,z+k],
    [x-a,y+b,z-k],[x+a,y+b,z-k],[x+a,y+b,z+k],[x-a,y+b,z+k]]
  for(const side of [[0,1,2,3],[7,6,5,4],[1,0,4,5],[3,2,6,7],[0,3,7,4],[2,1,5,6]])
    f.patch(side.map(i=>pts[i]),c)
}
function fill(f,map,outline,c) {
  f.patch(outline.slice(0,-1).map(([x,y])=>map(x,y)),c)
}
function trim(f,map,w,h,detail) {
  stripe(f,map,rim(0,0,w,h,.036),.022,brass)
  if(detail)stripe(f,map,rim(0,0,w+.023,h+.021,.044),.007,gold)
}

// Narrow opening quarter lights over inset sash windows. The saloon and
// platform share a row of deep pillars, each side turned independently.
function sash(f,g,place,w,h,detail,front=false,seat=0) {
  const outer=rim(0,0,w,h,.064),inner=rim(0,0,w-.026,h-.022,.053)
  const at=d=>(x,y)=>place(x,y,d)
  if(detail) {
    fill(g,at(0),outer,([x,y])=>tint(glass,0xc68341,clamp((y-1.926)*1.85)))
    stripe(f,at(.012),outer,.037,front?dark:teak)
    stripe(f,at(.014),inner,.008,brass)
    for(const s of sides)for(const u of sides) {
      f.patch([place(s*(w-.087),u*(h+.03),.007),place(s*(w+.046),u*(h+.028),.007),
        place(s*(w+.046),u*(h-.116),.007)],cream,s*u<0)
    }
  } else {
    fill(f,at(0),outer,([x,y])=>tint(0x2f2a38,0xe59148,.69*clamp((y-1.46)*1.08)**2))
    stripe(f,at(.013),outer,.038,teak)
    if(seat) {
      // Keep the real passengers' hats and shoulders on their window
      // when the saloon is distant enough for the glass to go opaque.
      const color=seat>2?0x452732:0x151d2c
      const figure=at(.006)
      fill(f,figure,rim(0,-.322,.23,.14,.085),color)
      fill(f,figure,rim(0,-.136,.064,.074,.018),color)
      fill(f,figure,rim(0,-.026,.096,.12,.041),0x40292c)
      fill(f,figure,rim(0,.087,.116,.063,.031),color)
      if(seat!==2)stripe(f,figure,[[-.151,.047],[.151,.047]],.017,color)
    }
  }
  if(!front) {
    const k=h-.184
    stripe(f,at(.012),[[-w,k],[w,k]],.032,dark)
    if(detail) {
      stripe(f,at(.015),[[-w,k+.014],[w,k+.014]],.009,gold)
      f.patch([place(-w+.024,k+.019,-.009),place(w-.024,k+.019,-.009),
        place(w-.028,h-.025,-.009),place(-w+.028,h-.025,-.009)],
        ([x,y],j)=>j>1?0xda8f54:0x553934)
    }
  }
}

function canopy(f,detail) {
  // Rounded canvas over a clerestory with two mushroom ventilators.
  const hoops=[[-3.479,.909,2.48,2.764],[-3.42,1.012,2.439,2.842],
    [-3.305,1.101,2.429,2.921],[-3.166,1.124,2.429,2.954],
    [2.158,1.124,2.429,2.954],[2.284,1.11,2.439,2.926],
    [2.378,1.047,2.445,2.878],[2.431,.937,2.479,2.765]]
  const n=detail?24:12
  f.grid(n,hoops.length-1,(a,j)=>{
    const [z,w,lo,hi]=hoops[j],x=sin(a),y=cos(a)
    return [-w*Math.sign(x)*abs(x)**.79,lo+(hi-lo)*(.5+.5*Math.sign(y)*abs(y)**.54),z]
  },a=>tint(cream,ivory,.81*max(0,cos(a-.14))),true,true)
  for(const s of sides) {
    box(f,s*1.054,2.497,-.517,.116,.164,5.71,cream)
    f.stroke([[s*.839,2.433,-3.481],[s*1.07,2.433,-3.399],[s*1.12,2.433,-3.27],
      [s*1.12,2.433,2.22],[s*1.091,2.437,2.354],[s*.897,2.451,2.445]],.038,dark,detail?8:4)
    if(!detail)continue
    f.stroke([[s*1.1,2.565,-3.373],[s*1.132,2.565,-3.25],[s*1.132,2.565,2.187],[s*1.1,2.565,2.321]],.012,brass,6)
    for(let j=0;j<2;j++) {
      const x=s*(.277+.322*j),h=j?2.893:2.947
      f.stroke([[x,h-.127,-3.422],[x,h-.031,-3.282],[x,h,-3.13],[x,h,2.088],
        [x,h-.032,2.267],[x,h-.127,2.407]],.012,cream,6)
    }
  }
  for(const z of [-1.771,.866]) {
    f.loft([[2.82,.211,.265,z],[2.953,.238,.306,z],[2.977,.176,.237,z],
      [3.026,.176,.237,z],[3.037,.235,.287,z],[3.079,.18,.254,z],[3.104,.087,.135,z]],
      (a,j)=>j===2||j===3?dark:j<2?brass:cream,detail?16:8)
  }
}

function fenders(f,s,detail) {
  const skirt=[[-2.311,.37]]
  for(const h of axles) {
    const n=detail?18:9
    const arch=[[h-.587,.369]]
    for(let i=0;i<=n;i++) {
      const a=i*Math.PI/n
      arch.push([h-.587*cos(a),.544+.622*sin(a)])
    }
    arch.push([h+.587,.369])
    const front=h>0
    const side=front?[...arch].slice(0,1+Math.floor(n*.49)):arch
    if(front)side.push([2.281,1.166])
    skirt.push(...side)
    const edge=s*1.12
    f.grid(4,arch.length-1,(a,j,i)=>{
      const [z,b]=arch[j]
      const k=(b-.544)/.622
      const lip=[-.013,.008,.004,.04,.054][i]
      return [(i===0?s*(front?.487:.711):edge+s*[-.17,-.021,.008,.006,-.018][i]),
        b+lip*max(k,0),z+lip*(z-h)/.587]
    },(a,j,i)=>i===0?black:i===2?dark:pine,false)
    f.stroke(arch.map(([z,b])=>[edge+s*.012,b+.029*max(0,(b-.544)/.622),z+.032*(z-h)/.587]),
      .012,detail?gold:brass,detail?5:3)
    if(detail) {
      f.patch(arch.slice(1,-1).map(([z,b])=>[s*(front?.536:.744),b,z]),black)
      f.sweep(arch.map(([z,b])=>[s*.839,b-.026,z]),.039,black,5)
    }
  }
  // Run the lower panels over the two real wheel openings. No painted
  // rectangle fills the tyre cut-outs, even at the distant range.
  if(s>0)skirt.unshift([-3.283,.369])
  f.grid(skirt.length-1,3,(a,j,i)=>{
    const [z,y]=skirt[s<0?i:skirt.length-1-i]
    return [s*[1.069,1.096,1.096,1.077][j],[y,y+.054,1.308,1.415][j],z]
  },(a,j)=>[dark,peacock,green,peacock][j],false)
  const x=s*1.103
  f.stroke([[x,.443,-1.056],[x,.443,1.623]],.017,brass,5)
  const place=(u,v)=>[s*1.12,.935+v,.278-s*u]
  box(f,s*1.102,.935,.278,.03,.65,2.603,dark)
  trim(f,place,1.285,.307,detail)
  if(s>0) {
    const cover=d=>(u,v)=>[1.099+d,v,-2.827-u]
    stripe(f,cover(.002),rim(0,.946,.381,.317,.047),.015,brass)
    lettering(f,cover(.004),'8',0,.968,.162,.29,.037,ivory)
    if(detail)for(const u of sides)for(let i=0;i<3;i++){
      const h=.988+i*.032
      stripe(f,cover(.004),[[u*.135,h],[u*(.211+i*.046),h]],.013,gold)
    }
  }
}

function saloon(f,g,detail) {
  for(const s of sides) {
    fenders(f,s,detail)
    const a=s<0?1:0,end=pillar[a],mid=(2.302+end)*.5,size=2.302-end
    box(f,s*1.04,1.392,mid,.143,.116,size,ivory)
    const low=s*1.109
    f.stroke([[low,1.31,end],[low,1.31,2.301]],.017,gold,5)
    f.stroke([[low,1.45,end],[low,1.45,2.302]],.028,teak,6)
    for(let i=a;i<pillar.length;i++) {
      const z=pillar[i]
      box(f,s*1.042,1.945,z,.109,1.026,.084,cream)
      if(detail) {
        box(f,s*1.098,1.924,z,.011,.944,.029,ivory)
        for(const y of [1.513,2.331])
          disc(f,(u,v)=>[s*1.106,v,z-u*s],0,y,.01,.01,brass,5)
      }
      if(i===a)continue
      const center=.5*(z+pillar[i-1]),w=.5*(z-pillar[i-1])-.039
      const seats=s<0?[0,1,1,3,1,2]:[1,1,3,3,2,1]
      sash(f,g,(u,v,d)=>[s*(1.079+d),1.926+v,center-s*u],w,.466,detail,false,seats[i-1])
    }
    if(detail) {
      const x=s*1.115
      f.stroke([[x,1.293,end],[x,1.293,2.301]],.006,black,5)
      f.stroke([[x,1.416,end],[x,1.416,2.313]],.006,gold,5)
      for(const z of [-1.441,.295,1.163]) {
        f.stroke([[s*.92,2.36,z],[s*.882,2.459,z],[0,2.471,z]],.022,teak,5)
      }
    }
  }
  // The saloon floor steps in at the two wheel wells. Leave room for
  // both the steering lock and the deeper rear tyres below the benches.
  box(f,0,.713,-.002,.964,.097,4.58,black)
  box(f,0,.713,.274,2.028,.097,2.694,black)
  box(f,0,.533,.137,.862,.283,4.868,dark)
  if(detail) {
    for(const h of axles)box(f,0,.501,h,h>0?1.592:1.859,.144,.154,black)
    for(let i=-6;i<=6;i++){
      const lo=abs(i)<=3?-2.271:-1.063,hi=abs(i)<=2?2.26:1.621
      box(f,i*.145,.768,.5*(hi+lo),.139,.022,hi-lo,i%2?teak:0x51302b)
    }
    for(const s of sides) {
      const x=s*.974
      box(f,x,1.298,-.582,.057,.289,3.355,teak)
      box(f,x,1.422,-.582,.07,.072,3.381,brass)
    }
  }
}

function platform(f,g,detail) {
  // The stairwell is open to the pavement. The back wall encloses a
  // small standing platform beyond a sliding partition and ticket rail.
  box(f,.312,.697,-2.865,1.481,.128,1.114,teak)
  for(let i=0;i<2;i++) {
    const x=-.931+.319*i,y=.27+.244*i
    box(f,x,y,-2.824,.357,.063,1.039,black)
    box(f,x-.18,y+.009,-2.824,.027,.049,1.042,gold)
    box(f,x+.155,y+.122,-2.824,.047,.246,1.032,peacock)
    if(detail)for(let j=-2;j<=2;j++)
      box(f,x+j*.054,y+.032,-2.825,.022,.006,1.024,nickel)
  }
  box(f,-.409,.743,-2.824,.046,.048,1.049,gold)
  box(f,-.781,1.577,-2.306,.539,1.731,.069,green)
  box(f,.794,1.575,-2.306,.489,1.735,.072,green)
  box(f,0,2.349,-2.31,1.235,.181,.078,teak)
  for(const s of sides) {
    const x=.527*s
    f.stroke([[x,.789,-2.361],[x,2.371,-2.361]],.018,gold,6)
    if(detail)
      f.stroke([[s*.931,.81,-2.36],[s*.931,2.341,-2.36]],.017,teak,5)
  }
  f.stroke([[-1.015,.842,-2.34],[-1.039,.842,-2.467],[-1.039,1.645,-2.467],
    [-1.039,1.708,-2.441],[-1.039,1.73,-2.333]],.023,brass,7)
  f.stroke([[-1.031,.299,-3.211],[-1.031,2.449,-3.211]],.024,gold,7)
  f.stroke([[-.894,.776,-3.381],[-.894,1.331,-3.22],[-.894,1.992,-3.22],
    [-.894,2.451,-3.333]],.024,brass,6)
  for(const y of [1.037,1.371])f.stroke([[-1.034,y,-3.204],[-.83,y,-3.297],[-.523,y,-3.296]],.023,gold,6)
  box(f,.042,1.096,-3.392,1.983,.605,.121,peacock)
  box(f,0,.671,-3.392,1.923,.283,.112,peacock)
  box(f,0,1.415,-3.412,1.966,.09,.135,ivory)
  box(f,0,1.94,-3.411,.074,1.01,.089,cream)
  for(const s of sides) {
    // Roll each back corner into the waist moulding and rear light.
    f.grid(5,3,(a,j,i)=>{
      const t=i*Math.PI*.1
      return [s*(.896+.195*sin(t)),[.432,1.393,1.443,2.439][j],-3.269-.19*cos(t)]
    },(a,j)=>j<2?peacock:cream,false)
    const x=s*.48
    sash(f,g,(u,v,d)=>[x-u,1.929+v,-3.458-d],.439,.466,detail,false,s>0?1:0)
    if(detail)f.stroke([[0,1.434,-3.492],[s*.895,1.434,-3.494],[s*.995,1.434,-3.439],[s*1.09,1.434,-3.317]],.024,teak,5)
    f.oval(s*.834,.887,-3.469,.099,.103,.056,brass,detail?12:7,4)
  }
  const place=d=>(x,y)=>[-x,y,-3.463-d]
  stripe(f,place(.003),rim(0,.995,.691,.291,.061),.013,gold)
  lettering(f,place(.009),'CITY',0,1.131,.734,.146,.022,gold)
  lettering(f,place(.009),'TRANSIT',0,.912,1.041,.154,.022,ivory)
  if(detail)for(const s of sides)for(let i=0;i<3;i++){
    const y=1.037+.038*i
    stripe(f,place(.009),[[s*.401,y],[s*(.503+.042*i),y]],.013,brass)
  }
}

function bonnet(f,detail) {
  // Long cast-metal radiator, piano-hinged hood and paired freestanding
  // headlamps distinguish the bus from a railcar head on.
  const z=[2.19,2.43,3.069,3.196,3.296]
  const n=detail?24:12
  f.grid(n,z.length-1,(a,j)=>{
    const t=cos(a),u=sin(a),span=[.659,.62,.531,.51,.481][j]
    return [-span*Math.sign(u)*abs(u)**.45,.548+[.94,.917,.858,.846,.789][j]*(.5+.5*Math.sign(t)*abs(t)**.488),z[j]]
  },a=>tint(peacock,green,.43*max(0,cos(a))),true,true)
  f.stroke([[0,1.479,2.376],[0,1.426,2.895],[0,1.404,3.229]],.016,brass,6)
  for(const s of sides) {
    f.stroke([[s*.541,1.357,2.42],[s*.453,1.297,3.143],[s*.391,1.286,3.275]],.012,gold,6)
    if(detail)for(let j=0;j<11;j++) {
      const z=2.501+.054*j,x=.616-(z-2.43)*.135
      f.stroke([[s*(x+.008),.969,z-.026],[s*(x-.008),1.264,z]],.019,dark,5)
      f.stroke([[s*(x+.017),.994,z-.01],[s*(x-.003),1.237,z+.013]],.006,brass,4)
    }
    f.stroke([[s*.4,.723,3.043],[s*.788,.759,3.118],[s*.788,1.051,3.224]],.046,black,6)
    const x=s*.764,y=1.046
    f.grid(detail?18:10,4,(a,j)=>{
      const r=[.057,.143,.162,.175,.163][j]
      return [x+r*cos(a),y+r*sin(a),[3.032,3.115,3.195,3.297,3.33][j]]
    },(a,j)=>j<2?dark:j===3?brass:nickel,true,true)
  }
  const at=d=>(x,y)=>[x,y,3.324+d]
  const panel=rim(0,.919,.455,.495,.126)
  // The folded edge returns under the hood and onto the chassis.
  f.grid(8,3,(a,j,i)=>{
    const [x,y]=panel[i],w=[1.031,1.047,1.064,1.064][j]
    return [x*w,.919+(y-.919)*w,[3.101,3.258,3.291,3.333][j]]
  },(a,j)=>j<2?dark:j===2?brass:nickel)
  fill(f,at(0),panel,black)
  stripe(f,at(.011),panel,.066,nickel)
  stripe(f,at(.017),rim(0,.919,.433,.47,.121),.013,gold)
  const slots=detail?15:7
  for(let i=-slots;i<=slots;i++) {
    const x=.393*i/slots,k=max(0,abs(x)-.291)
    stripe(f,at(.019),[[x,.477+k],[x,1.373-k]],detail?.008:.016,0x62717b)
  }
  stripe(f,at(.023),[[0,.439],[0,1.398]],.031,brass)
  disc(f,at(.027),0,1.186,.104,.108,green,12)
  stripe(f,at(.029),rim(0,1.186,.103,.107,.054),.012,gold)
  lettering(f,at(.032),'8',0,1.186,.07,.133,.017,ivory)
  if(detail) {
    f.loft([[1.373,.056,.049,3.233],[1.44,.034,.037,3.233],[1.462,.079,.067,3.233],
      [1.48,.084,.082,3.233],[1.501,.053,.056,3.233]],nickel,10)
    for(const s of sides)f.patch([[0,1.48,3.236],[s*.129,1.534,3.216],
      [s*.188,1.596,3.185],[s*.051,1.543,3.221],[0,1.534,3.235]],gold)
  }
}

function front(f,g,detail) {
  box(f,0,1.298,2.296,2.118,.264,.133,peacock)
  box(f,0,1.451,2.298,2.133,.078,.129,ivory)
  box(f,0,1.919,2.311,.086,1.037,.098,cream)
  for(const s of sides) {
    const x=s*.518
    sash(f,g,(u,v,d)=>[x+u,1.936+v,2.333+d-.078*v],.476,.461,detail,true,s>0?1:0)
    f.stroke([[s*1.023,1.436,2.381],[s*1.023,2.423,2.31]],.054,cream,6)
    f.stroke([[s*1.094,1.399,2.285],[s*1.069,1.399,2.378],[s*.96,1.399,2.389],[s*.471,1.399,2.389]],.022,gold,5)
    if(detail) {
      f.stroke([[x-.313,2.427,2.335],[x+.018,1.997,2.358]],.012,black,5)
      f.stroke([[x-.184,2.139,2.346],[x+.22,1.844,2.374]],.015,black,4)
      f.stroke([[s*1.036,1.592,2.398],[s*1.152,1.767,2.443],[s*1.152,1.936,2.402]],.014,nickel,6)
      f.oval(s*1.132,1.945,2.402,.078,.103,.026,nickel,10,5)
      f.oval(s*1.132,1.945,2.381,.069,.093,.013,glass,10,5)
    }
  }
  if(detail) {
    box(f,0,1.313,2.233,1.976,.216,.124,teak)
    box(f,0,1.44,2.212,1.976,.044,.214,brass)
  }
  bonnet(f,detail)
  for(const s of sides){
    // Deep enameled roll boxes and cast bumpers fore and aft.
    const d=s>0?2.451:-3.486,w=s>0?.926:.824,h=s>0?2.614:2.611
    const at=(u,v)=>[s*u,v+h,d+s*.01]
    box(f,0,h,d-s*.087,w*2,.358,.178,dark)
    trim(f,at,w-.019,.157,detail)
    const b=s>0?3.533:-3.536
    // The over-riders sit on the two ladder-frame extensions.
    for(const k of sides) {
      box(f,k*(s>0?.393:.338),.454,s*2.899,.129,.134,1.226,black)
      if(detail) {
        if(s>0)box(f,k*.721,.526,3.22,.074,.043,.552,dark)
        box(f,k*.724,.496,b+s*.032,.066,.212,.075,brass)
        for(const y of [.431,.556])
          f.oval(k*.724,y,b+s*.074,.014,.014,.013,nickel,6,3)
      }
    }
    box(f,0,.496,s>0?3.239:-3.406,1.554,.183,s>0?.2:.148,dark)
    f.sweep([[-1,.473,b-s*.227],[-.989,.455,b-s*.112],[-.826,.447,b],
      [.826,.447,b],[.989,.455,b-s*.112],[1,.473,b-s*.227]],.064,nickel,detail?9:5,true,[0,1,0])
    const plate=k=>(x,y)=>[s*x,.485+y,b+s*k]
    fill(f,plate(.068),rim(0,0,.264,.093,.014),black)
    if(detail) {
      stripe(f,plate(.069),rim(0,0,.267,.096,.013),.009,cream)
      lettering(f,plate(.071),'NC 78',0,0,.417,.098,.014,ivory)
    }
  }
}

function wheel(f,detail=false,s=1,h=0) {
  const x=(d,u,v)=>[s*(h>0?frontLane+d*frontWidth:lane+d),radius+u,h+v]
  const count=detail?28:12
  const layers=detail?
    [[-.147,.311],[-.147,.437],[-.117,.482],[-.082,.499],[.07,.499],[.11,.472],
      [.134,.417],[.139,.394],[.138,.389],[.134,.345],[.134,.341],[.137,.322],
      [.13,.303],[.089,.276],[.082,.239],[.075,.197],[.131,.165],[.142,.104],[.165,.084]]:
    [[-.13,.419],[-.093,.499],[.076,.499],[.129,.399],[.124,.31],[.092,.168],[.141,.098]]
  f.grid(count,layers.length-1,(a,j)=>{
    const [d,t]=layers[j]
    return x(d,t*cos(a),s*t*sin(a))
  },(a,j)=>detail?(j<8||j===10?black:j<10?cream:j<13?brass:j<16?dark:j===16?peacock:brass):
    j<4?black:j===4?ivory:j===5?peacock:brass,true,true)
  if(!detail)return
  const plane=d=>(u,v)=>x(d,v,-u)
  for(let i=0;i<8;i++) {
    const a=i*TAU/8,u=cos(a),v=sin(a)
    disc(f,plane(.103),.232*u,.232*v,.038,.038,0x43404a,8)
    disc(f,plane(.105),.232*u,.232*v,.031,.031,0x080916,8)
    disc(f,plane(.14),.132*u,.132*v,.016,.016,gold,6)
  }
  disc(f,plane(.166),0,0,.059,.059,peacock,12)
}

function body(detail) {
  const f=new Form(),g=new Form()
  saloon(f,g,detail)
  platform(f,g,detail)
  canopy(f,detail)
  front(f,g,detail)
  for(const s of sides) {
    f.oval(s*.764,1.046,3.335,.145,.145,.034,ivory,12,4)
    f.oval(s*.834,.887,-3.514,.076,.078,.032,0xbe2430,9,4)
    if(!detail)for(const h of axles)wheel(f,false,s,h)
  }
  return {shell:f.surface(),glass:detail?g.surface():null}
}

function lamps(f) {
  for(const s of sides) {
    f.oval(s*.764,1.046,3.358,.136,.136,.032,0xffdc95,14,5)
    f.oval(s*.974,2.478,2.412,.051,.048,.026,0xffb454,9,4)
    f.oval(s*.896,2.476,-3.473,.05,.041,.028,0xff682d,9,4)
  }
  for(const z of [-2.806,-1.357,.092,1.478])
    f.oval(0,2.433,z,.163,.042,.163,0xffdf9c,12,4)
  box(f,-.821,2.399,-2.84,.095,.048,.417,0xffdb85)
}

function cabin(f) {
  passengers(f)
  for(const z of [-2.806,-1.357,.092,1.478])
    f.loft([[2.41,.132,.132,z],[2.431,.189,.189,z],[2.478,.185,.185,z]],brass,10,null,false)
}

// One service on the north circuit. The shadow and headlight pools
// reuse the cars' existing instances. No stop adds a light to the map.
export function createMotorbus({scene,ink,beam,glow},paint) {
  const root=new THREE.Group(),close=new THREE.Group()
  root.name='8 • North Quay motorbus'
  scene.add(root)
  root.add(close)
  const bus=body(true),distant=new THREE.Mesh(body(false).shell,paint)
  const paper=noticeboards(ink)
  root.add(distant,paper)
  const glass=ink(0xffffff,{vertexColors:true,lit:.55,metal:.47,lacquer:'window',rim:.51,
    transparent:true,opacity:.284,depthWrite:false,side:THREE.DoubleSide})
  const warm=ink(0xffffff,{vertexColors:true,emissive:1.15,side:THREE.DoubleSide})
  const lining=ink(0xffffff,{vertexColors:true,lit:.643,rim:.26,emissive:.245,side:THREE.DoubleSide})
  const mesh=(build,mat)=>{
    const form=new Form()
    build(form)
    return new THREE.Mesh(form.surface(),mat)
  }
  close.add(new THREE.Mesh(bus.shell,paint),new THREE.Mesh(bus.glass,glass),mesh(cabin,lining),mesh(lamps,warm))
  const company=busCompany(close,coatPaint(ink,scene,true),scene)
  const brakes=mesh(f=>{
    for(const s of sides)f.oval(s*.834,.887,-3.537,.072,.069,.023,0xff3626,8,4)
  },warm)
  close.add(brakes)
  const tire=new Form()
  wheel(tire,true)
  const wheels=new THREE.InstancedMesh(tire.surface().translate(-lane,-radius,0),paint,4)
  wheels.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.5,.28),2.8)
  wheels.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  close.add(wheels)
  const spin=new THREE.Matrix4(),matrix=new THREE.Matrix4()
  const steeringTyre=new THREE.Vector3(frontWidth,1,1)
  const lampshade=glow(0,2.334,0,0xffbc63,1.622,0)
  const shafts=beam?sides.map(()=>beam(0,1.055,0,0,.07,7,0xffda8d,.105,1.539,0)):[]
  const shadowSize=new THREE.Vector3(1.173,1,1.301),lightSize=new THREE.Vector3(1.319,1,1.259)
  function draw(c,d,range,airborne,shadows,pools,time) {
    const p=c.position,yaw=c.yaw
    root.visible=d<99*99
    if(root.visible){
      root.position.copy(p)
      root.rotation.y=yaw
      close.visible=d<(close.visible?30.8:28.6)**2
      distant.visible=!close.visible
      paper.visible=d<63*63
      if(close.visible){
        company(c,time)
        brakes.visible=!!c.stop
        let i=0
        for(const h of axles)for(const s of sides) {
          spin.makeRotationX((c.roll||0)*s)
          matrix.makeRotationY((s>0?0:Math.PI)+(h>0?c.turn||0:0)).multiply(spin)
          if(h>0)matrix.scale(steeringTyre)
          matrix.setPosition(s*(h>0?frontLane:lane),radius,h)
          wheels.setMatrixAt(i++,matrix)
        }
        wheels.instanceMatrix.needsUpdate=true
      }
      if(d<57*57){
        matrix.makeRotationY(yaw).scale(shadowSize).setPosition(p.x+c.fx*.278,0,p.z+c.fz*.278)
        shadows.setMatrixAt(shadows.count++,matrix)
        matrix.makeRotationY(yaw).scale(lightSize).setPosition(p.x+c.fx*.317,0,p.z+c.fz*.317)
        pools.setMatrixAt(pools.count++,matrix)
      }
    }
    const dist=Math.sqrt(d),fade=clamp((range-dist)/14),near=smooth((31-dist)/11)
    for(let i=0;i<2;i++) {
      const h=c.head[i],t=i?c.tail:c.second
      h.opacity=(.68+.38*airborne)*fade
      h.size=1.617+airborne*2
      h.y=1.046
      t.opacity=(c.stop?.954:.471)*fade
      t.y=.887
      t.size=(c.stop?1.948:1.085)+airborne*1.684
      localPoint(p,yaw,sides[i]*.764,3.407,h)
      localPoint(p,yaw,sides[i]*.834,-3.561,t)
      const b=shafts[i]
      if(b) {
        b.x=h.x;b.z=h.z
        b.tx=b.x+c.fx*7.7;b.tz=b.z+c.fz*7.7
        b.strength=.072*clamp((46-dist)/11)
      }
    }
    lampshade.opacity=near*.275
    localPoint(p,yaw,-.832,-2.84,lampshade)
    localPoint(p,yaw,0,6.32,c.throw)
    localPoint(p,yaw,0,-3.635,c.ruby)
    c.throw.strength=.612*near
    c.ruby.strength=(c.stop?.711:.23)*near
  }
  function dispose() {
    for(const b of shafts)b.strength=0
    lampshade.opacity=0
    scene.remove(root)
    root.traverse(m=>{if(!m.userData.borrowedPortrait)m.geometry?.dispose()})
    paper.material.map?.dispose()
    wheels.dispose()
  }
  return { draw,dispose,geometry:bus }
}
