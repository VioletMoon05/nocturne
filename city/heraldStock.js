import * as THREE from 'three'

// The first leaf is also the sheet carried by the proof reader.
// Everything on the plates is drawn locally. One map serves newsprint,
// window glass, embossed metal, dispatch clock dials and the running line.
const edge=2048
export const formes={
  cover:[10,10,516,688],inside:[546,10,516,688],
  title:[1082,10,952,342],wings:[1082,368,952,330],
  line:[10,710,2028,86],
  atlas:[10,810,1260,532],lights:[1284,810,750,354],
  hall:[1284,1176,750,166],
  north:[10,1356,540,120],west:[562,1356,404,120],east:[978,1356,404,120],works:[1394,1356,640,120],
  dial:[10,1490,370,370],tag:[10,1872,370,164],
  sun:[392,1490,530,546],wire:[936,1490,1098,546]
}
export function plate(which,margin=1.5) {
  const [x,y,w,h]=formes[which],l=(x+margin)/edge,r=(x+w-margin)/edge
  const t=1-(y+margin)/edge,b=1-(y+h-margin)/edge
  return [[l,b],[r,b],[r,t],[l,t]]
}
export function proof(d,id,x,y,z,w,h,c=0xffffff) {
  d.panel(x,y,z,w,h,c,'imprint',plate(id))
}

export function impression() {
  if(typeof document==='undefined')return null
  const can=document.createElement('canvas')
  can.width=can.height=edge
  const c=can.getContext('2d'),tau=Math.PI*2
  const dark='#080f17',coal='#19232e',news='#ffead0',gold='#ffb956',bronze='#996041',jade='#215556',mist='#93d7ce',red='#ab3433'
  let state=812631
  const rnd=()=>((state=Math.imul(state,3141593)+211>>>0)/4294967296)
  const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const rule=(color,x,y,w,h,s=1)=>{c.strokeStyle=color;c.lineWidth=s;c.strokeRect(x,y,w,h)}
  function line(color,w,...p) {
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function poly(color,...p) {
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.fillStyle=color;c.fill()
  }
  function disc(color,x,y,r,ry=r) {
    c.beginPath();c.ellipse(x,y,r,ry,0,0,tau)
    c.fillStyle=color;c.fill()
  }
  function ramp(y,length,...colors){
    const t=c.createLinearGradient(0,y,0,y+length)
    colors.forEach((col,i)=>t.addColorStop(i/(colors.length-1),col))
    return t
  }
  function print(str,x,y,w,size,color=gold,font='Arial',spacing=.078,weight=700){
    c.save()
    c.translate(x,y)
    c.font=weight+' '+size+'px '+font
    c.letterSpacing=spacing*size+'px'
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
    c.scale(w/c.measureText(str).width,1)
    c.fillText(str,0,1)
    c.restore()
  }
  function emboss(id,bg,paint) {
    const [x,y,w,h]=formes[id]
    c.save();c.translate(x,y);fill(bg,-4,-4,w+8,h+8)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    paint(w,h)
    c.restore()
  }
  function rays(x,y,r,n,a,col,stroke=1.55) {
    for(let i=0;i<n;i++){
      const t=i*tau/n+a
      line(col,stroke,x,y,x+r*Math.cos(t),y+r*Math.sin(t))
    }
  }
  function diamond(x,y,r,col){
    poly(col,x-r,y,x,y-1.67*r,x+r,y,x,y+1.67*r)
  }
  function columns(x,y,w,h,n) {
    const step=w/n
    for(let i=0;i<n;i++){
      let u=x+i*step
      if(i>0)fill(coal,u-3,y,.82,h)
      fill(coal,u,y,step-7,4.1)
      let top=12
      while(top<h-4) {
        const crop=Math.min(43+Math.floor(rnd()*60),h-top)
        for(let j=0;j<crop-1.9;j+=4.11) {
          const len=(step-5)*(j>crop-6?.28+rnd()*.56:.93+.05*rnd())
          for(let p=0;p<len-2;){
            const f=Math.min(2.8+rnd()*17,len-p)
            fill(rnd()<.7?coal:'#584d42',u+p,y+top+j,f,1.7+1.2*rnd())
            p+=f+1.5+rnd()
          }
        }
        top+=crop+3
      }
    }
  }
  function front(w,h,rear=false){
    print(rear?'Nocturne after dark':'The Herald',w/2,57,479,rear?65:99,coal,'Georgia',-.035)
    fill(coal,17,103,w-34,4.6);fill(coal,17,109,w-34,1.3)
    print('THE NIGHT EDITION   ●   WEDNESDAY, JUNE 16, 1937   ●   TWO CENTS',w/2,122,w-41,14,coal,'Arial',.084)
    fill(coal,17,131,w-34,1.4)
    print(rear?'A NEW STAR AT THE ROYALE':'CITY STAYS AWAKE',w/2,168,481,72,dark,'Arial',.004,900)
    print(rear?'A packed house welcomes the first screening':'Streetcars to run all night along Star Avenue',w/2,216,482,28,coal,'Georgia',.017)
    fill(coal,18,236,w-35,2.4)
    const x=19,y=245,r=332,h1=208
    fill(ramp(y,h1,'#22272e','#e5d2b3'),x,y,r,h1)
    c.save();c.translate(x,y)
    c.beginPath();c.rect(0,0,r,h1);c.clip()
    if(rear){
      disc(news,155,76,121)
      rays(163,160,246,35,.09,'#5d4544',3)
      poly(dark,39,180,114,134,151,123,162,95,112,0,242,0,191,139,288,204,21,204)
      c.save();c.translate(167,62);c.rotate(-.22)
      disc('#322f2d',0,0,52,75)
      disc(news,20,4,35,51)
      poly(dark,-16,-47,35,-45,-11,23,-24,67,-55,29)
      line(dark,4,17,4,31,12,40,11)
      poly(dark,31,35,47,30,49,37,36,39)
      disc(dark,3,-21,111,13)
      disc(news,-56,-29,12);disc(dark,-56,-29,8)
      c.restore()
    } else {
      disc(news,221,49,32)
      for(let i=0;i<18;i++) {
        const z=18+Math.floor(rnd()*110),x=i*19-4
        fill(coal,x,162-z,23,z+50);fill(coal,x+6,153-z,11,12)
        for(let j=0;j<z-6;j+=7)for(let k=0;k<3;k++)
          if(rnd()>.52)fill(news,x+4+k*6,165-z+j,2.8,4.5)
      }
      for(let i=0;i<9;i++) {
        line(coal,7.2,42*i,124,42*i,202)
        line(coal,3.9,42*i,180,42*i-19,128)
      }
      fill(dark,0,125,r,15)
      for(let i=0;i<3;i++){
        const x=9+109*i
        fill(dark,x,85,105,39);fill(dark,x+14,81,78,4)
        fill(news,x+5,90,95,21)
        for(let j=0;j<8;j++)fill(dark,x+j*13,90,3.4,21)
        line(news,1.3,x+8,117,x+98,117)
        for(const k of [21,84])disc(dark,x+k,125,6)
      }
    }
    for(let i=0;i<6000;i++) fill(rnd()<.5?'#ffebc23b':'#01081b36',rnd()*332,rnd()*208,2,2)
    c.restore()
    print(rear?'THE LEADING LADY     •     PORTRAIT BY L. HALL':'THE FIRST NORTHBOUND LARK     •     HERALD STAFF',185,466,331,10,coal)
    columns(20,481,331,187,3)
    print(rear?'JAZZ':'FINAL',429,275,125,58,dark)
    print(rear?'ON THE WIRE':'CITY DESK',428,312,124,19,coal)
    columns(362,330,136,338,2)
    fill(coal,17,675,w-35,2.5)
    for(let i=0;i<5200;i++)fill(rnd()<.5?'#f1b67c24':'#230d1014',w*rnd(),h*rnd(),1.6,1.1)
    fill('#6b3c2924',253,0,2,h)
  }
  emboss('cover',news,front)
  emboss('inside','#f1dbb8',(w,h)=>front(w,h,true))
  emboss('title',ramp(0,342,'#10293a','#093536','#0e1e2b'),(w,h)=>{
    for(let i=0;i<3;i++)rule(i===0?gold:bronze,12+6*i,12+6*i,w-24-12*i,h-24-12*i,i===0?3:1.7)
    for(let dir of [-1,1])for(let i=0;i<4;i++)line(i===0?news:gold,3.7,476+dir*(116+i*12),51+8*i,476+dir*(421-i*12),51+8*i)
    print('THE',476,68,162,58,news,'Georgia',.18)
    print('HERALD',483,193,863,224,bronze,'Georgia',.014)
    print('HERALD',476,186,863,224,news,'Georgia',.014)
    print('M O R N I N G    ◆    E V E N I N G    ◆    F I N A L',476,291,722,31,gold,'Arial',.02)
  })
  emboss('wings',ramp(0,330,'#142435','#17101a','#201e28'),(w,h)=>{
    for(let dir of [-1,1]) {
      c.save();c.translate(w/2,0);c.scale(dir,1)
      for(let i=0;i<12;i++){
        const x=180+i*23,y=264-i*17
        poly(i%2?gold:news,82,265-i*5,x,y+4,x+72,y-21,144,220-i*7,88,195-i*8)
        line('#1c3038',4,90,264-i*5,x+14,y)
      }
      c.restore()
    }
    disc(gold,476,165,149);disc(jade,476,165,141)
    disc(dark,476,165,126);rays(476,165,119,52,.1,bronze,2.6)
    for(let i=0;i<5;i++) {
      c.strokeStyle=mist;c.lineWidth=2.4
      c.beginPath();c.ellipse(476,165,116,116-i*24,0,0,tau);c.stroke()
      c.beginPath();c.ellipse(476,165,116-i*24,116,0,0,tau);c.stroke()
    }
    print('H',476,175,184,220,news,'Georgia')
  })
  emboss('line','#160c0a',(w,h)=>{
    const messages=['HERALD  ◆  NIGHT EDITION','THE LARK RUNS TO FOUNDRY','THE RUBY  ◆  LATE SET','ROYAL POST  ◆  LAST CALL','VESPER IN AT RIVERGATE']
    for(let i=0;i<5;i++)print(messages[i],w*(i+.5)/5,h*.52,w/5-29,55,'#ffbc65','Arial',.104,900)
    for(let u=0;u<w;u+=4)fill('#0c070688',u,0,1.15,h)
    for(let v=0;v<h;v+=4)fill('#0c070680',0,v,w,1)
  })
  // Telegraph mural. The brass world cut-outs are intentionally simplified
  // to stay readable through the grille from the other side of the street.
  emboss('atlas',ramp(0,532,'#1d2b3d','#103f48','#0c2532'),(w,h)=>{
    for(let i=0;i<5;i++)rule(i===0?gold:bronze,9+i*5,9+i*5,w-18-10*i,h-18-10*i,i?1.1:4)
    const xx=t=>w*.5+t*3.1, yy=v=>h*.524-v*2.653
    for(let y=-60;y<=75;y+=15)line('#52887e',1,46,yy(y),w-46,yy(y))
    for(let x=-180;x<=180;x+=15){
      c.beginPath();c.moveTo(xx(x*.72),53)
      c.bezierCurveTo(xx(x*1.12),115,xx(x*1.08),422,xx(x*.83),478)
      c.strokeStyle='#428076';c.lineWidth=1.2;c.stroke()
    }
    const lands=[
      [-164,65,-154,73,-105,69,-91,66,-91,57,-79,57,-69,63,-50,54,-63,47,-75,40,-82,31,-82,25,-91,29,-96,18,-82,11,-76,8,-86,7,-99,16,-108,22,-119,33,-125,53,-140,59,-161,51,-149,62],
      [-79,70,-63,79,-23,78,-21,71,-42,59,-51,65],
      [-77,10,-62,11,-48,0,-33,-7,-41,-24,-52,-34,-62,-51,-71,-55,-73,-32,-81,-5],
      [-15,25,-7,36,10,37,24,33,33,31,42,12,51,10,43,1,40,-12,35,-24,22,-35,11,-30,12,-16,6,0,-4,5,-11,9,-18,19],
      [-9,36,-10,44,0,44,-5,49,8,56,14,56,5,60,19,70,30,70,40,65,68,67,81,74,104,77,119,70,145,72,171,64,166,53,141,57,137,43,122,38,121,27,106,19,106,9,99,12,95,23,90,20,78,7,71,19,67,25,56,26,49,16,42,12,35,30,40,39,24,42,28,36,20,38,12,46,14,36,8,42,7,44,-1,37],
      [-11,51,-7,59,-4,58,1,52], [131,31,141,44,145,42,138,32],
      [124,-15,137,-16,142,-11,154,-22,149,-37,132,-34,128,-30,115,-34,112,-22],
      [96,5,114,-7,136,-5,149,-11,129,-10,112,-9,104,-7],
      [49,-13,45,-24,44,-17], [168,-36,177,-38,167,-46]
    ]
    for(const p of lands) {
      const points=p.map((v,k)=>k%2?yy(v):xx(v))
      poly('#57341e',...points.map((v,k)=>v+(k%2?4:3)))
      poly(ramp(40,425,'#ce8058','#efbe71','#bc7356'),...points)
      line('#fbe1a1',1.6,...points,...points.slice(0,2))
    }
    const capital=[-73,41],relays=[[-122,38],[-99,17],[-46,-23],[-3,50],[23,52],[32,31],[100,14],[141,38],[149,-30],[76,26],[-6,33],[12,43]]
    for(const [a,b]of relays){
      const u=xx(capital[0]),v=yy(capital[1])
      c.beginPath();c.moveTo(u,v)
      c.quadraticCurveTo((u+xx(a))*.5,Math.max(33,(yy(b)+v)*.5-Math.abs(a+73)*.95),xx(a),yy(b))
      c.strokeStyle='rgba(255,241,187,.89)';c.lineWidth=1.8;c.stroke()
      disc(news,xx(a),yy(b),5.4)
      disc(red,xx(a),yy(b),3.9)
    }
    for(const [r,col]of [[17,news],[13,coal],[10,red],[5,news]])disc(col,xx(capital[0]),yy(capital[1]),r)
    fill(dark,347,429,566,55);rule(gold,347,429,566,55,2)
    print('THE HERALD   •   WIRE SERVICE',630,458,515,27,news,'Georgia',.125)
    for(let i=0;i<4;i++){
      line(gold,1,56+i*24,446+i*5,322,446+i*5)
      line(gold,1,938,446+i*5,w-56-i*24,446+i*5)
    }
    for(const x of [75,1185])diamond(x,69,12,news)
  })
  emboss('lights',ramp(0,354,'#18253c','#165863','#bd7f49'),(w,h)=>{
    for(const [stroke,color] of [[11,coal],[5,'#cf9859'],[2.4,news]]){
      for(let i=-3;i<=3;i++){
        const x=375+i*110
        const step=42
        for(let k=0;k<3;k++) {
          const t=45-11*k
          line(color,stroke,x-t,h,x-t,117+k*step,x,16+k*step,x+t,117+k*step,x+t,h)
          line(color,stroke,x-55,h-64,x,h-137,x+55,h-64)
        }
        diamond(x,h-114,12,gold)
        line(color,stroke,x-55,h,x-55,0)
      }
      rule(color,10,8,w-20,h-16,stroke)
    }
  })
  for(const [id,word]of [['hall','PRESS GALLERY'],['north','TELEGRAPH ROOM'],['west','ROTARY No. 3'],['east','CITY DESK'],['works','THE  HERALD'],['tag','FOUNDED   1884']]){
    emboss(id,'#122133',(w,h)=>{
      rule(bronze,9,9,w-18,h-18,5)
      rule(gold,14,14,w-28,h-28,1.5)
      print(word,w*.5,h*.514,w-70,h*.572,news,id==='works'?'Georgia':'Arial',.17)
    })
  }
  emboss('dial',ramp(0,370,'#ffc070','#ffefbe'),()=>{
    for(let i=0;i<60;i++){
      const a=tau*i/60,b=i%5?158:144
      const lineAt=r=>[185+Math.sin(a)*r,185-Math.cos(a)*r]
      line(coal,i%5?2:6,...lineAt(b),...lineAt(168))
      if(!(i%5))print(String(i/5||12),...lineAt(118),i>0&&i<50?19:35,42,dark,'Georgia',.01)
    }
    print('THE HERALD',185,119,108,15,dark,'Georgia')
    print('CHRONOMETER',185,245,107,13,dark)
    diamond(185,85,4,red)
  })
  emboss('sun','#143641',(w,h)=>{
    const u=w/2,v=h/2
    rays(u,v,451,64,0,'#916344',6)
    for(let i=0;i<16;i++){
      c.save();c.translate(u,v);c.rotate(i*tau/16)
      poly(i%4===0?news:gold,0,-241,28,-140,0,-111,-28,-140)
      poly(bronze,0,-241,28,-140,0,-111)
      diamond(0,-166,5,dark)
      c.restore()
    }
    for(const [r,col]of [[151,news],[143,dark],[126,bronze],[121,dark],[103,red]])disc(col,u,v,r)
    print('H',265,282,152,177,news,'Georgia')
    rule(news,13,13,w-26,h-26,3)
  })
  emboss('wire',ramp(0,546,'#39191d','#ce633a','#d3a757'),(w,h)=>{
    for(let i=0;i<14;i++){
      const a=i*w/14
      const hi=(.28+.47*rnd())*h
      fill('#744235',a,h-hi,75,hi);fill('#9b5137',a+8,h-hi-21,58,32)
      for(let j=0;j<hi-16;j+=22)for(let k=0;k<4;k++)if(rnd()<.27)fill(news,a+5+k*17,h-hi+14+j,9,14)
    }
    for(let i=0;i<7;i++){
      const x=w*i/6
      fill(coal,x-5,0,10,h)
      fill(bronze,x-1,0,3,h)
    }
    fill(coal,0,139,w,17);fill('#1c3038',0,393,w,24)
    for(let i=0;i<5;i++){
      const x=95+220*i
      const y=238+57*rnd()
      fill(dark,x-110,44,228,7)
      fill('#1c3038',x-3,0,6,101)
      disc(gold,x,102,63,19);disc(news,x,105,54,10)
      poly('#1c3038',x-63,101,x-21,55,x+21,55,x+63,101)
      disc(coal,x,y,33,41);disc(dark,x-6,y-20,36,25)
      if(i===3)disc(dark,x-35,y-4,19)
      poly(coal,x-11,y,x+18,y,x+23,y+68,x-23,y+68)
      disc(coal,x-7,y+98,71,55)
      fill('#1c3038',x-52,y+90,104,190)
      fill(dark,x-136,416,263,130)
      fill(bronze,x-126,419,253,6)
      fill(dark,x+71,352,51,65);line(dark,6,x+81,372,x+106,307)
    }
    for(let i=0;i<h;i+=10)fill('#100d1b31',0,i,w,3)
  })
  const t=new THREE.CanvasTexture(can)
  t.name='The Herald • press sheets and electric signs'
  t.colorSpace=THREE.SRGBColorSpace
  t.anisotropy=4
  return t
}
export function printStock(ink) {
  return ink(0xffffff,{map:impression(),vertexColors:true,lit:.182,rim:.082,emissive:.904})
}
