import { TAU, cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'
import { lamp } from './ornament.js'
import { hoop, wheel } from './movement.js'

const pair=[-1,1],bronze=0x724039,brass=0xc8874b,pine=0x172536
const pearl=0xffe9b0,gilt=0xffbb65,malachite=0x195453

// The ribs undulate under leaded opalescent glass. Each cut is a separate
// facet so the highlights turn in steps when seen from the passing tram.
function petal(d,point,colors,fine=false){
  const [base,core,edge,vein]=colors
  const at=(t,h)=>point(t,h)
  const n=fine?6:8
  for(const k of pair){
    const col=(t,j)=>{
      const b=t<.33?base:t<.77?core:edge
      if(j===0)return tint(t>.85?edge:vein,.706+.28*t)
      return tint(b,(k<0?.76:1.06)*(j===1?1:.615))
    }
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      for(let j=0;j<2;j++){
        const u=j*.5*k,v=(j+1)*.5*k
        const face=[at(a,u),at(a,v),at(b,v),at(b,u)]
        const light=[col(a,j),col(a,j+1),col(b,j+1),col(b,j)]
        patch(d,face,light,'shade')
      }
      d.rod(at(a,k),at(b,k),fine?.017:.022,k<0?bronze:brass,'metal',4)
      if(k<0)continue
      if(fine&&i%2)continue
      d.rod(at(a,0),at(fine?(i+2)/n:b,0),fine?.014:.019,brass,'metal',4)
    }
  }
}

// Downturned toward the shop entrance. Long guard petals surround the
// wide rose blades, then a second, tighter cup carries the stamens.
function camellia(ctx,d,cut){
  const angle=.274,c=cos(angle),s=sin(angle)
  const local=(x,y,z)=>[x,10.241+y*c-z*s,2.173+z*c+y*s]
  const rings=[
    [15,4.169,.572,.138,.411,.038],
    [11,3.338,.972,.841,.768,.176],
    [8,2.169,.788,1.318,.789,-.114],
    [6,1.388,.621,1.846,.482,.52]
  ]
  const colors=[
    [0x57122e,0x9a2546,0xff7f72,0xf89875],
    [0x7b1534,0xea435c,0xff9870,0xffbf83],
    [0xad2139,0xff7751,0xffbc85,0xffebbb],
    [0xa84930,0xfba556,0xffdfa4,0xffefc3]
  ]
  // A spoked bronze carrier returns all the load to the central mounting.
  wheel(d,0,10.122,1.143,1.269,1.162,pine,'metal',24)
  hoop(d,0,10.122,1.164,1.133,.076,brass,'metal',24)
  d.rod([0,10.12,1.022],local(0,0,1.584),.363,bronze,'metal',14,.671,true)
  cut(null)
  for(let j=0;j<rings.length;j++){
    const [count,size,span,height,bend,roll]=rings[j]
    for(let i=0;i<count;i++){
      const a=i*TAU/count+roll,b=1+.047*cos(3*a+j)
      const L=size*b,W=span*(1+.093*sin(i*2.33))
      const root=.351+.044*j
      const at=(t,u)=>{
        const h=t<.671?t/.671:(1-t)/.329
        const width=W*(.044+.956*Math.pow(Math.max(h,0),j?.641:.878))
        const x=(u*width+.176*t*t)*(1+.07*cos(4*a))
        const y=root+(L-root)*t
        const z=.195+j*.197+t*(height-.195-j*.197)+bend*sin(Math.PI*t)
          -width*.366*Math.abs(u)+u*width*.081*sin(4*a)
        return local(x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z)
      }
      if(j===0){
        const outer=at(.88,0)
        d.rod([0,10.122,.923],outer,.071,bronze,'metal',5,.028)
        cut(null)
        d.ball(...at(1,0),.059,.061,.064,i%2?gilt:pearl,'lamp',6)
      }
      petal(d,at,colors[j])
      cut('row'+j)
    }
  }
  d.ball(...local(0,0,1.451),.781,.654,.584,bronze,'metal',12)
  for(let j=0;j<23;j++){
    const a=j*TAU/23,r=.675+.166*cos(7*a),h=1.913+.129*sin(4*a)
    const p=local(r*sin(a),r*cos(a),h)
    const q=local(.457*sin(a-.109),.457*cos(a-.109),h-.371)
    d.rod(q,p,.033,brass,'metal',5,.014)
    d.ball(...p,.053,.082,.051,j%2?pearl:gilt,'lamp',6)
  }
  for(let i=0;i<9;i++){
    const a=i*TAU/9
    d.ball(...local(.364*sin(a),.364*cos(a),1.947),.141,.144,.124,gilt,'shade',6)
  }
  d.ball(...local(0,0,1.958),.267,.257,.173,pearl,'lamp',10)
  lamp(ctx,...d.world(...local(0,0,2.062)),0xff7550,6.415,.143,10.071,.653,'plate')
  cut('heart')
}

function stem(d,base,tip,bow,facing){
  // Cantilevered copper frond. Its backing stay is visible between the
  // buds when the player looks lengthwise up the wall.
  const at=t=>base.map((x,i)=>x+(tip[i]-x)*t+bow[i]*sin(Math.PI*t))
  for(let i=0;i<18;i++){
    const a=at(i/18),b=at((i+1)/18)
    d.rod(a,b,.076-.041*i/18,bronze,'metal',6,.076-.041*(i+1)/18)
    const rim=p=>[p[0],p[1]+.031*facing,p[2]+.057]
    d.rod(rim(a),rim(b),.019,brass,'shade',4)
  }
  return at
}
function frond(d,from,to,width,bow,rose=false){
  const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy)
  const nx=-dy/length,ny=dx/length
  petal(d,(t,u)=>{
    const bend=sin(t*Math.PI),w=width*(.041+.959*bend)
    const v=w*u+bow*bend
    return [from[0]+dx*t+nx*v,from[1]+dy*t+ny*v,
      from[2]+(to[2]-from[2])*t+(.222-.179*Math.abs(u))*bend]
  },rose?[0x5a1332,0xbb443b,0xff9368,0xffbf85]:[0x13283b,0x195552,0x5aaf88,0x92b89a],true)
}

function trellis(ctx,d,s){
  const q=(x,y,z)=>[s*x,y,z]
  const main=stem(d,q(1.131,6.085,1.331),q(10.64,9.523,1.221),q(.246,-1.161,.324),-1)
  const curl=stem(d,q(2.209,6.176,1.277),q(9.919,6.373,1.308),q(.066,.274,.431),1)
  for(const [t,x,y,w,b] of [
    [.134,4.578,8.108,.373,-.378],[.263,6.112,8.468,.491,-.446],
    [.417,7.919,8.793,.441,-.201],[.602,9.154,9.514,.364,.049],
    [.773,9.829,10.576,.312,.529],[.913,10.265,10.932,.236,.314]
  ])frond(d,main(t),q(x,y,1.253),w,s*b)
  for(const [t,x,y,w,b]of [[.311,5.924,5.877,.231,.137],[.534,8.262,6.061,.303,.266],[.78,9.831,7.223,.254,-.156]]){
    frond(d,curl(t),q(x,y,1.341),w,s*b)
  }
  for(const t of [.253,.593,.831]){
    const p=curl(t),a=[p[0],p[1]-.377,.152]
    d.rod(p,a,.058,bronze,'metal',5,.114)
    d.ball(...p,.108,.118,.105,brass,'metal',6)
  }
  // A pearl drop joins the two curving rails. Above it, a detached bud
  // hangs on a Y-shaped stem, lit through smaller pieces of opal glass.
  for(const t of [.25,.485,.72,.87]){
    const p=main(t),v=curl(t)
    d.rod(p,v,.028,brass,'metal',5)
    d.ball(...v,.084,.12,.071,pearl,'shade',7)
  }
  const foot=q(10.642,9.504,1.237)
  d.rod(foot,q(10.687,9.9,.259),.11,bronze,'metal',8,.161)
  for(const j of [-1,0,1]){
    const tip=q(10.68+j*.574,11.703-.607*Math.abs(j),j?1.282:1.644)
    frond(d,foot,tip,j?.223:.398,s*j*.108,true)
  }
  d.ball(...foot,.229,.176,.219,brass,'metal',8)
  d.ball(...q(10.642,9.442,1.449),.127,.161,.122,gilt,'lamp',7)
  for(let i=0;i<12;i++){
    const u=(i+.5)/12
    const [x,y,z]=main(u)
    d.ball(x,y-.046,z+.03,.043,.049,.045,i%3?brass:pearl,i%3?'metal':'lamp',6)
  }
  const x=s*8.552
  d.block(x,6.074,.516,.243,1.635,1.041,malachite,'metal',.041)
  d.rod([x,7.397,.771],main(.739),.087,bronze,'metal',8,.052)
  lamp(ctx,...d.world(...q(9.431,6.562,1.479)),0xff926c,5.331,.083,0,1,'plate')
}

export function plazaFlower(ctx,d,cut){
  for(const s of pair){
    trellis(ctx,d,s)
    cut('leaf')
  }
  camellia(ctx,d,cut)
}
