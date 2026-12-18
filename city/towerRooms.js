import { rectangle, oval, tint } from './draft.js'

const slate=0x15203a, ink=0x050c18, returnWall=0x0b1429
const blue=0x243254, steel=0x3a4969, brass=0x926853
const amber=tint(0xffa453,.822)
const signs=[-1,1]

// Each gallery steps back from the one below. The darker wall projects
// past the glazing, with one bright edge facing into the morning.
export function roofRooms(b,i,j,x,y,z,w,d,seed){
  if(!((i===3||i===4)&&j===-4||i===3&&j===-3||i===4&&j===-2))return false
  let mark=seed
  function block(u,v,a,p,q,to,form=10,tone=slate,cut=.067,taper=1,pitch=1.671,story=3.34){
    const width=p*w,depth=q*d
    const shape=cut<0?oval(.5*width,.5*depth,-cut,Math.PI/-cut):rectangle(width,depth,Math.min(width,depth)*cut)
    b.band(x+u*w,y+a,z+v*d,shape,to-a,tone,form,mark+=.7247,pitch,form===49||form===50?to-a:story,taper)
  }
  const crown=(a,p,q,to,form,tone,cut,taper,pitch)=>block(0,0,a,p,q,to,form,tone,cut,taper,pitch)
  const pin=(u,v,a,to,lit)=>{
    block(u,v,a,.027,.024,to,10,ink,0,.227)
    if(lit)block(u,v,to-.175,.017,.018,to+.097,11,amber,0)
  }
  const curb=(x,z,h,p,q,role=21,finish=blue)=>{
    block(x,z,h,p,q,h+.363,role,finish,.059,1,.484)
  }

  if(i===4&&j===-4){
    // The courier building. An ink-black quoin climbs past the shoulder,
    // separating the windows of the two offices up to the twin lanterns.
    crown(.0,.996,.998,.563,21,steel,.066,1,.486)
    crown(.563,.962,.951,5.643,49,ink,.047,1,1.452)
    curb(0,0,5.627,1.01,1.006)
    crown(5.99,.749,.754,13.392,47,returnWall,.063,1,1.478)
    crown(13.392,.759,.766,13.904,21,blue,.074,1,.584)
    for(const a of signs)for(const e of signs){
      const X=a*.352,Z=e*.352
      block(X,Z,5.83,.074,.071,14.793,10,ink,.073)
      block(X,Z,14.793,.059,.054,15.341,10,steel,.046,.39)
      block(a*.417,e*.417,-3.781,.116,.116,6.747,10,ink,.08)
      block(a*.417,e*.417,6.747,.12,.12,7.211,21,brass,.071,1,.347)
      block(a*.417,e*.417,7.211,.089,.087,8.463,10,blue,.064,.45)
    }
    crown(13.904,.703,.712,14.071,11,amber,.042)
    crown(14.071,.686,.679,17.362,50,ink,.071,.778,.747)
    crown(17.362,.517,.506,18.143,10,returnWall,.072,.817)
    crown(18.143,.376,.369,20.763,49,returnWall,.042,1,.785)
    for(const a of signs){
      block(a*.09,0,20.763,.178,.346,21.785,50,blue,.041,.674,.622)
      block(a*.09,0,21.785,.122,.228,22.549,10,blue,.127,.648)
    }
    pin(0,0,20.25,28.782,true)
  } else if(i===3&&j===-3) {
    // The newspaper union has two facing composing lofts. One stair runs
    // through their roof. The shaded service wing has no light at the top.
    crown(0,1.002,1.006,.816,21,steel,.077,1,.612)
    crown(.816,.923,.894,3.875,46,ink,.044,1,1.772)
    curb(0,0,3.844,.952,.93)
    block(-.148,.082,4.207,.56,.698,8.441,48,slate,.077,1,1.268,4.234)
    curb(-.148,.082,8.439,.584,.72)
    block(-.148,.082,8.802,.506,.621,10.536,50,returnWall,.064,1,.761)
    block(-.148,.082,10.536,.544,.646,11.083,10,blue,.071)
    for(let k=0;k<4;k++){
      const z=.334-k*.164
      block(-.282,z,7.211,.323,.069,11.266,10,ink,.018)
      block(-.297,z,11.266,.293,.069,11.701,10,steel,.043,.8)
    }
    block(.24,-.115,4.202,.328,.561,11.291,46,ink,.021,1,1.749)
    block(.24,-.115,11.291,.362,.591,11.816,21,blue,.028,1,.517)
    block(.24,-.115,11.816,.292,.541,14.483,10,returnWall,.058)
    for(const sign of signs){
      block(.242,sign*.102-.116,14.483,.192,.119,15.936,10,blue,.023)
      block(.242,sign*.102-.116,15.936,.219,.126,16.229,10,steel,.049)
    }
    for(const a of signs){
      const x=.417*a
      block(x,-.196,-5.126,.132,.463,5.881,48,ink,.047,1,1.238,5.97)
      block(x,-.196,5.881,.148,.48,6.492,10,blue)
      block(x,-.196,6.492,.118,.443,7.571,10,steel,.037,.741)
    }
    pin(.242,-.116,14.483,17.216)
  } else if(i===4&&j===-2) {
    // North quay. A band of warm glass wraps a wide oval lookout,
    // reached through the pair of tall rectangular piers behind it.
    crown(0,.983,.984,.663,21,blue,.071,1,.876)
    crown(.663,.931,.96,4.312,46,returnWall,.136,1,1.717)
    curb(0,0,4.291,.953,.981)
    block(-.107,.042,4.654,.698,.731,5.486,10,steel,-12)
    block(-.107,.042,5.486,.619,.683,8.842,49,ink,-12,1,1.46)
    block(-.107,.042,8.842,.652,.719,9.473,10,steel,-12)
    block(-.107,.042,9.473,.563,.59,10.594,10,blue,-12,.863)
    block(-.107,.042,10.593,.406,.427,13.111,46,ink,-12)
    block(-.107,.042,13.111,.426,.443,14.091,10,blue,-12,.64)
    for(const a of signs) {
      block(.274,a*.246,1.61,.203,.196,13.769,48,ink,.031,1,1.274)
      curb(.274,a*.246,13.769,.224,.215)
      block(.274,a*.246,14.132,.182,.186,17.281,a<0?50:10,returnWall,.043,.891,.69)
      block(.274,a*.246,17.281,.162,.174,17.991,10,steel,.037,.781)
    }
    pin(.274,-.246,17.984,23.64,true)
  } else {
    // A glass press room projects from the neighbouring service terrace.
    // A dark parapet on its long sides catches just a trace of gold.
    for(const a of signs){
      block(.411*a,0,.0,.047,.862,1.128,10,ink,0)
      block(0,.4155*a,.0,.775,.031,1.128,10,ink,0)
    }
    block(.014,.195,0,.793,.348,4.719,48,ink,.021,1,1.696,5)
    curb(.014,.195,4.719,.837,.389)
    for(let k=0;k<4;k++) {
      const t=.31-.197*k
      block(t,.197,5.082,.166,.347,6.836,10,blue,.033,.67)
      block(t,.197,6.836,.105,.218,7.146,21,steel,.031,1,.461)
    }
    block(.137,-.207,.0,.416,.371,7.767,46,returnWall,.056,1,1.859)
    block(.137,-.207,7.767,.447,.413,8.346,21,blue,.055,1,.713)
    block(.137,-.207,8.346,.374,.331,10.329,9,ink,.036)
    block(-.231,-.137,.0,.198,.221,3.092,10,blue,.059)
    pin(-.231,-.137,3.092,12.216)
  }
  return true
}
