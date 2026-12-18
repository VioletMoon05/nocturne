import * as THREE from 'three'
import { TAU, random } from './draft.js'
import { headboards, charts } from './arcadiaCharts.js'

// The six rows of gilt leather, four dust jackets, street lettering and
// leaded roundel share one set of inks. Each row fills a recessed shelf.
const W=1536,H=1536
const leaf='#ffda91', flax='#fff1bf', garnet='#8b2134', lead='#100e1c', umber='#3e202e'
const jade='#21636a', turquoise='#50b3aa', deep='#13203a', brick='#d44631'

function crop(x,y,w,h) {
  const a=(x+2)/W,b=1-(y+h-2)/H,c=(x+w-2)/W,d=1-(y+2)/H
  return [[a,b],[c,b],[c,d],[a,d]]
}
export const paperEdge=crop(0,0,144,46)
export const binding=i=>crop(768,128*(i%6),768,128)

// The same cutting list is used for the print and for the books drawn
// out a little from their neighbours. Atlas positions stay on a seam.
export const spines=Array.from({length:6},(_,row)=>{
  const rand=random(7433+row*233),result=[]
  for(let x=0;x<757;){
    const w=Math.min(768-x,18+Math.floor(rand()*24)),set=1+Math.floor(rand()**2*5)
    const color=Math.floor(rand()*10),title=Math.floor(rand()*10),h=83+rand()*40
    for(let i=0;i<set&&x+w<=768;i++){
      const y=Math.round(126-h-(rand()-.5)*3)
      const u=Math.max(2,x),v=Math.min(x+w,766)
      const a=(768+u+.18)/W,b=1-(row*128+126)/H,c=(768+v-.12)/W,d=1-(row*128+y)/H
      result.push({x,y,w,color,title,i,left:(u-2)/764,right:(v-2)/764,height:(126-y)/124,
        coords:[[a,b],[c,b],[c,d],[a,d]]})
      x+=w
    }
  }
  return result
})
export const jacket=i=>crop(192*(i%4),768,192,272)
export const page=i=>crop(192*(i%4),1040,192,240)
export const legend=i=>crop(768+i*384,768,384,128)
export const wing=crop(768,896,768,128)
export const sky=crop(0,1280,1024,256)
export const transom=crop(1024,1280,144,256)
export const rug=crop(1168,1280,256,256)
export const ticket=i=>crop(1424,1280+32*(i%8),112,32)
export const cartouche=i=>crop(768+384*(i%2),1024+128*(i>>1),384,128)
export function roseUV(u,v){
  return [(384+381*u)/W,1-(384-381*v)/H]
}

export function bookPrint(ink){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return ink(0xffffff,{vertexColors:true})
  const can=document.createElement('canvas')
  can.width=W;can.height=H
  const g=can.getContext('2d'),rand=random(32753)
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const disk=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  const path=(c,p,w=0)=>{
    const q=new Path2D(p)
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(q)}
    else{g.fillStyle=c;g.fill(q)}
  }
  const line=(c,w,x,y,u,v)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  const frame=(c,w,x,y,a,b)=>{g.strokeStyle=c;g.lineWidth=w;g.strokeRect(x,y,a,b)}
  const grad=(x,y,u,v,...c)=>{
    const blend=g.createLinearGradient(x,y,u,v)
    c.forEach((color,i)=>blend.addColorStop(i/(c.length-1),color))
    return blend
  }
  function at(x,y,a,f){
    g.save();g.translate(x,y);g.rotate(a);f();g.restore()
  }
  function star(x,y,r,c=flax){
    at(x,y,0,()=>{
      g.scale(r,r)
      path(c,'M0 -1 L.145 -.181 L.78 0 L.145 .181 L0 1 L-.145 .181 L-.78 0 L-.145 -.181Z')
    })
  }
  function type(s,x,y,w,h,c,face='Georgia',weight='normal'){
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
    g.font=weight+' '+h+'px '+face
    g.fillText(s,x,y,w)
  }

  // One blue hour in an old harbour. Each strip of water reflects the
  // moon through a different piece of rose, amber or lapis glass.
  at(384,384,0,()=>{
    rect(lead,-384,-384,768,768)
    g.beginPath();g.arc(0,0,380,0,TAU);g.clip()
    rect(grad(0,-360,0,380,deep,'#1e4382','#ac4273','#fb7750','#351b49',jade),-384,-384,768,768)
    for(let i=0;i<64;i++)at(0,-97,i*TAU/64,()=>{
      path(i%3?'#ffd58817':'#58daeb29','M0 0L-30 -550L14 -550Z')
      line('#20152e86',2,0,0,-30,-550)
    })
    for(let i=0;i<143;i++)star(rand()*695-347,rand()*396-330,rand()**3*12+1,leaf)
    disk(lead,0,-97,154)
    disk('#dd793d',0,-97,149)
    disk(leaf,0,-97,139)
    disk(flax,0,-97,127)
    disk(lead,41,-126,109)
    disk(grad(-51,-180,86,-34,'#243265','#854b80'),41,-126,103)
    for(let i=0;i<19;i++)star(15+rand()*89,-188+135*rand(),rand()*9+1)
    star(49,-136,46)
    for(const s of [-1,1])for(let i=0;i<13;i++){
      const x=s*(89+i*24),h=51+rand()*86+113*i/13
      rect(i%2?deep:umber,x-14,113-h,28,h)
      rect(lead,x-11,103-h,22,12)
      for(let a=0;a<3;a++)for(let b=0;b<h-17;b+=9)
        if(rand()>.53)rect(rand()<.2?turquoise:leaf,x-10+a*7,122-h+b,3.7,5.5)
    }
    for(let k=-3;k<=3;k++){
      const x=k*40,h=k===0?191:119+rand()*26
      rect(lead,x-20,124-h,40,h)
      rect(lead,x-13,108-h,26,18)
      rect(lead,x-6,98-h,12,13)
      rect(lead,x-1,76-h,2,41)
      for(let a=-1;a<=1;a++)rect(k===0?flax:leaf,x+a*9-2,119-h,4,22)
      for(let i=0;i<h-35;i+=13)for(let j=-1;j<=1;j++)if(rand()>.4)rect(leaf,x+j*9-2,148-h+i,4,7)
    }
    rect(grad(0,119,0,314,'#792d4a','#305273',deep),-366,119,732,240)
    for(let i=0;i<21;i++){
      const y=119+i*9
      rect(lead,-367,y,734,2)
      const r=29+i*4
      for(let k=-4;k<=4;k++){
        const x=k*74+rand()*43-48
        rect(k===0?leaf:rand()<.6?turquoise:'#fe664b',x,y+2,rand()*(k===0?r:42),5)
      }
    }
    for(let j=0;j<18;j++)at(0,0,TAU*j/18,()=>{
      line(lead,5,0,-375,0,-276)
      path(lead,'M0 -289L51 -326L0 -374L-51 -326Z')
      path(j%3===0?garnet:jade,'M0 -296L43 -326L0 -367L-43 -326Z')
      star(0,-328,j%3===0?27:19)
    })
    for(const [r,c,w]of [[279,lead,6],[289,leaf,4],[357,lead,5],[366,leaf,4],[375,lead,8]]){
      g.beginPath();g.arc(0,0,r,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()
    }
  })

  const binders=['#482034','#263654','#476364','#6c2c2c','#842739','#6c4732','#214843','#384262','#335060','#9f663c']
  const titles=['THE TIDES','MERCURY','IRIS','ESSAYS','OPAL','LETTERS','VERSES','ARCADIA','THE STARS','THE SEA']
  for(let j=0;j<6;j++)at(768,128*j,0,()=>{
    rect(lead,0,0,768,128)
    for(const {x,y,w,color,title,i}of spines[j]){
      rect(binders[color],x,y,w-1,127-y)
      rect(grad(x,y,x+w,y,'#090b18b9','#fbc4612e','#ffdda809','#18081945','#08091eb8'),x,y,w-1,127-y)
      for(const k of [y+6,y+11,112,118])rect('#db9857',x+2,k,w-5,1.6)
      rect(umber,x+1,y+16,w-3,29)
      at(x+w*.5,y+30,-TAU*.25,()=>type(titles[title],0,0,26,7,leaf))
      type(['I','II','III','IV','V'][i],x+w*.5,97,w-3,8,leaf)
      if(w>18&&y<32)star(x+w*.5,80,5,leaf)
    }
    rect(grad(0,0,0,128,'#08091ecc','#230d1e2d','#fff3c00d','#10091493'),0,0,768,128)
  })

  // Small, legible first editions in the bows and on the library desks.
  for(let i=0;i<4;i++)at(i*192,768,0,()=>{
    rect([jade,garnet,deep,'#c16532'][i],0,0,192,272)
    frame(leaf,2,8,8,176,256);frame(leaf,1,12,12,168,248)
    rect(lead,17,19,158,178)
    disk([turquoise,brick,'#4b7184',jade][i],96,107,67)
    disk(leaf,96,107,56)
    if(i===0){
      for(let b=-4;b<=4;b++){
        const h=52+Math.abs(b)*11+rand()*29
        rect(deep,89+b*16,179-h,14,h)
        rect(deep,94+b*16,158-h,4,40)
        for(let j=1;j<h-5;j+=10)rect(flax,94+b*16,179-h+j,4,6)
      }
    }else if(i===1){
      path(garnet,'M28 151Q101 163 159 62Q169 136 96 172Z')
      path(lead,'M73 166Q99 135 94 116Q64 99 76 77Q66 31 121 53L125 76L137 90L127 93L124 112L112 111Q111 147 139 169Z')
      disk(brick,97,84,5);star(64,66,13)
    }else if(i===2){
      disk(deep,109,90,44)
      for(let k=0;k<20;k++)star(34+rand()*124,37+rand()*130,rand()*9+2)
      star(104,86,31)
    }else{
      path(deep,'M26 150L98 134L167 116L140 162L47 172ZM91 48L95 123L30 137ZM102 60L157 109L102 123Z')
      for(let k=0;k<5;k++)rect(turquoise,46+k*12,156+k*6,54,2)
    }
    type(['THE TERRACES','A SILK VEIL','ASTRAL','PASSAGE'][i],96,220,154,27,flax)
    type(['C. RIDGE','IVY DALE','B. POE','M. FEN'][i],96,246,142,13,leaf)
  })
  // Two tiny poems from the open almanac on the lectern.
  const verses=[
    ['A coin in the water,','a thread on the quay.','A lamp at the window','keeps watch over me.','','The last car for home','goes round by the bay.','I follow the moon','the long way.'],
    ['The clock on the bridge','has a star for a hand.','It points out to sea','and then back to land.','','When twelve lights go dark','and the first gulls appear,','I fold up my map.','The morning is here.']
  ]
  for(let i=0;i<4;i++)at(i*192,1040,0,()=>{
    rect(grad(0,0,192,0,...(i%2?['#a98665',flax,'#e1c498']:['#e1c498',flax,'#a98665'])),0,0,192,240)
    type(['ON THE MOON','IV','THE TWELVE SIGNS','V'][i],96,27,149,13,umber)
    rect(umber,28,41,136,1)
    if(i%2){
      for(const [j,words]of verses[i>>1].entries())type(words,96,62+j*16,144,12,umber)
    }else{
      disk(umber,96,124,65);disk(leaf,96,124,63);disk(deep,96,124,56)
      if(!i){disk(leaf,96,124,39);disk(deep,107,117,35)}
      for(let j=0;j<12;j++)at(96,124,TAU*j/12,()=>{
        star(0,-48,6,flax);if(i)line(leaf,1,0,0,0,-48)
      })
    }
    type(String(77+i),96,221,25,11,umber)
  })
  const tools={g,at,rect,disk,grad,path,line,star,type,frame}
  headboards(tools)
  charts(tools)
  at(768,896,0,()=>{
    rect(grad(0,0,0,128,deep,umber,lead),0,0,768,128)
    type('B O O K S   •   P R I N T S   •   M A P S',384,67,648,37,flax)
    for(const s of [-1,1]){
      star(384+s*343,64,24,leaf)
      rect(leaf,7,64+s*45,754,2.5)
      rect('#c38751',9,64+s*51,750,1.5)
    }
  })
  for(let j=0;j<4;j++)at(768+j%2*384,1024+(j>>1)*128,0,()=>{
    rect(j===0?garnet:deep,0,0,384,128)
    frame(leaf,3,10,10,364,108);frame(leaf,1,15,15,354,98)
    type(['O P E N   L A T E','FIRST  EDITIONS','RARE   BOOKS','NIGHT  DESK'][j],192,65,293,42,flax)
    for(const s of [-1,1])star(192+s*162,64,13)
  })
  // A spare corner beyond the circular plate carries the edges of the
  // folded signatures in the stacks on the desk.
  rect(grad(0,0,0,46,'#573929','#ac7450','#d7a967','#d7ab78','#91613c','#5b382d'),0,0,144,46)
  for(let i=0;i<34;i++)rect(i%3?'#542b2249':'#ffeac97a',0,rand()*44+1,144,.35+.811*rand())
  for(let i=0;i<128;i++)rect('#5e301d52',rand()*144,rand()*46,rand()*5,.4+rand())
  const tex=new THREE.CanvasTexture(can)
  tex.name='Arcadia • printer’s plates'
  tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace
  return ink(0xffffff,{map:tex,vertexColors:true,emissive:.68,lit:.25,rim:.03})
}
