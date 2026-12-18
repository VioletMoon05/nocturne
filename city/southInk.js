import * as THREE from 'three'
import { alphabet } from '../render/transoms.js'
import { TAU, cos, sin } from './draft.js'

// These plates sit behind glass and hand-bent tubes. Each horizontal
// strip is used at a different physical scale, down to the flower labels.
const strips=[
 ['RADIO HALL','#66d4fc','#162235',true],
 ['MAYFAIR','#ffba8e','#3a1022',false],
 ['ON THE AIR','#ff353d','#2c121e',true],
 [],
 ['MONROE FLOWERS','#fcd1b2','#0e302f',false],
 ['NIGHT ORCHESTRA','#f8c78a','#2f1924',false],
 ['APARTMENTS','#ffcf8a','#422128',false],
 ['EVENING SETS','#fbdeb4','#5b2133',false],
 [],[],
 ['PALM COURT','#ffdf9d','#122d32',false],
 ['FLEURS','#ffe9c7','#173731',false],
 ['LONG PLAY','#ff9987','#351431',true],
 ['STARDUST','#82cbff','#192338',true]
]
const H=128*strips.length

// Read from the same centre and angular sweep as the physical VU hand.
function instrument(g) {
  g.save()
  g.translate(128,1152)
  const ivory=g.createRadialGradient(0,14,9,0,0,125)
  ivory.addColorStop(0,'#fff1c4')
  ivory.addColorStop(.81,'#f3c477')
  ivory.addColorStop(1,'#9e6035')
  g.fillStyle=ivory
  g.fillRect(-128,-128,256,256)
  const ink='#391e21',red='#a12b22'
  const arc=(r,w,c,start,end)=>{
    g.beginPath()
    g.strokeStyle=c;g.lineWidth=w
    g.arc(0,0,r,start-HALF_PI,end-HALF_PI)
    g.stroke()
  }
  const HALF_PI=TAU/4
  arc(119,2,ink,0,TAU)
  arc(89,1,ink,-1.466,1.466)
  arc(102,2,ink,-1.466,.732)
  arc(102,6,red,.732,1.466)
  g.textAlign='center';g.textBaseline='middle'
  g.font='bold 13px Georgia, serif'
  for(let j=0;j<49;j++){
    const a=(j-24)*1.466/24
    g.save()
    g.rotate(a)
    g.fillStyle=j>36?red:ink
    g.fillRect(-.785,-100,1.6,j%4===0?11:j%2===0?7:4)
    if(j%4===0){
      const db=['−20','15','12','10','8','6','4','3','2','0','+1','2','3'][j/4]
      g.fillText(db,0,-80)
    }
    g.restore()
  }
  g.fillStyle=ink
  g.font='bold 26px Georgia,serif'
  g.fillText('R H',0,42)
  g.font='bold 11px Georgia,serif'
  g.fillText('V O L U M E',0,62)
  g.fillRect(-62,42,29,2)
  g.fillRect(33,42,29,2)
  g.font='italic 10px Georgia,serif'
  g.fillText('Model Nº 38',0,86)
  g.restore()
}
export function southInk(ctx){
  if(!globalThis.document?.createElementNS||typeof Path2D==='undefined')return ctx.materials.lamp
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=H
  const g=canvas.getContext('2d')
  if(!g)return ctx.materials.lamp
  const glyphs=Object.fromEntries(Object.entries(alphabet).map(([k,s])=>[k,new Path2D(s)]))
  function lamp(text,tone){
    const pitch=Math.min(101,846/text.length)
    const scale=Math.min(2.884,pitch/22)
    g.lineCap='round';g.lineJoin='round'
    for(const [j,c] of Array.from(text).entries()){
      if(!glyphs[c])continue
      g.save()
      g.translate(512+(j+.5-text.length*.5)*pitch-9*scale,64-14.5*scale)
      g.scale(scale,scale)
      for(const [w,col,opacity] of [[9.515,tone,.093],[7.016,tone,.156],[4.717,tone,.315],
        [2.453,tone,.79],[1.386,tone,1],[.713,'#fff9e4',.819]]){
        g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=opacity;g.stroke(glyphs[c])
      }
      g.restore()
    }
  }
  for(const [j,[text,ink,bg,neon]] of strips.entries()){
    if(!text)continue // Tickets, the instrument and florist's tissue.
    g.save()
    g.translate(0,j*128)
    g.fillStyle=bg;g.fillRect(0,0,1024,128)
    g.strokeStyle='#92603e';g.lineWidth=2;g.strokeRect(5,5,1014,118)
    if(neon)lamp(text,ink)
    else{
      g.textAlign='center';g.textBaseline='middle'
      const size=Math.min(97,1164/text.length)
      g.font='bold '+size+'px Georgia,serif'
      const widths=Array.from(text,c=>g.measureText(c).width)
      const total=widths.reduce((a,b)=>a+b,0)
      const spacing=Math.min(size*.36,(871-total)/(text.length-1))
      let x=(1024-total-(text.length-1)*spacing)/2
      for(const [i,w] of widths.entries()){
        g.fillStyle='#a36837'
        g.fillText(text[i],x+w*.5,74)
        g.fillStyle=ink
        g.fillText(text[i],x+w*.5,70)
        x+=w+spacing
      }
    }
    for(const side of [-1,1]){
      const x=512+side*463
      g.save();g.translate(x,64)
      for(let i=0;i<12;i++){
        const a=i*TAU/12
        g.beginPath()
        g.moveTo(0,0)
        g.lineTo(17*cos(a-.155),32*sin(a-.155))
        g.lineTo(27*cos(a),44*sin(a))
        g.lineTo(17*cos(a+.155),32*sin(a+.155))
        g.closePath()
        g.fillStyle=i%2?ink:'#b9784c';g.fill()
      }
      g.fillStyle=bg;g.beginPath();g.arc(0,0,8,0,TAU);g.fill()
      g.restore()
    }
    g.restore()
  }
  for(const [j,name] of ['Posies','Anemones','Roses','Peonies'].entries()){
    g.save()
    g.translate(256*j,384)
    g.fillStyle='#f1d5a6';g.fillRect(0,0,256,128)
    g.strokeStyle='#6e322d';g.lineWidth=4;g.strokeRect(6,6,244,116)
    g.lineWidth=2;g.strokeRect(12,12,232,104)
    g.textAlign='center'
    g.font='bold italic 45px Georgia,serif';g.fillStyle='#542637'
    g.fillText(name,128,61,204)
    g.font='bold 29px Georgia,serif'
    g.fillText(['10¢','15¢','20¢','25¢'][j]+'   a bunch',128,94,191)
    g.restore()
  }
  instrument(g)
  // Tissue paper for the tucked bouquets. One turn of the cone gets
  // a row of small engraved flowers and a double-ruled upper edge.
  g.save()
  g.translate(256,1024)
  g.fillStyle='#e4c6a1';g.fillRect(0,0,768,256)
  g.fillStyle='#b77e62'
  for(const j of [9,16,213])g.fillRect(0,j,768,3)
  for(let i=0;i<18;i++)for(let j=0;j<4;j++){
    g.save()
    g.translate(10+(i+.46*(j%2))*42,39+j*47)
    g.rotate(.26*i-.78*j)
    g.fillStyle=j%2?'#d49b7c':'#c48a6f'
    for(let k=0;k<6;k++){
      g.rotate(TAU/6)
      g.beginPath();g.ellipse(0,7,2.1,5.4,0,0,TAU);g.fill()
    }
    g.restore()
  }
  g.restore()
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.flipY=false
  map.anisotropy=4
  map.name='Southwest • glass letters'
  return ctx.ink(0xffffff,{vertexColors:true,map,emissive:1.031})
}

export function lettering(d,index,x,y,z,w,h){
  const a=(128*index+2)/H,b=a+124/H
  d.panel(x,y,z,w,h,0xffffff,'southInk',[[.002,b],[.998,b],[.998,a],[.002,a]])
}

export function ticket(d,x,y,z,index){
  const u=index*.25+.002,v=u+.246
  d.column(x,y-.178,z-.012,.008,.208,0x91693e,'metal',.008,4)
  d.block(x,y-.008,z-.014,.266,.145,.023,0x574836,'metal')
  d.panel(x,y,z,.254,.129,0xffffff,'southInk',[[u,510/H],[v,510/H],[v,386/H],[u,386/H]])
}

export function tissue(d,points,color,a,b){
  const top=1028/H,bottom=1264/H
  d.face(points,color,'southInk',[[a,top],[b,top],[b,bottom],[a,bottom]])
}

export function dialFace(d,x,y,z,r) {
  const pts=[],uv=[]
  for(let j=0;j<32;j++){
    const a=j*TAU/32
    pts.push([x+r*cos(a),y+r*sin(a),z])
    uv.push([(128+122*cos(a))/1024,(1152-122*sin(a))/H])
  }
  d.face(pts,0xffffff,'southInk',uv)
}
