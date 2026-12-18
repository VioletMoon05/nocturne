import * as THREE from 'three'
import { HALF, sin, cos } from './draft.js'

export const iron=0x101627, gunmetal=0x1e2a41, edge=0x354665, slate=0x203456
export const brass=0x946140, rim=0xd59759, pine=0x164044, red=0x792439
export const black=0x050a15, ivory=0xffdc9c, citrine=0xfba64c, glass=0x96a9ba
const words=['THE LARK','ELEVATED','LARKSPUR','SOUTH FOUNDRY','LARKSPUR   •   SOUTH FOUNDRY',
  'NIGHT EXPRESS','45','46','TICKETS','TO TRAINS','UPTOWN','DOWNTOWN','21','22','23','LOCAL']

export function larkInk(ctx) {
  let map=null
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas')
    c.width=1024
    c.height=1024
    const g=c.getContext('2d')
    g.textBaseline='middle'
    g.fillStyle='#ffffff'
    for(const [i,word] of words.entries()){
      const point=Math.min(103,Math.floor(654/word.length))
      const serif=i===0||i===2||i===3
      g.font=serif?'600 '+point+'px Georgia,serif':'600 '+point+'px "Trebuchet MS", sans-serif'
      const widths=Array.from(word,l=>g.measureText(l).width)
      const length=widths.reduce((a,b)=>a+b)
      const gap=Math.min(point*.28,(464-length)/(widths.length-1))
      let x=(i%2)*512+(512-length-gap*(word.length-1))*.5
      const y=(i>>1)*128+68
      for(const [j,char] of [...word].entries()){
        g.fillText(char,x,y)
        x+=widths[j]+gap
      }
    }
    map=new THREE.CanvasTexture(c)
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
  }
  ctx.materials.lark=ctx.ink(0xffffff,{vertexColors:true,map,alphaTest:.33,emissive:.88})
}

export function stencil(d,id,x,y,z,w,h,color=ivory) {
  const i=typeof id==='string'?words.indexOf(id):id
  if(i<0)throw Error('Missing elevated train sign '+id)
  const a=(i%2)*.5,b=1-(1+(i>>1))*.125
  d.panel(x,y,z,w,h,color,'lark',[[a,b],[a+.5,b],[a+.5,b+.125],[a,b+.125]])
}

// A three-feathered bird spreads from the central lozenge. Each wing is
// made from separate pieces of brass with narrow reveals between them.
export function badge(d,x,y,z,scale=1,glow=false) {
  d.at(x,y,z,0,()=>{
    const point=(u,v,w=0)=>[u*scale,v*scale,w]
    const skin=glow?'lamp':'metal'
    const pair=(points,c)=>d.face(points.map(([u,v])=>point(u,v)),c,skin)
    for(const s of [-1,1]){
      for(let n=0;n<3;n++) {
        const w=(1.24-.218*n)*s,t=.289-n*.194
        let p=[[s*.206,t-.237],[w,t-.134],[w+s*.151,t],[s*.219,t-.143]]
        if(s<0)p=p.reverse()
        pair(p,n===0?rim:brass)
      }
    }
    pair([[0,-.476],[.171,0],[0,.417],[-.171,0]],glow?ivory:rim)
  })
}

// Elliptical rail. Its folded edge catches a line of light independently
// of the handrail or window under it.
export function arch(d,x,y,z,rx,ry,r,color,n=12,kind='metal',a=0,b=2*HALF) {
  let p=[x+rx*cos(a),y+ry*sin(a),z]
  for(let j=1;j<=n;j++){
    const t=a+(b-a)*j/n
    const q=[x+rx*cos(t),y+ry*sin(t),z]
    d.rod(p,q,r,color,kind,4)
    p=q
  }
}

export function hanging(d,x,y,z,w=.18,warm=true) {
  const bulb=warm?0xffcd85:0x97d8e1
  d.column(x,y-.168,z,w*.231,.093,iron,'metal',w*.683,6)
  d.column(x,y-.084,z,w*.674,.215,bulb,'lamp',w*.851,6)
  d.column(x,y+.114,z,w,.118,gunmetal,'metal',w*.473,6)
  d.column(x,y+.216,z,w*.273,.196,brass,'metal',w*.238,5)
}
