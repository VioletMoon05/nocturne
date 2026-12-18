import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { wall } from './winterIron.js'
import { arch } from './quarterMould.js'

export const iron=0x142538,ink=0x0e1729,brass=0xb68556,bronze=0x693f44,gilding=0xffc476,
  honey=0xffbf6b,champagne=0xffebbf,celadon=0x82f2ce,jade=0x168977,lavender=0xba91f8,amethyst=0x673572
const deep=0x182146,blue=0x296f90,side=[-1,1]

// A hand-leaded iris. Each of the leaf panes bulges forward before
// returning to the old radial ironwork at its tip. The clear pieces still
// show the glazing and blue city behind them.
function iris(d){
  const P=(a,u,v)=>[7.023*cos(a)*u,6.537+4.58*sin(a)*u,v]
  for(let i=0;i<16;i++){
    const a=(i+.5)*Math.PI/16
    const root=i<3||i>12?.534:.482
    const hue=i%2?blue:amethyst,mid=i%2?jade:0x5567ad,tip=i%2?celadon:lavender
    const h=i%2?.826:.861
    const profile=[[.086,0,.191,deep],[root*.77,.56,.227,hue],[root,.946,.206,mid],
      [.654,.837,.153,hue],[.731,.462,.14,tip],[h,0,.117,champagne]]
    for(const s of side){
      const p=(j,k)=>{
        const [u,w,v]=profile[j]
        return P(a+s*k*w*.094,u,v+(1-k)*.043)
      }
      for(let j=1;j<profile.length;j++){
        const bottom=profile[j-1][3],top=profile[j][3]
        const fill=[p(j-1,0),p(j,0),p(j,1),p(j-1,1)]
        const colors=[bottom,top,tint(top,.47),tint(bottom,.271)]
        if(j===profile.length-1){fill.splice(2,1);colors.splice(2,1)}
        if(j===1){fill.pop();colors.pop()}
        paint(d,fill,colors)
        d.rod(p(j-1,1),p(j,1),j===3?.029:.021,brass,'metal',5)
      }
      d.rod(P(a,.633,.231),P(a+s*.031,.515,.251),.019,gilding,'shade',4)
      d.rod(P(a,.427,.252),P(a+s*.031,.515,.251),.016,brass,'metal',4)
    }
    const jewel=P(a,.547,.251)
    d.ball(...jewel,.078,.102,.053,i%2?honey:celadon,'diffuser',7)
    const star=P(a,.897,.149)
    d.ball(...star,.079,.09,.079,i%2?champagne:honey,'diffuser',7)
    for(const k of [.951,1.033]){
      for(let j=0;j<4;j++){
        const b=Math.PI*(i+j*.25)/16
        d.rod(P(b,k,.143),P(b+Math.PI/64,k,.143),k>1?.033:.014,k>1?brass:gilding,k>1?'metal':'shade',4)
      }
    }
  }
  for(const s of side){
    for(let i=0;i<6;i++){
      const a=(i+.77)*.164
      const p=(t,k=0)=>[s*(3.72+i*.494+t*.251),6.467+sin(t)*(.168+a*.82),.251+k]
      d.rod(p(0),p(1.56),.044,bronze,'metal',5)
      d.ball(...p(1.56,.014),.076,.11,.069,honey,'shade',6)
    }
  }
}

function hood(ctx,d){
  const point=(a,t,z=0)=>[3.671*cos(a)*t,4.441-.39*t*t+.068*sin(a)*t+z,.386+2.747*sin(a)*t]
  const n=28
  for(let i=0;i<n;i++){
    const a=Math.PI*i/n,b=Math.PI*(i+1)/n
    const warm=i%2?champagne:gilding
    for(const [t,u,c,q] of [[.037,.46,champagne,warm],[.46,.819,warm,0xb35244],[.819,.953,amethyst,lavender],[.953,1,iron,bronze]]){
      const low=tint(c,.481+.146*sin(i*2.891)),high=tint(q,.917)
      paint(d,[point(a,t),point(a,u),point(b,u),point(b,t)],[low,high,tint(q,.477),low])
      d.rod(point(a,t,-.016),point(a,u,-.016),i%3?.018:.039,bronze,'metal',5)
      d.rod(point(a,u,-.018),point(b,u,-.018),u<1?.025:.082,brass,'metal',5)
    }
    paint(d,[point(a,1,.116),point(b,1,.116),point(b,1,-.196),point(a,1,-.196)],[bronze,bronze,iron,ink])
    for(const y of [.127,-.171])d.rod(point(a,1,y),point(b,1,y),.033,brass,'metal',5)
    const c=(a+b)*.5
    for(const s of side)d.rod(point(c+s*Math.PI/58,1.004,-.094),point(c,1.005,.069),.014,gilding,'shade',4)
    d.ball(...point(c,1.018,-.072),.057,.056,.059,i%2?honey:champagne,'diffuser',7)
    if(i%4===2){
      d.column(...point(c,1,-.301),.031,.141,brass,'metal',.057,5)
      d.ball(...point(c,1,-.301),.053,.106,.053,gilding,'shade',7)
    }
  }
  for(const s of side){
    // Cast brackets spring up from each jamb under the canopy. A guy
    // wire from the cornice would slash across the name in oblique views.
    const p=point(s>0?.559:Math.PI-.559,1,-.104)
    const z=p[2]
    const arch=(u,r)=>[s*(3.024+.081*u),3.171+.808*(1-(1-u)**3)-r,.259+(z-.259)*u]
    for(let j=0;j<9;j++){
      const t=j/9,u=(j+1)/9
      d.rod(arch(t,0),arch(u,0),.064,bronze,'metal',6)
      d.rod(arch(t,.092),arch(u,.092),.017,gilding,'shade',4)
    }
    d.rod([s*3.017,4.181,.364],p,.055,brass,'metal',6)
    d.rod(arch(1,0),p,.071,brass,'metal',6)
    lamp(ctx,...d.world(s*1.322,3.976,2.587),0xf6754f,4.584,.152,6.26,1.287,'plate')
  }
  wall(ctx,d,0,1.561,6.82,3.144,.673,3.668)
  const [x,y,z]=d.world(0,3.716,1.643)
  ctx.nav.air(x,y,z,6.966,.811,3.217)
}

function proscenium(d){
  // Thin bright lines pick out the two rebates of the central fascia,
  // then break into small salt-glazed blossoms at the outer corners.
  for(const [y,r,z,c,l]of [[4.629,.041,.399,brass,4.085],[4.699,.014,.411,honey,3.883],
    [6.003,.029,.388,gilding,3.923],[6.117,.076,.331,iron,4.307],[6.19,.027,.421,brass,4.51]])
    d.rod([-l,y,z],[l,y,z],r,c,c===honey||c===gilding?'shade':'metal',6,r,true)
  for(const s of side){
    const x=s*3.979
    d.column(x,4.559,.353,.104,1.659,iron,'metal',.112,8)
    for(const [y,c]of [[4.696,brass],[5.139,honey],[5.534,honey],[6.016,brass]])
      d.column(x,y,.353,.136,.064,c,'metal',.141,8)
    d.ball(x,5.359,.434,.111,.189,.081,celadon,'diffuser',8)
    const blade=(j,t,y)=>[x+s*(.129+.821*t),5.346+y*(.082+j*.163+(.329+j*.089)*t),.337+.073*sin(t*3.14)]
    for(const y of side)for(let j=0;j<3;j++){
      const length=1-j*.197
      for(let k=0;k<3;k++)d.rod(blade(j,k*length/3,y),blade(j,(k+1)*length/3,y),.044,brass,'metal',5,.041)
      d.ball(...blade(j,length,y),.061,.061,.061,j===0?champagne:bronze,'diffuser',6)
    }
    // Fluted boots and tapered keeper plates at the base of the gate.
    const u=3.083*s
    for(const [y,r,h,z,c]of [[.031,.219,.241,.201,ink],[.259,.208,.057,.214,brass],[.316,.179,.41,.224,bronze],
      [.711,.198,.081,.232,brass],[.795,.136,1.463,.239,iron],[2.229,.163,.095,.254,brass],[2.331,.178,.159,.268,bronze]])
      d.column(u,y,z,r,h,c,'metal',r*.968,10)
    for(const v of [-1,0,1]){
      const t=u+v*.084,z=.401-.027*Math.abs(v),q=.897+.287*Math.abs(v)
      d.column(t,q,z,.029,2.236-q,brass,'metal',.021,6)
      d.ball(t,q,z,.04,.074,.041,honey,'shade',6)
    }
    const w=s*4.408
    for(const k of side){
      const p=w+k*.716
      d.rod([p,.459,.329],[p,.188,.392],.033,brass,'metal',5)
      d.ball(p,.457,.348,.066,.093,.068,brass,'metal',7)
      const root=[w+k*.754,3.067,.369]
      const tip=[w,3.692,.348]
      const q=[w+k*.284,3.557,.389]
      d.rod(root,q,.058,brass,'metal',5)
      d.rod(q,tip,.048,brass,'metal',5)
      for(let i=0;i<4;i++){
        const a=[w+k*(i+.5)*.136,3.069,.336]
        const b=[a[0],3.641-.111*i,.344]
        d.rod(a,b,.026,bronze,'metal',4)
      }
    }
    d.ball(w,3.281,.39,.126,.168,.094,celadon,'diffuser',8)
    arch(d,w,3.281,.416,.176,.176,14,.026,brass,'metal',5,true)
  }
}

export function sunburst(ctx,d){
  d.at(0,0,12.887,0,()=>{
    iris(d)
    proscenium(d)
    hood(ctx,d)
    ctx.glow(...d.world(0,7.997,.598),0xfa9c61,6.821,.203,'plate')
    for(const s of side){
      lamp(ctx,...d.world(s*4.461,7.661,.312),0x936bff,6.393,.146,10.491,1.458,'plate')
      for(const u of [7.027,12.821]){
        const x=s*u,h=u>8?6.516:8.387
        d.column(x,h,.047,.33,.213,iron,'metal',.24,8)
        d.column(x,h+.117,.048,.19,1.23,brass,'metal',.049,8)
        d.ball(x,h+.846,.049,.213,.442,.213,tint(celadon,1.286),'diffuser',12)
        d.ball(x,h+1.584,.047,.068,.191,.067,gilding,'shade',7)
        for(let i=0;i<6;i++){
          const a=i*TAU/6
          const p=(t,v)=>[x+t*cos(a),h+v,.047+t*sin(a)]
          d.rod(p(.184,.238),p(.314,.866),.034,brass,'metal',5)
          d.rod(p(.314,.866),p(.06,1.407),.036,brass,'metal',5)
        }
      }
    }
  })
  d.at(0,0,-12.887,Math.PI,()=>{iris(d);proscenium(d)})
}
