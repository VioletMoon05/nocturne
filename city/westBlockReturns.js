import { TAU, cos, sin } from './draft.js'
import { title } from './lithographs.js'
import { label } from './finishes.js'
import { copper, pine, midnight, gilt, ivory, ice, chrome,
  sides, arc, cut, oval, stamp, piping, stud, star, fin, cabochon } from './westBlockMetal.js'
import { patch } from './pigment.js'

export function cartouche(d,type,variant,x,y,w,h,base,trim){
  const lip=cut(x,y,w,h,.145)
  stamp(d,lip,.456,.303,base)
  piping(d,lip,.462,.034,gilt,'inlay')
  piping(d,cut(x,y+.069,w-.156,h-.138,.099),.481,.012,trim,'silkGlass')
  title(d,type,variant,x,y+.039,.488,w-.312,h-.078,0xffe8b1)
  for(const i of sides)for(const s of sides)
    stud(d,x+s*(.5*w-.153),y+.5*h+.252*h*i,.496,.023,ivory)
}

// Lily-of-the-valley lamps. The undulating skirt and yellow anther
// are visible under each flower from both ends of the pavement.
function bell(d,x,y,z,r){
  const pt=(a,k,h,w=0)=>[x+r*k*cos(a),y+r*(h+w*cos(5*a)),z+r*k*sin(a)]
  const rings=[[.179,1.803],[.65,1.408],[.853,.68],[.73,.381],[1,.115,.148]]
  const colors=[0x35826b,0xa497ae,0xf1c7cc,0xd999b0,0xffebb8]
  for(let i=0;i<15;i++){
    const a=TAU*i/15,b=TAU*(i+1)/15
    for(let j=0;j<4;j++){
      const q=t=>pt(t,...rings[j]),p=t=>pt(t,...rings[j+1])
      patch(d,[q(a),q(b),p(b),p(a)],[colors[j],colors[j],colors[j+1],colors[j+1]],'silkGlass')
      if(i%3===0)d.rod(q(a),p(a),r*.042,copper,'brass',4)
      if(j===3)d.rod(p(a),p(b),r*.057,ivory,'inlay',5)
    }
  }
  d.ball(x,y+.06*r,z,.318*r,.59*r,.318*r,0xffb654,'shade',8)
}

export function violetFront(d){
  cartouche(d,3,2,0,4.674,5.981,1.334,0x362139,0xf1cadb)
  for(const s of sides){
    for(const j of [0,1]){
      const x=(j===0?4.594:10.573)*s
      const branch=[[x-.824*s,4.743,.507],[x-.475*s,5.377,.543],[x+.085*s,5.996,.47],[x+.666*s,6.18,.437],[x+1.066*s,6.071,.477]]
      d.chain(branch,.041,gilt,'inlay',6)
      for(let k=0;k<3;k++){
        const [u,v,z]=branch[k+2],r=.235-.041*k
        d.rod([u,v,z],[u,v-.197,z+.129],.023,chrome,'inlay',5)
        bell(d,u,v-.197-1.791*r,z+.129,r)
      }
      for(let a=0;a<3;a++){
        const p=[x-s*.679,4.598,.442],q=[x+s*(.416-.473*a),4.796+.469*a,.463]
        const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2,.593]
        const left=[mid[0]+s*.158,mid[1]-.176,.463],right=[mid[0]-s*.124,mid[1]+.142,.486]
        for(const [l,h,c] of [[p,left,0x538e73],[left,q,0x75a781],[q,right,0x39655a],[right,p,0x214d47]])
          d.face([l,h,mid],c,'silkGlass')
      }
      d.rod([x-.687*s,4.651,.494],[x-.687*s,4.651,.089],.097,copper,'brass',6)
      d.rod([x+.664*s,6.166,.46],[x+.664*s,6.166,.081],.06,copper,'brass',6)
    }
    for(let i=0;i<3;i++){
      const x=s*(3.017+i*3.017),z=.316
      d.block(x,1.322,z,.073,1.704,.127,pine,'shell')
      for(const k of sides)d.rod([x,.932,.379],[x+k*.092,3.166,.379],.014,gilt,'inlay',4)
      d.rod([x,2.414,.389],[x,3.27,.389],.019,gilt,'inlay',5)
      d.ball(x,2.308,.369,.048,.117,.047,ivory,'silkGlass',7)
      for(const k of sides)fin(d,x+k*.065,2.912,.329,.12,.477,0x89bdb4)
    }
  }
}

function routes(d,x){
  const border=cut(x,.778,1.923,2.103,.173),y=2.066
  stamp(d,border,.221,.103,midnight)
  piping(d,border,.234,.03,chrome,'inlay')
  piping(d,cut(x,.871,1.748,1.911,.099),.253,.014,gilt,'inlay')
  const r=.537
  stamp(d,oval(x,y,r,r),.267,.038,0x113a55)
  arc(d,x,y,.274,r,r,.021,0,TAU,ivory,'silkGlass',32)
  for(const f of [.35,.69,.9])arc(d,x,y,.28+.011*f,r*f,r,.008,0,TAU,ice,'inlay',28)
  for(let j=-3;j<=3;j++){
    const h=r*.223*j
    d.panel(x,y+h,.296,Math.sqrt(r*r-h*h)*1.996,.009,chrome,'inlay')
  }
  for(const s of sides){
    const track=t=>[x-.729*s+.943*s*t,y-.164+.404*sin(Math.PI*t)-.228*t,.308]
    for(let i=0;i<14;i++)d.rod(track(i/14),track((i+.64)/14),.016,ivory,'silkGlass',4)
    for(const pt of [track(0),track(1)])d.ball(...pt,.043,.043,.034,0xe1432a,'silkGlass',6)
  }
  for(const [i,text] of ['LONDON','CHICAGO','TOKYO','PARIS'].entries())
    label(d,text,x+(i%2?-.421:.421),1.027+(i>>1)*.224,.282,.754,.158,0xffd578)
  d.panel(x,1.248,.273,1.415,.012,copper,'inlay')
  star(d,x,2.693,.29,.248,.152,ivory,8)
}

export function postOffice(d){
  cartouche(d,6,2,0,4.847,5.373,.989,0x141e32,ivory)
  routes(d,-10.557)
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=(3.017+i*3.017)*s
      d.block(x,.421,.272,.163,2.753,.116,midnight,'shell')
      for(const t of sides)d.block(x+t*.077,.422,.344,.025,2.742,.043,chrome,'inlay')
      for(let j=0;j<15;j++){
        const y=.547+j*.171
        d.face([[x-.061,y,.344],[x+.061,y+.055,.344],[x+.061,y+.152,.344],[x-.061,y+.097,.344]],
          j%2?0xab4934:0x31637e,'inlay')
      }
      cabochon(d,x,2.238,.356,.08,gilt)
    }
    for(const x of [s*4.517,s*10.559]){
      const seal=cut(x,4.855,1.983,1.083,.121)
      stamp(d,seal,.373,.214,0x254157)
      piping(d,seal,.389,.021,chrome,'inlay')
      for(const t of sides){
        d.rod([x,5.159,.441],[x+.91*t,5.83,.441],.031,gilt,'inlay',4)
        d.rod([x+.293*t,5.362,.43],[x+.872*t,4.941,.43],.022,chrome,'inlay',5)
      }
      cabochon(d,x,5.253,.453,.136,0xe04f3a)
    }
  }
}
