import { TAU, sin, cos } from './draft.js'
import { patch } from './pigment.js'
import { gilt, antique, copper, ivory, midnight, jet, stamp, cabochon, oval, stud } from './westBlockMetal.js'

// The outer and inner contours are independent splines. A narrower ridge
// along the lit edge turns through the breast, throat and head in one piece.
function curve([a,b,c,d],t) {
  const u=1-t,k=u*u*u,l=3*u*u*t,m=3*u*t*t,n=t*t*t
  return [k*a[0]+l*b[0]+m*c[0]+n*d[0],k*a[1]+l*b[1]+m*c[1]+n*d[1]]
}

const pearl=[0x6a626f,0xffd7a8,0xfff1ce,0x778e9e,0x365974]
const tips=[0x322c42,0x61a2b0,0xf3f5d9,0xffd491,0x784352]
const feathers=[0x283448,0xffb370,0xfff0ba,0xa69487,0x475e74]
const pale=[0x4a5a64,0xa9dacf,0xfff6de,0xd99a66,0x793935]
function carve(d,a,b,z,depth,kit,n=10,edge=.029,capStart=true,capEnd=true){
  const section=t=>{
    const p=curve(a,t),q=curve(b,t)
    const pt=(v,r)=>[p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v,z+r*depth]
    return [pt(0,0),pt(.099,.48),pt(.274,.88),pt(.661,1),pt(1,.038)]
  }
  const start=section(0)
  let lo=start
  for(let i=1;i<=n;i++){
    const hi=section(i/n)
    for(let k=0;k<4;k++){
      const j=k+1
      patch(d,[lo[k],hi[k],hi[j],lo[j]],[kit[k],kit[k],kit[j],kit[j]],'silkGlass')
    }
    for(const k of [0,4]){
      const foot=p=>[p[0],p[1],z-.26]
      d.face([lo[k],hi[k],foot(hi[k]),foot(lo[k])],k?antique:copper,'brass')
      d.rod(lo[k],hi[k],k?edge*.61:edge,k?copper:ivory,'inlay',4)
    }
    lo=hi
  }
  if(capStart)d.face(start,copper,'inlay')
  if(capEnd)d.face(lo,copper,'inlay')
}

// Hammered feather ends overlap like the laths of a folding fan. The
// asymmetric stance is visible even when seen end-on from Crown Street.
function plumage(d){
  const blades=[
    [[[-.691,2.081],[.174,2.848],[.39,4.805],[1.312,5.516]],[[-.178,1.904],[1.651,2.963],[.928,4.199],[1.312,5.516]]],
    [[[-.631,2.228],[.813,3.186],[1.311,4.814],[2.432,5.311]],[[-.18,1.9],[1.58,2.891],[2.292,4.406],[2.432,5.311]]],
    [[[-.549,2.222],[.88,2.882],[2.425,4.581],[3.502,4.801]],[[-.104,1.682],[1.774,2.474],[3.048,3.742],[3.502,4.801]]],
    [[[-.497,2.121],[.641,2.781],[2.786,3.881],[3.862,3.725]],[[.049,1.723],[1.783,1.961],[3.264,2.978],[3.862,3.725]]],
    [[[-.451,2.009],[1.188,2.816],[2.647,2.831],[3.677,2.663]],[[.126,1.451],[1.782,1.471],[3.116,1.987],[3.677,2.663]]],
    [[[-.374,1.816],[.189,2.184],[2.256,2.051],[3.225,1.974]],[[.021,1.225],[1.684,1.226],[2.536,1.391],[3.225,1.974]]]
  ]
  for(let i=0;i<blades.length;i++)
    carve(d,...blades[i],1.345+i*.121,.179,i%2?feathers:tips,11,.038)
  carve(d,[[-.361,1.964],[.31,2.884],[1.267,3.48],[2.204,3.608]],
    [[.111,1.451],[1.156,1.961],[1.918,2.537],[2.204,3.608]],1.937,.212,pale,12)
  carve(d,[[-.37,1.878],[.408,2.388],[1.619,2.619],[2.5,2.664]],
    [[.211,1.441],[1.241,1.716],[1.967,2.19],[2.5,2.664]],2.11,.144,tips,12)
  carve(d,[[-.411,1.75],[.379,2.107],[1.24,1.993],[1.873,1.987]],
    [[.06,1.196],[.828,1.171],[1.622,1.685],[1.873,1.987]],2.21,.137,pearl,9)
}

export function swan(d){
  const z=1.814,depth=.431
  stamp(d,oval(.069,2.142,1.723,.879,24),1.332,.832,midnight)
  plumage(d)
  const low=[[-.027,1.159],[-2.548,1.412],[-2.648,2.578],[-1.673,4.087]]
  const high=[[.948,1.361],[.622,2.372],[-1.769,2.553],[-1.089,3.846]]
  carve(d,low,high,z,depth,pearl,19,.054,true,false)
  carve(d,[low[3],[-1.125,4.983],[-1.574,5.348],[-2.113,5.086]],
    [high[3],[-.279,5.467],[-1.159,6.469],[-2.244,5.824]],z,depth,pearl,17,.054,false,false)
  carve(d,[[-2.113,5.086],[-2.18,5.083],[-2.31,5.031],[-2.422,5.034]],
    [[-2.244,5.824],[-2.382,5.753],[-2.543,5.506],[-2.564,5.32]],z,depth,pearl,7,.048,false,true)
  // The tiny black mask and the long, dipped bill keep the head
  // legible against the warm glass even from the next intersection.
  const bill=(u,t)=>{
    const v=1-u
    const x=-2.424-.883*u+.078*u*u,y=5.192-.443*u-.267*u*u
    const r=.028+.157*v**.682
    return [x-.51*r*cos(t),y+.87*r*cos(t),2.014+(.037+.174*v**.519)*sin(t)]
  }
  for(let j=0;j<6;j++){
    const u=j/6,v=(j+1)/6
    for(let i=0;i<10;i++){
      const a=TAU*i/10,b=TAU*(i+1)/10
      const c=j===5?0x552831:i===0||i===9?0xffb145:i<3||i>6?0xe67331:0xa63922
      d.face([bill(u,a),bill(v,a),bill(v,b),bill(u,b)],c,'silkGlass')
    }
    d.rod(bill(u,0),bill(v,0),.019,gilt,'inlay',5)
  }
  d.ball(-3.229,4.482,2.014,.038,.039,.04,jet,'shell',6)
  stamp(d,[[-2.433,5.028],[-2.104,5.286],[-1.805,5.596],[-2.604,5.351]],2.278,.127,jet)
  stamp(d,oval(-2.097,5.483,.142,.121,12),2.294,.118,jet)
  stud(d,-2.093,5.49,2.301,.087,ivory)
  stud(d,-2.131,5.472,2.317,.043,jet)
  for(let i=0;i<9;i++){
    const x=-1.379+.089*i,y=4.604-.154*Math.sin(i*Math.PI/8)+.11*i/8
    d.ball(x,y,2.284,.048,.048,.032,ivory,'silkGlass',6)
  }
  cabochon(d,-1.051,4.313,2.298,.119,0xff874a)
  d.ball(-1.051,4.083,2.325,.078,.144,.061,ivory,'silkGlass',8)
}
