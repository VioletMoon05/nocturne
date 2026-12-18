import { TAU, sin, cos, tint, random } from './draft.js'
import { wheel,hoop } from './movement.js'
import { arc } from './terminalCraft.js'
import { dark,blue,jade,bronze,brass,pearl,flame,coral,celadon,blueGlass,sides,strip,garland,glow,opal,bulbs,prism } from './northCraft.js'

const wine=0x772538, saffron=0xf98237,rose=0xe34a6a,lavender=0xca8fd6, mint=0x4cbe96
const pi=Math.PI

// The northern shops remain in their original bays. The upper fittings hang
// off the stone belt and the bases fit inside the original pier footprints.
function rail(d,x,y,z,w,c,h=.047) {
  d.block(x,y,z,w,h,.043,c,'metal')
}
function sill(d,x,w,c,rad) {
  d.block(x,.175,.317,w,.189,.143,blue,'metal',.035)
  rail(d,x,.347,.407,w+.028,c)
  const n=Math.ceil(w/rad)
  for(let i=0;i<n;i++)d.panel(x-w*.5+w*(i+.5)/n,.226,.424,.067,.084,bronze,'metal')
}
function ruffle(d,x,h,w,colour,hem) {
  const n=16,r=w/n
  for(let i=0;i<n;i++){
    const u=x-w*.5+i*r,v=u+r,m=(u+v)*.5
    const c=i%2?colour:tint(colour,.54)
    d.face([[u,h-.391,1.449],[v,h-.391,1.449],[v,h,.383],[u,h,.383]],c,'metal')
    d.face([[u,h,.383],[v,h,.383],[v,h-.391,1.449],[u,h-.391,1.449]],c,'metal')
    d.face([[u,h-.511,1.449],[m,h-.61,1.449],[v,h-.511,1.449],[v,h-.389,1.449],[u,h-.389,1.449]],c,'diffuser')
    d.chain([[u,h-.5,1.463],[m,h-.601,1.463],[v,h-.5,1.463]],.014,hem,'metal',4)
  }
  rail(d,x,h-.389,1.471,w+.039,brass,.033)
  for(const j of sides)strip(d,[x+j*(w*.457),h-.391,1.448],[x+j*(w*.457),h+.287,.184],bronze,.033)
}
function blade(d,x,y,z,a,b,c) {
  // Reeded brass housings and the lit ribs around their inset jewel.
  d.block(x,y-.969,z,.279,1.96,.196,blue,'metal',.036)
  for(let n=-2;n<=2;n++){
    const v=y-b*.508+.077*n*n
    d.panel(x+.105*n,v,z+.104,.086,2*(y-v),n===0?c:n%2?brass:a,n===0?'diffuser':'metal')
  }
  prism(d,x,y,z+.157,.218,.318,bronze,c)
}
function house(ctx,d,col,c,depth,lamps) {
  for(const j of sides){
    const x=j*7.518
    sill(d,x,8.69,brass,.566)
    for(const y of [4.284,6.224])rail(d,x,y,.535,8.629,col,.09)
    for(let i=0;i<3;i++) {
      const u=j*(6.032+3.016*i)
      d.block(u,.434,.333,.151,3.608,.081,bronze,'metal')
      d.panel(u,1.404,.384,.061,2.518,c,'diffuser')
      if(i===2||i===1&&lamps) {
        d.block(u,3.222,.491,.122,.112,.671,bronze,'metal')
        opal(ctx,d,u,2.826,.737,.65,.098,c,0)
      }
    }
    glow(ctx,d,x,3.172,1.136,c,5.336,7.819,1.314,.162)
    for(let k=0;k<4;k++) {
      const u=j*(3.782+.729*k),v=5.127+.23*k
      rail(d,u,v,.539,.927,brass)
    }
    d.block(j*3.029,.261,.269,.278,3.933,.245,dark,'metal',.063)
    d.panel(j*3.029,.498,.411,.066,3.196,c,'diffuser')
    blade(d,j*11.743,5.227,.441,bronze,1.593,c)
  }
  strip(d,[-12.036,6.523,depth],[12.036,6.523,depth],col,.051,true)
}
function record(d,x,y,z,r,c) {
  wheel(d,x,y,z,r,.167,dark,'metal',26)
  for(let i=0;i<5;i++)hoop(d,x,y,z+.018,r*(.573+.097*i),.016,i===4?brass:blue,'metal',24)
  hoop(d,x,y,z+.022,r*.989,.026,c,'lamp',28)
  wheel(d,x,y,z+.069,r*.434,.067,c,'diffuser',16)
  wheel(d,x,y,z+.094,r*.153,.031,bronze,'metal',9)
  strip(d,[x+.391*r,y+.113*r,z+.093],[x+r,y+.898*r,z+.092],brass,.069)
  strip(d,[x+.271*r,y+.133*r,z+.097],[x+.482*r,y+.117*r,z+.097],pearl,.061)
}
function records(ctx,d,radio) {
  house(ctx,d,radio?celadon:blueGlass,radio?pearl:coral,.616,false)
  for(const j of sides){
    if(radio){
      const x=j*9.131
      for(const k of sides){
        strip(d,[x+k*.064,5.963,.659],[x+k*.42,4.618,.629],brass,.039)
        for(let n=0;n<3;n++){
          const r=.349+n*.228
          arc(d,x,5.524,.657,r,r,.032,n%2?pearl:celadon,'lamp',7,
            (k>0?0:pi)-.688,1.376)
        }
      }
      wheel(d,x,5.694,.711,.116,.107,coral,'diffuser',8)
    }else record(d,j*9.133,5.359,.603,.809,j<0?flame:celadon)
    for(let n=0;n<5;n++){
      const x=j*(7.801-.46*n),v=n%2?.164:.489
      d.block(x,5.426-v,.642,.059,2*v,.046,n%2?brass:blueGlass,'diffuser')
    }
    for(const y of [3.944,4.143])rail(d,j*7.619,y,.493,8.386,bronze)
  }
  if(!radio){
    d.block(0,6.736,.514,9.633,1.57,.723,blue,'metal',.134)
    for(let i=-13;i<=13;i++){
      const y=.581+.471*cos(i*.719)+.227*cos(i*2.336)
      d.block(i*.302,6.951,.884,.134,Math.max(.132,y),.091,i%2?celadon:coral,'diffuser')
    }
    glow(ctx,d,0,7.493,1.211,celadon,7.501,8.774,1.419,.227)
  }
}
function couture(ctx,d,late) {
  house(ctx,d,late?coral:saffron,late?coral:pearl,.638,true)
  for(const j of sides){
    const x=j*7.656
    if(late) {
      // The Savoy silk merchants have a paired flight of stepped ribbons.
      // A separate brooch on each wing casts a shadow across the folds.
      for(const k of sides)for(let n=0;n<4;n++){
        const a=[x+k*.428,4.624+n*.313,.624]
        const b=[x+k*(1.629+n*.393),4.824+n*.399,.593]
        const c=[b[0]+.294*k,b[1]+.217,.623],e=[a[0],a[1]+.238,.54]
        d.face(k>0?[a,b,c,e]:[e,c,b,a],n%2?rose:pearl,'diffuser')
        strip(d,a,b,bronze,.045)
      }
      prism(d,x,5.279,.619,.618,.826,brass,celadon)
      prism(d,x,5.279,1.017,.253,.413,bronze,pearl)
    }else{
      for(let n=-3;n<=3;n++){
        const v=5.601+.521*cos(n*.719)
        const u=x+n*.846
        const p=[u-.419,4.712,.653],q=[u,v,.718],a=[u+.419,4.712,.653],b=[u,4.714,.838]
        d.face([p,b,q],n%2?bronze:wine,'metal')
        d.face([b,a,q],n%2?rose:saffron,'diffuser')
        strip(d,p,q,brass,.039)
        strip(d,a,q,brass,.039)
        if(n%2===0)prism(d,u,4.903,.856,.084,.129,bronze,pearl)
      }
      rail(d,x,4.619,.733,6.089,bronze,.128)
      ruffle(d,x,4.033,8.517,wine,brass)
    }
    for(const h of [6.936,7.872]) {
      rail(d,j*8.24,h,.626,7.98,brass,.072)
      bulbs(d,j*8.24,h+.027,.659,7.668,17,pearl,.036)
    }
  }
  glow(ctx,d,0,4.198,1.764,saffron,5.891,6.303,1.615,.293)
}
function petals(d,x,y,z,r,c) {
  if(r>.544) {
    // Violetta's bigger glass irises are folded around the centre pin.
    // Paired petals face the road and the clock, with a smaller return
    // in each gap. This keeps them dimensional along the shop windows.
    for(let i=0;i<6;i++) {
      const a=TAU*(i+.5)/6
      function p(u,v,h) {
        return [x+r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a)),z+r*h]
      }
      const root=p(.158,0,.125),fold=p(.568,0,.362),tip=p(.945,.038,.237)
      for(const k of sides) {
        const heel=p(.426,k*.19,.11),rim=p(.787,k*.239,.207)
        const rear=p(.833,.482*k,.03)
        const face=(q,hue,mat)=>d.face(k===1?q:q.reverse(),hue,mat)
        face([root,fold,heel],tint(c,.67),'diffuser')
        face([fold,tip,rim,heel],tint(c,k===1?.921:.524),'diffuser')
        face([p(.163,.088*k,.067),heel,rim,rear],tint(c,.47),'metal')
        strip(d,heel,rim,brass,.018)
        strip(d,rim,tip,bronze,.019)
      }
      strip(d,root,fold,pearl,.016)
    }
    wheel(d,x,y,z+.161,r*.247,.19,bronze,'metal',12)
    wheel(d,x,y,z+.198,r*.194,.051,brass,'metal',12)
    d.ball(x,y,z+.186,r*.134,r*.134,r*.134,pearl,'lamp',9)
    return
  }
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const pt=(u,w)=>[x+cos(u)*w*r,y+sin(u)*w*r,z+.054*w]
    d.face([pt(a,.025),pt(a-.507,.533),pt(a,.99),pt(a+.507,.525)],i%2?c:tint(c,.683),'diffuser')
  }
  wheel(d,x,y,z+.072,r*.181,.092,pearl,'lamp',6)
}
function flowers(ctx,d) {
  house(ctx,d,mint,0xff9a6f,.592,false)
  const r=random(4554)
  for(const j of sides){
    for(let i=0;i<2;i++){
      const x=j*(5.442+i*3.982),v=5.878,k=x-1.973
      garland(d,[k,v,.747],[k+3.992,v,.747],.721,.078,jade)
      for(let n=0;n<20;n++){
        const t=(n+.01)/20,u=k+t*3.99,y=v-2.884*t*(1-t)
        const h=.061+r()*.493
        strip(d,[u,y,.737],[u+.073,y-h,.861],bronze,.014)
        petals(d,u+.074,y-h,.886,.107+.115*r(),[lavender,rose,saffron][n%3])
      }
      ruffle(d,x,4.446,3.893,jade,bronze)
    }
    opal(ctx,d,j*3.016,4.82,.85,1.106,.168,rose,.713)
  }
  for(let i=-5;i<=5;i++){
    const t=i*.292,x=2.838*sin(t),y=6.137+1.893*cos(t)
    strip(d,[0,6.014,.352],[x,y,.381],bronze,.062)
    petals(d,x,y,.455,.286,i%2?rose:pearl)
  }
}
function dawn(ctx,d,shade) {
  house(ctx,d,shade?celadon:coral,shade?blueGlass:pearl,.601,false)
  for(const j of sides){
    const x=j*7.979
    if(shade) {
      for(const i of [-2,-1,0,1,2]){
        const u=x+1.358*i,v=5.29+.111*cos(i*pi)
        petals(d,u,v,.647,.742-.126*Math.abs(i),i%2?rose:lavender)
        if(i<2) {
          garland(d,[u,v,.53],[u+1.358,5.29-.111*cos(i*pi),.53],.418,.039,mint,'diffuser',5)
          const mid=u+.679
          for(const k of sides)d.chain([[mid,4.821,.597],[mid+k*.2,5.378,.693],[mid+k*.101,5.739,.537]],.027,brass)
          d.face([[mid,5.06,.554],[mid+.136,5.415,.632],[mid,5.838,.655],[mid-.136,5.415,.632]],mint,'diffuser')
        }
      }
    }else{
      for(let i=-5;i<=5;i++){
        const t=i*.274
        const a=[x,4.749,.784],b=[x+2.841*sin(t),4.786+1.157*cos(t),.606]
        strip(d,a,b,i%2?pearl:bronze,.044,i%2!==0)
      }
      arc(d,x,4.742,.681,3.161,1.288,.076,brass,'metal',16)
      wheel(d,x,4.734,.801,.254,.177,saffron,'diffuser',12)
    }
    bulbs(d,j*7.6,4.122,.559,8.356,22,pearl,.041)
    for(const y of [6.927,7.103,7.236])rail(d,j*6.929,y,.763,9.554,brass)
  }
}
export function recordRow(ctx,d){
  d.at(0,0,-11,0,()=>records(ctx,d,false))
  d.at(0,0,11,pi,()=>flowers(ctx,d))
}
export function silkRow(ctx,d) {
  d.at(0,0,-11,0,()=>couture(ctx,d,false))
  d.at(0,0,11,pi,()=>couture(ctx,d,true))
}
export function radioRow(ctx,d) {
  d.at(0,0,-11,0,()=>dawn(ctx,d,false))
  d.at(0,0,11,pi,()=>records(ctx,d,true))
}
export function exchangeRow(ctx,d){
  d.at(0,0,-11,0,()=>dawn(ctx,d,true))
}
