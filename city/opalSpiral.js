import { TAU, HALF, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { print } from './quarterEngraving.js'
import { pair, coal, iron, verdigris, brass, gold, bronze, ivory, jade, star, relief, strut } from './opalLine.js'

const hyacinth=0x72419e,seafoam=0x4595ab,rose=0xff82ab,shell=0xffbadb,marine=0x132c47
// A radial course one turn farther in is the inner edge of the current
// course, so none of the fluted glass chambers can pull apart. Bend the
// septa across the radius and lift their centers to catch the streetlight.
function spiral(ctx,d){
  const scale=8.891,lambda=.144,r=(h)=>scale*Math.exp(-lambda*h)
  const whorls=66,step=TAU/24
  function node(h,u,b=0){
    const t=h+.112*sin(Math.PI*u)
    const v=r(t)*(1-u)+r(t+TAU)*u
    const a=t-.357
    return [-2.03+v*cos(a),14.802+v*sin(a),.61+r(t)*(.123+.198*sin(Math.PI*u)+.033*b)]
  }
  for(let j=0;j<whorls;j++){
    const tone=[hyacinth,0x633175,0x803765,0x274b7e,0x285488][j%5]
    const palette=[gold,0x592241,tone,rose,shell,ivory,jade,seafoam,marine,brass]
    if(j%9>4){
      palette[2]=seafoam;palette[3]=jade;palette[4]=ivory
      palette[5]=shell;palette[6]=rose;palette[7]=hyacinth
    }
    for(let k=0;k<9;k++){
      let before
      const low=k/9,high=(k+1)/9
      for(let i=0;i<=4;i++){
        const a=(j+i*.25)*step,b=sin(Math.PI*i*.25)
        const p=node(a,low,b),q=node(a,high,b)
        const t=(.629+.289*b+.061*sin(.91*j+4.91*k))*(i===4?.392:1)
        const c=tint(palette[k],t),e=tint(palette[k+1],t)
        if(before)paint(d,[before.p,p,q,before.q],[before.c,c,e,before.e])
        if(i===0&&j<48)strut(d,p,q,j<19?.047:.029,j%5===0?gold:brass)
        if(i===0&&j===0){
          const a=[p[0],p[1],.136],b=[q[0],q[1],.136]
          paint(d,[a,b,q,p],[marine,coal,rose,hyacinth])
        }
        if(k===0&&i>0){
          const e=before.p
          paint(d,[e,[e[0],e[1],-.084],[p[0],p[1],-.084],p],[seafoam,iron,coal,hyacinth])
          strut(d,e,p,j<19?.071:.031,brass)
        }
        before={p,q,c,e}
      }
    }
    if(j<22){
      const [x,y,z]=node(j*step,.489)
      d.ball(x,y,z+.078,.103,.102,.127,j%2?jade:ivory,'lamp',6)
    }
  }
  d.ball(-2.03,14.802,.832,.542,.542,.4,ivory,'diffuser',16)
  ctx.glow(...d.world(-2.03,14.803,1.285),rose,4.214,.247,'plate')
  relief(ctx,d,.229,9.123,1.401,16.619,12.885,2.857)
}

// Swirling coral ribbons curl back under the nautilus. Vary the
// taper and exposed copper edge for side-on views from the promenade.
function streamers(ctx,d){
  for(let i=0;i<5;i++){
    const x0=2.031+i*.641,y0=13.294-i*.166
    const cx=3.921+1.383*i,cy=10.375+1.611*i
    const r=1.021+i*.198
    const curve=t=>{
      if(t<1){
        const u=1-t
        return [x0*u*u+2*u*t*(x0+.635)+cx*t*t,
          y0*u*u+2*u*t*(cy-r)+(cy-r)*t*t,2.016+.25*i+.167*t]
      }
      const a=(t-1)*TAU*1.357-HALF,v=r*(2-t)**1.241
      return [cx+v*cos(a),cy+v*sin(a),2.183+.25*i+.192*sin(a+HALF)]
    }
    let prev
    for(let j=0;j<47;j++){
      const t=j/23.479,b=curve(t),f=curve(t+.001)
      const dx=f[0]-b[0],dy=f[1]-b[1]
      const w=(.219-.088*t)/Math.max(.00001,Math.hypot(dx,dy))
      const a=[b[0]-dy*w,b[1]+dx*w,b[2]-.096]
      const c=[b[0]+dy*w,b[1]-dx*w,b[2]-.096]
      if(prev){
        paint(d,[prev.a,a,b,prev.b],[hyacinth,marine,i%2?rose:jade,ivory])
        paint(d,[prev.b,b,c,prev.c],[i%2?rose:jade,ivory,hyacinth,brass])
        if(j<34)strut(d,prev.c,c,.026,brass)
      }
      prev={a,b,c}
    }
    d.ball(cx,cy,2.313+.251*i,.196,.196,.19,i%2?rose:jade,'diffuser',10)
  }
  for(const s of pair){
    for(let j=0;j<=8;j++){
      const x=s*(7.298+.438*j),y=10.119+6.027*sin(.303*j+.282)*(s<0?1.184:.636)
      const r=.078+.119*sin(j*4.87)**2
      d.ball(x,y,1.254,r,r,r,j%3===1?rose:jade,'diffuser',8)
      strut(d,[x,y,1.148],[x,y,-.142],.017,bronze)
    }
    ctx.glow(...d.world(8.386*s,12.213,2.788),s<0?jade:rose,6.029,.128,'plate')
  }
}

function balneal(ctx,d){
  // The skylight is original. Pick up its five deep mullion bays,
  // following their arch over each pane rather than covering the hall.
  for(let j=-2;j<=2;j++){
    const x=j*4.117
    let before
    for(let i=0;i<=20;i++){
      const a=HALF*(i/10-1),b=[x+1.961*sin(a),4.417+2.104*cos(a),.391]
      const c=[x+1.826*sin(a),4.413+1.915*cos(a),.461]
      if(before){
        paint(d,[before.b,b,c,before.c],[iron,verdigris,i%2?jade:seafoam,ivory])
        strut(d,b,before.b,.047,brass)
      }
      before={b,c}
    }
    if(j===0)continue
    d.block(x,0,.067,3.941,.772,.641,marine,'marble',.11)
    print(d,'shells',x,.13,.401,3.763,.597)
    d.block(x,.728,.142,3.913,.09,.622,brass,'metal',.026)
    const s=Math.sign(j)
    if(Math.abs(j)===2){
      d.block(x,.842,.268,2.062,3.493,.361,brass,'metal',.085)
      print(d,s<0?'shell':'diver',x,.942,.471,1.812,3.287)
    }
    if(Math.abs(j)===1){
      d.block(x,1.077,.253,1.886,1.277,.464,bronze,'metal',.046)
      print(d,'bill',x,1.134,.494,1.762,1.116)
      for(const e of pair)strut(d,[x+e*.817,2.327,.39],[x+e*1.144,4.433,.198],.014,brass)
    }
  }
  for(const s of pair){
    for(let k=0;k<3;k++){
      const x=s*(2*k+1)*2.0585
      const h=k===2?9.914:6.742
      d.column(x,0,.23,.294,h,marine,'marble',.268,10)
      for(const [y,r,t,c]of [[0,.387,.227,bronze],[.227,.353,.51,iron],[.737,.357,.184,brass],[4.293,.344,.079,brass],[h-.462,.314,.336,verdigris],[h-.126,.396,.111,gold]])
        d.column(x,y,.23,r,t,c,'metal',r,10)
      for(let j=-2;j<=2;j++){
        const a=j*.469,v=sin(a),b=cos(a)
        const r=.263
        d.column(x+r*v,1.006,.23+b*r,.041,3.136,brass,'metal',.035,6)
      }
      const r=k===2?.401:.273
      d.ball(x,3.017,.627,r*.657,r*1.533,r,jade,'diffuser',10)
      for(const e of pair)d.column(x,3.017+e*r*1.331,.623,r*.463,.079,gold,'metal',r*.517,8)
      ctx.glow(...d.world(x,3.013,.954),jade,1.63,.277,'plate')
    }
    const x=8.343*s
    for(let j=0;j<4;j++)d.block(x,7.202+j*.331,.36,4.741-j*.336,.066,.181,j%2?rose:jade,'shade')
    d.block(x,6.743,.46,1.481,2.064,.413,marine,'marble',.073)
    star(d,x,7.734,.684,.918,false,6)
    lamp(ctx,...d.world(4.114*s,4.263,1.841),0x9aefee,5.002,.117,7.325,1.911,'plate')
    d.block(s*1.915,3.652,1.132,.084,.108,1.943,bronze,'metal')
    strut(d,[s*1.916,3.748,2.09],[s*1.916,5.329,.287],.033)
  }
  d.block(0,3.751,1.101,4.129,.596,2.035,marine,'marble',.127)
  print(d,'reeds',0,3.81,2.144,3.894,.46)
  for(const y of [3.717,4.353])d.block(0,y,1.091,4.268,.061,2.17,gold,'metal',.178)
  for(let j=-2;j<=2;j++)d.block(.766*j,3.69,1.201,.558,.052,1.486,ivory,'shade')
  relief(ctx,d,0,3.681,1.152,4.273,.729,2.057)
}

export function spiralBaths(ctx,d){
  spiral(ctx,d)
  streamers(ctx,d)
  balneal(ctx,d)
}
