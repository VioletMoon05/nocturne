import { CanvasTexture, SRGBColorSpace } from 'three'
import { TAU, random } from './draft.js'

const wine='#913d39', face='#2a2737', blue='#253656', gold='#c58c49', pine='#153838'
const ivory='#ead2a0', pear='#fff1cd', brass=0xb27d4c
const menus=[[624,4,188,262],[820,4,188,262]]
const tags=[[624,273,188,98],[820,273,188,98]]

// One sheet carries the original stationery, brass key plates and the
// porter’s hotel labels. All the paper is mounted to physical objects.
function print(g){
  const rand=random(79305)
  function fill(c,x,y,w,h){
    g.fillStyle=c
    g.fillRect(x,y,w,h)
  }
  function frame(c,x,y,w,h,r=1){
    g.lineWidth=r;g.strokeStyle=c
    g.strokeRect(x,y,w,h)
  }
  function line(c,x,y,X,Y,w=1){
    g.strokeStyle=c;g.lineWidth=w
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  }
  function name(c,x,y,label,size,width,style='bold',font='Georgia',pos='center'){
    g.font=style+' '+size+'px "'+font+'", serif'
    g.fillStyle=c;g.textAlign=pos
    g.fillText(label,x,y,width)
  }
  function tip(c,x,y,t){
    g.fillStyle=c;g.beginPath()
    g.moveTo(x,y-2*t);g.lineTo(x+t,y);g.lineTo(x,y+2*t);g.lineTo(x-t,y)
    g.closePath();g.fill()
  }
  function crest(x,y,c){
    for(let i=-4;i<=4;i++){
      const h=12-Math.abs(i)*2
      fill(c,x+i*4-1,y-h,2,h)
    }
    tip(c,x,y-17,2)
  }
  fill(blue,0,0,1024,512)
  const paper=g.createLinearGradient(0,0,616,0)
  for(const [t,c] of [[0,'#d1a476'],[.027,ivory],[.221,pear],[.466,ivory],[.5,'#916148'],[.532,ivory],[.705,pear],[.954,ivory],[1,'#b78356']]){
    paper.addColorStop(t,c)
  }
  fill(paper,0,0,616,380)
  for(let i=0;i<3200;i++)fill(i%2?'#522a160f':'#fffff611',rand()*616,rand()*380,.65+rand()*2,.48+rand())
  const arrivals=[
    ['S. A. Wilder','Monarch','411','8.15'],['Iris Quill','West Quay','318','8.32'],
    ['M. H. Field','Belmont','605','8.45'],['Florence Vale','Carlton','402','9.08'],
    ['H. Montiel','Madison','707','9.20'],['Emile Voss','West Quay','501','9.34'],
    ['Clara June','Bellevue','519','10.05'],['Dan Rusk','Union','306','10.46'],
    ['Vivian Pearl','Crown','615','11.15'],['G. M. Lace','Lexington','218','11.27'],
    ['O. Brynn','Bellevue','301','11.40']
  ]
  for(let i=0;i<2;i++){
    const x=i*308+15,mid=x+139
    frame(wine,x,13,278,353,1.7);frame(wine,x+3,16,272,347,.85)
    crest(mid,40,wine)
    name(face,mid,62,'N O C T U R N E',19,235)
    name(wine,mid,78,i?'THE NIGHT PORTER':'REGISTER OF GUESTS',11,223)
    const tabs=[x+2,x+116,x+187,x+232,x+276]
    const heads=i?['NAME','ACCOUNT','ROOM','TIME']:['SIGNATURE','FROM','ROOM','TIME']
    for(let n=0;n<4;n++){
      const m=(tabs[n]+tabs[n+1])*.5
      name(wine,m,95,heads[n],9,tabs[n+1]-tabs[n]-9)
      if(n>0)line(wine,tabs[n],84,tabs[n],343)
    }
    for(let j=0;j<14;j++){
      const y=101+j*18.6
      line(j%4?'#9b8c76':wine,x+3,y,x+275,y,j%4?.64:1.09)
      const guest=arrivals[j+8*i]
      if(!guest||(!i&&j>7))continue
      const w=rand()
      const c=w>.41?blue:face
      for(let k=0;k<4;k++){
        const m=(tabs[k]+tabs[k+1])*.5
        g.save();g.translate(m,y+14+2*rand());g.rotate((rand()-.62)*.068)
        name(c,0,0,guest[k],k?13:17,tabs[k+1]-tabs[k]-6,'italic',k?'Georgia':'Segoe Script')
        g.restore()
      }
      if(w>.3){
        g.strokeStyle=c;g.lineWidth=1;g.beginPath()
        g.moveTo(x+11,y+17)
        g.bezierCurveTo(x+136*w,y+7,x+98,y+24,x+105,y+11)
        g.stroke()
      }
    }
    line(wine,x+3,84,x+275,84,1.4)
    name(wine,mid,357,'STAR  AVENUE     •     BOOK  IV     •     '+(132+i),9,229)
  }
  // A registrar’s rubber cancellation crosses two of the empty rules.
  g.save();g.translate(526,217);g.rotate(-.243)
  g.globalAlpha=.75;g.strokeStyle=wine;g.lineWidth=3
  g.beginPath();g.ellipse(0,0,51,23,0,0,TAU);g.stroke()
  name(wine,0,3,'CONFIRMED',13,83);name(wine,0,14,'NIGHT DESK',7,51)
  g.restore()
  for(const [i,[x,y,w,h]] of menus.entries()){
    g.save();g.translate(x,y)
    const c=i?pine:wine,mid=w/2
    fill(ivory,-2,-2,w+4,h+4)
    frame(c,5,5,w-10,h-10,2)
    frame(c,10,10,w-20,h-20)
    crest(mid,37,c)
    name(c,mid,55,'HOTEL NOCTURNE',13,148)
    name(face,mid,79,i?'After Dinner':'Cocktails',21,147,'italic')
    line(c,23,88,w-23,88);tip(c,mid,88,3.5)
    const items=i?['French coffee','Crème de cacao','Crêpe Suzette','Black cherry ice','Pear and almond','Chocolate torte']:
      ['Champagne cup','Sidecar','Southside','Black velvet','French 75','Star Avenue fizz']
    for(const [j,t] of items.entries()){
      name(face,21,109+j*19,t,12,115,'normal','Georgia','left')
      name(c,154,109+j*19,['65','40','35','50','55','45'][j],12,22)
    }
    line(c,23,214,w-23,214);tip(c,mid,214,3.5)
    name(c,mid,234,'THE OPAL ROOM',11,141)
    name(c,mid,247,'AFTER  ELEVEN',8,107)
    g.restore()
  }
  for(const [i,[x,y,w,h]] of tags.entries()){
    g.save();g.translate(x,y)
    const c=i?pine:wine
    fill(c,-2,-2,w+4,h+4);frame(pear,5,5,w-10,h-10,3)
    g.fillStyle=pear;g.beginPath();g.arc(43,49,28,0,TAU);g.fill()
    name(c,43,55,i?'318':'24',21,44)
    name(pear,126,34,i?'HOTEL':'WEST',15,85)
    name(ivory,126,57,i?'NOCTURNE':'QUAY',17,97)
    name(pear,126,76,i?'STAR AVE.':'LUGGAGE',11,72)
    g.restore()
  }
  for(let j=0;j<7;j++)for(let i=0;i<22;i++){
    const x=13+i*45,y=386+j*18
    fill((i*7+j*19)%6>2?gold:'#ae7845',x-1,y-1,44,17)
    name(face,x+21,y+12,''+((j+2)*100+i+1),14,36)
  }
}

function uv([x,y,w,h]){
  const a=x/1024,b=1-y/512,c=(x+w)/1024,e=1-(y+h)/512
  return [[a,e],[c,e],[c,b],[a,b]]
}

export function guestPaper(ctx,d){
  if(!ctx.art||!ctx.ink)return
  let map
  if(typeof document!=='undefined'&&document.createElementNS){
    const sheet=document.createElement('canvas')
    sheet.width=1024;sheet.height=512
    print(sheet.getContext('2d',{alpha:false}))
    map=new CanvasTexture(sheet)
    map.name='Hotel Nocturne • night register and letterpress'
    map.colorSpace=SRGBColorSpace;map.anisotropy=4
  }
  d.materials.opalLetter=ctx.ink(0xffffff,{map:map||null,vertexColors:true,lit:.872,emissive:.127,rim:.081})
}

export function roomNumber(d,x,y,i,j){
  d.panel(x,y-.022,2.639,.137,.047,0xffedbc,'opalLetter',uv([13+(i+11)*45,386+(j-1)*18,42,15]))
}

export function menuCard(d,s){
  const p=(x,z)=>[x,.0118,z]
  d.face([p(-.08,.115),p(.08,.115),p(.08,-.115),p(-.08,-.115)],0xffeddb,'opalLetter',uv(menus[+(s>0)]))
}

export function portage(d,x,y,z,w,h){
  const tag=(x,y,w,a,k)=>{
    const p=(u,v)=>[x+w*(u*Math.cos(a)-v*Math.sin(a)),y+w*(u*Math.sin(a)+v*Math.cos(a)),z]
    d.face([p(-.5,-.26),p(.5,-.26),p(.5,.26),p(-.5,.26)],0xf7dbbf,'opalLetter',uv(tags[k]))
  }
  if(w>.9)tag(x-.206,y+.084,.141,.209,0)
  else if(w>.65)tag(x+.147,y+h-.057,.102,-.137,1)
  else tag(x-.073,y+h-.037,.108,-.144,1)
}

export function guestBook(d){
  d.block(0,0,0,.471,.016,.299,0x4d1524,'velvet',.009)
  d.block(0,.015,0,.449,.022,.281,0xc29b73,'stone',.006)
  for(const s of [-1,1]){
    d.block(s*.115,.019,0,.21,.002,.283,brass,'metal')
    d.block(s*.115,.026,0,.216,.001,.284,0x8a563b,'metal')
    for(const t of [-1,1])d.block(s*.208,.015,t*.138,.034,.005,.026,brass,'metal',.004)
  }
  const leaf=(t,v)=>[t*.224,.038+.009*Math.sin(Math.abs(t)*Math.PI)-.001*Math.abs(t),v*.14]
  for(let i=-9;i<9;i++){
    const a=i/9,b=(i+1)/9
    d.face([leaf(a,1),leaf(b,1),leaf(b,-1),leaf(a,-1)],0xfff2df,'opalLetter',uv([308+306*a,2,(b-a)*306,376]))
    for(const s of [-1,1]){
      const p=leaf(a,s),q=leaf(b,s),l=[p[0],.033,p[2]],r=[q[0],.033,q[2]]
      d.face(s>0?[l,r,q,p]:[r,l,p,q],0xc89b6c,'stone')
    }
  }
  // A silk marker folds over the edge of the leather cover.
  d.block(.072,.036,.147,.014,.002,.025,0x951b36,'velvet')
  d.block(.072,.011,.159,.014,.026,.002,0x60132b,'velvet')
  d.block(.072,.009,.16,.014,.003,.003,brass,'metal')
}

export function fountainPen(d,x,y,z){
  d.at(x,y,z,0,()=>{
    const ink=0x111527,oxide=0x3a2829,gold=0xd89b4f
    d.disc(0,-.001,0,.059,.051,0x160d11,'shadow',20)
    d.column(0,-.002,0,.047,.009,ink,'marble',.043,16)
    d.column(0,.006,0,.044,.003,gold,'metal',.043,16)
    d.column(0,.008,0,.039,.012,0x163238,'marble',.019,16)
    d.ball(0,.02,0,.015,.013,.015,oxide,'metal',10)
    const p=t=>[t*.074,.021+t*.141,-t*.042]
    for(const [a,b,r,w,c] of [[0,.224,.009,.012,oxide],[.21,.241,.012,.012,gold],
      [.238,.642,.009,.008,ink],[.641,.674,.009,.009,gold],[.671,.949,.009,.007,ink],
      [.945,.997,.007,.006,gold]]){
      d.rod(p(a),p(b),r,c,'metal',10,w,true)
    }
    const clip=t=>[t*.074,.021+t*.141,.009-t*.042]
    d.rod(clip(.737),clip(.953),.0016,gold,'metal',5)
    d.rod(p(.961),clip(.953),.0016,gold,'metal',5)
    d.ball(...clip(.737),.0025,.003,.0025,gold,'metal',5)
    d.ball(...p(.996),.006,.005,.006,ink,'metal',8)
  })
}

// A spun bell with an enamel foot and a raised push rod. The reflected
// band around the shoulder sits on the metal, above the dark sound slot.
export function deskBell(d,x,y,z){
  const base=0x130d1a,ink=0x251626,copper=0x93532f,light=0xffce7a
  d.at(x,y,z,0,()=>{
    d.disc(0,-.001,0,.117,.108,0x26101b,'shadow',20)
    d.column(0,-.002,0,.099,.009,base,'marble',.098,24)
    d.column(0,.006,0,.098,.005,brass,'metal',.091,24)
    d.column(0,.01,0,.092,.012,ink,'metal',.08,24)
    d.column(0,.021,0,.077,.006,base,'metal',.07,24)
    const dome=[[.026,.082],[.032,.081],[.051,.076],[.068,.063],[.084,.042],[.09,.019]]
    for(let j=0;j<5;j++){
      const [b,r]=dome[j],[t,k]=dome[j+1]
      d.column(0,b,0,r,t-b,[brass,copper,brass,0xc38442,brass][j],'metal',k,24,0,false)
    }
    d.ring(0,.032,0,.081,.002,light,'metal',24)
    d.column(0,.089,0,.021,.007,0x402731,'metal',.014,15)
    d.column(0,.095,0,.008,.021,brass,'metal',.009,12)
    d.column(0,.113,0,.016,.006,copper,'metal',.025,16)
    d.ball(0,.118,0,.025,.006,.025,light,'metal',16)
  })
}
