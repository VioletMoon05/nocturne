import { sin, tint } from './draft.js'
import { pane } from './mercerGlass.js'
import { print } from './mercerPrint.js'

// On the Mercer side, the cable office's gull carries a wax-sealed
// night letter above the traffic. A Morse pulse travels along the wings.
const k='leaded',gilt=0xe8a550,cream=0xffe4b1,bronze=0x9f5c38,navy=0x13152f
const red=0xc32630,teal=0x286e77,pearl=tint(0xffdaa1,2.239),ruby=tint(0xff4932,2.776)

function feather(d,side,j){
  const f=j/7
  const p=(a,u,v=0)=>{
    const x=.233+a*(6.39-2.761*f)
    const s=(1-a)*.447+a
    const y=9.093-f*.413+(.65-.393*f)*sin(a*3.387)+a*(2.667-.633*side-2.327*f)
    const rise=u*.276*s+.146*sin(a*3.1416)*u
    const z=2.471-a*1.096-.216*side+.52*f+v
    return [x*side,y+rise,z]
  }
  for(let i=0;i<11;i++){
    const a=i/11,b=(i+1)/11
    const top=t=>t<.81?1:(1-t)/.19
    const low=t=>t<.694?-1:-(1-t)/.306
    const fa=(t,u)=>p(t,u,.163*(1-t)+.119)
    const rib=t=>fa(t,.124)
    d.face([p(a,low(a)),p(b,low(b)),rib(b),rib(a)],j%2?teal:bronze,k)
    d.face([rib(a),rib(b),p(b,top(b)),p(a,top(a))],j%2?cream:gilt,k)
    if(j%2===0){
      const q=(t,u)=>p(t,u,.18*(1-t)+.125)
      pane(d,[q(a,.023),q(b,.023),q(b,.196),q(a,.196)],j%4?ruby:pearl,6,j*.651+i*.461)
    }else d.rod(rib(a),rib(b),.017,navy,k,4)
    d.rod(p(a,top(a)),p(b,top(b)),.022,bronze,k,4)
  }
}

function gull(d){
  for(const s of [-1,1])for(let i=0;i<8;i++)feather(d,s,i)
  // The leading edge doubles back into the breast and throat. Varying
  // depth across each bevel gives the same contour from the carriageway.
  const contour=[
    [-3.704,8.711,2.171],[-1.173,8.917,2.914],[-.297,9.272,3.056],[.649,9.519,3.148],
    [1.538,9.49,3.201],[1.88,9.663,3.289],[2.206,9.592,3.285],[2.534,9.398,3.243],
    [3.231,9.134,3.267],[2.141,9.068,3.341],[1.694,8.991,3.276],[.915,8.502,3.122],
    [.241,8.294,3.156],[-.479,8.341,3.067],[-1.146,8.553,2.952],[-3.113,8.132,2.567]
  ]
  const keel=[-.477,8.789,3.522],throat=[1.571,9.271,3.499]
  for(let j=0;j<contour.length;j++){
    const a=contour[j],b=contour[(j+1)%contour.length]
    const edge=j>3&&j<11?throat:keel
    const back=p=>[p[0],p[1],p[2]-.216]
    d.face([a,b,back(b),back(a)],bronze,k)
    const hue=j<4?j%2?pearl:cream:j<7?cream:j<9?gilt:j<13?bronze:j%2?teal:gilt
    d.face([a,b,edge],hue,k)
    if(j===3||j===10)d.face([keel,b,throat],j===3?cream:gilt,k)
    d.rod(a,b,.032,gilt,k,5)
  }
  d.rod([2.071,9.414,3.249],[2.071,9.414,3.451],.147,navy,k,16,.102,true)
  d.ball(2.052,9.434,3.463,.051,.041,.047,pearl,k,7)
  d.rod([-.134,8.481,3.318],[.136,8.191,3.151],.061,bronze,k,6)
  d.rod([-.445,8.401,3.24],[-.167,8.131,3.185],.061,gilt,k,6)
}

function envelope(d){
  const x=1.189,top=8.224,bot=7.386,z=3.084
  const tl=[-x,top,z],tr=[x,top,z],bl=[-x,bot,z],br=[x,bot,z]
  const seal=[0,7.732,z+.156]
  d.block(0,bot,z-.083,x*2,top-bot,.14,navy,k,.044)
  d.face([bl,br,seal],cream,k)
  d.face([tl,tr,seal],pearl,k)
  d.face([tl,bl,seal],gilt,k)
  d.face([br,tr,seal],0xe4b873,k)
  d.chain([tl,seal,tr],.027,bronze,k,5)
  d.rod(tr,br,.023,bronze,k,6)
  d.rod(br,bl,.028,bronze,k,5)
  d.rod(bl,tl,.023,bronze,k,6)
  d.rod(tl,tr,.028,bronze,k,5)
  d.rod(seal,[0,7.732,z+.219],.174,red,k,18,.156,true)
  d.rod([0,7.732,z+.22],[0,7.732,z+.23],.133,0x6a182b,k,14,.122,true)
  d.face([[-.09,7.732,z+.24],[0,7.644,z+.24],[.09,7.732,z+.24],[0,7.824,z+.24]],gilt,k)
}

export function letters(ctx,d){
  for(const s of [-1,1]){
    d.block(s*1.364,6.798,.754,.168,2.943,1.309,navy,'metal',.02)
    d.rod([s*5.566,10.55,.116],[s*5.566,10.55,1.316],.074,bronze,k,6)
    d.rod([s*1.343,8.627,1.098],[s*2.406,9.641,2.328],.084,bronze,k,5)
    for(let i=0;i<4;i++){
      const v=s*(6.613-.321*i),y=7.58+i*.187
      const a=[s*1.272,y,2.482],b=[v,y,1.032]
      d.rod(a,b,.061,i%2?red:bronze,k,5)
      const p=f=>[a[0]+(b[0]-a[0])*f,y,2.583-1.45*f]
      for(let j=0;j<10;j++){
        const u=p(j/10),v=p(j/10+(j%3?.026:.081))
        pane(d,[u,v,[v[0],y+.065,v[2]],[u[0],y+.065,u[2]]],i%2?ruby:pearl,6,j*.711-i*.362)
      }
    }
  }
  gull(d)
  envelope(d)
  print(d,'merchant',0,7.529,2.466,1.963,.612)
  const [x,y,z]=d.world(0,8.662,3.628)
  ctx.lights.push({x,y,z,color:0xff7c48,radius:6.1,strength:.531})
  ctx.glow(x,y,z,0xff995c,4.69,.246,'plate')
}