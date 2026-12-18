import { HALF, TAU, sin, cos, random, tint } from './draft.js'
import { hawser, span } from './quayCordage.js'
import { quayPads } from './wharfPlan.js'

const steel=0x434646,coal=0x171e24,oak=0x81533e,rust=0x97523d,bronze=0xa7724b,hemp=0xb58755
const sides=[-1,1]

function ashlar(d,lo,hi){
  const pick=random(8721)
  for(let row=0;row<3;row++){
    const y=-.84+row*.307,n=row%2?36:35,w=(hi-lo)/n
    for(let i=0;i<n;i++){
      const c=tint(0x686365,.588+.472*pick())
      d.block(lo+w*(i+.5),y,.017,w-.011,.298,.069+.018*pick(),c,'ashlar',.017)
    }
  }
  d.block((lo+hi)*.5,.063,.031,hi-lo,.035,.073,steel,'iron')
  // The upper coping overhangs the wall, with raking marks and drains
  // below the two main lamps.
  for(let i=0;i<22;i++){
    const w=(hi-lo)/22
    d.block(lo+(i+.5)*w,.093,.066,w-.021,.113,.1,tint(0x756156,.681+pick()*.409),'ashlar',.018)
    d.block(lo+(i+.5)*w,.206,.066,w-.023,.026,.092,bronze,'brass')
  }
  for(const x of [-23.43,-32.16,-36.8]){
    d.rod([x,-.186,.032],[x,-.186,.125],.14,rust,'iron',12,.143)
    d.rod([x,-.186,.12],[x,-.186,.14],.124,coal,'iron',12,.113,true)
    for(let i=-2;i<=2;i++){
      const h=Math.sqrt(.112**2-(i*.039)**2)
      d.rod([x+i*.039,-.186-h,.141],[x+i*.039,h-.186,.141],.007,steel,'iron',5)
    }
    hawser(d,span(14,t=>[x+.121*sin(t*TAU),-.186+.121*cos(t*TAU),.128]),.018,bronze,6,'brass')
  }
}

function wale(d,x,n){
  d.block(x,-.892,.134,.274,1.083,.186,tint(oak,1.1),'oak',.032)
  d.block(x,-.901,.239,.209,1.11,.109,tint(oak,.697),'oak',.023)
  for(const h of [-.377,-.077,.148]){
    d.block(x,h,.169,.316,.063,.268,steel,'iron',.04)
    for(const s of sides)d.button(x+.082*s,h+.034,.298,.017,bronze)
  }
  if(n%2){
    // A low rope fender, hauled up against the high-tide marks.
    const center=-.286
    d.rod([x,center,.233],[x,center,.378],.186,coal,'iron',16,.173,true)
    for(let i=0;i<4;i++){
      const r=.209-i*.036
      hawser(d,span(24,t=>[x+r*sin(t*TAU),center+r*cos(t*TAU),.383-.018*Math.abs(i-1)]),.024,
        tint(hemp,.668+i*.068),6)
    }
    for(const s of sides){
      const a=x+.131*s
      hawser(d,[[x+s*.181,.092,.254],[a,.063,.367],[a,center+.136,.39],
        [a,center-.094,.411],[x+s*.103,center-.203,.372],[x+s*.091,center-.231,.222]],.015,hemp,6)
      d.rod([x+s*.209,.081,.056],[x+s*.118,.092,.306],.021,rust,'iron',7)
    }
  }else{
    for(let i=0;i<6;i++)d.block(x,-.504+i*.096,.302,.201,.072,.055,tint(coal,.927+.075*i),'iron',.019)
    for(const s of sides){
      d.rod([x+s*.162,.072,.082],[x+s*.11,-.507,.259],.021,bronze,'brass',6)
      d.button(x+s*.105,-.476,.279,.027,bronze)
    }
  }
}

export function quayFenders(d){
  d.at(212,0,0,HALF,()=>{
    ashlar(d,-45.722,-18.547)
    quayPads.forEach(({z},i)=>wale(d,-z,i))
  })
}

// A heaving line belayed on the lamp's iron horn.
export function heavingLine(d,x,h,z){
  d.rod([x,h,z-.037],[x,h,z+.099],.023,bronze,'brass',8,.021)
  d.rod([x,h,z+.099],[x,h+.055,z+.127],.022,steel,'iron',8,.022,true)
  d.rod([x-.071,h,z+.079],[x+.071,h,z+.079],.016,bronze,'brass',7,.016,true)
  hawser(d,span(99,t=>{
    const a=t*TAU*4.72
    return [x+(.106+.024*t)*sin(a)+.012*sin(a*1.76),h-.204+.246*cos(a)-.026*t+.019*sin(a*1.4),
      z+.127-.124*t+.027*sin(a+.931*t)]
  }),.0142,hemp,7)
  hawser(d,span(20,t=>[x+.032+.081*cos(t*TAU)*(.85-.734*t),h-.148-.437*t,z+.127+.025*t]),
    .014,hemp,7)
  for(let j=0;j<3;j++)hawser(d,span(14,t=>[x+.103*sin(t*TAU),h-.053-.019*j+.01*sin(t*TAU),z+.072+.096*cos(t*TAU)]),.009,0xa2673b,6)
}