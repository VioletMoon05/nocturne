import { TAU, sin, cos } from './draft.js'
import { hawser, span } from './quayCordage.js'

const red=0xa13d2a,rust=0x7b3d30,iron=0x252631,cream=0xeeb879
const zinc=0x7a7070,green=0x2e5551,brass=0xc8814b,teak=0x976545
const signs=[-1,1]

// A pair of offset rope drums and the toothed wheel that links them.
function drum(d,x,h,z,r,w,gear){
  const pin=(a,b,t,c,segments=14)=>d.rod([x,h,z+a],[x,h,z+b],t,c,'brass',segments,t,true)
  pin(-w*.5-.1,w*.5+.1,r*.29,iron)
  pin(-w*.5,w*.5,r*.79,rust)
  for(const s of signs){
    const k=w*.5*s
    pin(k-.024,k+.024,r*1.06,zinc,18)
    pin(k+.019*s,k+.042*s,r*.645,green)
    pin(k+.037*s,k+.064*s,r*.225,brass)
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      d.rod([x+.732*r*sin(a),h+.732*r*cos(a),z+k],[x+.732*r*sin(a),h+.732*r*cos(a),z+k+.042*s],r*.078,brass,'brass',6)
    }
  }
  if(gear){
    for(let j=0;j<20;j++){
      const a=j*TAU/20
      d.rod([x+r*sin(a),h+r*cos(a),z+w*.483],[x+r*1.154*sin(a),h+r*1.154*cos(a),z+w*.483],.026,zinc,'iron',4,.023,true)
    }
  }else{
    for(let i=0;i<7;i++){
      const a=w*(i/7-.426)
      pin(a,a+.042,r*.917,teak,16)
    }
  }
}

// Pilot cabin: folded sill, ribbed roof, vent, slotted louvres, real
// brass frame and side ladder. Everything above the live clearance box.
function cabin(d){
  d.block(-1.943,4.506,0,1.461,.742,1.608,red,'enamel',.124)
  d.block(-1.924,5.184,0,1.501,.071,1.647,brass,'brass',.119)
  d.block(-1.91,5.231,0,1.376,.754,1.515,0xefad64,'pane',.095)
  d.block(-1.924,5.968,0,1.613,.091,1.791,iron,'iron',.091)
  d.block(-1.924,6.047,0,1.605,.039,1.787,brass,'brass',.084)
  d.block(-1.924,6.081,0,1.532,.089,1.683,green,'enamel',.131)
  for(let j=-3;j<=3;j++)d.block(-1.924,6.16,j*.223,1.401,.027,.047,zinc,'iron')
  for(const s of signs){
    for(const t of [-1,0,1]){
      d.block(-1.91+.604*t,5.242,s*.75,.072,.749,.091,green,'enamel',.018)
      d.block(-1.91+.672*s,5.252,t*.661,.079,.756,.071,green,'enamel',.014)
    }
    for(const h of [5.291,5.807]){
      d.block(-1.91,h,s*.762,1.251,.024,.043,brass,'brass')
      d.block(-1.91+s*.692,h,0,.048,.024,1.388,brass,'brass')
    }
    d.at(-1.939,0,s*.81,s<0?Math.PI:0,()=>{
      d.block(0,4.609,0,.948,.46,.04,iron,'iron',.015)
      d.panel(0,4.642,.026,.875,.392,0xc79e75,'badge',[[0,.5],[.5,.5],[.5,1],[0,1]])
      for(const k of signs)for(const h of [4.646,5.032])d.button(k*.444,h,.025,.017,zinc)
    })
    d.block(-2.714,4.571,s*.363,.128,.606,.387,green,'enamel',.031)
    for(let j=0;j<6;j++)d.block(-2.784,4.631+j*.083,s*.363,.043,.037,.291,zinc,'iron')
    d.rod([.741,3.091,s*.836],[.741,4.617,s*.836],.032,rust,'iron',7)
    for(const k of signs)d.rod([.628,4.534,s*.929],[.743,4.881,s*.948+k*.104],.013,brass,'brass',6)
  }
  for(const s of signs)d.rod([1.26,3.498,.206*s],[1.223,4.84,.206*s],.027,green,'iron',6)
  for(let i=0;i<5;i++){
    const u=1.257-.009*i,h=3.655+.242*i
    d.rod([u,h,-.217],[u,h,.217],.019,brass,'brass',6)
  }
  d.column(-2.242,6.124,-.352,.124,.361,rust,'iron',.112,10)
  d.column(-2.242,6.46,-.352,.166,.043,brass,'brass',.151,10)
  d.column(-2.242,6.502,-.352,.158,.06,iron,'iron',.032,10)
}

export function portCrane(d){
  for(const s of signs){
    for(const t of signs){
      const a=[1.111*s,.125,t*.998],b=[s*.742,3.833,t*.643]
      d.rod(a,b,.146,rust,'iron',5,.129)
      d.rod([.926*s,1.515,t*.888],[-s*.749,3.747,t*.641],.07,brass,'brass',4)
      d.rod([.885*s,2.169,t*.746],[.731*s,3.662,t*.759],.019,cream,'brass',5)
      d.block(.757*s,3.259,t*.663,.283,.30,.236,zinc,'iron',.046)
      d.block(.768*s,3.326,t*.671,.292,.034,.256,brass,'brass',.039)
    }
    d.rod([-2.532,4.414,s*.772],[-.633,9.329,s*.271],.104,rust,'enamel',5)
    d.rod([.432,4.347,s*.732],[-.633,9.329,s*.271],.098,red,'enamel',5)
    d.rod([-.647,9.269,s*.238],[5.12,8.062,s*.273],.023,teak,'iron',6)
    d.rod([-.669,9.187,s*.295],[2.453,6.858,s*.218],.025,zinc,'iron',6)
    for(let j=0;j<6;j++){
      const t=.34+j*.1,at=(k,side)=>[side?-.633*k+.432*(1-k):-.633*k-2.532*(1-k),4.414+4.915*k,s*(.772-.501*k)]
      d.rod(at(t,j%2),at(t+.1,!(j%2)),.028,red,'enamel',5)
      d.rod(at(t,1),at(t,0),.024,zinc,'iron',5)
    }
    const at=(j,h)=>[.421+j*.594,4.96+j*.338+h,s*(.439-j*.023)]
    for(let j=0;j<8;j++){
      d.rod(at(j,0),at(j+1,0),.091,rust,'iron',4)
      d.rod(at(j,.641),at(j+1,.641),.072,brass,'brass',4)
      d.rod(at(j,0),at(j+1,.641),.042,red,'enamel',4)
      d.rod(at(j,0),at(j,.641),.031,red,'enamel',4)
      for(const dy of [0,.641]){
        const [x,y,z]=at(j,dy)
        d.rod([x,y,z],[x,y,z+s*.081],.095,rust,'iron',8,.068,true)
        d.rod([x,y,z+s*.079],[x,y,z+s*.105],.031,brass,'brass',6,.027,true)
        if(s>0)d.rod([x,y,z],[x,y,-z],.021,zinc,'iron',6)
      }
    }
  }
  d.block(0,3.516,0,2.868,.292,2.367,green,'enamel',.085)
  for(const y of [3.518,3.771])d.block(0,y,0,2.881,.042,2.379,brass,'brass',.089)
  d.column(0,3.812,0,1.123,.393,rust,'iron',.973,16)
  for(let j=0;j<16;j++)d.at(0,0,0,j*TAU/16,()=>{
    d.rod([0,3.834,1.081],[0,4.168,.982],.026,brass,'brass',6)
    d.button(0,4.018,1.053,.028,zinc)
  })
  d.block(-.793,4.161,0,3.909,.362,1.905,iron,'iron',.118)
  for(const h of [4.212,4.434])d.block(-.793,h,0,3.922,.054,1.942,brass,'brass',.117)
  cabin(d)
  drum(d,-.602,4.907,.429,.336,.461,true)
  drum(d,-.602,4.907,-.342,.336,.602,false)
  drum(d,5.121,7.963,0,.239,.751,false)
  d.block(-.651,9.28,0,.672,.183,.749,iron,'iron',.09)
  for(const s of signs){
    for(let i=0;i<=6;i++){
      const x=-2.686+i*.59
      d.rod([x,4.451,s*1.098],[x,4.946,s*1.098],.022,rust,'iron',5,.017)
      if(i<6)for(const h of [4.719,4.94])d.rod([x,h,s*1.098],[x+.59,h,s*1.098],.019,brass,'brass',5)
    }
    d.block(-.908,4.372,s*1.036,3.678,.083,.284,teak,'oak')
    d.rod([.943,3.55,.836*s],[.943,4.719,.836*s],.027,brass,'brass',5)
    hawser(d,span(21,t=>[-.603+5.724*t,9.255-1.276*t-.193*sin(t*Math.PI),s*.312+.008*t]),.014,teak,5,'iron')
  }
}