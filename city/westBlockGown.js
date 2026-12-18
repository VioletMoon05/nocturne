import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { ivory, gilt, antique, copper, sides, star, stud } from './westBlockMetal.js'

const carmine=0xa61435,ruby=0xf23242,heart=0x68182d,rose=0xff7380
const mirror=0x7bdcdc,champagne=0xffe6be

// A muslin-and-wood dress form with the threaded cap and neck button
// of a working pattern room. A true oval neck keeps the pearls off the silk.
function dummy(d){
  const levels=[[4.259,.694,.463],[5.472,1.064,.774],[5.836,1.057,.659],
    [6.181,1.263,.498],[6.349,1.295,.438],[6.662,.444,.393],[7.077,.396,.369]]
  for(let i=1;i<levels.length;i++){
    const p=(j,t)=>{
      const [y,w,v]=levels[j]
      return [w*sin(t),y,v*cos(t)]
    }
    for(let j=0;j<24;j++){
      const a=TAU*j/24,b=a+TAU/24
      const edge=t=>tint(0xffcd87,.449+.511*cos(t)**2)
      const c=i===4?ivory:edge(a)
      patch(d,[p(i-1,a),p(i-1,b),p(i,b),p(i,a)],[edge(a),edge(b),edge(b),c],'silkGlass')
      if(j%6===0)d.rod(p(i-1,a),p(i,a),.016,copper,'inlay',5)
    }
  }
  for(const [y,r,h,t,c] of [[6.994,.441,.13,.43,copper],[7.096,.469,.081,.418,gilt],
    [7.153,.358,.214,.184,antique],[7.341,.207,.179,.274,gilt],[7.443,.251,.187,.136,copper]])
    d.column(0,y,0,r,h,c,'inlay',t,16)
  d.ball(0,7.687,0,.149,.162,.149,ivory,'shade',8)
  // Pearls are graduated from the clasp. A double string follows the
  // surface over the chest before breaking into a single aquamarine drop.
  for(let j=0;j<2;j++){
    const y=6.432+.179*j
    for(let i=0;i<28;i++){
      const t=i*TAU/28
      const r=.069+.027*cos(t)
      d.ball(.622*sin(t),y-.393*cos(t),.028+.74*cos(t),r,r,r,j?champagne:ivory,'shade',6)
    }
  }
  d.ball(0,5.831,.891,.173,.231,.114,mirror,'silkGlass',8)
  d.bezel(0,5.827,.861,.198,.029,gilt,'inlay',14)
}

function bodice(d){
  // A scalloped low front, high back and two crossing bias cuts.
  const r=(u,t)=>{
    const swell=.367*sin(t*1.971)
    const r=.693+.194*t+swell
    const detail=.035*sin(13*u+3.141*t)*sin(Math.PI*t)
    const cleavage=Math.max(0,cos(u))**8
    const h=1.422+.114*sin(u)+.238*cos(2*u)-.615*cleavage
    return [(r+detail)*sin(u),4.284+h*t,(.491+.394*t+.098*sin(2.418*t)+detail)*cos(u)]
  }
  for(let i=0;i<36;i++){
    const u=i*TAU/36,v=u+TAU/36
    for(let k=0;k<5;k++){
      const p=k/5,q=p+.2
      const c=(a,t)=>tint(t>.63?ruby:carmine,.69+.27*cos(13*a+3.141*t)+.126*sin(2*a))
      patch(d,[r(u,p),r(v,p),r(v,q),r(u,q)],[c(u,p),c(v,p),c(v,q),c(u,q)],'silkGlass')
    }
    d.rod(r(u,1),r(v,1),.046,gilt,'inlay',5)
  }
  for(const s of sides){
    // Two folded shoulder ribbons continue down under the belt.
    const curve=[[.03,4.299,.547],[.367,4.681,.788],[.687,5.171,.971],
      [.857,5.619,.889],[.979,6.067,.578],[1.024,6.487,.087],[.92,6.279,-.412],
      [.801,5.677,-.726],[.347,4.427,-.633]]
    const pt=([x,y,z],h=0,w=0)=>[s*(x+w),y,z+h]
    for(let i=1;i<curve.length;i++){
      const a=curve[i-1],b=curve[i]
      for(const v of sides){
        patch(d,[pt(a,.017,.204*v),pt(a,.099),pt(b,.099),pt(b,.017,.204*v)],
          [heart,rose,ruby,v<0?carmine:heart],'silkGlass')
        d.rod(pt(a,.025,.204*v),pt(b,.025,.204*v),.031,v<0?ivory:gilt,'inlay',5)
      }
    }
  }
  d.column(0,4.291,0,.832,.213,gilt,'inlay',.817,24)
  d.column(0,4.336,0,.848,.117,copper,'inlay',.838,24)
  star(d,0,4.401,.881,.619,.389,ivory,8)
  d.ball(0,4.415,.963,.179,.182,.127,mirror,'silkGlass',9)
  for(const x of [-.205,.205])stud(d,x,4.416,.993,.043,ivory)
}

// Bias-cut satin. The train rises on one hip and fans to the left. The
// flutes wind across the cloth and become shallower toward the waist.
function train(d){
  const n=112,rows=9
  const p=(u,t,b=0)=>{
    const angle=u+.463*t+.082*sin(2.679*t+u)
    const r=(1-t)**1.377
    const fold=.119*r*cos(14*u)+.066*r*cos(7*u)
    const w=.712+3.473*r+.322*sin(Math.PI*t)
    const h=.249*(1-t)*sin(3*u)+.076*r*cos(14*u)+.237*r*sin(u+.44)-.405*r*cos(u)
    return [
      (w+fold*1.737+b)*sin(angle)-.92*r,
      .568+3.785*t+h,
      (.524+1.081*r+.228*sin(Math.PI*t)+fold+b)*cos(angle)
    ]
  }
  const col=(i,t)=>{
    const a=i*TAU/n
    const b=((.647+.477*cos(a*14+.617+t)+.061*sin(a*7+2.236)))*(1.13-.352*t)
    return tint(i%8===0?0xff3353:i%8===3?0xae1136:0xd61631,b)
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=a+TAU/n
    for(let k=0;k<rows;k++){
      const p1=k/rows,p2=p1+1/rows
      patch(d,[p(a,p1),p(b,p1),p(b,p2),p(a,p2)],[col(i,p1),col(i+1,p1),col(i+1,p2),col(i,p2)],'silkGlass')
      if(i%8===0)d.rod(p(a,p1,.023),p(a,p2,.023),.016,k>7?copper:gilt,'inlay',4)
    }
    for(const t of [0,.047,.094]){
      const C=t===0?ivory:t===.047?gilt:copper
      d.rod(p(a,t,.036),p(b,t,.036),t===0?.047:.026,C,'inlay',5)
    }
    const lower=q=>[p(q,0),p(q,.008,-.088),p(q,.227,-.131)]
    const [l,b1,c]=lower(a),[m,v,w]=lower(b)
    d.face([l,m,v,b1],heart,'inlay')
    patch(d,[b1,v,w,c],[0x80132a,0x701729,0x321029,0x26162b],'silkGlass')
    d.rod(c,w,.031,gilt,'inlay',4)
    if(i%4===0)d.rod(b1,c,.012,copper,'inlay',4)
    if(i%8===0){
      const q=p(a,.144,.061)
      if(q[2]<0)continue
      d.ball(...q,.066,.094,.059,ivory,'shade',6)
      star(d,q[0],q[1],q[2]+.06,.121,.257,ivory)
    }
  }
}

export function gown(d){
  dummy(d)
  train(d)
  bodice(d)
}
