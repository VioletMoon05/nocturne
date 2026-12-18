import * as THREE from 'three'
import { random, TAU, sin, cos } from './draft.js'

const tiles={
  title:[0,0,1280,144],name:[0,144,768,128],year:[768,144,512,128],
  clock:[0,272,608,608],gauge:[608,272,320,320],sluice:[928,272,352,320],
  bridge:[608,592,672,144],boat:[608,736,672,144],exit:[0,880,704,144],pump:[704,880,576,144]
}
export function stamp(d,id,x,y,z,w,h,c=0xffffff){
  const [u,v,a,b]=tiles[id]
  const l=(u+2)/1280,r=(u+a-2)/1280,lo=1-(v+b-2)/1024,hi=1-(v+2)/1024
  d.panel(x,y,z,w,h,c,'lockType',[[l,lo],[r,lo],[r,hi],[l,hi]])
}

// Press the lettering into one curved band with UVs running along its arc.
export function bend(d,edge,x,y,z,c){
  for(let i=0;i<32;i++){
    const t=i/32,u=(i+1)/32
    const q=(s,k)=>[x-edge[k][0]*cos(.34+2.46159*s),y+edge[k][1]*sin(.34+2.46159*s),z]
    d.face([q(t,0),q(u,0),q(u,1),q(t,1)],c,'lockType',[[t,.862],[u,.862],[u,.998],[t,.998]])
  }
}

function lettering(g){
  const ink='#1a1c1a',gold='#fdb760',bone='#ffda96',patina='#123032'
  function text(name,word,col,bg,weight='bold',sz=.714,track=.129){
    const [x,y,w,h]=tiles[name]
    g.save()
    g.translate(x,y)
    g.fillStyle=bg
    g.fillRect(0,0,w,h)
    g.fillStyle=col
    g.font=weight+' '+Math.floor(sz*h)+'px Georgia,serif'
    g.letterSpacing=Math.round(h*track)+'px'
    g.textAlign='center';g.textBaseline='middle'
    g.translate(w*.51,h*.542)
    g.scale(w*.944/g.measureText(word).width,1)
    g.fillText(word,0,0)
    g.restore()
  }
  text('title','BLACKWATER',bone,'#2a251c','600',.767,.121)
  text('name','PUMP HOUSE',gold,patina,'700',.716,.088)
  text('year','E S T.   1 8 8 6','#efb478','#231916','bold',.586,.035)
  text('bridge','BRIDGE   ↗','#acd5ac',patina,'bold',.635,.084)
  text('boat','F I N C H',bone,'#213237','700',.715,.078)
  text('exit','←   PROMENADE','#d4d8ad','#142729','bold',.617,.04)
  text('pump','PUMP   №   4',bone,'#481d16','bold',.665,.09)
  function dial(id,small){
    const [x,y,d]=tiles[id],r=d*.5
    g.save();g.translate(x+r,y+r);g.scale(r,r)
    g.fillStyle=ink;g.fillRect(-1,-1,2,2)
    const wash=g.createRadialGradient(0,-.26,.072,0,0,.98)
    wash.addColorStop(0,small?'#feecd5':'#ffe0a6')
    wash.addColorStop(.68,small?'#d3b581':'#ffb548')
    wash.addColorStop(1,small?'#926951':'#e76920')
    function circle(radius,color,w=0){
      g.beginPath();g.arc(0,0,radius,0,TAU)
      if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}
      else {g.fillStyle=color;g.fill()}
    }
    circle(.967,wash)
    circle(.913,ink,.017);circle(.872,ink,.01)
    circle(.606,ink,.013);circle(.566,ink,.006)
    for(let j=0;j<60;j++){
      if(small&&Math.abs(j-30)<7)continue
      g.fillStyle=small&&j>16&&j<25?'#942011':ink
      g.save()
      g.rotate(TAU*j/60)
      g.fillRect(-.006,-.914,.012,.057)
      if(j%5===0)g.fillRect(-.013,-.953,.026,.132)
      g.restore()
    }
    g.scale(.01,.01)
    g.textAlign='center';g.textBaseline='middle'
    if(!small){
      const words=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
      for(let i=0;i<12;i++){
        const t=i*TAU/12
        g.save()
        g.translate(73*sin(t),-73*cos(t))
        if(i>2&&i<10)g.rotate(t-Math.PI)
        else g.rotate(t)
        g.scale(.816,1)
        g.font='bold 19px Georgia';g.fillText(words[i],0,1)
        g.restore()
      }
      g.font='bold 7px Georgia';g.fillText('R I V E R G A T E',0,27)
      g.font='bold 6px Georgia';g.fillText('No.  IV',0,-22)
    }else{
      for(let i=-4;i<=4;i++){
        const t=i*TAU/12
        g.font='bold 16px Georgia'
        g.fillText(String((4+i)*10),72*sin(t),-72*cos(t))
      }
      g.font='bold 12px Georgia';g.fillText('STEAM',0,-21)
      g.font='bold 10px Georgia';g.fillText('LB / IN²',0,29)
    }
    g.restore()
  }
  dial('clock',false)
  dial('gauge',true)
  g.fillStyle='#201915';g.fillRect(928,272,352,320)
  g.strokeStyle='#aa7950';g.lineWidth=5;g.strokeRect(943,287,322,290)
  g.textAlign='center';g.fillStyle='#e9bb75'
  g.font='bold 50px Georgia';g.fillText('S L U I C E',1104,358)
  g.font='bold 156px Georgia';g.fillText('04',1104,518)
}

function coursing(g){
  // Salt-stained basalt in staggered bond.
  const r=random(3381)
  g.fillStyle='#191c24';g.fillRect(0,0,512,512)
  const h=64
  for(let j=0;j<8;j++)for(let k=-1;k<4;k++){
    const x=128*k+(j%2)*64,y=j*h
    const m=83+r()*66
    g.fillStyle='rgb('+(m*.91)+','+(m*.998)+','+(m*.93)+')'
    g.fillRect(x+2,y+2,125,h-4)
    for(let i=0;i<90;i++){
      g.fillStyle=r()>.63?'#ffedad1d':'#091f2a22'
      g.fillRect(x+r()*118,y+1+r()*56,r()*24,r()*7)
    }
    g.fillStyle='#f7cf976e';g.fillRect(x+4,y+2,120,2)
    g.fillStyle='#d6bb7b4e';g.fillRect(x+3,y+7,2,49)
    g.fillStyle='#201a2561';g.fillRect(x+6,y+55,116,6);g.fillRect(x+114,y+5,10,47)
    if(r()<.51){
      g.strokeStyle='#1028298c';g.lineWidth=1.03
      g.beginPath()
      const u=x+r()*64
      g.moveTo(u,y);g.lineTo(u+9,y+14);g.lineTo(u+32,y+19);g.lineTo(u+45,y+39);g.stroke()
    }
  }
  for(let i=0;i<445;i++){
    g.fillStyle='#07151a15'
    g.fillRect(513*r(),512*r(),r()*16,5+r()*154)
  }
}

export function lockEtch(ctx){
  const m=ctx.materials
  if(typeof document==='undefined') {m.lockType=m.lamp;m.lockGlass=m.lamp;m.lockStone=m.stone;return}
  function texture(w,h,draw,repeat=false){
    const c=document.createElement('canvas')
    c.width=w;c.height=h;draw(c.getContext('2d'))
    const map=new THREE.CanvasTexture(c)
    map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace
    if(repeat)map.wrapS=map.wrapT=THREE.RepeatWrapping
    return map
  }
  m.lockType=ctx.ink(0xffffff,{map:texture(1280,1024,lettering),vertexColors:true,emissive:.413,
    scan:m.enamel?.userData?.veins,profile:[3.12,.837,.577,1.147]})
  m.lockStone=ctx.ink(0xffffff,{map:texture(512,512,coursing,true),vertexColors:true,lit:.843,rim:.124,metal:.046,
    scan:m.ashlar?.userData?.veins,profile:[.913,2.483,.737,2.179]})
  m.lockGlass=ctx.ink(0xffffff,{vertexColors:true,lit:.211,rim:.093,metal:.216,emissive:.841,
    scan:m.slab?.userData?.veins,profile:[.971,.718,.403,1.483]})
}
