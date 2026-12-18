import { TAU, cos, sin } from './draft.js'
import { lamp } from './ornament.js'
import { trade } from './starSigns.js'

const sepia=0x542524,bronze=0xb26947,gilt=0xf5bf7e,cream=0xffdd9b,ink=0x0d1223
const accent=[0x77dcde,0x67eacb,0xff8243,0xf6c67c,0xf56b3b,0xf78864,0x93cbce,0xf8a660]
const sides=[-1,1]

function filigree(d,x,h,z,r,c){
  const p=(a,v,b=z)=>[x+v*cos(a),h+v*sin(a),b]
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    d.face([[x,h,z+.018],p(a-.309,r*.49),p(a,r)],j%2?c:gilt,'diffuser')
    d.face([[x,h,z+.018],p(a,r),p(a+.309,r*.49)],bronze,'metal')
  }
  d.ball(x,h,z+.025,.043,.043,.028,cream,'lamp',6)
}

// Small signs applied to the edge of the bay. Leave the full height of
// each case for the original stock and the reveal for the reflected street.
function nameplate(d,idx,x,y,w,side){
  d.block(x,y-.043,.197,w+.087,.372,.381,ink,'metal',.053)
  trade(d,idx,side>0?'right':'left',x,y,.401,w,.282)
  for(const s of sides){
    d.block(x+s*(w*.5+.041),y-.022,.335,.067,.333,.157,bronze,'metal',.014)
    d.ball(x+s*(w*.5+.041),y+.142,.406,.018,.018,.013,gilt,'lamp',6)
  }
}

function lightwell(d,idx,x,base){
  const warm=idx===5||idx===2
  d.block(x,base,.229,.277,2.141,.284,ink,'metal',.053)
  for(const s of sides){
    d.column(x+s*.096,base+.122,.359,.023,1.899,bronze,'metal',.023,6)
    d.panel(x+s*.096,base+.176,.386,.012,1.714,gilt,'diffuser')
  }
  for(const h of [.137,.406,1.647,1.92]){
    d.block(x,base+h,.317,.256,.062,.194,gilt,'metal',.024)
    d.block(x,base+h+.056,.338,.221,.027,.137,sepia,'metal')
  }
  const y=base+.517
  for(const s of sides){
    const tip=[x,s>0?y+1.083:y,.394],p=[x,y+.534,.423]
    for(const u of sides){
      const mid=[x+.072*u,y+.534,.38]
      d.face(s*u>0?[tip,p,mid]:[mid,p,tip],u===1?cream:warm?0xe07045:accent[idx],'lamp')
    }
  }
  for(const h of [.285,1.823])d.ball(x,base+h,.389,.043,.043,.032,accent[idx],'lamp',6)
}

export function casing(ctx,d,idx,side,base,lights=[]){
  for(let j=1;j<=3;j++){
    const x=side*(j+.5)*3.017
    // Brass apron centered on the window rather than on the wall bays.
    const high=base>.8, h=high?.202:.143
    d.block(x,base-h-.082,.291,2.477,h,.112,ink,'metal',.023)
    for(const y of [base-h-.081,base-.11]){
      d.panel(x,y,.362,2.447,.018,bronze,'metal')
      d.panel(x,y+.011,.369,1.781,.009,gilt,'diffuser')
    }
    for(const s of sides){
      const u=x+s*1.132
      d.panel(u,base-h-.056,.351,.038,h-.043,gilt,'metal')
    }
    if(j===2){
      d.block(x,base-.092,.191,2.485,.055,.412,bronze,'metal',.037)
      d.block(x,base-.079,.389,2.351,.017,.041,gilt,'metal')
    }
  }
  for(const u of lights)lightwell(d,idx,u*side*3.017,base+.161)
  for(const k of [1,3]) {
    const x=side*(k+.5)*3.017
    const y=idx===0?2.688:idx===1||idx===3||idx>=4?2.55:2.79
    nameplate(d,idx,x,y,idx===3&&k===3?1.163:.944,k-2)
  }
  if(idx===0||idx===2){
    // A rolled grille surrounds the wicket at the travel agent. It
    // sits above the existing liner, printed timetable and folio stands.
    const x=side*(idx===2?2.5:3.5)*3.017
    const z=.248,b=base+.089,top=2.684
    for(const s of sides){
      const u=x+s*.997
      for(let i=0;i<3;i++){
        const a=u-i*.093*s
        d.column(a,b,z,.015,top-b-i*.151,bronze,'metal',.016,5,0,false)
        d.column(a,b+.041,z,.033,.104,gilt,'metal',.026,5)
        d.column(a,top-.252-i*.151,z,.033,.067,gilt,'metal',.027,5)
      }
      d.rod([u,b+.652,z],[u-s*.297,b,z],.022,bronze,'metal',4)
      d.rod([u,top-.613,z],[u-s*.464,top,z],.022,gilt,'metal',4)
    }
    d.block(x,b-.037,.188,2.414,.063,.429,sepia,'metal',.039)
    d.panel(x,b-.028,.41,2.309,.024,gilt,'metal')
    d.at(x-side*.753,base+.106,.31,-side*.071,()=>{
      d.block(0,0,0,.683,.392,.033,bronze,'metal')
      trade(d,idx,'medal',0,.019,.023,.647,.356,0xffdab5)
    })
  }
  if(idx===1||idx===2||idx===0||idx===3){
    const col=idx===2?0xff9154:idx===3?0xffb978:0x87dcdb
    lamp(ctx,...d.world(side*7.542,3.076,.578),col,2.96,.174,4.263,.571)
  }
}

// Cut-back canopy projecting beyond the cloth blinds. Profiled in two
// courses, with a row of cabochons let into the front and a coffered soffit.
export function vault(ctx,d,idx,x,w,y,depth){
  const c=accent[idx],p=depth*.5
  d.at(x,y,0,0,()=>{
    const [wx,wy,wz]=d.world(0,-.107,p)
    const side=Math.abs(d.s)>.5
    ctx.nav.wall(wx,wy,wz,side?depth+.051:w+.084,.43,side?w+.084:depth+.051)
    d.block(0,0,p,w,.323,depth,ink,'metal',.274)
    for(const [h,col,t,k] of [[.017,bronze,.063,'metal'],[.085,c,.03,'lamp'],[.256,gilt,.043,'metal']]){
      d.block(0,h,p,w+.084,t,depth+.051,col,k,.275)
    }
    d.block(0,-.028,p,w-.268,.033,depth-.161,0x693529,'diffuser',.201)
    for(const s of sides){
      d.block(0,-.052,p+s*depth*.37,w-.592,.037,.056,bronze,'metal')
      const a=s*(w*.5-.309)
      const h=idx===2?1.759:.764
      d.rod([a,.301,depth-.372],[a,h,.215],.041,bronze,'metal',6)
      d.rod([a,.301+(h-.301)*.107,depth-.372-(depth-.587)*.107],
        [a,.301+(h-.301)*.314,depth-.372-(depth-.587)*.314],.067,gilt,'metal',7)
    }
    const bays=Math.max(3,Math.floor(w/1.26))
    for(let j=0;j<=bays;j++){
      const u=(w-.676)*(j/bays-.5)
      d.block(u,-.084,p,.067,.064,depth-.237,sepia,'metal')
      d.panel(u,.132,depth+.004,.066,.089,gilt,'metal')
      if(j===bays)continue
      const a=u+(w-.676)*.5/bays
      d.column(a,-.069,p,.271,.039,ink,'metal',.29,10)
      d.column(a,-.089,p,.221,.022,cream,'diffuser',.226,10)
      d.rod([a-.217,-.093,p],[a+.217,-.093,p],.014,sepia,'metal',4)
      d.rod([a,-.093,p-.218],[a,-.093,p+.218],.014,sepia,'metal',4)
      const n=idx===2?5:3
      for(let k=0;k<n;k++)d.ball(u+(w-.676)*(k+.5)/n/bays,.18,depth+.028,.036,.036,.026,k%2?cream:c,'lamp',6)
    }
  })
}

export function fascia(d,id,x,y,w,h,z){
  const c=accent[id]
  d.block(x,y-.049,z*.5,w+.181,h+.107,z,ink,'metal',.096)
  trade(d,id,'title',x,y,z+.011,w,h)
  for(const k of [0,1]) {
    d.block(x,y+(k?h:-.034),z-.077,w+.128,.039,.209,bronze,'metal',.034)
    d.panel(x,y+(k?h:-.032),z+.034,w-.158,.014,c,'diffuser')
  }
  const n=3
  for(const s of sides){
    const u=x+s*(w*.5+.262)
    for(let j=0;j<n;j++){
      const h0=(.923-j*.218)*h
      d.block(u+j*s*.127,y+(h-h0)*.5,z-.179,.128,h0,.286,j%2?gilt:bronze,'metal',.037)
    }
    filigree(d,u+s*.071,y+h*.5,z+.026,.159,c)
  }
}

export function badge(d,idx,x,y,z,w,h){
  d.block(x,y-.046,z*.5,w+.075,h+.083,z,ink,'metal',.051)
  trade(d,idx,'medal',x,y,z+.013,w,h)
  for(const s of sides){
    const u=x+s*(w*.5+.05)
    d.block(u,y-.038,z-.061,.068,h+.087,.137,bronze,'metal',.013)
    filigree(d,u,y+h*.5,z+.051,.108,accent[idx])
  }
}

export function counterweight(d,id,s) {
  // Suspension bracket at the actual 24 m cable pitch, clear of the two
  // trolley heads. The tension insulators share the wire's existing slope.
  const x=12*s,c=accent[id]
  const point=(t,y=0)=>[x,7.204-.964*t/7.71+y,t]
  d.block(x,5.637,.288,.342,2.696,.652,ink,'metal',.051)
  for(const y of [5.847,6.172,7.135,8.012]){
    d.block(x,y,.312,.407,.111,.719,bronze,'metal',.029)
    d.block(x,y+.014,.621,.341,.024,.139,gilt,'metal')
  }
  d.chain([[x,6.076,.557],point(1.86,-.009),[x,8.071,.534]],.042,gilt,'metal',6)
  d.chain([[x,6.082,.549],point(1.04,-.391),point(1.86,-.009)],.062,bronze,'metal',6)
  d.rod(point(.521),point(1.879),.081,ink,'metal',7)
  d.rod(point(1.84),point(2.864),.044,bronze,'metal',7)
  for(let j=0;j<5;j++){
    const t=1.938+j*.161
    d.rod(point(t),point(t+.078),.126,j%2?0x37615e:0x417477,'metal',9,.093)
    d.rod(point(t+.07),point(t+.087),.099,c,'diffuser',8,.084)
  }
  // Small side lantern identifies the frame in the oblique street view.
  d.rod([x,6.472,1.109],[x,6.038,1.109],.043,bronze,'metal',6)
  d.column(x,5.898,1.109,.265,.156,bronze,'metal',.104,8)
  d.column(x,5.55,1.109,.139,.343,cream,'diffuser',.216,8)
  d.column(x,5.421,1.109,.048,.126,bronze,'metal',.168,8)
  for(const u of sides){
    d.rod([x+.13*u,5.514,1.109],[x+.217*u,5.918,1.109],.022,sepia,'metal',4)
    d.rod([x,5.514,1.109+.13*u],[x,5.918,1.109+.217*u],.022,sepia,'metal',4)
  }
}
