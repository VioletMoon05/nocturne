import * as THREE from 'three'
import {cos,sin,random,HALF,TAU} from './draft.js'
import {brass,edge,gunmetal,iron,rim} from './larkBrass.js'

const left=-2.235,span=-left*2
const navy='#0e2530',ivory='#ffedbc',ink='#201525',gold='#dc9457',red='#c74230'
function lithograph() {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d'),rnd=random(4190)
  const path=(shape,color)=>{g.fillStyle=color;g.fill(new Path2D(shape))}
  function line(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function type(text,x,y,font,width,color){
    g.font=font;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
    g.fillText(text,x,y,width)
  }
  function grad(h,...colors) {
    const p=g.createLinearGradient(0,0,0,h)
    colors.forEach((color,i)=>p.addColorStop(i/(colors.length-1),color))
    return p
  }
  const local=(x,y,w,h,fn)=>{
    g.save()
    g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
    fn()
    g.restore()
  }
  // The lower quadrant doubles as the silk of the sleeping car blinds.
  local(0,512,512,512,()=>{
    line(0,0,512,512,grad(512,'#7e3b29','#ed9d5d','#f9c37e','#df9457','#93422d'))
    for(let i=0;i<512;i++){
      line(i,0,1,512,i%2?'#43211419':'#fff3a921')
      line(0,i,512,1,i%3?'#fff3b113':'#45162923')
    }
    for(let k=0;k<6;k++){
      const x=48+k*83
      line(x,0,2,512,'#a4483229')
      for(let i=0;i<7;i++){
        g.save();g.translate(x,8+82*i)
        path('M0 -34L7 -3L27 0L7 3L0 34L-7 3L-27 0L-7 -3Z','#ffd6817d')
        g.restore()
      }
    }
    for(const y of [15,21,460,477,485])line(0,y,512,y===477?7:3,'#74243194')
  })
  // Rail travel cards face the saloon, each with its own printed scene.
  for(let k=0;k<2;k++)local(512+k*256,512,256,512,()=>{
    line(0,0,256,512,navy)
    line(5,5,246,502,ivory)
    line(11,11,234,490,grad(500,k?'#53303d':'#18394a',k?'#b34c39':'#427875','#f19758'))
    g.beginPath();g.rect(11,11,234,490);g.clip()
    const sun=k?145:98
    g.beginPath();g.arc(sun,190,73,0,TAU);g.fillStyle=ivory;g.fill()
    for(let i=0;i<8;i++)line(0,207+10*i,256,1.6+i*.55,k?'#b04139':'#406568')
    if(!k){
      path('M0 318 L256 209V467H0Z','#376b77')
      path('M-5 229L236 271L189 329L37 369Z',ink)
      path('M32 238L45 214L189 248L198 263Z',ivory)
      path('M53 215L59 189L159 221L163 242Z',gold)
      path('M62 191L70 145L96 157L90 201L126 210L132 169L150 178L145 218Z',red)
      path('M0 365L256 306V335L0 398Z','#91c2ac')
      for(let i=0;i<9;i++)line(25+19*i,254+i*3,7,8,gold)
    }else{
      for(let i=0;i<7;i++){
        const y=183+rnd()*90,x=i*43-11
        line(x,y,36,200,navy);line(x+8,y-14,19,35,navy)
        for(let j=0;j<7;j++)line(x+7,y+11+j*12,19,4,gold)
      }
      path('M0 276L151 306L255 384V411H0Z',ink)
      for(let i=0;i<7;i++)line(4+18*i,298+i*3,9,26-i,ivory)
      g.beginPath();g.arc(163,332,44,0,TAU);g.fillStyle=gold;g.fill()
      g.beginPath();g.arc(163,332,39,0,TAU);g.fillStyle=navy;g.fill()
      path('M163 293L170 324L206 332L170 338L163 371L156 338L120 332L156 324Z',ivory)
    }
    line(9,397,238,104,ink)
    type(k?'N I G H T':'N O R T H',128,42,'bold 32px Georgia',200,ivory)
    type(k?'EXPRESS':'QUAY',128,86,'bold 55px Georgia',204,ivory)
    type(k?'Every evening':'Sail at dawn',128,431,'italic 32px Georgia',198,ivory)
    type('C E N T R A L    L I N E S',128,475,'bold 17px Arial',194,gold)
  })
  for(let i=0;i<13000;i++)line(rnd()*1024,512+rnd()*512,1.2,1.2,'#40231630')
  for(let k=0;k<2;k++)local(k*512,0,512,512,()=>{
    const dark=k?ink:ivory
    line(0,0,512,512,k?grad(512,'#a66b42','#ffda8c','#f5ba63'):grad(512,'#123234','#0b171f','#341a26'))
    g.translate(256,256)
    for(const r of [177,212,231]) {
      g.beginPath();g.arc(0,0,r,left-HALF,left+span-HALF)
      g.lineWidth=r===177?4:2;g.strokeStyle=dark;g.stroke()
    }
    const count=k?45:40
    for(let j=0;j<=count;j++) {
      const a=left+j*span/count,s=sin(a),b=cos(a)
      g.save();g.rotate(a)
      const main=!(j%5)
      line(main?-4:-2,-222,main?8:4,main?37:19,j>count*.84?red:dark)
      g.restore()
      if(main)type(String(k?j*2:j),144*s,-144*b,'bold 44px Arial',59,dark)
    }
    type(k?'B R A K E':'M . P . H .',0,84,'bold 29px Georgia',139,dark)
    type(k?'L B / I N ²':'T H E   L A R K',0,128,'bold 18px Arial',149,k?red:gold)
    for(const y of [156,164])line(-34,y,68,3,k?red:gold)
    path('M-257 -257H257V-176L-257 32Z','#f9e4d20d')
    path('M-257 39L257 -169V-147L-257 61Z','#d3fcff12')
  })
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function salonInk(ctx) {
  ctx.materials.larkPaper=ctx.ink(0xffffff,{vertexColors:true,map:lithograph(),emissive:1.113})
}
export function poster(d,n) {
  const u=.5+n*.25+.003,v=u+.244
  d.block(0,.753,0,.572,1.163,.043,gunmetal)
  d.block(0,.774,.023,.541,1.121,.019,rim,'metal')
  d.panel(0,.799,.035,.496,1.067,0xf5e7d1,'larkPaper',[[u,.004],[v,.004],[v,.497],[u,.497]])
}
export function controls(d,pivots) {
  for(const k of [0,1]) {
    const x=k?.542:.296,y=k?1.183:1.207,r=k?.082:.114
    d.block(x,1.063,.177,r*.76,.082,.097,gunmetal)
    const spin=(w,z,a,b,c)=>d.rod([x,y,z],[x,y,z+w],r*a,c,'metal',36,r*b,true)
    spin(.149,.112,1.061,1.033,iron)
    spin(.037,.257,1.173,1.13,brass)
    spin(.011,.295,1.13,1.079,rim)
    spin(.009,.305,1.079,1.009,edge)
    const circle=Array.from({length:36},(_,i)=>[cos(i*TAU/36),sin(i*TAU/36)])
    d.face(circle.map(([u,v])=>[x+u*r,y+v*r,.316]),0xffffff,'larkPaper',
      circle.map(([u,v])=>[.25+.5*k+u*.244,.75+v*.244]))
    const start=d.batch('metal').p.length/3
    d.face([[x-r*.069,y-r*.27,.319],[x+r*.069,y-r*.27,.319],
      [x+r*.022,y+r*.849,.319],[x-r*.022,y+r*.849,.319]],k?0x5b1521:0xff623a,'metal')
    pivots.push({start,kind:k,r,x:d.world(x,y,.319),a:d.c,b:d.s})
    spin(.019,.318,.09,.072,rim)
    for(let j=0;j<8;j++){
      const dx=x+cos(j*TAU/8)*1.083*r,dy=y+sin(j*TAU/8)*1.083*r
      d.rod([dx,dy,.308],[dx,dy,.317],.004,rim,'metal',5,.003,true)
    }
  }
  // Brass bell plunger and a bakelite handle on the other side of the sill.
  for(const [x,r,h] of [[-.559,.043,.127],[-.355,.079,.096]]){
    d.column(x,1.064,.212,r,h,gunmetal,'metal',r,20)
    d.column(x,1.074,.212,r*1.168,.012,brass,'metal',r*1.12,20)
    for(let j=0;j<3;j++)d.column(x,1.101+.012*j,.212,r+.003,.003,rim,'metal',r+.003,20)
    d.column(x,1.067+h,.212,r+.009,.027,brass,'metal',r,16)
    d.column(x,1.093+h,.212,r*.85,.022,iron,'metal',r*.69,12)
  }
  d.column(-.559,1.211,.212,.036,.02,rim,'metal',.022,12)
  d.rod([-.355,1.2,.212],[-.214,1.229,.289],.018,brass,'metal',8)
  d.rod([-.211,1.229,.29],[-.126,1.245,.337],.027,iron,'metal',10,.022,true)
  const grip=t=>[-.211+.085*t,1.229+.016*t,.29+.047*t]
  for(const t of [-.015,.859])d.rod(grip(t),grip(t+.16),.028-.005*t,rim,'metal',10,.027-.005*t,true)
}

export function windIndicators(ctx,frame,pivots,train){
  const needle=frame.children.find(o=>o.material===ctx.materials.metal).geometry.attributes.position
  needle.setUsage(THREE.DynamicDrawUsage)
  let old=-1,prior=-1
  return ()=>{
    const p=ctx.camera.position
    if(Math.abs(p.z-train.z)>26||Math.abs(p.y-train.y)>14||Math.abs(p.x-train.x)>24)return
    const speed=train.speed
    // A set brake lets off just before the bell. Air pressure returns
    // as the train decelerates towards the next stopping mark.
    const hold=train.stop!==-1?Math.min(1,train.wait/.856):
      train.dir*(train.z-24)>0?Math.max(0,1-speed/15.336):0
    const brake=.043+.713*hold
    if(old===speed&&brake===prior)return
    old=speed
    prior=brake
    needle.clearUpdateRanges()
    for(const {start,kind,r,x:[x,y,z],a,b} of pivots){
      const theta=left+span*(kind?brake:Math.min(speed*2.236936/40,1))
      const c=cos(theta),s=sin(theta)
      for(let j=0;j<4;j++){
        const u=(j===0||j===3?-1:1)*r*(j<2?.069:.022),v=r*(j<2?-.27:.849)
        const w=u*c+v*s
        needle.setXYZ(start+j,x+w*a,y+v*c-u*s,z-w*b)
      }
      needle.addUpdateRange(start*3,12)
    }
    needle.needsUpdate=true
  }
}
