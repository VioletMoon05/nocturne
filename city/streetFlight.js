import {HALF,TAU,sin,cos,tint} from './draft.js'

const ink=0x141929,iron=0x293d59,verdigris=0x297175,copper=0x895140,brass=0xbf7d52
const amber=0xffb665,gold=0xe6a866,ivory=0xffeaba,mint=0xadede0
const sides=[-1,1]

// A hammered bronze heron, carried clear of the chamfer on the hotel’s
// western return. The illuminated glass moon behind the wings is ribbed
// along the copper bezel, with a darker crescent on the opposite side.
function moon({face,line,panel,glow}){
  const n=32,y=10.993,u=-.238
  const point=(j,r,z)=>[u+r*sin(TAU*j/n),y+r*cos(TAU*j/n),z]
  for(let i=0;i<n;i++){
    const ring=(r,z,w,h=z)=>[point(i,r,z),point(i+1,r,z),point(i+1,w,h),point(i,w,h)]
    const t=cos((i+.5)*TAU/n)
    face(ring(1.906,1.919,1.906,.687),iron)
    face(ring(1.654,2.049,1.906,1.919),verdigris)
    face(ring(1.583,2.092,1.654,2.049),gold)
    face(ring(1.583,1.891,1.583,2.092),copper)
    panel(-1,ring(1.741,2.028,1.781,2.006),1.413,ivory)
    line(point(i,1.785,2.021),point(i,1.881,1.953),.024,gold)
    // The offset inner disk makes a crescent, with no alpha overdraw.
    const inner=j=>{
      const [x,h]=point(j,1.292,0)
      return [x+.23,h-.139,1.871]
    }
    const left=inner(i),right=inner(i+1)
    panel(38,[left,right,point(i+1,1.599,1.871),point(i,1.599,1.871)],1.223+.316*t,mint)
    face([[u,y,1.871],right,left],tint(verdigris,.62+.239*t))
  }
  glow(u-1.361,y+.707,2.009,mint,3.21,.151)
}

// A fold is split at the ridge. Each edge gets its own rake into the
// light. The arc of the neck, the two wings and the tail are independent.
function heron({face,line,panel}){
  for(const [x,y,z] of [[-.782,10.014,2.691],[-1.132,11.797,2.722],[.984,10.142,2.615]]){
    line([x,y,1.825],[x,y,z],.087,iron)
  }
  const front=(p,c)=>{
    const [a,b,e]=p
    const positive=(b[0]-a[0])*(e[1]-a[1])>(b[1]-a[1])*(e[0]-a[0])
    face(positive?p:p.reverse(),c)
  }
  function fold(root,a,lip,b,light,dark,outline=false){
    front([root,a,lip],light)
    front([root,lip,b],dark)
    front([a,b,lip],copper)
    if(outline)line(root,lip,.028,gold)
  }
  for(let j=0;j<6;j++){
    const t=j/5
    const from=[-.12+.367*t,10.067+.341*t,2.246]
    const tip=[-.037+2.193*t,13.567-.989*t,2.369]
    const left=[tip[0]-.191,tip[1]-.588,2.025]
    const right=[tip[0]+.143,tip[1]-.379,2.141]
    fold(from,left,tip,right,verdigris,copper,true)
    line(left,tip,.023,gold)
  }
  for(let j=0;j<8;j++){
    const t=j/7
    const from=[-.514+.651*t,10.051+.177*t,2.653]
    const tip=[.446+2.261*t,13.193-1.711*t-.242*t*t,2.851-.421*t]
    const l=[tip[0]-.277,tip[1]-.267,2.25],r=[tip[0]+.107,tip[1]-.534,2.338]
    fold(from,l,tip,r,tint(ivory,1.364-t*.277),copper,true)
    const inner=[from[0]*.361+tip[0]*.639,from[1]*.361+tip[1]*.639,tip[2]+.084]
    const end=[tip[0]-.021,tip[1]-.039,tip[2]+.047]
    panel(-1,[inner,[inner[0]+.037,inner[1]-.023,inner[2]],end,
      [end[0]-.018,end[1]+.013,end[2]]],.691,amber)
  }
  // Folded tail coverts and the long trailing feathers over the waves.
  for(let j=0;j<4;j++){
    const r=[.419,9.941,2.529],e=[2.793-.132*j,10.338-.289*j,2.071]
    fold(r,[e[0]-.377,e[1]+.143,2.061],e,[e[0]-.262,e[1]-.153,1.964],gold,copper)
  }
  // Tapered repoussé neck. The outer curve turns into the crown of
  // the head while the inner one runs down to the breast.
  const neck=[[1.478,10.137,.024],[.877,10.121,.251],[.269,10.073,.44],
    [-.143,10.029,.463],[-.584,10.011,.401],[-.871,10.096,.286],[-1.124,10.416,.216],
    [-1.169,10.752,.187],[-1.024,11.112,.148],[-.923,11.436,.134],
    [-.978,11.655,.154],[-1.159,11.802,.173],[-1.492,11.847,.202],
    [-1.771,11.747,.093],[-2.662,11.492,.014]]
  for(let j=0;j<neck.length-1;j++){
    const node=(k,w)=>{
      const [x,y,r]=neck[k]
      const [a,b]=neck[Math.max(0,k-1)],[c,d]=neck[Math.min(neck.length-1,k+1)]
      const n=r*w/Math.hypot(c-a,d-b)
      return [x-n*(d-b),y+n*(c-a),w?2.52:2.724+r*.51]
    }
    for(const s of sides){
      front([node(j,s),node(j+1,s),node(j+1,0),node(j,0)],j>12?brass:s>0?ivory:gold)
    }
    line(node(j,0),node(j+1,0),.022,ivory)
    line(node(j,1),node(j+1,1),.03,brass)
  }
  const eye=[-1.519,11.892,2.878]
  line([-1.519,11.892,2.772],eye,.066,ink,6)
  panel(-1,[[-1.582,11.894,2.892],[-1.516,11.848,2.892],
    [-1.451,11.892,2.892],[-1.519,11.925,2.892]],1.474,amber)
  for(let j=0;j<2;j++)line([-1.332,11.917+j*.054,2.698],[-.381,12.277+j*.133,2.321],.031,gold)
}

// Shared by the outward-swept hotel blade and the moon opposite. The
// doubled knees remain above door height. Their feet clasp the existing
// jamb and leave the walk clear.
function bracket({face,line,panel,block,show},east){
  const y=east?6.262:6.914,z=east?3.236:1.123
  const height=east?2.237:1.586
  block(0,y-height-.104,.228,.588,height+.098,.331,iron)
  show(29,0,y-height-.071,.407,.521,height+.029,.86)
  show(21,0,y-height-.213,.424,.638,.319,1.181)
  for(const s of sides){
    const p=(u,w,h)=>[s*u,y+h,w]
    const a=p(.273,.033,-height),b=p(.273,z,-.124),c=p(.273,.027,0)
    panel(24,[a,p(.273,z,-height),b,c],.941,0xffdfb8)
    line(a,b,.104,copper)
    line(a,c,.126,iron)
    line(c,b,.111,iron)
    line(p(.339,.093,-height+.019),p(.339,z,-.169),.034,gold)
    // On the east return the fins draw in below the blade. The lower
    // letters are seen from directly under the Atlas shop canopy.
    for(let i=0;i<4;i++){
      const u=east?1.256-.187*i:1.918-.273*i
      const w=east?1.692+.172*i:z*.646+.144*i
      const foot=p(.222,.251,-height+.165*i)
      const edge=p(u,w,-.191-.189*i)
      const hinge=p(u*.87,w*.68,-.426-.184*i)
      const tail=p(u*.718,w*.767,-.657-.136*i)
      const ridge=p(.623*u,.914*w,-.854-.176*i)
      const fold=(a,b,c)=>face(s>0?[a,b,ridge]:[a,ridge,b],c)
      fold(foot,hinge,iron)
      fold(hinge,edge,i%2?brass:verdigris)
      fold(edge,tail,brass)
      fold(tail,foot,i%2?verdigris:copper)
      line(edge,tail,.061,brass)
      line(edge,foot,.046,i===0?gold:copper)
      panel(-1,[ridge,edge,p(u,w+.044,-.234-.189*i),p(.623*u,.917*w,-.897-.176*i)],
        1.178,east?amber:mint)
    }
  }
  block(0,y-.094,z*.449,.801,.119,z*1.119,iron)
  block(0,y-.283,z-.183,.699,.195,.431,copper)
  if(east)block(0,y-.004,z-.143,.321,.094,.467,brass)
  show(21,0,y-.321,z+.046,.688,.314,.971)
}

export function streetFlight(d,t){
  for(const s of sides){
    d.at(s*12.535,0,12.535,s*HALF*.5,()=>{
      const close=t.bounds()
      bracket(t,s>0)
      close()
      if(s>0)return
      const crest=t.bounds()
      moon(t)
      heron(t)
      const {block,line,show}=t
      for(let j=0;j<3;j++){
        const w=4.827-j*.671
        block(0,9.345-.139*j,1.464,w,.138,1.379,iron)
        show(-1,0,9.387-.139*j,2.163,w-.077,.049,1.122,j===1?amber:mint)
      }
      for(const k of sides){
        line([k*2.149,9.372,1.581],[k*.572,8.463,.091],.093,copper)
        line([k*1.287,10.286,1.962],[k*.482,10.644,.622],.116,iron)
      }
      crest()
    })
  }
}
