import * as THREE from 'three'
import { random, sin, cos, TAU } from './draft.js'

// The brick bonds on the painted wall, the working floor and the stacks
// have the same proportions. A single colour plate carries all the art.
export function forgePlate() {
  if(typeof document==='undefined')return null
  const face=document.createElement('canvas')
  face.width=face.height=1024
  const g=face.getContext('2d'),r=random(16228)
  function frame(x,y,w,h,draw) {
    g.save()
    g.translate(x,y)
    g.beginPath(); g.rect(0,0,w,h); g.clip()
    draw(w,h)
    g.restore()
  }
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function line(x,y,a,b,s,c) {
    g.beginPath();g.moveTo(x,y);g.lineTo(a,b)
    g.lineWidth=s;g.strokeStyle=c;g.stroke()
  }
  function disc(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,TAU)
    g.fillStyle=c;g.fill()
  }
  function stripe(x,y,a,b,...c) {
    const p=g.createLinearGradient(x,y,a,b)
    c.forEach((t,n)=>p.addColorStop(n/(c.length-1),t))
    return p
  }
  function orb(x,y,w,h,...c){
    g.save()
    g.translate(x,y);g.scale(w,h)
    const p=g.createRadialGradient(0,0,0,0,0,1)
    c.forEach((t,n)=>p.addColorStop(n/(c.length-1),t))
    box(-1,-1,2,2,p)
    g.restore()
  }
  function type(text,x,y,w,size,c,font='Georgia',weight='bold') {
    g.font=weight+' '+size+'px '+font
    g.textAlign='center'
    g.fillStyle=c
    const ratio=w/g.measureText(text).width
    g.save();g.translate(x,y);g.scale(ratio,1)
    g.fillText(text,0,0)
    g.restore()
  }
  const soot='#171528',joint='#352331',coal='#241d2a',lamp='#ffe7a9',gold='#deb16c'
  const chips=(w,h,n,s=3)=>{
    for(let j=0;j<n;j++)box(w*r(),h*r(),.66+s*r(),.3+r()*s*.44,j%3?'#190f2077':'#e2ac6b58')
  }
  function weather(w,h,stains) {
    for(let i=0;i<stains;i++){
      const x=w*r(),y=h*r()
      box(x,y,1+12*r(),h*r()*.67,'#120e2218')
      line(x,y,x+r()*2,y+r()*97,.62+2*r(),'#170e1c37')
      for(let j=0;j<5;j++)box(x+7*r(),y+5*r(),r()*6,r()*3,'#8b534240')
    }
    for(let i=0;i<stains*.29;i++)
      orb(w*r(),h*r(),13+53*r(),4+92*r(),'#190e2471','#351e3000')
  }
  function brick(w,h,cols,rows) {
    const b=w/cols,a=h/rows
    box(0,0,w,h,joint)
    const pigments=['#995745','#723738','#6e3c42','#915043','#60363f','#994936','#814037','#813b35']
    for(let y=0;y<rows;y++){
      for(let x=0;x<=cols;x++){
        const u=(x-.5*(y%2))*b,v=y*a
        const paint=pigments[Math.floor(r()*pigments.length)]
        box(u+.49,v+.5,b-.77,a-.71,paint)
        box(u+.74,v+.64,b-1.6,.86,'#efa25c44')
        box(u+.81,v+a-1.6,b-.91,1.19,'#321c2e88')
        if(r()<.29)box(u+b*.26,v+1.21,b*.52,a*.571,'#160f222c')
      }
    }
  }

  // Signwriter's enamel faded to bare brick. Two riveted cogwheels mark
  // the opening date at either end. The small line names the proprietor.
  frame(0,0,1024,224,(w,h)=>{
    brick(w,h,67,35)
    box(0,0,w,h,stripe(0,0,0,h,'#211523f5','#642c289b','#792f2380','#1a182bd9'))
    for(const y of [19,25,193,201])box(28,y,w-56,y===25||y===193?2:3,'#d0a069ad')
    for(const side of [-1,1]){
      const x=512+side*442
      for(let i=0;i<14;i++){
        g.save();g.translate(x,94);g.rotate(i*TAU/14);box(-3,-35,6,15,gold);g.restore()
      }
      disc(x,94,29,gold);disc(x,94,24,coal)
      type(side<0?'18':'86',x,103,41,27,lamp)
      for(const y of [45,145])box(x-16,y,32,3,gold)
    }
    // Tall porcelain lettering and a narrow oxide-red dropped edge.
    type('SOUTH FOUNDRY',518,140,787,129,'#180f20')
    type('SOUTH FOUNDRY',515,136,787,129,'#a45332')
    type('SOUTH FOUNDRY',511,132,787,129,'#ffe6ad')
    type('M O N R O E    I R O N    W O R K S',512,179,534,30,'#f1c17d','Arial')
    for(const x of [128,807])for(const y of [165,170])box(x,y,89,2,gold)
    for(let y=0;y<35;y++){
      const v=h*y/35
      box(0,v,w,.65,'#2f18298a')
      for(let i=0;i<67;i++)box((i-.5*(y%2))*w/67,v,1,6.4,'#47252f63')
    }
    weather(w,h,146)
    chips(w,h,2483,4.22)
    for(let i=0;i<180;i++){
      const x=w*r(),y=h*r()
      for(let j=0;j<6;j++)box(x+5*r(),y+5*r(),3+5*r(),2*r(),r()<.52?'#713731ac':'#3d2232a1')
    }
  })

  // Two different bays of wired glass. A recognizable travelling truss,
  // hanging lamps, flywheel and floor figures sit several panes back.
  function bay(w,h,hot) {
    box(0,0,w,h,stripe(.22*w,0,.78*w,h,...(hot?['#252634','#9e5338','#e38546','#9b4333']:
      ['#172032','#234454','#564451','#271f2c'])))
    orb(w*.54,h*.641,w*.55,h*.73,...(hot?['#fff0b4','#ffb36f','#bf462200']:['#ca8353','#9a483641','#3c253100']))
    orb(w*.327,h*.861,w*.39,h*.37,hot?'#ffd15b':'#b543275a','#e3723000')
    for(let j=0;j<8;j++){
      const u=w*r(),d=9+r()*21
      box(u,h*.156,d,h*.82,j%2?'#39233452':'#7d30213d')
      line(u+d,h*.157,u+d,h*.839,2,'#f7a75f44')
    }
    const roof='#201a2ac4'
    for(const b of [.28,.37,.76])box(0,h*b,w,5,roof)
    for(let i=0;i<9;i++){
      const x=i*.12*w
      line(x,h*.28,x+w*.057,h*.37,5,roof)
      line(x+w*.057,h*.37,x+.12*w,h*.28,4,roof)
    }
    for(const px of [.176,.723,.936]){
      const x=px*w,y=h*(.39+.14*r())
      line(x,0,x,y,2,soot)
      orb(x,y+1,47,51,'#fffaccde','#ffa34500')
      disc(x,y,7,lamp)
      box(x-13,y-3,26,5,joint)
      box(x-7,y-9,14,6,joint)
    }
    for(let i=0;i<10;i++){
      const x=w*r(),v=.08+r()*.164
      box(x,h*(1-v),8+52*r(),h*v,hot?'#571d2397':'#0b1e29c1')
    }
    for(let j=0;j<2;j++) {
      const x=w*(hot?.698:.152)+j*24,y=.817*h
      disc(x,y-23,4.93,coal)
      box(x-5,y-20,11,16,coal)
      line(x-3,y-16,x-11,y-5,3,coal)
      line(x+4,y-15,x+13,y-23,3,coal)
      for(const s of [-1,1])line(x+s*2,y-5,x+s*7,y+12,4,coal)
    }
    box(0,.861*h,w,.139*h,stripe(0,.86*h,0,h,'#39202b80','#211a2c'))
    for(let j=0;j<10;j++)for(let i=0;i<8;i++){
      const x=i*w/8,y=j*h/10
      box(x,y,w/8,h/10,r()<.57?'#ffc57120':r()<.18?'#26344284':'#160b2633')
      box(x,y,1.31,h/10,'#2c192e7e')
      box(x,y,w/8,1.7,'#563445af')
      box(x+1.3,y+2,w/8-2,.84,'#ffdda266')
      const a=x+r()*w/10
      line(a,y+3,a+.2,y+h/10-3,.924,'#f7df9a40')
    }
    for(let i=0;i<w;i+=4)line(i,0,i,h,.48,'#271d3255')
    weather(w,h,56)
    chips(w,h,874,2.1)
  }
  frame(0,232,342,406,(w,h)=>bay(w,h,true))
  frame(350,232,342,406,(w,h)=>bay(w,h,false))

  // Running bond, reused at several scales by the drum and arch return.
  frame(700,232,324,324,(w,h)=>{
    brick(w,h,19,42)
    weather(w,h,107)
    chips(w,h,1823,2.66)
  })
  frame(703,562,78,78,()=>{
    disc(39,39,39,'#f6d79d')
    for(let i=0;i<39;i++){
      const a=(i/38-.5)*4.827
      const inner=i%4===0?24:28
      line(39+inner*sin(a),39-inner*cos(a),39+33*sin(a),39-33*cos(a),i%4===0?1.46:.8,i>29?'#bb3724':soot)
    }
    type('MONROE',39,31,35,7,coal,'Arial')
    type('STEAM',39,55,26,6,coal,'Arial')
    for(const j of [-1,1])disc(39+j*26,50,2,coal)
    orb(25,18,23,13,'#fff6d3cc','#f3d39100')
    chips(78,78,63,.81)
  })

  // Corrugated loading doors. The corner creases collect the rust.
  frame(0,646,342,370,(w,h)=>{
    box(0,0,w,h,stripe(0,0,0,h,'#10131e','#3b4452','#32394a','#763a35','#231829'))
    for(let j=0;j<h;j+=11) {
      box(0,j,w,2.1,'#0c0d1a')
      box(1,j+2.11,w,1.16,'#e0a16b74')
      box(1,j+4,w,3.71,'#11172944')
    }
    type('B A Y',w*.5,163,177,37,'#d19054','Arial')
    type('03',w*.5,265,134,111,'#c18a5a','Arial')
    for(const x of [8,22,w-28,w-13]){
      box(x,0,5,h,coal)
      for(let y=4;y<h;y+=17)disc(x+2.5,y,1.3,gold)
    }
    weather(w,h,119)
    chips(w,h,1823,3.2)
  })

  // The high-level lights have a cooler, dusty wash and many dark panes.
  frame(350,646,674,173,(w,h)=>{
    box(0,0,w,h,'#171a28')
    for(let i=0;i<20;i++)for(let j=0;j<4;j++){
      const x=w*i/20,y=h*j/4
      const hot=r()<.57
      const c=hot?['#c76a3d','#ffc079','#85413a']:['#28384b','#654047','#343243']
      box(x+2,y+2,w/20-3,h/4-4,stripe(x,y,x+10,y+h/4,...c))
      box(x,y+h/4-1,w/20,.86,'#e6ad6877')
      if(r()<.21)box(x+2,y+2,w/20-3,h/4-4,'#100e20a4')
    }
    weather(w,h,44)
    chips(w,h,720,3)
  })
  frame(350,827,674,189,(w,h)=>{
    brick(w,h,47,29)
    box(0,0,w,h,stripe(0,0,0,h,'#241323e6','#1327389e','#111325df'))
    for(const y of [16,21,h-26,h-21])box(28,y,w-56,2.27,'#d8a670bd')
    type('MONROE',w*.5,108,553,104,'#f9d39f')
    type('S T E A M   •   P O W E R',w*.5,147,359,29,gold,'Arial')
    weather(w,h,114)
    chips(w,h,1041,4)
  })
  const map=new THREE.CanvasTexture(face)
  map.name='South Foundry • paint on soot-black brick'
  map.userData.streetPrint='turn'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}
