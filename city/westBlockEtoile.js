import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { smallprint } from './lithographs.js'
import { label } from './finishes.js'
import { gilt, ivory, antique, copper, chrome, midnight, sides, stamp, piping,
  star, cut, stud, fold } from './westBlockMetal.js'
import { stone, mount, setting } from './westBlockBijoux.js'

const peacock=0x106077,coral=0xe35657,pearl=0xffe4be,ice=0x7bd8e6,tea=0xb76342

// The necklace is a scale model of this comet. The outer edge is built as
// short hinged links to follow the two bends under the Crystal Palace sign.
function comet(d){
  const x=.031,y=7.694,z=2.593
  const path=(t,j,h=0,r=0)=>{
    const s=t*t*(3-2*t),k=sin(t*Math.PI)
    return [x-.767-t*(9.785+.364*j),y-.273+.232*j+(1.064+j*.111)*s-.517*k+h,
      z-.087-j*.066-1.319*t+.201*k+r]
  }
  for(let j=0;j<4;j++){
    const hue=[0xe68a63,0xd4546c,0x468eb8,0x85e8df][j]
    for(let i=0;i<30;i++){
      const a=i/30,b=(i+1)/30
      const lo=t=>path(t,j,0),hi=t=>path(t,j,.169-.112*t)
      const mid=t=>path(t,j,.077-.054*t,.132)
      fold(d,[lo(a),lo(b)],[hi(a),hi(b)],[mid(a),mid(b)],
        [tint(hue,.443),tint(hue,.78),hue,tint(hue,1.525)],'silkGlass')
      d.rod(hi(a),hi(b),.021,j%2?ivory:chrome,'inlay',4)
      if((i+2*j)%9===3)d.rod(lo(a),[lo(a)[0],lo(a)[1],.073],.038,antique,'brass',5)
    }
    const p=path(1,j,.032,.094)
    star(d,...p,.197,.31,j%2?ice:ivory)
  }
  // A fully modelled star, with rear faces where the raised claws lift
  // off the old wrought-iron gallery. The balcony and laylight stay clear.
  const ring=(a,r,h)=>[x+r*cos(a),y+1.249*r*sin(a),z+h]
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    const len=i%2?.938:i%4?1.294:i===4?1.964:i===12?1.096:1.912
    const A=ring(a-.181,.574,0),B=ring(a+.181,.574,0),C=ring(a,len,.168)
    const toe=ring(a,.711,.371)
    const c=i%4===0?ivory:i%2?0xadc2c2:ice
    patch(d,[A,C,toe],[0x1f3557,c,chrome],'silkGlass')
    patch(d,[B,C,toe],[c,tint(c,.626),c],'silkGlass')
    const tip=[C[0],C[1],C[2]-.351]
    d.face([A,C,tip],copper,'inlay')
    d.face([B,C,tip],antique,'brass')
    d.rod(toe,C,.024,gilt,'inlay',6)
    if(i%2===0)d.ball(...C,.056,.087,.053,pearl,'shade',7)
  }
  for(const q of [y-.38,y+.476])d.rod([x,q,.067],[x,q,z+.013],.161,copper,'brass',9)
  stone(d,x,y,z+.442,.585,.637,.337)
  const gate=t=>[x+1.206+t*7.889,y-.559+.847*t+.193*cos(t*TAU),z-.296-1.493*t]
  for(let j=0;j<23;j++){
    const a=j/23,b=(j+1)/23
    const p=gate(a)
    d.rod(p,gate(b),.039,gilt,'inlay',6)
    d.ball(...p,.102,.107,.106,j%2?pearl:ice,'silkGlass',6)
    if(j%7===5){
      d.rod(p,[p[0],p[1],.086],.053,antique,'brass',5)
      d.rod(p,[p[0],p[1]-.327,p[2]],.023,copper,'inlay',5)
      stone(d,p[0],p[1]-.463,p[2],.164,.236,.139)
    }
  }
}

// Inlaid combs pick up the old pier lights. Gem settings stay within
// the plinth line so shoulder cameras remain clear of the windows.
function frontage(d){
  const board=cut(0,4.659,6.864,1.479,.285)
  stamp(d,board,.843,.77,0x221426)
  piping(d,board,.881,.061,chrome,'inlay')
  piping(d,cut(0,4.752,6.708,1.291,.183),.926,.016,ivory,'shade')
  label(d,'ÉTOILE',0,4.691,.938,6.191,1.417,pearl)
  for(const s of sides){
    const u=s*7.549,plaque=cut(u,4.843,2.362,.866,.271)
    stamp(d,plaque,.483,.341,midnight)
    piping(d,plaque,.514,.036,tea,'inlay')
    smallprint(d,0,s>0?2:1,u,4.867,.524,2.239,.866,ivory)
    for(let j=0;j<3;j++){
      const x=s*(3.017+j*3.017)
      for(const k of sides){
        const p=[x+k*.093,.445,.362],q=[x+k*.051,2.686,.371]
        d.rod(p,q,.022,j%2?chrome:gilt,'inlay',5)
      }
      for(const y of [.695,1.194,1.682,2.291]){
        const a=[x,y-.254,.377],b=[x,y+.254,.377]
        for(const side of sides)d.chain([a,[x+side*.078,y,.382],b],.009,gilt,'inlay',4)
        stud(d,x,y,.407,.032,j%2?pearl:ice)
      }
    }
    for(const x of [4.793*s,10.541*s]){
      const y=5.336
      for(const t of sides)for(let i=0;i<=2;i++){
        const a=[x+t*.143,y,.55],b=[x+t*(.903-i*.149),y+.34*(i-1),.49]
        const k=[x+t*.387,y+.212*(i-1),.61]
        patch(d,[a,b,[k[0],k[1]+.093,k[2]]],[peacock,chrome,ice],'silkGlass')
        patch(d,[a,b,[k[0],k[1]-.093,k[2]]],[copper,pearl,coral],'silkGlass')
      }
      d.rod([x,y,.146],[x,y,.617],.076,copper,'brass',6)
      star(d,x,y,.633,.364,.694,ivory,8)
      stone(d,x,y,.717,.147,.241,.144)
    }
    for(let i=0;i<3;i++){
      const w=8.429-.193*i
      d.block(s*7.568,6.118+.083*i,.414,w,.063,.457,i===1?peacock:copper,'inlay',.033)
      d.panel(s*7.568,6.126+.083*i,.661,w-.19,.027,i===1?ice:pearl,'silkGlass')
    }
  }
}
export function etoile(d){
  frontage(d)
  comet(d)
  mount(d)
  d.at(-10.551,.81,0,0,()=>setting(d))
}
