import { HALF, TAU, sin, cos, random, tint } from './draft.js'
import { hawser, span, lifeRing } from './quayCordage.js'
import { cooperage } from './cooperage.js'
import { loads, fishPier } from './wharfPlan.js'

const tar=0x1b1921,green=0x315154,iron=0x404347,nickel=0xa77f65,brass=0xbe8347
const rope=0xc79562,oak=0x8e5340,dark=0x493031
const sides=[-1,1]

function post(d,x,z){
  d.column(x,-1.234,z,.141,2.288,oak,'oak',.128,12)
  for(const [y,h,r,c] of [[-.31,.098,.151,iron],[.137,.139,.153,tar],[.258,.043,.158,nickel],
    [.919,.127,.148,green],[1.022,.031,.151,brass],[1.048,.065,.156,tar],[1.108,.036,.163,nickel]]){
    d.column(x,y,z,r,h,c,c===brass||c===nickel?'brass':'iron',r,12)
  }
  d.column(x,1.142,z,.161,.033,oak,'oak',.134,12)
  d.disc(x,1.176,z,.101,.101,0xcb8155,'oak',12)
  for(let i=0;i<6;i++){
    const a=(i+.5)*TAU/6
    d.rod([x+.123*sin(a),.977,z+.123*cos(a)],[x+.149*sin(a),.977,z+.149*cos(a)],.013,nickel,'brass',6,.009,true)
  }
  hawser(d,span(32,t=>[x+.149*sin(TAU*2.67*t),.624+.182*t,z+.149*cos(TAU*2.67*t)]),.034,rope,7)
}

function bitts(d,x,z){
  d.block(x,.121,z,.638,.081,.517,tar,'iron',.057)
  d.block(x,.199,z,.608,.024,.498,green,'enamel',.051)
  for(const s of sides){
    const u=x+.162*s
    for(const [y,r,h,a,c] of [[.217,.139,.051,.112,iron],[.265,.102,.238,.098,green],
      [.494,.108,.031,.147,nickel],[.523,.148,.054,.151,iron],[.575,.148,.014,.128,nickel]]){
      d.column(u,y,z,r,h,c,c===nickel?'brass':'iron',a,12)
    }
    d.disc(u,.591,z,.118,.118,tar,'iron',12)
    for(const t of sides)d.column(x+.252*s,.217,z+.179*t,.026,.032,nickel,'brass',.026,6)
  }
  hawser(d,span(66,t=>{
    const a=t*3.28*TAU
    return [x+.303*sin(a),.268+.189*t,z+.141*cos(a)]
  }),.027,rope,8)
}

function chest(d,x,y,z,w,h,l,seed){
  const rng=random(91222+seed*19)
  const color=[0x8c6048,0x7b5549,0x6f4b42,0x8a5540,0x814b39,0x81594f][seed%6]
  const brace=tint(0xbc8258,.641+.453*rng())
  function elevation(width,stamp){
    const margin=width*.5
    // Timber strips are inset behind the uprights, each has its own
    // bevel and naturally occurring variations of pitch and oxidation.
    const rows=5,board=(h-.047)/rows
    for(let i=0;i<rows;i++){
      const shade=tint(color,.747+rng()*.538)
      const ht=.021+i*board
      d.block(0,ht,-.062,width-.162,board-.009,.043,shade,'oak',.004)
      const u=(rng()-.5)*width*.41
      d.panel(u,ht+.012,-.039,width*(.18+.273*rng()),.008,tint(shade,.31),'oak')
    }
    for(const s of sides){
      const k=(margin-.058)*s
      d.block(k,.014,-.036,.104,h-.028,.073,brace,'oak',.008)
      d.block(0,s<0?.031:h-.118,-.01,width-.212,.084,.059,brace,'oak')
      d.block(k,.09,-.014,.039,h-.17,.044,s>0?iron:green,'iron')
      for(const t of sides){
        const a=t<0?.093:h-.089
        d.button(k,a,.006,.018,nickel,'brass',6)
      }
    }
    if(seed%3){
      const rev=seed%2?1:-1,u=width*.378
      const a=[-rev*u,.116,-.017],b=[rev*u,h-.118,-.017]
      d.rod(a,b,.058,brace,'oak',4)
      for(const t of [.05,.943])d.button(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.034,.014,iron,'iron',6)
    }else{
      for(const s of sides)d.block(width*.279*s,.116,-.01,.038,h-.237,.066,iron,'iron')
    }
    if(stamp){
      const a=seed%3?width*.324:width*.48
      const u=seed%3?(seed%2?-1:1)*width*.208:0
      const ht=seed%3?h*.671:h*.437
      const lx=.5*(seed%2),ly=.5*(Math.floor(seed/2)%2)
      const paper=[0xdeb980,0x9db8a9,0xe1ad77,0xd9c896][seed%4]
      d.panel(u,ht,-.036,a,.147,paper,'badge',[[lx,ly],[lx+.5,ly],[lx+.5,ly+.5],[lx,ly+.5]])
      for(const k of sides)d.button(u+k*(a*.5-.019),ht+.113,-.038,.008,nickel,'iron',6)
    }
  }
  d.at(x,y,z,0,()=>{
    d.block(0,.011,0,w-.163,h-.023,l-.166,tar,'oak',.014)
    for(let i=0;i<4;i++)d.block(0,h-.039,(i-1.5)*(l-.103)*.25,w-.043,.032,(l-.118)*.25,
      tint(color,.631+rng()*.86),'oak')
    for(const s of sides){
      d.at(0,0,l*.5*s,s>0?0:Math.PI,()=>elevation(w,s>0||seed%4===3))
      d.at((w*.5-.029)*s,0,0,s*HALF,()=>elevation(l-.145,s<0||seed%2===0))
    }
  })
}

function foundation(d){
  const {x,z,w,d:depth}=fishPier
  const r=random(74143),count=66
  d.block(x,-.396,z,w-.089,.413,depth-.093,tar,'iron')
  for(let j=0;j<count;j++){
    const v=3+(j+.5)*depth/count
    const u=214.73+3.96*r()
    const tone=tint(0x875041,.556+r()*.574)
    const plank=(a,b)=>d.block((a+b)*.5,.017,v,b-a-.006,.109,depth/count-.01,tone,'oak',.008)
    plank(x-w*.5,u)
    plank(u,x+w*.5)
    for(const a of [212.32,u-.051,u+.052,219.947]){
      d.disc(a,.1278,v,.016,.016,j%5===0?nickel:iron,'brass',6)
    }
    for(let k=0;k<3;k++){
      const a=x-2.951+5.94*r()
      d.block(a,.1267,v+.153*r()-.078,.297+1.077*r(),.001,.009,tint(tone,.496),'oak')
    }
  }
  d.block(220.164,-.272,z,.127,.333,depth-.022,dark,'oak')
  d.block(220.181,.041,z,.133,.107,depth-.011,nickel,'brass')
  for(const s of sides){
    d.at(x,0,z+s*7.692,s>0?0:Math.PI,()=>{
      d.block(0,-.353,0,8.218,.282,.109,oak,'oak')
      for(const y of [-.291,-.111])d.block(0,y,.064,8.223,.041,.026,iron,'iron')
      for(let j=-3;j<=3;j++){
        const u=j*1.16
        d.block(u,-.724,.024,.116,.707,.107,dark,'oak',.011)
        for(const y of [-.291,-.111])d.button(u,y,.079,.019,nickel,'brass',6)
      }
    })
  }
  function rail(a,b,c,e,n){
    for(let j=0;j<=n;j++){
      const u=a+(c-a)*j/n,v=b+(e-b)*j/n
      if(j!==n||a===c)post(d,u,v)
      if(j===n)continue
      hawser(d,span(15,t=>[u+(c-a)*t/n,.751-.22*sin(Math.PI*t),v+(e-b)*t/n]),.036,rope,9)
    }
  }
  rail(220.108,3.125,220.108,18.37,6)
  for(const v of [3.125,18.37])rail(212.134,v,220.108,v,3)
  for(const v of [3.45,18.035])bitts(d,212.488,v)
  d.at(220.007,.765,10.795,-HALF,()=>lifeRing(d,.931,false))
  d.at(215.101,.761,18.37,Math.PI,()=>lifeRing(d,.847,false))
}

export function quayStores(d,shade){
  foundation(d)
  const barrel=(x,y,z,r)=>cooperage(d,x,y,z,.343*r,.92*r,0x87483b,iron,'oak')
  for(let j=0;j<3;j++){
    const [u,v,w,l,h]=loads[j]
    shade.face([[u-w*.574,.131,v-l*.612],[u+w*.661,.131,v-l*.536],
      [u+w*.555,.131,v+l*.538],[u-w*.513,.131,v+l*.684]],0x120d22,'shadow')
    let seed=j*37
    for(let k=0;k<2;k++)for(const a of sides)for(const b of sides){
      if(j&&k&&a===b)continue
      const t=(h-.127)*.5
      chest(d,u+a*w*.25,.128+k*t,v+b*l*.25,w*.5-.062,t,l*.5-.058,seed++)
    }
    if(j)barrel(u-w*.25,.13+(h-.127)*.5,v-l*.25,.865)
  }
  for(const [u,v,,,h]of loads.slice(3))barrel(u,.13,v,(h-.131)/.92)
  barrel(206.044,.129,9.387,1.067)
  barrel(206.073,.129,8.682,.928)
  chest(d,206.12,.13,7.057,.598,1.034,1.872,5)
}