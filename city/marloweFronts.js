import { TAU, cos, sin, rounded } from './draft.js'
import { patch } from './pigment.js'
import { wheel, hoop } from './movement.js'

const blue=0x101e3d,ink=0x080e20,amber=0xffbd70,copper=0x98503a,gilt=0xe5935a
const brass=0xbb774c,ivory=0xffdda8,rose=0xf15160,wine=0x4f1936,ice=0x86d1d3
const bay=3.017,pair=[-1,1]

function piers(d,tailor){
  // Set the stockroom kick plates and upright lamps inside the original
  // 425 mm strip. The second pier already has the old wall sconces.
  for(const s of pair){
    for(let i=1;i<=4;i++){
      const x=s*i*bay,w=i===1||i===4?.349:.233,h=i===2?1.043:2.141
      d.block(x,.576,.308,w,h+.2,.081,brass,'metal',.018)
      d.panel(x,.591,.356,w*.841,h+.182,ink,'shade')
      for(const a of pair)d.panel(x+a*w*.313,.632,.364,.014,h+.061,brass,'shade')
      const at=(u,y,t)=>[x+u*w,.689+y*h,t]
      for(const a of pair){
        patch(d,[at(.292*a,.176,.373),at(0,.569,.369),at(0,.241,.395),at(0,0,.371)],
          [copper,ivory,a>0?gilt:brass,ink],'shade')
      }
      d.block(x,.572,.331,w+.044,.073,.164,copper,'metal',.017)
      if(i===2)continue
      d.block(x,2.195,.314,w*.7,.621,.096,copper,'metal',.023)
      const a=[x-w*.321,2.532,.37],b=[x+w*.321,2.532,.37],c=[x,2.547,.418]
      const high=[x,2.84,.369],low=[x,2.118,.372]
      for(const [p,col] of [[a,tailor?0xc87044:0xb12d48],[b,tailor?ivory:0xffc989]]){
        patch(d,[p,high,c],[col,gilt,ivory],'shade')
        patch(d,[p,low,c],[col,copper,ivory],'shade')
      }
      d.block(x,2.512,.391,w*.754,.036,.063,brass,'metal')
    }
    for(let i=1;i<=3;i++){
      const x=s*(i+.5)*bay
      d.block(x,.186,.212,2.712,.183,.151,blue,'metal',.019)
      d.panel(x,.208,.297,2.58,.012,brass,'shade')
      for(let k=-7;k<=7;k++){
        const u=x+k*.17
        const p=[[u-.057,.282,.3],[u,.235,.3],[u+.057,.282,.3],[u,.326,.3]]
        patch(d,p,[copper,gilt,brass,copper],'shade')
      }
      d.block(x,.388,.206,2.641,.059,.192,brass,'metal',.027)
    }
  }
}

function doorCap(d){
  // Three offset shell courses above the old laylight. The first opens
  // over the door and remains visible when looking up from the threshold.
  const depth=1.219
  for(const [y,w,h,t,c] of [
    [3.548,5.668,.079,2.059,brass],[3.617,5.574,.371,1.989,blue],
    [3.974,5.733,.073,2.122,copper],[4.044,5.861,.124,2.218,ink],
    [4.166,5.824,.041,2.116,brass]
  ])d.solid(0,y,depth,rounded(w,t,.293,5),h,c,'metal')
  for(const [y,c] of [[3.662,amber],[3.909,ice]]){
    d.solid(0,y,depth,rounded(5.61,2.032,.309,5),.026,c,'shade',1,false)
  }
  for(let j=-13;j<=13;j++){
    const x=.181*j
    d.column(x,3.492,2.027,.073,.06,brass,'metal',.092,8)
    d.ball(x,3.493,2.027,.055,.063,.055,ivory,'lamp',6)
    d.panel(x,3.719,2.222,.05,.144,j%3?brass:amber,'shade')
  }
  for(const s of pair){
    const x=2.378*s
    d.rod([x,3.086,.257],[x,3.572,1.92],.034,brass,'metal',6)
    d.rod([x,4.154,1.873],[x,4.728,.347],.029,brass,'metal',6)
    d.block(x,3.53,1.131,.302,.042,1.282,0xae6433,'shade',.038)
    for(let i=0;i<=5;i++)d.block(x,3.513,.523+i*.238,.334,.027,.024,copper,'metal')
  }
}

function skirting(d,tailor){
  if(tailor)doorCap(d)
  const width=tailor?8.72:23.419
  const at=tailor?[7.548,-7.548]:[0]
  const y=tailor?3.071:3.9,z=tailor?1.579:1.865
  for(const x of at){
    d.block(x,y,z-.078,width,.17,.17,tailor?blue:wine,'metal',.024)
    for(const a of pair){
      d.block(x,y+.076+.086*a,z-.057,width+.048,.028,.168,brass,'metal',.012)
      d.panel(x,y+.089+.061*a,z+.036,width-.082,.016,tailor?amber:rose,'shade')
    }
    const n=tailor?42:108
    for(let i=1;i<n;i++){
      const u=x+(i/n-.5)*width
      d.panel(u,y+.052,z+.021,.038,i%3?.049:.078,i%3?gilt:ivory,'shade')
    }
  }
  if(!tailor)return
  for(const s of pair)for(let i=1;i<=3;i++){
    const x=s*(i+.5)*bay
    for(const a of pair){
      const u=x+a*.984
      d.rod([u,3.176,1.559],[u,4.193,.242],.024,brass,'metal',6)
      d.rod([u,2.951,.123],[u,3.011,1.475],.017,brass,'metal',4)
    }
    d.block(x,3.103,.711,1.877,.071,.293,brass,'metal',.043)
    d.block(x,3.082,.711,1.734,.029,.235,0xe5a867,'shade',.041)
    for(let j=-3;j<=3;j++)d.block(x+.224*j,3.066,.711,.023,.021,.296,copper,'metal')
  }
}

function button(d,x,tailor){
  const y=5.347
  d.block(x,4.756,.214,2.367,1.22,.11,ink,'metal',.047)
  const c=tailor?ice:rose
  for(const s of pair){
    const pt=(u,v,z)=>[x+s*u,y+v,z]
    for(let j=-2;j<=2;j++){
      const h=j*.192,t=1.104-Math.abs(j)*.126
      patch(d,[pt(.19,h*.26,.273),pt(t,h-.053,.28),pt(t,h+.054,.281)],
        [gilt,j%2?brass:copper,j%2?amber:c],'shade')
      d.rod(pt(.24,h*.28,.288),pt(t,h+.071,.30),.013,brass,'metal',4,.009)
    }
  }
  wheel(d,x,y,.339,.47,.093,brass,'metal',16)
  wheel(d,x,y,.367,.421,.046,tailor?blue:wine,'metal',16)
  hoop(d,x,y,.376,.393,.024,gilt,'shade',16)
  const n=tailor?4:8
  for(let i=0;i<n;i++){
    const a=TAU*(i+.5)/n
    const p=(r,z,offset=0)=>[x+cos(a+offset)*r,y+sin(a+offset)*r,z]
    if(tailor){
      const [u,v]=p(.208,0)
      wheel(d,u,v,.389,.081,.03,copper,'metal',8)
      hoop(d,u,v,.399,.079,.029,ivory,'shade',10)
    }else{
      patch(d,[p(.052,.418),p(.241,.413,-.273),p(.339,.386),p(.234,.435,.253)],
        [amber,copper,rose,ivory],'shade')
    }
  }
  if(!tailor)d.ball(x,y,.426,.071,.071,.06,amber,'lamp',6)
}

function nameFrame(d,tailor){
  for(const s of pair){
    for(const [x,w] of [[0,5.451],[s*7.54,2.156]]){
      if(x===0&&s<0)continue
      const z=x===0?.289:.239
      for(const a of pair){
        const u=x+w*.5*a
        d.block(u,4.736,z,.089,1.218,.099,brass,'metal',.014)
        d.panel(u,4.869,z+.059,.023,.914,gilt,'shade')
        const h=a>0?5.959:4.688
        d.block(x,h,z,w+.127,.061,.113,copper,'metal')
        d.panel(x,h+.014,z+.067,w-.042,.027,x===0?ivory:gilt,'shade')
        for(const b of pair){
          const p=h+.073+(b<0?-.089:0)
          const v=x+b*(w*.5-.076)
          patch(d,[[v,p,z+.081],[v-.206*b,p,z+.081],[v,p-.202*a,z+.081]],
            [ivory,gilt,brass],'shade')
        }
      }
    }
    for(const i of [1,3])button(d,(i+.5)*bay*s,tailor)
    for(let i=1;i<=4;i++){
      const x=s*i*bay
      d.block(x,4.392,.293,.269,1.922,.282,tailor?blue:wine,'metal',.051)
      for(let k=-1;k<=1;k++){
        const u=x+.066*k
        d.block(u,4.598,.433,.047,1.481,.048,brass,'metal')
        d.panel(u,4.639,.462,.022,1.412,k?copper:tailor?ivory:rose,'shade')
      }
      for(const h of [4.46,6.084])d.block(x,h,.346,.322,.161,.289,brass,'metal',.053)
    }
  }
}

export function marloweFront(d,tailor){
  piers(d,tailor)
  skirting(d,tailor)
  nameFrame(d,tailor)
  for(const [y,h,t,col] of [[4.375,.068,.409,brass],[4.451,.104,.336,tailor?blue:wine],
    [6.156,.058,.442,brass],[6.227,.147,.503,ink],[6.366,.054,.577,copper],[6.407,.177,.648,tailor?blue:wine]]){
    d.block(0,y,t*.601,24.182+t*.66,h,t*.798,col,'metal',.062)
    if(h>.12)d.panel(0,y+.032,t+.017,24.076,.027,y>6.4?amber:brass,'shade')
  }
  for(let i=-23;i<=23;i++){
    const x=i*.503
    d.block(x,6.147,.57,.081,.249,.114,brass,'metal',.026)
    d.panel(x,6.212,.632,.042,.097,i%4?copper:ivory,'shade')
  }
}
