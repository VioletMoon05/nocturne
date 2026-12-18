import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { smallprint } from './lithographs.js'
import { label } from './finishes.js'
import { gilt, ivory, antique, copper, jet, sides, stamp, piping,
  star, cut, oval, arc, stud } from './westBlockMetal.js'
import { quill, fanlight } from './westBlockQuill.js'
import { pegasus } from './westBlockPegasus.js'

const wing=0x6ed6c5,blue=0x15344b,red=0x8d232c,teal=0x126472
const sunglow=0xff804c,cream=0xffe8ac

function pages(d){
  // A pair of curved boards and seven leaves cut from the same proof.
  // The bound edges fan out as they lift from the sewing on the spine.
  const root=-2.441
  for(const s of sides){
    for(let k=-1;k<7;k++){
      const cover=k<0,base=cover?red:k%3?ivory:copper
      const p=(t,v=0,u=0)=>{
        const g=sin(Math.PI*t)
        const h=6.799+.066*k+(.789+.056*k)*g+(.321+.092*k)*t
        return [root+s*(.069+(5.983-k*.231)*t),h+v+.061*u,2.723-.043*k+u]
      }
      for(let i=0;i<19;i++){
        const a=i/19,b=a+1/19,h=cover?.249:.052
        const depth=cover?-2.506:-1.097
        patch(d,[p(a),p(b),p(b,h),p(a,h)],[tint(base,.591),tint(base,.56),base,tint(base,1.364)],cover?'inlay':'silkGlass')
        d.face([p(a,h),p(b,h),p(b,h,depth),p(a,h,depth)],tint(base,.74),'inlay')
        if(cover){
          d.face([p(a),p(b),p(b,0,depth),p(a,0,depth)],red,'shell')
          for(const u of [-.234,-2.247]){
            d.rod(p(a,-.044,u),p(b,-.044,u),.023,gilt,'inlay',5)
            d.rod(p(a,-.071,u-.089),p(b,-.071,u-.089),.016,copper,'inlay',4)
          }
          if(i===2||i===17)d.rod(p(a,-.051,-.232),p(a,-.051,-2.37),.019,gilt,'inlay',4)
          if(i%2===1){
            const v=-1.24,r=i===9?.472:.132
            const q=p(a,-.134,v)
            const ray=(t,r)=>[q[0]+r*cos(t)*s,q[1]-.04,q[2]+r*sin(t)]
            for(let k=0;k<8;k++){
              const t=k*TAU/8
              d.face([q,ray(t,r*(k%2?.241:1)),ray(t+TAU/8,r*(k%2?1:.241))],k%2?ivory:gilt,'inlay')
            }
          }
          d.rod(p(a),p(b),.049,gilt,'inlay',6)
        }
        if(i===18)d.face([p(b),p(b,h),p(b,h,depth),p(b,0,depth)],base,'inlay')
      }
    }
    for(const x of [1.754,4.813]){
      const u=root+s*x
      d.rod([u,7.284,.102],[u,7.581,2.543],.13,antique,'brass',7)
      d.rod([u,7.463,.241],[u,10.924,2.149],.091,copper,'brass',6)
    }
  }
  d.rod([root,6.912,.329],[root,6.941,2.814],.284,red,'inlay',11,.227,true)
  d.ball(root,6.969,2.842,.167,.166,.116,gilt,'inlay',8)
  star(d,root,6.98,2.959,.135,.153,ivory)
}

function aura(d){
  // A copper sunset, horizontal trails and a constellation behind the
  // horse. Each is offset in depth to give real parallax under the sign.
  const x=-6.339,y=12.491
  stamp(d,oval(x,y,3.299,3.299,52),1.199,.662,0x2e1121)
  for(let i=0;i<56;i++){
    const a=TAU*i/56,b=a+TAU/56
    const p=t=>[x+3.041*cos(t),y+3.041*sin(t),1.252]
    const edge=t=>tint(0xe34e30,.711+.224*sin(t))
    patch(d,[[x,y,1.313],p(a),p(b)],[sunglow,edge(a),edge(b)],'silkGlass')
  }
  for(const [r,w,c] of [[3.254,.072,ivory],[3.14,.028,copper],[2.937,.021,red]])
    arc(d,x,y,1.342,r,r,w,0,TAU,c,'inlay',52)
  for(let i=0;i<=7;i++){
    const v=-.071-.379*i
    const width=Math.sqrt(3.042**2-v*v)*2
    d.panel(x,y+v,1.377,width,.018+.023*i,0x521f29,'inlay')
  }
  for(let j=0;j<4;j++){
    const path=[],tip=1.089*j,tail=7.941+.642*j
    for(let i=0;i<=24;i++){
      const t=i/24
      path.push([tip+(tail-tip)*t,9.438+.394*j+.317*j*t+(2.32+.743*j)*t*t,1.089+.125*j+.267*t])
    }
    d.chain(path,.047-.004*j,j%2?wing:ivory,'silkGlass',6)
    star(d,...path[24],.244,.428,j%2?cream:wing)
  }
  for(const [x,y,r] of [[-10.646,11.937,.234],[-10.092,14.253,.327],[-9.178,15.343,.154],
    [-2.66,15.913,.154],[-3.283,16.327,.218],[4.418,15.746,.267],[5.67,14.317,.174],
    [4.782,13.379,.189],[6.487,11.851,.383],[10.868,15.974,.338],[10.51,12.474,.113]]){
    d.rod([x,y,.073],[x,y,1.361],.042,antique,'brass',4)
    star(d,x,y,1.377,r,r*1.74,ivory)
  }
}

function arcadian(d){
  const name=cut(0,4.579,8.19,1.688,.297)
  stamp(d,name,.677,.59,blue)
  piping(d,name,.731,.061,copper,'inlay')
  piping(d,cut(0,4.666,7.992,1.515,.258),.753,.019,cream,'shade')
  label(d,'ARCADIA',0,4.703,.784,7.233,1.379,ivory)
  for(const s of sides){
    for(let i=0;i<3;i++){
      const y=4.712+i*.613,w=7.548-.207*i
      d.block(s*(4.021+w*.5),y,.321,w,i===1?.137:.047,.255,antique,'brass',.033)
      d.panel(s*(4.113+w*.5),y+.022,.469,w-.044,i===1?.083:.032,i===1?wing:gilt,'silkGlass')
    }
    const u=8.177*s,banner=cut(u,4.884,3.052,1.065,.331)
    stamp(d,banner,.527,.326,red)
    piping(d,banner,.552,.049,gilt,'inlay')
    smallprint(d,5,s>0?0:2,u,4.961,.617,2.666,.919,ivory)
    for(const x of [5.331*s,10.648*s]){
      const y=5.416
      stamp(d,oval(x,y,.449,.461,16),.528,.401,teal)
      star(d,x,y,.56,.558,.631,ivory,8)
      d.ball(x,y,.622,.106,.109,.123,wing,'silkGlass',7)
    }
    for(let i=0;i<3;i++){
      const x=3.017*s*(i+1)
      for(const a of sides){
        d.panel(x+a*.084,.461,.402,.025,1.862,gilt,'inlay')
        d.rod([x+a*.084,2.314,.402],[x+a*.133,2.567,.401],.018,gilt,'inlay',4)
        if(a===1)for(let k=0;k<3;k++)d.panel(x,.847+.129*k,.407,.19,.029,ivory,'inlay')
      }
    }
  }
}

// A pierced book cover, with a second inset skyline behind the gilded
// pages, pinned to the case by the south awning.
function illuminated(d){
  const page=cut(0,0,1.439,1.929,.042)
  stamp(d,page,.292,.153,blue,'inlay')
  piping(d,page,.309,.021,copper,'inlay')
  piping(d,cut(0,.055,1.297,1.822,.063),.323,.009,ivory,'shade')
  stamp(d,oval(.092,1.128,.467,.467,24),.322,.028,sunglow,'silkGlass')
  for(let j=0;j<7;j++){
    const x=.158*(j-3),h=[.371,.199,.412,.872,.561,.199,.417][j]
    d.block(x,.574,.344,.142,h,.035,j%2?jet:blue,'inlay',.014)
    d.block(x,.564+h,.344,.083,.071,.029,copper,'inlay')
    d.rod([x,h+.587,.343],[x,h+.813,.343],.006,gilt,'inlay',4)
    for(let k=0;k<h/.098-1;k++){
      if((k*47+j*31)%7<2)continue
      d.panel(x-.021,.632+.09*k,.367,.018,.047,ivory,'shade')
      d.panel(x+.021,.632+.09*k,.367,.018,.047,wing,'shade')
    }
  }
  for(const x of [-.541,.541])for(const y of [.103,1.786])stud(d,x,y,.341,.017,gilt)
  for(const x of [-.38,.37])star(d,x,1.609,.359,.058,.088,ivory)
  label(d,'CROWN',0,.221,.371,1.064,.327,ivory)
  d.panel(0,.157,.364,.908,.018,gilt,'inlay')
}
export function legends(d){
  arcadian(d)
  fanlight(d)
  d.at(-10.556,.655,0,0,()=>quill(d))
  d.at(7.538,.928,.017,0,()=>illuminated(d))
  aura(d)
  pegasus(d)
  pages(d)
}
