import * as THREE from 'three'
import { random } from '../city/draft.js'

// One embossing sheet for the five cases carried along the boulevards.
// The buckles, banding, feet and lid joint are part of the skinned bag.
const w=512,h=352
function morocco(){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=2*h
  const c=canvas.getContext('2d'),rng=random(1936)
  const rect=(col,x,y,a,b)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
  function frame(x,y,x1,y1,r,col,weight){
    c.beginPath();c.moveTo(x+r,y)
    c.arcTo(x1,y,x1,y1,r);c.arcTo(x1,y1,x,y1,r)
    c.arcTo(x,y1,x,y,r);c.arcTo(x,y,x1,y,r)
    c.closePath();c.strokeStyle=col;c.lineWidth=weight;c.stroke()
  }
  const light=c.createLinearGradient(0,0,74,h)
  light.addColorStop(0,'#723522');light.addColorStop(.16,'#985139')
  light.addColorStop(.49,'#733025');light.addColorStop(1,'#512324')
  rect(light,0,0,w,h)
  // Two offset impressions leave the irregular worn lip of each grain.
  for(let i=0;i<14692;i++){
    const x=rng()*w,y=rng()*h,a=.41+rng()*5.63,b=.74+rng()*2.143
    c.beginPath();c.ellipse(x,y,a,b,(rng()-.5)*1.09,0,2*Math.PI)
    c.fillStyle=i%3?'#390f121c':'#fcce8417';c.fill()
    rect('#edb36a38',x,y-b,a*.88,.77)
    rect('#1a071052',x-a*.5,y+b,a*.93,.94)
  }
  for(const a of [0,1]){
    const k=6*a
    frame(3+k,4+k,509-k,348-k,22-k,'#a85631',2.47)
    frame(4+k,3+k,507-k,346-k,21-k,'#391420',2)
    frame(100+k,29+k,412-k,320-k,27-k,'#b4754a',2.56)
    frame(102+k,28+k,410-k,318-k,26-k,'#3a1616',2.34)
  }
  c.setLineDash([4,5])
  frame(15,16,497,335,16,'#dc9f63',1.36)
  for(const x of [81,431]) {
    rect('#15061764',x-18,0,37,h)
    for(const s of [-1,1]){
      const z=x+19*s
      c.beginPath();c.moveTo(z,9);c.lineTo(z,h-8)
      c.strokeStyle='#efb16d';c.lineWidth=1.44;c.stroke()
    }
  }
  c.setLineDash([])
  // Take a second impression of the leather before applying the worn
  // travel tickets. Each carries its owner's initials on the lock plate.
  c.drawImage(canvas,0,0,w,h,0,h,w,h)
  rect('#20112e45',0,h,w,h)
  for(const row of [0,1]){
    c.save()
    c.translate(0,row*h)
    c.save()
    c.translate(row?322:178,row?173:232);c.rotate(row?.257:-.213)
    rect('#270d1dd7',-57,-38,120,84)
    rect('#d8ad73',-60,-42,120,81)
    rect(row?'#731f2c':'#243e52',-55,-37,110,71)
    c.fillStyle=row?'#f5c87a':'#de6946'
    c.beginPath();c.arc(22,-14,18,0,Math.PI*2);c.fill()
    for(let j=0;j<8;j++){
      const rise=j===2?25:6+rng()*11
      rect('#ddbf84',-53+8*j,-rise,7,rise)
    }
    rect('#ffdd84',-55,0,110,1.71)
    c.fillStyle='#ffe1a5';c.textAlign='center';c.font='bold 22px Georgia,serif'
    c.fillText(row?'MONARCH':'MERCER',0,25,99)
    for(let i=0;i<26;i++)rect('#c6754663',rng()*118-59,rng()*79-41,rng()*9,1.93)
    c.restore()
    frame(207,47,305,86,7,'#d28c46',3)
    rect('#2e1321',210,51,92,32)
    c.font='20px Georgia,serif';c.fillStyle='#dfa460';c.textAlign='center'
    c.fillText(row?'E  •  F':'M  •  V',256,74)
    c.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.name='Mercer • pressed Morocco leather'
  map.anisotropy=4
  map.colorSpace=THREE.SRGBColorSpace
  return map
}

export function casePanel(house){
  const map=morocco()
  const g=new THREE.BufferGeometry()
  const p=[],uv=[],idx=[]
  // The original case is a superellipse loft. Fit the two sewn panels
  // to that profile and leave room at each rounded end for the piping.
  for(const side of [-1,1])for(let j=0;j<2;j++)for(let i=0;i<=12;i++){
    const z=side*(.195-.39*i/12)
    const t=j?.986:1
    const width=.09*t*(1-(Math.abs(z)/(.227*t))**(2/.28))**.14
    const a=p.length/3
    p.push(side*(width+.00129),(j?.674:.397)-.85,z)
    uv.push(i/12,.502+j*.496)
    if(i&&j)idx.push(a-14,a-13,a,a-14,a,a-1)
  }
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const other=g.clone()
  for(let i=0;i<other.attributes.uv.count;i++)other.attributes.uv.setY(i,g.attributes.uv.getY(i)-.5)
  const m=house.ink(0xffffff,{map,lit:.935,rim:.39,emissive:.074})
  function attach(a,id){
    const panel=new THREE.Mesh((id+Number(a.style.woman))%2?g:other,m)
    panel.name='Mercer • saddle stitch'
    a.bones[a.rig.arms[1].hand].add(panel)
  }
  function dispose(){g.dispose();other.dispose();map.dispose()}
  return {attach,dispose}
}
