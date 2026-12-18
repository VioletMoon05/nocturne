import { TAU, cos, sin } from './draft.js'
import { patch } from './pigment.js'
import { copper, gilt, antique, ivory, jet, sides, oval, arc, star, stamp, cut, piping } from './westBlockMetal.js'

const celadon=0x68ccc4,lapis=0x174765,navy=0x10213b,rust=0x762131

// A marbled inkstand and an overlapping split quill in the folded
// corner of the north window. The glove of each vane has its own barb.
export function quill(d){
  const back=cut(0,0,1.837,1.818,.14)
  stamp(d,back,.183,.11,navy,'inlay')
  piping(d,back,.196,.022,copper,'inlay')
  piping(d,cut(0,.073,1.701,1.684,.128),.208,.012,gilt,'inlay')
  for(const [x,y,r] of [[-.432,1.474,.129],[-.682,.917,.071],[.54,.632,.122],[.371,.881,.069]])
    star(d,x,y,.224,r,r*1.44,x>0?celadon:ivory,4)
  const ink=-.302
  const vessel=[[.018,.371],[.099,.396],[.161,.309],[.427,.308],[.462,.231],[.499,.152],[.548,.133]]
  const pt=(i,j)=>{
    const [y,r]=vessel[j],a=TAU*i/10
    return [ink+r*sin(a),y,.273+.333*r*cos(a)]
  }
  for(let j=0;j<6;j++)for(let i=0;i<10;i++){
    const c=j===2?lapis:j===4?jet:antique
    patch(d,[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],[c,j===2?0x146176:c,j===2?0x164054:gilt,j===2?0x299087:c],'inlay')
    if(j===1||j===5)d.rod(pt(i,j+1),pt(i+1,j+1),.012,gilt,'inlay',4)
  }
  d.block(ink,.539,.275,.367,.051,.156,ivory,'inlay',.027)
  star(d,ink,.296,.392,.152,.122,ivory,8)
  const shaft=t=>[ink+.921*t,.503+1.116*t-.096*sin(t*Math.PI),.329+.037*t]
  const path=Array.from({length:15},(_,j)=>shaft(j/14))
  d.chain(path,.016,gilt,'inlay',6)
  for(const s of sides){
    for(let i=0;i<11;i++){
      const t=.213+.061*i,w=.156+.168*sin(i*Math.PI/11)
      const tip=(f,h)=>{
        const u=t+.156+.034*f,r=(w-.073*(i%4===1))*s
        const [x,y,z]=shaft(u)
        return [x-.84*r,y+.739*r,z+h]
      }
      const u=shaft(t),v=shaft(t+.061),mid=tip(.191,.03)
      patch(d,[u,tip(0,0),mid],[jet,celadon,ivory],'silkGlass')
      patch(d,[mid,tip(1,.009),v,u],[celadon,lapis,0x2a8ea0,celadon],'silkGlass')
      if(i%2===0)d.rod(v,tip(1,.025),.005,ivory,'inlay',4)
    }
  }
}

// A leaded fan in the existing arch over the Arcadia door. Deep fluting
// continues down to the original brass on both sides of the threshold.
export function fanlight(d){
  const r=1.369,y=2.924
  for(const [radius,w,c] of [[1.427,.044,copper],[1.361,.019,ivory],[1.196,.052,gilt],[.373,.05,copper]])
    arc(d,0,y,.371,radius,radius,w,0,Math.PI,c,'inlay',36)
  const v=(a,r,z)=>[r*cos(a),y+r*sin(a),z]
  for(let k=0;k<16;k++){
    const a=k*TAU/32,b=a+TAU/32
    const ridge=v((a+b)/2,1.284,.389)
    const p=v((a+b)/2,.367,.34)
    const s=v(a,1.064,.319),t=v(b,1.064,.319)
    patch(d,[p,ridge,s],[jet,celadon,lapis],'silkGlass')
    patch(d,[p,t,ridge],[navy,0x23334f,lapis],'silkGlass')
    if(k%2===0)d.rod(v(a,.361,.352),v(a,r-.021,.387),.016,gilt,'inlay',4)
  }
  d.block(0,2.902,.344,2.894,.061,.112,copper,'inlay',.019)
  stamp(d,oval(0,3.147,.209,.187,16),.368,.081,rust,'inlay')
  star(d,0,3.147,.379,.182,.196,ivory,8)
  for(const s of sides){
    for(const x of [1.749,2.747])for(let i=0;i<3;i++){
      const h=3.498-.291*i
      d.panel((x+.059*i)*s,.287,.396,.017,h,i===1?ivory:copper,'inlay')
    }
    for(let i=0;i<3;i++)d.panel(s*2.271,3.66+.19*i,.39,1.107-.174*i,.035,gilt,'inlay')
  }
}
