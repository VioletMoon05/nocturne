import * as THREE from 'three'
import { TAU, random } from './draft.js'

// Four colours of enamel, two railway posters, an opal clock and a painted
// celestial chart. All the typography stays in a single draw per building.
const size=2048
const cells={
  name:[0,0,2048,224], clock:[0,224,768,768], board:[768,224,1280,768],
  pearl:[0,992,384,576], mail:[384,992,384,576], atlas:[768,992,384,576], stars:[1152,992,896,576]
}
const cream='#fff0c0', gold='#f6b764', teal='#55c4be', plum='#54203e', ink='#111327'
const labels=[
  ['NIGHT  MAIL','TICKETS','PLATFORM  1','EXIT'],
  ['↓   SUBWAY','GRAND CENTRAL','UPTOWN  →','LEXINGTON'],
  ['DEPARTURES','CENTRAL  •  5¢','THE COMET','27'],
  ['ROYAL  PALM','WAY OUT  ↑','PARCELS','SOUTH FERRY'],
]
labels.forEach((row,i)=>row.forEach((text,j)=>cells[text]=[j*512,1568+i*120,512,120]))

export function printUV(id,u,v) {
  const [x,y,w,h]=cells[id]
  return [(x+2+u*(w-4))/size,1-(y+2+(1-v)*(h-4))/size]
}
export function print(d,id,x,y,z,w,h,color=0xffffff) {
  d.panel(x,y,z,w,h,color,'terminalInk',[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>printUV(id,u,v)))
}

export function terminalInk(inkMaterial) {
  if(typeof document==='undefined')return inkMaterial(0xffffff,{vertexColors:true})
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=size
  const g=sheet.getContext('2d'),r=random(437198)
  function crop(id,draw) {
    const [x,y,w,h]=cells[id]
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    draw(w,h)
    g.restore()
  }
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function circle(c,x,y,a,b=0) {
    g.beginPath();g.arc(x,y,a,0,TAU)
    if(b){g.lineWidth=b;g.strokeStyle=c;g.stroke()}
    else {g.fillStyle=c;g.fill()}
  }
  function line(c,w,...xy) {
    g.beginPath();g.moveTo(xy[0],xy[1])
    for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
    else {g.fillStyle=c;g.closePath();g.fill()}
  }
  function word(t,x,y,h,w,colour=cream,font='500 "Century Gothic",Arial,sans-serif',pitch=.142) {
    g.save()
    const family=font.replace(' ', ' '+h+'px ')
    g.font=family
    const gap=pitch*h,n=g.measureText(t).width+(t.length-1)*gap
    g.translate(x,y);g.scale(Math.min(1.29,w/n),1)
    g.textBaseline='middle';g.textAlign='left';g.fillStyle=colour
    let u=-n/2
    for(const l of t) {
      g.fillText(l,u,0)
      u+=gap+g.measureText(l).width
    }
    g.restore()
  }
  const roman='600 Georgia,"Times New Roman",serif',grotesk='600 "Gill Sans","Arial",sans-serif'
  const grade=(x,y,...stops)=>{
    const t=g.createLinearGradient(0,0,x,y)
    stops.forEach((c,i)=>t.addColorStop(i/(stops.length-1),c))
    return t
  }
  crop('name',()=>{
    // Raised gilt letters with stepped shoulders and an incandescent edge.
    for(let k=8;k>=0;k-=2)word('GRAND CENTRAL',1024+k,115+k,202,1969,k?'#913532':grade(0,221,'#ffc37a','#fffde1','#ffe099','#ec9054'),roman,.113)
  })
  crop('clock',()=>{
    g.translate(384,384)
    const wash=g.createRadialGradient(0,-14,37,0,0,378)
    wash.addColorStop(0,'#fff7d8');wash.addColorStop(.77,'#ffe3a0');wash.addColorStop(.91,'#ffcc76');wash.addColorStop(1,'#a7432e')
    circle(wash,0,0,383)
    for(const a of [180,191,313,319,359])circle('#824629',0,0,a,2)
    for(let i=0;i<60;i++) {
      g.rotate(TAU/60)
      fill(ink,i%5?-2:-6,-358,i%5?4:12,i%5?22:41)
    }
    for(let i=0;i<12;i++) {
      const a=i*TAU/12
      word(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],254*Math.sin(a),-254*Math.cos(a),91,127,ink,roman,.015)
    }
    word('CENTRAL',0,-96,29,210,ink,roman)
    word('ELECTRIC',0,106,18,147,plum)
    for(let i=0;i<16;i++){
      g.rotate(TAU/16)
      line('#ad552b',0,-6,-190,0,-210,6,-190,0,-179)
    }
  })
  crop('board',(w,h)=>{
    fill(ink,0,0,w,h)
    for(const x of [7,14]) {
      g.strokeStyle=gold;g.lineWidth=x===7?4:1
      g.strokeRect(x,x,w-2*x,h-2*x)
    }
    word('DEPARTURES',w/2,72,88,914,cream,roman,.26)
    for(const x of [114,1166]) {
      circle(gold,x,68,29,3)
      for(let i=0;i<3;i++)fill(gold,x-66,60+i*6,132,2)
      circle(ink,x,68,23)
      line(gold,0,x,45,x+11,68,x,91,x-11,68)
    }
    const cols=[127,510,955,1181]
    ;['TIME','SERVICE','VIA','TRACK'].forEach((t,i)=>word(t,cols[i],151,33,149,gold,grotesk))
    const rows=[
      ['23:46','THE COMET','BELMONT','1'],['23:52','ROYAL PALM','ARCADIA','7'],
      ['00:04','MERCURY','CARLTON','9'],['00:12','NIGHT MAIL','LEXINGTON','2'],
      ['00:31','MIDNIGHT SUN','VESPERS','5'],['01:10','NORTH STAR','SAVOY','8'],
    ]
    rows.forEach((row,i)=>{
      const y=228+84*i
      for(let j=0;j<4;j++) {
        const text=row[j],cw=[36,43,31,56][j]
        for(let k=0;k<text.length;k++){
          const x=cols[j]+(k-(text.length-1)*.5)*cw
          fill(grade(0,h,'#302434','#202336','#2f2634'),x-cw*.48,y-36,cw*.94,71)
          word(text[k],x,y+3,j===2?42:51,cw*.86,i===0?gold:j===3?teal:cream,grotesk)
          fill('#00020dbb',x-cw*.48,y,cw*.94,2)
        }
      }
    })
    word('ALL TRAINS RUN ON CENTRAL TIME',w/2,720,26,841,gold)
  })
  for(let i=0;i<2;i++)crop(i?'mail':'pearl',(w,h)=>{
    fill(cream,0,0,w,h)
    fill(i?'#262044':'#20455a',10,10,w-20,h-20)
    circle(i?'#f36232':'#ffce75',178,237,151)
    for(let t=0;t<8;t++)fill(i?plum:'#bd6349',20,257+t*15,337,t+2)
    if(i) {
      for(let j=0;j<10;j++){
        const x=r()*360
        fill('#342831',x,163+r()*165,24,188)
      }
      line(ink,0,10,358,310,257,372,273,372,475,10,475)
      for(let j=0;j<4;j++)line(gold,3,10,379+j*21,332,281+j*8)
      circle(ink,303,314,66);circle('#c34131',303,314,60,5);circle(cream,312,291,22)
      line('#fff5c66b',0,312,291,12,192,12,313)
    }else {
      for(let k=0;k<11;k++){
        const x=12+k*33,y=165+r()*157
        fill('#193045',x,y,32,380-y)
        fill('#193045',x+6,y-8,20,12)
        for(let j=0;j<8;j++)if(r()>.2)fill(gold,x+6,y+8+j*12,12,4)
      }
      line('#2e7881',0,10,324,374,351,374,472,10,470)
      for(let j=0;j<55;j++)fill('#ffc785aa',17+r()*288,359+r()*107,r()*61,1+r()*4)
      line(ink,0,35,285,335,367,296,425,87,402)
      line(cream,0,67,294,84,244,261,311,290,353)
      line('#a72d36',0,118,256,126,205,158,223,155,287)
    }
    word(i?'NIGHT':'THE ROYAL',192,68,71,322,cream,grotesk,.14)
    word(i?'MAIL':'PALM',192,443,68,317,cream,roman,.19)
    word(i?'SLEEPER SERVICE':'TRAVEL IN STYLE',192,504,23,342,gold)
    word('CENTRAL   •   LINES',192,544,16,296,cream)
    for(let j=0;j<1691;j++)fill(r()>.5?'#ffffff23':'#1e183b34',r()*384,r()*576,1+r()*2,1+r()*2)
  })
  crop('atlas',(w,h)=>{
    fill(cream,0,0,w,h)
    fill('#193b57',9,9,w-18,h-18)
    fill('#f8d68e',17,14,w-34,h-28)
    word('CITY  LINES',192,52,38,326,ink,grotesk)
    word('CENTRAL  •  DISTRICT',192,94,17,288,plum)
    for(let s=0;s<12;s++){
      line('#e8bd79',1,22,121+s*31,358,121+s*31)
      line('#e8bd79',1,30+s*28,111,30+s*28,484)
    }
    line('#7acbd2',20,332,111,344,290,314,339,300,487)
    for(const [t,c] of [
      [[32,302,265,302,296,344,296,447],'#ab2242'],
      [[106,122,106,416,146,463,286,463],'#1f625c'],
      [[201,130,201,348,152,395,40,395],'#114676'],
      [[43,171,232,171,273,213,273,396,304,430],'#c87518']
    ]) {
      line(c,11,...t)
      for(let i=0;i<t.length;i+=2){circle(ink,t[i],t[i+1],8);circle(cream,t[i],t[i+1],5)}
    }
    for(const [x,y,s] of [[106,302,'LEXINGTON'],[201,302,'CENTRAL'],[201,171,'BELMONT'],[106,395,'STAR AVE'],[106,171,'LARKSPUR']]){
      circle(ink,x,y,10);circle(cream,x,y,6)
      word(s,x+40,y+19,13,69,ink,grotesk,.024)
    }
    word('FARE   •   FIVE CENTS',192,526,24,301,plum,roman)
  })
  crop('stars',(w,h)=>{
    g.scale(w/1280,1)
    w=1280
    fill(grade(0,h,'#0e253a','#246270','#183d57','#101f38'),0,0,w,h)
    for(let x=0;x<w;x+=80)line('#86e1d447',1,x,0,x,h)
    for(let y=0;y<h;y+=48)line('#89efdb47',1,0,y,w,y)
    for(let i=0;i<6;i++)circle('#f6cc714f',640,288,65+i*65,2)
    for(let k=0;k<210;k++)circle('#fffacb',r()*w,r()*h,.41+r()*1.22)
    for(let k=0;k<6;k++) {
      let x=69+k*204,y=89+r()*80
      for(let j=0;j<8;j++){
        const a=k*204+24+r()*183,b=37+61*j+r()*69
        line('#e7c983',1.7,x,y,a,b)
        line(cream,0,a-8,b,a-2,b-2,a,b-10,a+2,b-2,a+8,b,a+2,b+2,a,b+10,a-2,b+2)
        circle(cream,a,b,3)
        x=a;y=b
      }
    }
  })
  for(const row of labels)for(const t of row)crop(t,()=>{
    const size=t.length>7?81:100,face=t==='THE COMET'?roman:grotesk
    word(t,258,66,size,478,'#8d3e26',face)
    word(t,256,63,size,478,grade(0,120,'#ffa459','#fff9df','#ffedae','#db8139'),face)
  })
  const map=new THREE.CanvasTexture(sheet)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=6
  return inkMaterial(0xffffff,{map,vertexColors:true,alphaTest:.32,emissive:.91,lit:.235})
}
