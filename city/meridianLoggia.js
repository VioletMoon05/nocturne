import * as THREE from 'three'
import { TAU, HALF, sin, cos, random, rounded, tint } from './draft.js'
import { patch } from './pigment.js'
import { lamp } from './ornament.js'

const copper=0x8f5e42, gold=0xe0a868, iron=0x211c2d, mahogany=0x472533
const jade=0x25444d, light=0xffdba3

// The pile of the mohair is woven across the cushion, including its rollover.
// Keep warp and weft in physical coordinates, so the grain follows the seams.
function upholstery(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=256
  const g=c.getContext('2d',{willReadFrequently:true}),im=g.createImageData(256,256),r=random(1927)
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const k=(j*256+i)*4
    const thread=cos(TAU*(i+2*(j%4<2?1:0))/4)
    const gloss=sin(TAU*(i+3*j)/256)+sin(TAU*(5*i-7*j)/256)
    const value=201+9*gloss+13*thread+53*(r()-.5)
    im.data[k]=value+9
    im.data[k+1]=value
    im.data[k+2]=value+5
    im.data[k+3]=255
  }
  g.putImageData(im,0,0)
  const cloth=new THREE.CanvasTexture(c)
  cloth.wrapS=cloth.wrapT=THREE.RepeatWrapping
  cloth.colorSpace=THREE.SRGBColorSpace
  cloth.anisotropy=4
  return cloth
}

export function loungeMaterial(ctx,d){
  if(!d.materials.mohair){
    d.materials={...d.materials,mohair:ctx.ink(0xffffff,{name:'Meridian • wine mohair',
      vertexColors:true,map:upholstery(),lit:.68,rim:.31,side:THREE.DoubleSide})}
  }
}

// The two exposed ends of the back are cut on the same rake as the frame.
export function cushions(d){
  const ends=[-1,1]
  for(const s of ends){
    d.at(s*1.374,0,.307,0,()=>{
      d.solid(0,.386,0,rounded(.094,.188,.041,3),.613,mahogany,'metal')
      d.rod([0,.423,.063],[0,.993,.063],.012,copper,'metal',7)
      d.ball(0,.986,.005,.046,.042,.081,copper,'metal',8)
    })
    // A slotted bronze shoe anchors each arm to the ebonized seat rail.
    for(const z of [-.226,.228]){
      d.column(1.435*s,.392,z,.062,.035,copper,'metal',.058,10)
      d.column(1.435*s,.426,z,.055,.025,iron,'metal',.049,10)
    }
    d.rod([1.43*s,.784,.253],[1.372*s,.842,.312],.035,copper,'metal',8,.046,true)
  }
  const seat=[[.445,-.331,0x40142e],[.456,-.372,0x622434],[.48,-.384,0x98394d],
    [.511,-.377,0xa64c5b],[.535,-.343,0xac5867],[.543,-.289,0x9a4357],
    [.537,-.13,0x88304a],[.526,.017,0x7d2b40],[.531,.135,0x642439],[.509,.231,0x340f25]]
  const back=[[.496,.233,0x2d0a1a],[.56,.201,0x501326],[.626,.176,0x8c3043],
    [.696,.188,0x802e45],[.737,.197,0x72233b],[.755,.199,0x78263b],[.78,.198,0x822b46],
    [.847,.196,0x96354a],[.906,.203,0xa14050],[.944,.219,0xbb5366],[.974,.254,0xae4a5a],[.987,.294,0x703144]]
  for(const profile of [seat,back]){
    const upper=profile===back
    const distances=[0]
    for(let i=1;i<profile.length;i++){
      const [a,b]=profile[i-1],[x,y]=profile[i]
      distances.push(distances.at(-1)+Math.hypot(x-a,y-b))
    }
    for(let i=0;i<10;i++){
      const mid=(i-4.5)*.27
      const knot=cos(i*4.12)*.012
      const point=(u,k)=>{
        const [y,z,c]=profile[k]
        const bulge=Math.max(0,1-u*u)**.58
        const pull=upper?Math.exp(-((u/.43)**2)-((y-.755)/.059)**2):0
        const a=mid+.135*u
        const warm=.82+.095*sin(i*.91)+.046*cos(i*3)
        const tone=warm*(.39+.69*bulge+.14*u-.42*pull)
        return {
          pos:[a,y+(upper?0:.024*bulge)+knot*bulge*.196,
            z+(upper?-.043*bulge+.031*pull:-.012*bulge*Math.max(0,-z*2.5))],
          color:tint(c,tone),uv:[a*4.5,distances[k]*4.5]
        }
      }
      let last
      for(let j=0;j<=8;j++){
        const row=profile.map((_,k)=>point(j*.25-1,k))
        if(last)for(let k=1;k<row.length;k++){
          const q=[last[k-1],last[k],row[k],row[k-1]]
          patch(d,q.map(v=>v.pos),q.map(v=>v.color),'mohair',q.map(v=>v.uv))
        }
        if((!j&&!i)||(j===8&&i===9)){
          const edge=row.map(v=>v.pos)
          const base=upper?[edge[0][0],.699,.276]:[edge[0][0],.446,.041]
          for(let k=1;k<row.length;k++)
            patch(d,[base,edge[k-1],edge[k]],[0x230e19,0x572137,0x471b28])
          d.chain(edge,.006,0x8b4650,'paint',4)
        }
        last=row
      }
      if(upper){
        const [x,y,z]=point(0,5).pos
        d.ball(x,y,z-.003,.015,.015,.008,0x964d49,'velvet',7)
      }
    }
  }
  // Curved side rails and a recessed rear panel instead of a dark slab
  // behind the upholstery. Reachable from both sides of the loggia.
  d.solid(0,.433,.326,rounded(2.793,.101,.04,4),.521,0x26131e,'metal')
  for(const y of [.462,.926])d.rod([-1.377,y,.383],[1.377,y,.383],.014,mahogany,'metal',7)
  d.rod([-1.381,.981,.324],[1.381,.981,.324],.036,mahogany,'metal',12,.036,true)
  d.rod([-1.376,1.009,.305],[1.376,1.009,.305],.007,copper,'metal',6)
  d.rod([-1.39,.415,-.382],[1.39,.415,-.382],.009,copper,'metal',6)
}

// A pair of cast springers carries each segmental arch. The glass sits
// behind the front lip, separated from the rear coping by a deep soffit.
export function loggiaBay(ctx,d){
  const curve=(i,r,z)=>[1.385*sin(i*HALF/8)*r,3.636+.989*cos(i*HALF/8)*r,z]
  for(let i=-8;i<8;i++){
    const a=curve(i,1,.245),b=curve(i+1,1,.245)
    const top=y=>[y[0],4.794,y[2]]
    const A=curve(i,1,-.245),B=curve(i+1,1,-.245)
    patch(d,[a,b,top(b),top(a)],[0x754d40,0x754d40,0x142135,0x142135])
    patch(d,[A,B,top(B),top(A)],[0x3a3341,0x3a3341,0x131832,0x131832])
    patch(d,[a,A,B,b],[0x563838,0x261d2c,0x261d2c,0x563838])
    for(const s of [-1,1]){
      const dx=i+(i<0?1:0)
      const col=Math.abs(dx)>5?copper:gold
      d.rod(curve(i,1,.256*s),curve(i+1,1,.256*s),.032,col,'metal',6,.032,true)
    }
    const o=[0,3.64,0],P=curve(i,.976,0),Q=curve(i+1,.976,0)
    d.face([o,P,Q],i%2?0x4c958d:0x7496b3,'crystal')
    if(i%2===0)d.rod([0,3.641,0],P,.018,iron,'metal',5,.013)
  }
  for(const s of [-1,1]){
    d.block(1.389*s,3.534,0,.172,1.246,.539,jade,'marble',.035)
    d.block(1.414*s,3.481,0,.213,.088,.582,copper,'metal',.042)
    d.block(1.393*s,4.335,0,.34,.255,.682,0x344561,'marble',.081)
    d.block(1.392*s,4.59,0,.416,.188,.724,0x253247,'marble',.091)
    d.rod([-1.371,3.632,s*.025],[1.371,3.632,s*.025],.022,copper,'metal',6)
  }
  // Hang the lantern in front of the glass to preserve the headroom and
  // keep all reflections registered with the existing pavement lights.
  const z=.326
  d.block(0,4.621,.111,.23,.175,.521,iron,'metal',.037)
  d.column(0,4.038,z,.019,.604,copper,'metal',.02,7)
  for(const [y,r,h,t,c] of [[3.37,.014,.093,.103,copper],[3.46,.12,.037,.156,iron],
    [3.496,.158,.025,.166,gold],[3.521,.151,.463,.202,light],
    [3.984,.228,.035,.207,copper],[4.019,.21,.084,.068,iron],[4.103,.07,.039,.041,gold]]){
    d.column(0,y,z,r,h,c,c===light?'lamp':'metal',t,8)
  }
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    d.rod([.16*cos(a),3.519,z+.16*sin(a)],[.209*cos(a),3.99,z+.209*sin(a)],.011,iron,'metal',4)
  }
  lamp(ctx,...d.world(0,3.746,z),0xffac5d,2.12,.422,4.22,.896)
}
