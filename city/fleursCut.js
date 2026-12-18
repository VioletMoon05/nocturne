import { TAU, sin, cos, tint, random } from './draft.js'
import { paint } from './lapidary.js'
import { glassPrint } from './riverMetal.js'
import { print, tools } from './argentPrint.js'
import { ribbon } from './quarterPetals.js'
import { lithography } from './fleursLitho.js'

const green=0x478456,fern=0x29654c,sea=0x32846b,pine=0x144636,vein=0xadc866,
  brass=0x975734,gold=0xe0a253,cream=0xffeac6,night=0x16172a,teal=0x177064,
  slip=0xe8c890,mauve=0xac6286,wine=0x642438
const palette=[
  [0x78254c,0xdda0c3,0xffe1d7,'Sweet Peas','20¢'],
  [0x6b1432,0xc42338,0xff8e78,'Tea Roses','35¢'],
  [0xff7733,0xffce70,0xffecd4,'Primroses','15¢'],
  [0x67214a,0xb42f6b,0xff7f92,'Dahlias','25¢']
]
const pair=[-1,1]

// Cream card stock, a narrow river-blue rule, handwritten price in red.
// One strip serves all the receipts and the evening delivery notice.
export function flowerSlips(ctx){
  const paper=print(1024,960,g=>{
    const {rect,pen,label,ring,poly}=tools(g)
    const blue='#17383d',red='#802636',milk='#ffdf95',gold='#e7b15a'
    const ink='#151722',rng=random(413)
    for(let j=0;j<4;j++){
      const x=j*256,name=palette[j][3]
      rect(j%2?'#ffdeb9':'#f8eec9',x,0,256,160)
      for(const b of [5,9]){
        g.strokeStyle=blue;g.lineWidth=b===5?2:1
        g.strokeRect(x+b,b,256-2*b,160-2*b)
      }
      label(red,18,x+128,29,'F L E U R S',184,2,'Georgia',700)
      for(const s of pair){
        ring(red,x+128+s*79,28,3)
        pen(red,2,x+128+s*84,28,x+128+s*109,28)
      }
      label(ink,34,x+128,70,name,207,1,'Georgia',600)
      pen(blue,1,x+19,98,x+237,98)
      label(blue,17,x+71,125,'BUNCH',101,3,'Arial',600)
      g.save()
      g.translate(x+184,126);g.rotate(-.091);g.transform(1,0,-.19,1,0,0)
      label(red,38,0,0,palette[j][4],77,0,'Georgia',600)
      g.restore()
    }
    rect(blue,0,160,1024,224)
    rect(ink,11,171,1002,202)
    for(const y of [177,186,358,366])pen(gold,3,24,y,1000,y)
    label(milk,52,512,243,'EVENING DELIVERY',782,8,'Georgia',600)
    label(gold,27,512,319,'B O U Q U E T S    •    C O R S A G E S',787,2,'Arial',600)
    for(const s of pair){
      const x=512+442*s
      for(let j=0;j<5;j++){
        const a=TAU*j/5
        poly(gold,x,270,x+27*sin(a),270+27*cos(a),x+18*sin(a+.59),270+18*cos(a+.59))
      }
    }
    for(let j=0;j<22490;j++)rect(j%2?'#24080c2e':'#fff9cb25',1024*rng(),384*rng(),.5+rng(),.7+rng())
    lithography(g)
  })
  return glassPrint(ctx,paper)
}
const cut=(x,y,w,h)=>{
  const a=(x+2)/1024,b=(x+w-2)/1024,v=1-(y+h-2)/960,u=1-(y+2)/960
  return [[a,v],[b,v],[b,u],[a,u]]
}

// Upright petals at the heart, broad folded petals outside. A turned
// blossom uses its own tangent frame even across the edge of the bunch.
function blossom(d,center,a,tilt,size,id,flushed){
  const [dark,base,light]=palette[id]
  const s=sin(a),c=cos(a),up=cos(tilt),v=sin(tilt)
  const at=(x,y,z)=>[center[0]+(c*x+s*(up*y+v*z))*size,center[1]+(-v*y+up*z)*size,
    center[2]+(-s*x+c*(up*y+v*z))*size]
  const primrose=id===2,sweet=id===0
  const layers=primrose?1:sweet?2:3
  for(let j=0;j<layers;j++){
    const m=primrose?5:sweet?4:j===2?4:6
    for(let i=0;i<m;i++){
      const heading=i*TAU/m+.621*j+a,dx=cos(heading),dy=sin(heading)
      const r=(1-.273*j)*(.853+.174*sin(a+2.401*i))
      const w=r*(primrose?.669:sweet?.764:.656)
      const edge=.129*sin(7.417*i+j*.88)
      const p=(t,q)=>{
        const curve=Math.max(0,sin(Math.PI*t))
        const span=w*q*curve**.527*(.692+.616*t)
        const radius=r*(t+.119*curve-.094*q*q*curve)
        const roll=r*(edge+.121*q*curve+.036*cos(i+q*6.57))*t*t
        const height=.016+(.283+.291*j)*t+.161*r*curve+roll
        return at(dx*radius-dy*span,dy*radius+dx*span,height-.126*r*q*q*curve)
      }
      const color=tint(base,(.839+.234*sin(i*17+j))*(flushed?1.233:1))
      const tones=[dark,color,color,base,light]
      ribbon(d,4,p,(k,q)=>tint(tones[k],1.088-.418*q*q+.117*q),i*.728,4,'brocade',size*w*.38,size*.573)
    }
  }
  const h=primrose?.381:sweet?.681:.783
  d.ball(...at(0,0,h),size*.231,size*.211,size*.243,primrose?gold:base,'brocade',6)
}

function leaf(d,root,a,len,h){
  const s=sin(a),c=cos(a)
  const phase=13.741*a+4.23*len
  const point=(t,q)=>{
    const fold=sin(Math.PI*t),twist=sin(phase+4.188*t)*.468
    const w=len*fold**.702*.184*q*(1+.107*cos(t*18.85+phase)),u=t*len
    const v=w*cos(twist)+len*.116*fold*cos(phase+t*2.94)
    const y=h*t+.312*len*sin(3.167*t)+w*sin(twist)-Math.abs(w)*.397
    return [root[0]+u*c-v*s,root[1]+y,root[2]+u*s+v*c]
  }
  const col=c>.551?sea:s>0?fern:green
  const tone=(j,q)=>tint(j<1?pine:q?col:green,(.418+j*.159)*(1.106-.249*q*q+.153*q))
  ribbon(d,7,point,tone,a,4,'brocade',len*.096,len*.478)
  let prev=point(0,0)
  for(let i=1;i<=5;i++){
    const v=point(i/7,0)
    d.rod(prev,v,.0017,vein,'brocade',3,.001)
    prev=v
  }
}

function flowers(d,id){
  const rand=random(551+id*387)
  const count=id===2?17:12
  for(let j=0;j<count;j++){
    const a=j*2.39996+id*.847
    const t=Math.sqrt((j+.551)/count)
    const x=.362*t*sin(a),z=.163*t*cos(a),y=1.888-.273*t*t+.048*rand()
    const tip=[x,y,.552+z],root=[x*.23,1.232,.542+z*.16]
    d.rod(root,tip,.009,pine,'brocade',4,.005)
    blossom(d,tip,.237*rand()+a,.18+1.37*t*t,(id===2?.076:.094)*(.839+.422*rand()),id,j%3===0)
    if(j%2===0)leaf(d,[x*.39,1.361,.537+z*.391],a,.217+.147*rand(),.127+.36*rand())
  }
  for(let j=0;j<13;j++){
    const a=TAU*j/13,c=cos(a),s=sin(a)
    leaf(d,[c*.093,1.338,.538+s*.091],a,.172+rand()*.192,rand()*.409-.17)
  }
  for(const s of pair){
    const p=[s*.247,1.676,.524]
    d.rod([0,1.241,.532],p,.007,fern,'brocade',4)
    d.rod(p,[s*.377,1.921,.542],.004,green,'brocade',4)
    for(let j=0;j<7;j++){
      const tip=[s*(.274+rand()*.173),1.828+rand()*.187,.521+rand()*.081]
      d.rod(p,tip,.003,green,'brocade',3)
      const r=.011+.013*rand()
      d.ball(...tip,r,r*1.14,r,cream,'brocade',6)
    }
  }
}

function cup(d,id){
  const tone=[teal,wine,teal,mauve][id]
  d.block(0,.187,.303,.427,2.449,.177,night,'shell',.047)
  for(const u of [-.171,.171])d.rod([u,.28,.413],[u,2.617,.413],.017,gold,'brass',5)
  for(const y of [.263,.517,1.061,1.281,2.217,2.473])
    d.block(0,y,.331,.437,.043,.201,brass,'brass',.036)
  d.block(0,.683,.429,.242,.261,.211,teal,'brass',.031)
  d.column(0,.739,.511,.066,.133,brass,'brass',.137,14)
  d.column(0,.869,.52,.121,.432,tone,'shell',.193,18)
  for(let j=0;j<14;j++){
    const a=j*TAU/14,x=sin(a),z=cos(a)
    d.rod([.112*x,.833,.52+.112*z],[.204*x,1.327,.52+.204*z],.009,gold,'brass',5)
  }
  d.column(0,1.274,.527,.201,.057,brass,'brass',.212,18)
  d.column(0,1.327,.527,.207,.026,slip,'inlay',.194,18)
  // Dark liner, then a curl of kraft paper behind the tied stems.
  d.column(0,1.337,.527,.181,.017,night,'shell',.171,14)
  const fold=(a,i)=>[sin(a)*(i?.281:.148),i?1.491+.071*cos(3.64*a):1.331,.521+cos(a)*(i?.164:.104)]
  for(let j=0;j<15;j++){
    const a=j*TAU/15,b=a+TAU/15
    paint(d,[fold(a,0),fold(a,1),fold(b,1),fold(b,0)],[0x785139,slip,0x996734,0x713a24],'brocade')
  }
  const shift=id%2?.019:-.018
  d.at(shift,1.007,.737,shift*3,()=>{
    d.block(0,.0,0,.286,.183,.019,brass,'brass',.006)
    d.panel(0,.007,.013,.271,.169,0xffffff,'invoice',cut(id*256,0,256,160))
    d.block(0,.158,.021,.023,.031,.014,gold,'brass')
    d.ball(0,.167,.027,.006,.006,.004,cream,'inlay',5)
    d.rod([0,.166,0],[0,.309,-.046],.004,gold,'brass',4)
  })
  d.column(0,2.124,.479,.082,.296,cream,'shade',.099,8)
  d.column(0,2.414,.479,.124,.049,brass,'brass',.089,8)
  d.column(0,2.056,.479,.021,.073,brass,'brass',.094,8)
}

function showBill(d){
  d.at(-10.559,.784,.123,0,()=>{
    d.block(0,0,0,1.393,1.784,.024,teal,'shell',.007)
    d.block(0,.029,.013,1.356,1.738,.012,brass,'brass')
    d.panel(0,.051,.022,1.311,1.686,0xffffff,'invoice',cut(0,384,448,576))
    for(const s of pair){
      d.rod([s*.481,1.79,-.011],[s*.239,2.438,-.008],.008,gold,'brass',5)
      d.block(s*.481,1.728,.014,.058,.081,.023,brass,'brass',.008)
    }
  })
}

// The recessed jambs on either side of the door still have their own
// original six-sided opal glass. Brass rings, separate ribs and three
// little chased petals fit over the bare barrel.
function lampHolder(d,x){
  d.at(x,0,.302,0,()=>{
    d.column(0,1.734,0,.057,.131,brass,'brass',.123,12)
    d.column(0,1.851,0,.123,.032,gold,'inlay',.104,12)
    d.column(0,2.758,0,.158,.037,gold,'inlay',.174,12)
    d.column(0,2.791,0,.166,.091,brass,'brass',.089,12)
    d.column(0,2.868,0,.098,.023,gold,'inlay',.091,12)
    for(let i=0;i<=3;i++){
      const a=i*TAU/6,s=sin(a),c=cos(a)
      d.rod([c*.099,1.879,s*.099],[c*.14,2.781,s*.14],.008,brass,'brass',5)
      if(i===3)continue
      const tap=(w,y,r)=>[r*cos(a+w),y,r*sin(a+w)]
      const stem=tap(.524,1.872,.11),point=tap(.524,2.21,.129)
      const base=tap(.524,2.766,.146),lower=tap(.524,2.492,.142)
      for(const j of pair){
        const middle=tap(.524+j*.39,1.946,.116)
        d.face([stem,middle,point],teal,'shell')
        d.rod(middle,point,.008,gold,'brass',4)
        d.rod(lower,tap(.524+j*.47,2.672,.153),.009,brass,'brass',4)
      }
      d.rod(base,lower,.009,brass,'brass',4)
      d.ball(...lower,.029,.044,.028,wine,'inlay',7)
    }
  })
}

// The printed transfer follows the china as it tapers to a fluted neck.
function vase(d,s){
  const color=s>0?0x6f958b:0x974f52
  const shape=[[.007,.108],[.044,.13],[.085,.107],[.162,.143],
    [.282,.172],[.356,.168],[.432,.082],[.528,.062],[.575,.109]]
  const p=(i,j)=>[shape[j][1]*sin(i*TAU/18),shape[j][0],shape[j][1]*cos(i*TAU/18)]
  for(let i=0;i<18;i++){
    const uv=(k,j)=>[(450+572*k/18)/1024,(2+572*shape[j][0]/.584)/960]
    for(let j=1;j<shape.length;j++){
      const points=[p(i,j-1),p(i+1,j-1),p(i+1,j),p(i,j)]
      if(j<=2||j>=7)d.face(points,j===1||j===7?color:brass,j===1||j===7?'shell':'brass')
      else d.face(points,s>0?0xe5fff3:0xffe9dc,'invoice',[uv(i,j-1),uv(i+1,j-1),uv(i+1,j),uv(i,j)])
    }
  }
  d.column(0,.568,0,.114,.023,gold,'brass',.112,18)
  d.disc(0,.592,0,.099,.099,night,'shell',18)
  for(let k=0;k<3;k++){
    const t=k*2.3999-.184,y=(k?.807:1.189)+.186*sin(t)
    const tip=[sin(t)*.151,y,cos(t)*.115]
    d.rod([0,.588,0],tip,.008,green,'brocade',5,.006)
    blossom(d,tip,t,.939,.101,s>0?0:1,k===1)
    leaf(d,[.021*sin(t),.633,.021*cos(t)],t,.229,.193)
    leaf(d,[.027*sin(t),.656,.027*cos(t)],t+.931,.14,.164)
  }
}

export function cutFlowers(ctx,d){
  for(const [id,x] of [-8.977,-3.033,3.033,8.977].entries()){
    d.at(x,0,0,0,()=>{
      cup(d,id)
      flowers(d,id)
      ctx.glow(...d.world(0,2.267,.588),0xffbb66,1.173,.267,'plate')
      ctx.nav.wall(...d.world(0,.125,.517),.602,1.987,.481)
    })
  }
  showBill(d)
  for(const s of pair){
    lampHolder(d,2.531*s)
    d.at(s*2.181,.489,.157,0,()=>vase(d,s))
  }
  d.block(0,2.966,.378,2.167,.462,.197,teal,'shell',.048)
  d.block(0,2.983,.419,2.102,.421,.133,brass,'brass',.039)
  d.panel(0,3.008,.497,2.035,.368,0xffffff,'invoice',cut(0,160,1024,224))
}
