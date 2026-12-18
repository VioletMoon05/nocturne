import { TAU, random, sin, cos } from './draft.js'
import { plate } from './quarterEngraving.js'

const cells={
  planisphere:[0,0,1024,1024],stars:[1024,0,1024,1024],
  moon:[0,1024,384,1024],sun:[384,1024,384,1024],
  makers:[768,1024,1280,252],instrument:[768,1276,1280,174],
  blade:[768,1450,212,598],dial:[980,1450,464,464],east:[980,1914,464,134],
  crown:[1444,1450,302,598],scope:[1746,1450,302,598]
}
const gold='#c5934d',ivory='#fff0b7',ink='#0b1020',teal='#18637e',mint='#b2fffc',cyan='#5fd3ee',red='#c45045'
const serif='@ Georgia,"Times New Roman",serif',sans='@ "Arial Narrow",Arial,sans-serif'

function star(draw,x,y,r,h,c){
  const {line,ellipse}=draw
  line(c,2,x-r,y,x+r,y)
  line(c,2,x,y-h,x,y+h)
  ellipse(x,y,r*.24,r*.24,c)
}

// The ephemeris is assembled from an engraved annular chapter ring and a
// separate revolving sky. The hour ticks stay put as the sky turns behind.
function ephemeris(draw){
  const {g,cell,line,ellipse,halo,text}=draw
  const rng=random(2708)
  cell('planisphere',null,()=>{
    g.translate(512,512)
    ellipse(0,0,505,505,ink)
    ellipse(0,0,492,492,gold,11)
    for(const r of [310,340,363,384,438,461,479])ellipse(0,0,r,r,r===461?mint:gold,r===310?6:3)
    for(let k=0;k<120;k++){
      g.save();g.rotate(k*TAU/120)
      line(k%10?gold:ivory,k%10?3:7,0,-478,0,k%10?-465:-443)
      line(k%5?teal:ivory,k%5?3:6,0,-353,0,k%5?-338:-311)
      if(k%5===0){
        const a=k/5
        text(0,-408,a===0?'24':a.toString().padStart(2,'0'),a%2===0?ivory:mint,43,55,serif,1)
        if(a%2===0)ellipse(0,-457,7,7,ivory)
        g.rotate(TAU/48);line(gold,3,0,-422,0,-399)
      }
      g.restore()
    }
    for(let j=0;j<12;j++){
      const a=TAU*(j+.5)/12
      g.save();g.rotate(a)
      text(0,-294,['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][j],gold,18,78,sans,3)
      line(ivory,2,-46,-287,-62,-297,-46,-301)
      g.restore()
    }
    ellipse(0,0,278,278,ink)
  })
  cell('stars',null,()=>{
    g.translate(512,512)
    ellipse(0,0,498,498,'#061227')
    halo(96,-205,486,171,'#264589')
    halo(-90,193,561,221,'#1c777a')
    for(let k=0;k<1500;k++){
      const r=491*Math.sqrt(rng()),a=TAU*rng()
      const s=1+1.6*rng()
      ellipse(r*cos(a),r*sin(a),s,s,k%5?cyan:ivory)
    }
    for(let k=1;k<=6;k++){
      const r=k*77
      ellipse(0,0,r,r,k%2?teal:gold,k%2?2:3)
      ellipse(0,0,r*.34,472,'#80dcf05e',2,TAU*k/12)
    }
    for(let j=0;j<24;j++){
      const a=TAU*j/24
      line('#6cbec176',1.5,75*cos(a),75*sin(a),477*cos(a),477*sin(a))
    }
    for(let k=0;k<16;k++){
      const a=k*TAU/16,r=k%2?164:338
      let x=r*cos(a),y=r*sin(a)
      for(let j=0;j<5;j++){
        const t=a+(rng()-.5)*.33,w=r+140*rng()
        const u=w*cos(t),v=w*sin(t)
        line('#b3faed94',2,x,y,u,v)
        const s=4+7*rng()
        halo(u,v,s*4,s*4,cyan+'88')
        star(draw,u,v,s,s*1.37,j===0?ivory:mint)
        x=u;y=v
      }
    }
    ellipse(0,0,489,489,cyan,5)
    ellipse(0,0,500,500,gold,6)
  })
}

function lancet(draw,night){
  const {g,cell,ellipse,halo,line,curve}=draw
  const c=night?cyan:'#f7a25b',core=night?mint:ivory
  cell(night?'moon':'sun',ink,()=>{
    g.translate(192,0)
    halo(0,362,283,581,night?'#217da0':'#af3c2c')
    for(let j=0;j<24;j++){
      const a=j*TAU/24
      if(j%2===0)line(c+'83',18,0,336,382*cos(a),336+410*sin(a))
      line(ink,6,0,336,382*cos(a),336+410*sin(a))
    }
    for(const s of [-1,1]){
      g.save();g.scale(s,1)
      const frame='M-180 1015V312Q-179 124 0 11M-149 897V271L-118 205L0 81'
      curve(ink,19,frame);curve(gold,5,frame)
      for(let j=0;j<8;j++){
        const x=-8-j*20,y=549+39*j
        line(j%2?c:gold,9,x,y,x,y+232,-7,y+326)
        line(ink,9,x-9,y,x-9,y+237,-7,y+337)
      }
      curve(gold,5,'M-172 554Q-175 714 0 837M-171 666L0 924M-171 716L0 989')
      g.restore()
    }
    ellipse(0,336,130,130,ink)
    ellipse(0,336,141,141,ivory,6)
    ellipse(0,336,124,124,gold,4)
    if(night){
      curve(core,0,'M-9 235C-123 236 -136 420 -15 434Q57 447 95 374C2 430 -76 315 -9 235')
      star(draw,47,302,31,56,ivory)
    }else{
      for(let i=0;i<16;i++){
        const a=i*TAU/16
        line(core,i%2?6:14,63*cos(a),336+63*sin(a),109*cos(a),336+109*sin(a))
      }
      ellipse(0,336,56,56,ivory)
    }
    for(let i=0;i<3;i++)star(draw,0,536+i*100,14,36,core)
    line(gold,7,-182,1010,182,1010)
  })
}

function printed(draw){
  const {g,cell,ellipse,line,halo,text,neon,curve}=draw
  for(const [key,words] of [['makers','MORROW & SONS'],['instrument','SCIENTIFIC INSTRUMENTS']]){
    cell(key,'#101627',(w,h)=>{
      const main=key==='makers'
      for(const v of [10,25])line(v===10?gold:teal,4,v,v,w-v,v,w-v,h-v,v,h-v,v,v)
      for(const x of [69,1211]){
        ellipse(x,h/2,32,43,gold,3)
        star(draw,x,h/2,24,37,mint)
      }
      halo(640,h/2,511,h*.68,'#8e582a56')
      text(640,h/2+9,words,main?ivory:mint,main?131:76,1013,main?serif:sans,10)
      if(main)text(640,h/2+10,words,'#e6a567',131,1013,serif,10,1.5)
    })
  }
  cell('blade','#141729',()=>{
    line(gold,7,12,590,12,91,106,12,200,91,200,590,12,590)
    star(draw,106,76,27,31,ivory)
    for(let i=0;i<6;i++){
      for(const [c,w] of [[cyan+'40',13],[cyan,5],[mint,2]]){
        text(106,147+i*75,'MORROW'[i],c,64,60,sans,0,w)
      }
    }
    line(gold,4,66,548,144,548)
  })
  cell('dial',null,()=>{
    g.translate(232,232)
    ellipse(0,0,227,227,ivory)
    for(const r of [112,136,197,215,224])ellipse(0,0,r,r,r>200?gold:ink,3)
    for(let i=0;i<60;i++){
      g.save();g.rotate(i*TAU/60)
      line(ink,3,0,-206,0,i%5?-198:-189)
      if(i%5===0)text(0,-163,['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],ink,43,39,serif)
      g.restore()
    }
    text(0,-45,'MORROW',ink,22,133,serif,2)
    text(0,54,'No. 1927',ink,17,97,serif)
    for(const a of [.86,-.98]){
      g.save();g.rotate(a)
      line(ink,10,0,27,0,-103)
      ellipse(0,-89,12,12,ink)
      g.restore()
    }
    line(red,4,-11,81,21,-157)
    ellipse(0,0,9,9,gold)
  })
  cell('east','#121424',()=>{
    for(const v of [11,123])line(gold,3,9,v,454,v)
    text(232,71,'CHRONOMETERS',ivory,46,399,serif,3)
  })
  for(const key of ['crown','scope']){
    const day=key==='scope',tone=day?gold:cyan
    cell(key,ink,()=>{
      halo(142,262,217,360,day?'#94452c':'#204887')
      for(const v of [8,14])line(tone,2,v,v,302-v,v,302-v,598-v,v,598-v,v,v)
      for(let j=0;j<20;j++){
        const a=TAU*j/20
        line(tone+'46',3,152,282,152+152*cos(a),282+171*sin(a))
        star(draw,152+108*cos(a),282+171*sin(a),4,9,ivory)
      }
      ellipse(151,282,121,196,gold,3)
      if(day){
        curve(gold,0,'M29 369L207 175L257 231L61 392Z')
        line(ink,5,74,320,109,350,216,257,162,227)
        line(ivory,5,42,370,200,195)
        for(const i of [0,1,2])line(ink,12,147,298,55+i*89,479)
        for(const i of [0,1,2])line(gold,5,147,298,55+i*89,479)
        ellipse(230,197,19,43,ink,0,-.78)
        ellipse(230,197,16,39,cyan,2,-.78)
        star(draw,231,202,14,24,ivory)
      }else{
        for(let r=38;r<=100;r+=17)ellipse(151,282,r,r,gold,4)
        for(let i=0;i<12;i++){
          const a=TAU*i/12
          line(ivory,6,151,282,151+95*cos(a),282+95*sin(a))
        }
        ellipse(151,282,73,73,ink)
        neon('M146 218C58 237 83 364 170 341Q201 335 210 302C134 325 117 254 146 218Z',cyan,mint,5)
        star(draw,180,252,16,27,ivory)
      }
      text(151,59,'M O R R O W',ivory,31,242,serif)
      text(151,517,day?'TELESCOPES':'CELESTIAL',ivory,32,249,sans,2)
      text(151,554,day?'OPTICAL WORKS':'CLOCKS',gold,20,147,sans,4)
    })
  }
}

export function morrowPrint(ctx){
  return plate(ctx,'Morrow • cloisonné, maps and hand bills',cells,2048,2048,draw=>{
    ephemeris(draw)
    lancet(draw,true)
    lancet(draw,false)
    printed(draw)
  })
}
