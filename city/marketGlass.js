import { DoubleSide } from 'three'
import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { bend } from './crownWire.js'
import { quarterSurface } from './quarterSurface.js'

// A divided bronze casting over a bowed light box. The coloured panes,
// weathered rims and paper-thin petals keep separate light responses.
// Share the raw maps already in use along the avenue.
export function marketFinishes(ctx){
  const ink=(key,lit,rim,metal,emissive,profile)=>ctx.ink(0xffffff,{
    vertexColors:true,side:DoubleSide,lit,rim,metal,emissive,
    scan:ctx.materials[key]?.userData?.veins,profile
  })
  return {
    marketWalnut:quarterSurface(ctx).walnut,
    nacre:nacre(ink('enamel',.438,.244,.373,.659,[.832,1.276,.273,1.959])),
    hammered:ink('metal',.716,.24,.548,.154,[1.171,1.64,.354,2.291]),
    cloisons:ink('enamel',.662,.208,.336,.462,[.843,2.148,.306,2.081]),
    orchid:veins(ink('velvet',.722,.184,.052,.274,[.323,.544,.619,.91]))
  }
}

// Both petal and leaf are registered to their own contours. Each folded
// half runs outwards from the midrib. On the leaf (U=12) the ribs split
// towards the edges, on a petal (U=8) the fibres radiate from the calyx.
// Fade individual marks once their pitch falls below two pixels.
function veins(surface){
  if(!surface?.isMaterial||surface.userData.orchid)return surface
  surface.userData.orchid=true
  const ink=surface.onBeforeCompile
  surface.customProgramCacheKey=()=> 'nocturne:market-orchid'
  surface.onBeforeCompile=shader=>{
    ink(shader)
    const anchor='float nv = clamp(dot(n,v), 0., 1.);'
    shader.fragmentShader=shader.fragmentShader.replace(anchor,anchor+`
      #ifdef INK_SCAN
      {
        float blade=1.-step(1.01,abs(nSurvey.x-12.));
        float petal=1.-step(1.01,abs(nSurvey.x-8.));
        float u=abs(nSurvey.x-8.-4.*blade), h=nSurvey.y;
        vec2 pitch=vec2(7.48*(h-.256*u+.077*u*u), 6.38*u/max(h+.51,.3));
        vec2 roll=vec2(1.)-smoothstep(vec2(.105),vec2(.494),fwidth(pitch));
        float mid=1.-smoothstep(.014,.058+fwidth(u),u);
        float rib=1.-smoothstep(.016,.093,abs(fract(pitch.x+.5)-.5));
        float tooth=1.-smoothstep(.023,.269,abs(fract(pitch.y+.5)-.5));
        color+=blade*vec3(.141,.173,.039)*roll.x*
               (.46*mid+.122*rib)*(1.-.713*h-.2*u);
        color*=1.+blade*(.096+.171*(1.-nv));
        color*=1.+petal*(roll.y*(.161*tooth-.031)+.132*(1.-nv)*h);
        color+=petal*vec3(.016,.007,.009)*smoothstep(.787,.999,h);
      }
      #endif
    `)
  }
  return surface
}

// A blue-green interference wash follows the lobes of the curled
// glass. The normal is sampled after the enamel relief has been applied.
// It has no clock, so the colour holds when the observer stands still.
function nacre(surface){
  if(!surface?.isMaterial||surface.userData.pearl)return surface
  surface.userData.pearl=true
  const ink=surface.onBeforeCompile
  surface.customProgramCacheKey=()=> 'nocturne:market-pearl'
  surface.onBeforeCompile=shader=>{
    ink(shader)
    const anchor='float nv = clamp(dot(n,v), 0., 1.);'
    shader.fragmentShader=shader.fragmentShader.replace(anchor,anchor+`
      {
        float cool=max(color.b,color.g);
        float pearl=smoothstep(.022,.184,cool-color.r*.81);
        float facing=dot(n,normalize(v+vec3(.06,.086,.089)));
        float phase=5.82*facing+1.543*v.z+.223*n.y;
        float wave=.5+.5*sin(phase);
        float lip=.5+.5*sin(phase-1.571);
        vec3 glint=mix(vec3(.066,.679,.738),vec3(.078,.864,.518),wave);
        glint=mix(glint,vec3(.402,.284,.848),.48*lip);
        float glow=.39+.83*wave+.365*(1.-nv);
        color+=pearl*(.461*color+glow*glint*min(.682,cool));
      }
    `)
  }
  return surface
}

export const bronze=0xac6c3e, straw=0xf7ac5b, honey=0xffd697, milk=0xffebc2
export const marine=0x174548, ink=0x0b1621, patina=0x1f655d, pair=[-1,1]
const plum=0x612b37,sea=0x48d6b4,ice=0x86f4e3
const point=(a,r,z)=>[10.949*r*sin(a),8.932+5.601*r*cos(a),z]

function archivolt(d){
  const path=(r,z)=>Array.from({length:81},(_,i)=>point((i/80-.5)*Math.PI,r,z))
  const mount=path(1.003,-.085),nose=path(1.012,.691)
  for(let i=0;i<80;i++){
    const a=(i/80-.5)*Math.PI,b=((i+1)/80-.5)*Math.PI
    const band=(l,h,z,w,c,t)=>patch(d,[point(a,l,z),point(a,h,w),point(b,h,w),point(b,l,z)],
      [tint(c,.68),tint(t,1.34),tint(t,.836),tint(c,.521)],'cloisons')
    band(.06,.935,.137,.128,i%2?0xad6932:0x91442c,i%3?0x12333a:0x143641)
    band(.935,.981,.392,.429,i%2?0x426552:0x754837,i%2?0x649589:straw)
    band(.98,1.013,.429,.704,0x123233,patina)
    patch(d,[mount[i],nose[i],nose[i+1],mount[i+1]],[ink,bronze,straw,marine],'hammered')
    const u=(a+b)*.5,k=i%2===0
    d.rod(point(a,.938,.41),point(a,.981,.449),.023,bronze,'hammered',5)
    if(k){
      const [x,y,z]=point(u,.958,.474)
      d.ball(x,y,z,.075,.071,.061,bronze,'hammered',6)
      d.ball(x,y,z+.056,.049,.046,.04,tint(honey,1.807),'lamp',6)
    }
    if(i%4===0){
      const u=(i/80-.5)*Math.PI
      d.rod(point(u,.137,.15),point(u,.928,.157),.026,bronze,'hammered',5)
    }
  }
  for(const [r,z,w,c,k] of [
    [1.015,.691,.091,bronze],[1.015,.758,.022,honey,'diffuser'],[.984,.476,.047,straw],
    [.929,.433,.083,marine],[.929,.509,.019,sea,'diffuser'],[.91,.253,.042,straw]
  ])bend(d,path(r,z),w,c,k??'hammered',8)
  d.block(0,8.796,.771,21.913,.164,1.525,marine,'metal',.047)
  d.block(0,8.843,1.544,21.923,.084,.041,bronze,'hammered')
  d.block(0,8.871,1.571,21.92,.019,.026,honey,'diffuser')
}

// The central cabochon is a domed teardrop in a collar of chased brass.
// This is a continuous relief, without stacked sheets inside the lens.
function jewel(d,a,r,z,i){
  const w=i%2?.066:.074,h=i%2?.122:.143
  const lens=(t,k,v)=>{
    const u=cos(t),b=sin(t)
    return point(a+w*k*u*(1-.396*b),r+h*(k*b+.266*(1-k)),z+v)
  }
  const layers=[
    [1,-.143,0x424533],[.937,.022,bronze],[.887,.047,honey],[.816,.018,0xf6a348],
    [.78,.007,0x662948],[.737,.052,0x34a997],[.683,.112,ice],
    [.614,.131,0x2e98cf],[.476,.161,0x623e9b],[.421,.157,0x201335],
    [.269,.213,0x1b215e],[0,.252,0x081127]
  ]
  const n=20
  for(let m=1;m<layers.length;m++){
    const [r0,z0,c0]=layers[m-1],[r1,z1,c1]=layers[m]
    const k=m<4?'hammered':'nacre'
    for(let j=0;j<n;j++){
      const t=TAU*j/n,u=TAU*(j+1)/n
      const A=lens(t,r0,z0),B=lens(u,r0,z0),C=lens(u,r1,z1),D=lens(t,r1,z1)
      const strength=1.101+.473*sin(t-1.84)+.183*cos(t*10)
      const colours=[tint(c0,strength),tint(c0,strength*.93),tint(c1,strength*.79),tint(c1,strength*1.185)]
      patch(d,r1?[A,B,C,D]:[A,B,C],colours,k)
    }
  }
  const ref=lens(2.581,.293,.232)
  d.ball(...ref,.045,.043,.038,tint(milk,2.262),'lamp',7)
  d.ball(...lens(2.974,.201,.249),.018,.02,.018,ice,'diffuser',6)
}

// Fan each vein into the arch in its own radial frame. The lower-lying
// quills tuck behind alternate pairs of coverts, as in an open train.
function plume(d,i){
  const a=i*Math.PI/15,s=i<0?1:-1
  const low=i%2!==0
  const z=low?.511:.751
  const length=low?.779:.901
  const eye=length-.161
  const reach=t=>.077+(length-.077)*t
  const shape=(t,j,h=0)=>{
    const w=.111*Math.pow(Math.max(0,sin(Math.PI*t**1.543)),.553)
    const wave=sin(Math.PI*t)
    return point(a+s*.039*wave+j*w,reach(t),
      z+.123*wave-.167*Math.abs(j)*wave+h)
  }
  const jade=[0x1da294,0x168694,0x18817d,0x307b9a][(i+8)%4]
  const line=n=>Array.from({length:19},(_,q)=>shape(q/18,n,.016))
  for(const k of pair){
    for(let j=0;j<18;j++){
      const u=j/18,v=(j+1)/18
      const A=shape(u,0),B=shape(v,0),C=shape(v,k),D=shape(u,k)
      const colour=j<3?straw:j<7?0x176b7d:j<14?jade:low?0x7b5287:0x008b86
      const l=(1.019+.19*k)*(.833+.207*sin(j*.491+i))
      const colors=[tint(colour,l*1.246),tint(colour,l*1.664),tint(colour,l*.463),tint(colour,l*.32)]
      if(!j)patch(d,[A,B,C],colors,'nacre')
      else if(j===17)patch(d,[A,B,D],[colors[0],colors[1],colors[3]],'nacre')
      else patch(d,[A,B,C,D],colors,'nacre')
    }
    bend(d,line(k),.026,bronze,'hammered',5)
    for(let j=1;j<=12;j++){
      const t=.077+.0442*j
      const A=shape(t,0,.036),B=shape(t+.137,.67*k,.051),C=shape(t+.189,k,.022)
      const E=shape(t+.181,.7*k,.066),F=shape(t+.09,.264*k,.094)
      patch(d,[A,B,E,F],[0x193f49,0x0f3d43,j%2?sea:0x4298b6,tint(jade,1.372)],'nacre')
      patch(d,[B,C,E],[0x358693,0x1f6376,j%2?sea:honey],'nacre')
      if(j%3===0)d.chain([A,B,C],.013,j===9?honey:straw,'hammered',4)
    }
    const glow=Array.from({length:8},(_,q)=>shape(.163+.083*q,.884*k,.043))
    bend(d,glow,.013,low?0xffb35d:0x83d7c7,'diffuser',4)
  }
  const vein=line(0).slice(0,14)
  bend(d,vein,.034,bronze,'hammered',6)
  bend(d,vein.map(([x,y,z])=>[x,y,z+.032]),.013,honey,'diffuser',5)
  jewel(d,a+s*.018,eye,z+.241,i)
}

export function fan(d){
  archivolt(d)
  for(let i=-7;i<=7;i++)plume(d,i)
  // A fan of warm bronze between the bird and the longer tail feathers.
  for(const k of pair){
    for(let j=0;j<10;j++){
      const t=.477+j*.111
      const r=.186+.089*t+.051*sin(t*9)
      const A=point(k*t,.063,1.213),B=point(k*t,r,1.175),C=point(k*(t+.1),r-.032,1.187),D=point(k*(t+.04),r+.061,1.243)
      patch(d,[A,B,D,C],[0x603333,honey,straw,plum],'hammered')
      d.rod(A,D,.022,j%2?bronze:honey,j%2?'hammered':'diffuser',5)
    }
  }
}
