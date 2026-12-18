import { TAU, sin, cos, tint } from './draft.js'
import { hoop, wheel } from './movement.js'
import { paint } from './lapidary.js'
import { brass, gilt, opal, aqua, night, jade, lapis } from './nacreFront.js'

const amber=0xff9f44,coral=0xe74d2d,carmine=0x6c1e36,ivory=0xffefbc,kelp=0x105763,mint=0x93ffe1
const mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t)
function curve(path,t){
  const j=Math.min(path.length-2,Math.max(0,Math.floor(t))),s=t-j
  const a=path[Math.max(j-1,0)],b=path[j],c=path[j+1],d=path[Math.min(j+2,path.length-1)]
  return b.map((v,i)=>v+.5*s*(c[i]-a[i]+s*(2*a[i]-5*v+4*c[i]-d[i]+s*(3*(v-c[i])+d[i]-a[i]))))
}
function wire(d,path,gauge=.024,hue=gilt,n=16){
  const points=Array.from({length:n+1},(_,j)=>curve(path,(path.length-1)*j/n))
  d.chain(points,gauge,hue,'shade',5)
}

// Enamel fins are pleated on tapering rays. The edge twists in depth as
// it returns to the body, so that it still has shape from underneath.
function fan(d,origin,control,rim,hues,fold=.077){
  const n=(rim.length-1)*3
  const point=(i,v)=>{
    const tip=curve(rim,i/3)
    const guide=mix(control[0],control[1],i/n)
    const p=mix(mix(origin,guide,v),mix(guide,tip,v),v)
    p[2]+=v*(i%2?fold:0)
    return p
  }
  for(let j=0;j<4;j++){
    const a=j/4,b=(j+1)/4
    for(let i=0;i<n;i++){
      const f=(k,l)=>tint(hues[l],(.68+.32*sin(.94+k*1.716))*(i%2?.75:1.19))
      paint(d,[point(i,a),point(i,b),point(i+1,b),point(i+1,a)],
        [f(i,j),f(i,j+1),f(i+1,j+1),f(i+1,j)])
      if(i%2===0)d.rod(point(i,a),point(i,b),.023,gilt,'shade',4,.014)
      if(j===3)d.rod(point(i,1),point(i+1,1),.031,opal,'shade',4)
    }
  }
}

// The spine turns twice, bowing out towards the pavement at the shoulder.
// Each section carries its own height, width and cant. Both faces of a
// copper scale share the same swept ellipse as its neighbours.
const spine=[
  [-6.483,11.301,2.996,.093,.119,-.863],[-6.264,11.209,3.011,.386,.392,-.733],
  [-5.684,10.791,3.029,.839,.666,-.613],[-4.979,10.224,3.017,1.353,.843,-.527],
  [-4.013,9.736,2.881,1.571,.951,-.418],[-2.937,9.404,2.741,1.772,.947,-.227],
  [-1.777,9.309,2.551,1.796,.912,.024],[-.467,9.493,2.362,1.614,.881,.221],
  [.781,9.879,2.323,1.278,.739,.401],[1.974,10.47,2.443,.93,.561,.477],
  [2.968,11.111,2.558,.609,.424,.418],[3.941,11.491,2.723,.379,.258,.303],
  [4.413,11.656,2.778,.173,.171,.143]
]
function at(t,u,f=1){
  const [x,y,z,h,r,q]=curve(spine,t)
  const a=cos(u)*h*f
  return [x-a*sin(q),y+a*cos(q),z+r*f*sin(u)]
}

function leviathan(d){
  const tail=[kelp,0x127a7e,0x2eb8a3,mint,ivory]
  const dorsal=[carmine,coral,amber,gilt,ivory]
  fan(d,at(10.6,1),[[6.005,13.58,2.213],[5.93,10.96,2.36]],[
    [5.517,13.682,2.018],[6.217,14.476,2.111],[7.663,15.176,2.228],[9.546,15.464,2.637],
    [8.782,14.794,2.284],[8.091,13.576,2.458],[7.217,12.928,2.994],[5.883,12.163,3.48]
  ],tail,.162)
  fan(d,at(10.6,2),[[5.52,12.301,2.761],[5.69,9.627,3.002]],[
    [5.883,12.163,3.48],[7.448,12.041,3.436],[8.717,11.123,3.592],
    [9.831,10.685,3.366],[8.644,10.311,3.028],[7.117,10.346,2.757],
    [6.109,10.827,2.411],[5.217,10.809,2.312]
  ],tail)
  fan(d,at(4.4,.19),[[-3.12,12.113,2.343],[.73,10.969,2.071]],[
    [-2.933,12.291,2.406],[-1.584,12.69,2.186],[.367,12.37,2.106],[1.334,12.408,2.236],
    [2.478,12.978,2.489],[2.181,12.051,2.467],[1.143,11.436,2.361],[.241,10.798,2.314]
  ],dorsal)
  fan(d,at(7.84,3.1),[[1.133,8.878,2.563],[2.193,9.177,2.427]],[
    [1.417,7.892,2.532],[2.42,7.663,2.801],[3.371,7.69,2.944],
    [3.978,7.906,2.996],[3.251,8.339,2.73],[2.748,9.427,2.46],[2.346,10.186,2.387]
  ],dorsal)
  for(let k=0;k<18;k++){
    const a=k*TAU/18,b=(k+1)*TAU/18
    for(let i=0;i<24;i++){
      const t=i*.5,q=t+.5
      const bright=cos(a)<-.42
      const color=bright?0xffb965:i<7?0xfe5824:i>17?0xbb332c:0x99322f
      const factor=.42+.361*Math.max(0,sin(a))+.18*cos(a)
      const low=tint(color,factor),high=tint(color,factor*1.29)
      paint(d,[at(t,a),at(q,a),at(q,b),at(t,b)],[low,high,high,low])
    }
  }
  // Overlapping shield-shaped scales, each folded into five facets.
  for(let j=0;j<9;j++)for(let k=0;k<13;k++){
    const t=3.846+k*.553+(j%2?.269:0),u=.221+j*.343
    const pressure=.517+.418*sin(u)+.071*cos(k*1.291+j)
    const c=j>5?0xffc86e:j<2?0xff5e2e:sin(j+.638*k)<-.46?0xfca269:coral
    const a=at(t-.21,u,1.051),b=at(t+.196,u-.197,1.074),f=at(t+.196,u+.197,1.074)
    const h=at(t+.437,u-.158,1.071),l=at(t+.437,u+.158,1.071)
    const tail=at(t+.692,u,1.047),mid=at(t+.317,u,1.113)
    const tips=[a,b,h,tail,l,f,a],palette=[carmine,c,c,gilt,c,c,carmine]
    for(let n=0;n<6;n++)paint(d,[tips[n],tips[n+1],mid],
      [tint(palette[n],pressure*.661),tint(palette[n+1],pressure*.917),tint(c,pressure*1.184)])
    d.chain([h,tail,l],.017,j%3?amber:ivory,'shade',3)
  }
  for(const u of [.071,3.069]){
    const path=Array.from({length:25},(_,i)=>at(i*.481,u,1.027))
    d.chain(path,.043,u<2?gilt:ivory,'shade',5)
  }
  const gill=Array.from({length:14},(_,i)=>at(3.376+.397*sin(i*.273),.331+i*.186,1.133))
  d.chain(gill,.099,carmine,'metal',7)
  d.chain(gill.map(([x,y,z])=>[x-.068,y,z+.012]),.053,gilt,'shade',5)
  for(const [u,r,dy,depth,c] of [[0,.411,0,.086,carmine],[0,.332,.017,.117,amber],
    [-.041,.242,.031,.152,night],[-.111,.081,.126,.233,ivory]]){
    d.ball(-5.393+u,10.931+dy,3.687+depth,r,r,.109,c,'shade',16)
  }
  d.ball(-6.439,11.338,2.997,.192,.106,.227,gilt,'metal',9)
  wire(d,[[-5.595,10.118,3.52],[-6.344,10.889,3.3],[-6.696,11.229,3.171],[-6.541,11.388,3.036]],.036,opal)
  wire(d,[[-6.427,11.18,3.229],[-7.43,11.066,3.045],[-8.126,10.55,2.739],[-8.147,9.914,2.589],[-7.717,9.802,2.667],[-7.769,10.134,2.678]],.026,amber)
  wire(d,[[-6.326,11.247,2.823],[-6.941,11.351,2.472],[-7.83,11.334,2.322],[-8.804,11.046,2.269]],.026,opal)
  fan(d,[-3.277,9.274,3.784],[[-2.883,9.107,4],[-2.398,8.812,4.145]],[
    [-2.359,9.438,3.85],[-1.14,9.679,3.869],[.072,9.566,3.792],[1.333,9.822,3.601],
    [.676,8.95,3.783],[-.118,8.523,3.966],[-1.137,8.202,4.176],[-2.326,8.366,4.277],[-3.073,8.685,4.128]
  ],tail,.111)
  d.ball(-3.191,9.212,3.872,.222,.221,.138,amber,'shade',11)
}

function moon(d){
  const x=-2.876,y=11.979,z=1.611,r=4.183
  wheel(d,x,y,z,r,.538,kelp,'metal',72)
  for(const [scale,dz,col,w] of [[1,.017,gilt,.065],[.953,.023,brass,.117],[.898,.025,opal,.028],[.846,.031,mint,.022]]){
    hoop(d,x,y,z+dz,scale*r,w,col,'shade',72)
  }
  for(let j=0;j<72;j++){
    const p=(k,radius,dz)=>[x+r*radius*cos(TAU*k/72),y+r*radius*sin(TAU*k/72),z+dz]
    const dark=j%2?0x196272:0x145462
    paint(d,[p(j,.001,.027),p(j,.684,.022),p(j+1,.684,.022),p(j+1,.001,.027)],
      [aqua,aqua,dark,jade])
    paint(d,[p(j,.685,.023),p(j,.907,.019),p(j+1,.907,.019),p(j+1,.685,.023)],
      [aqua,dark,lapis,kelp])
    d.rod(p(j,.692,.046),p(j,.88,.052),.013,brass,'metal',4)
    if(!(j%2))d.ball(...p(j,.939,.094),.069,.069,.083,j%4?aqua:ivory,'lamp',6)
    if(!(j%6))d.rod(p(j,.957,.011),p(j,1.11,.058),.083,brass,'metal',6,.006)
  }
}

// A repoussé swimmer above the five glazed bays, staying close to its
// brackets and casting a gilded silhouette over the Nacre nameplate.
export function highTide(ctx,d){
  d.at(-13,0,0,-Math.PI/2,()=>{
    for(const x of [-7.086,-2.362,2.362,7.086]){
      d.block(x,6.544,.277,.578,x<0?8.512:5.823,1.421,night,'metal',.121)
      for(const y of [7.156,9.943])d.rod([x,y,.64],[x,8.523,2.252],.113,brass,'metal',6)
    }
    d.block(0,7.158,1.688,18.402,.318,1.393,kelp,'metal',.093)
    for(const s of [-1,1]){
      d.rod([s*8.169,7.427,1.248],[s*7.981,11.413,1.619],.074,brass,'metal',6)
      for(let j=0;j<5;j++){
        const v=7.16+j*.132
        wire(d,[[s*.057,v,2.436],[s*3.773,v+.31-.078*j,2.41],[s*5.241,v+.561,2.372],
          [s*6.91,v+.436,2.416],[s*8.479,v+.883,2.348],[s*(10.9-.707*j),v+2.49-.338*j,2.065]],
          j===0?.083:.039,j%2?kelp:j===0?gilt:aqua)
      }
    }
    moon(d)
    leviathan(d)
    for(let i=0;i<16;i++){
      const x=i<7?-7.591+1.479*cos(i*2.346):3.199+1.891*sin(i*2.678)
      const y=i<7?11.957+i*.601:12.43+.291*(i-7)
      const z=2.39+.292*sin(i)
      const r=.044+.098*(1+sin(i*3.66))
      hoop(d,x,y,z,r,.016,aqua,'shade',15)
      d.ball(x-.483*r,y+.48*r,z,.342*r,r*.277,r*.304,opal,'shade',6)
    }
    ctx.glow(...d.world(-3.821,11.733,3.796),0xff4923,10.73,.117,'plate')
    ctx.glow(...d.world(4,12.892,3.744),0x26edcc,8.429,.127,'plate')
    const args=[...d.world(0,6.741,2.02),4.043,10.23,21.479]
    ctx.nav.wall(...args)
    ctx.nav.air(...args)
    ctx.nav.tower(...args,.93)
  })
}
