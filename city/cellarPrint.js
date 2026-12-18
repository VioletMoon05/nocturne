import * as THREE from 'three'

const words=['RIVERGATE', 'NAVIGATION', 'SOUTH POINT', 'THE   AURELIA','PALACE  PIER',
  'THE  NORTH  STAR','EASTERN  LINE','WATER   STAIR','B O N D E D','MARINE   STORES',
  'FIRST   CLASS','SHIP’S  AGENT','RIVER  LINE','HARBOUR   HOTEL','PASSAGE','TELEGRAPH']

export function cellarPrint(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=2048;c.height=1024
  const g=c.getContext('2d')
  g.textAlign='center';g.textBaseline='middle'
  function frame(x,y,w,h,i,t){
    g.save()
    g.translate(x,y)
    const e=i%3
    g.fillStyle=e===0?'#2c2031':e===1?'#122635':'#194445'
    g.fillRect(0,0,w,h)
    g.strokeStyle='#c38e5d';g.lineWidth=3
    g.strokeRect(5,5,w-10,h-10)
    g.strokeStyle='#744744';g.lineWidth=2
    g.strokeRect(10,10,w-20,h-20)
    g.fillStyle='#fdde99'
    for(const s of [-1,1])for(const k of [-1,1]){
      const u=w*.5+s*(w*.5-10),v=h*.5+k*(h*.5-10)
      g.beginPath();g.arc(u,v,5,0,Math.PI*2);g.fill()
    }
    const m=w===128?58:(i%3===0?62:56)
    const family=i%3===0?'Georgia,serif':'Trebuchet MS,sans-serif'
    g.font='bold '+m+'px '+family
    const a=g.measureText(t).width
    if(w>128&&a<384){
      g.fillStyle='#b68a51'
      for(const s of [-1,1]){
        const x=.5*w+s*(a*.5+44)
        for(let j=-1;j<=1;j++)g.fillRect(x-11,h*.5+j*9,22,2)
      }
    }
    g.fillStyle='#ffdb9b'
    g.fillText(t,w*.5,h*.529,w-42)
    g.restore()
  }
  for(let i=0;i<16;i++)frame((i%4)*512,(i>>2)*128,512,128,i,words[i])
  for(let i=0;i<64;i++)frame((i%16)*128,512+(i>>4)*128,128,128,i,String(i+1).padStart(2,'0'))
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=6
  map.name='East bank • vitreous enamel'
  return map
}

export function plaque(d,id,x,y,z,w,h){
  const letter=id<16,p=letter?id:id-16
  const r=letter?.25:.0625
  const a=(p%(letter?4:16))*r
  const b=(letter?1:.5)-(Math.floor(p/(letter?4:16))+1)*.125
  d.panel(x,y,z,w,h,0xffffff,'badge',[
    [a+.001,b+.002],[a+r-.001,b+.002],[a+r-.001,b+.123],[a+.001,b+.123]
  ])
}
