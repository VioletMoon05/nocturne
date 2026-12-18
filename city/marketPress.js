import { HALF, TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { bend, cable } from './crownWire.js'
import { honey, bronze, straw, ink, milk, pair } from './marketGlass.js'

const lapis=0x193166, garnet=0x652139, ash=0x89c4d8, oak=0x52231b

// Four pointed sparks are pressed into the lid, each flank pitched
// separately so only two sides catch the light of the reading lamps.
function star(d,x,y,z,r,col=honey){
  const p=j=>[x+cos(j*TAU/8)*r*(j%2?.229:.624),y+sin(j*TAU/8)*r*(j%2?.296:1),z]
  for(let j=0;j<8;j++){
    patch(d,[p(j),p(j+1),[x,y,z+.14*r]],[tint(col,j%2?.652:.945),col,milk],j%2?'cloisons':'diffuser')
  }
}

function readingLight(d){
  const x=0,y=7.613
  d.rod([0,y,.031],[0,y,.72],1.753,ink,'cloisons',48,1.611,true)
  for(const [r,h,z,c,k] of [[1.744,.074,.678,bronze,'hammered'],[1.583,.027,.733,ash],[1.831,.043,.428,straw,'hammered']]){
    cable(d,x,y,z,r,r,0,TAU,h,c,k,54)
  }
  for(let i=0;i<26;i++){
    const a=TAU*(i+.5)/26,b=a+.039
    const p=(t,r,z)=>[x+r*cos(t),y+r*sin(t),z]
    d.rod(p(a,1.61,.711),p(a,1.731,.769),.017,i%2?bronze:honey,i%2?'hammered':'diffuser',6)
    if(i%2)star(d,...p(b,1.35,.802),i%3?.094:.156)
  }
  // Twin unequal curves join at the horns, leaving the centre of the
  // crescent open. Its relief is wider on the lower left of the disk.
  function arc(t,u){
    const q=t*Math.PI,r=sin(q),s=.684*cos(q)
    const h=.053-.32*r-.547*u*r
    return [x+.128+s*.467+h*.886,y+.376+s*.886-h*.467,.897+(.137*u+.157)*r]
  }
  for(let j=0;j<32;j++){
    const t=j/32,v=(j+1)/32
    const a=arc(t,0),b=arc(v,0),c=arc(v,1),e=arc(t,1)
    if(!j)patch(d,[a,c,b],[straw,honey,milk],'diffuser')
    else if(j===31)patch(d,[a,e,b],[milk,honey,straw],'diffuser')
    else patch(d,[a,e,c,b],[milk,honey,0xe8a75c,0xfec67f],'diffuser')
  }
  for(const u of [0,1])bend(d,Array.from({length:30},(_,j)=>arc(j/29,u)),.032,bronze,'hammered',6)
  star(d,.593,7.959,.974,.421,milk)
  star(d,.153,8.263,.886,.137,ash)
  star(d,.519,7.421,1.012,.122)
  for(const s of pair){
    d.rod([s*.917,6.391,.974],[s*.917,6.391,.073],.107,bronze,'hammered',9)
    // Warm vellum curves up from the signature. Each turned page has a
    // narrow dark underside and separate gold tooling at the cut edge.
    for(let k=0;k<=4;k++){
      const page=(v,back=0)=>[
        s*(.018+(2.573-.246*k)*v+.166*back),
        5.237+.094*k+(.621+.089*k)*v+(.095+.085*k)*sin(v*Math.PI)+.228*back,
        1.274+.118*k-.33*v-.777*back]
      const col=[garnet,0x954731,0xc98951,0xf2b267,0xffdda4][k]
      const line=[]
      for(let j=0;j<20;j++){
        const a=page(j/20),b=page((j+1)/20)
        line.push([...a])
        patch(d,[a,b,page((j+1)/20,1),page(j/20,1)],[col,honey,tint(col,.432),oak],k?'cloisons':'marketWalnut')
        for(const p of [a,b])p[1]-=.069
        patch(d,[a,b,page((j+1)/20),page(j/20)],[garnet,oak,col,tint(col,.346)],'hammered')
      }
      line.push(page(1))
      bend(d,line,k?.024:.049,k%2?straw:honey,k===0||k===4?'diffuser':'hammered',6)
    }
    for(let j=0;j<3;j++){
      const q=j*.169
      const A=[s*(1.834+q),5.497-q,.568],B=[s*(3.782-q*1.124),5.883-q*1.65,.479]
      const C=[s*(3.441-q*1.041),5.711-q*1.7,.485],D=[s*(1.914+q),5.437-q,.696]
      patch(d,[A,B,C,D],[lapis,ash,bronze,lapis],'hammered')
      d.rod(A,B,.017,j%2?honey:ash,'diffuser',5,.009)
    }
  }
  d.ball(0,5.311,1.422,.233,.226,.247,bronze,'hammered',12)
  star(d,0,5.292,1.689,.14)
}

function cabinet(d,x,j) {
  const c=j===1?lapis:garnet
  d.block(x,4.274,.418,2.991,.135,.582,oak,'marketWalnut',.037)
  d.block(x,4.322,.614,2.967,.073,.217,bronze,'hammered',.048)
  d.panel(x,4.342,.726,2.836,.017,honey,'diffuser')
  // The six fanlights are compass rose windows binding a shallow recess.
  const p=(r,i,z)=>[x+r*sin(i*HALF/18),2.811+r*cos(i*HALF/18),z]
  for(let t=-18;t<18;t++){
    const a=p(1.148,t,.334),b=p(1.148,t+1,.334)
    patch(d,[a,b,p(1.251,t+1,.292),p(1.251,t,.292)],[bronze,straw,c,tint(c,.35)],'hammered')
    if(t%3===0){
      d.rod(p(1.138,t,.336),p(1.231,t,.299),.016,straw,'hammered',5)
      if(t!==-18)d.ball(...p(1.196,t,.367),.034,.032,.022,j%2?ash:honey,'diffuser',6)
    }
  }
  cable(d,x,2.811,.358,1.14,1.14,0,Math.PI,.014,honey,'diffuser',31)
  for(const k of pair){
    const X=x+k*1.205
    d.block(X,.497,.219,.106,2.287,.155,c,'cloisons',.016)
    d.column(X,.509,.316,.026,2.299,bronze,'hammered',.024,8)
    for(const h of [.52,2.568])d.column(X,h,.319,.068,.173,straw,'hammered',.045,7)
    const top=[X,2.766,.289]
    d.rod(top,[X,2.773,.38],.098,bronze,'hammered',10,.053,true)
  }
  d.block(x,.321,.269,2.474,.153,.187,oak,'marketWalnut',.039)
  d.block(x,.45,.313,2.503,.049,.141,bronze,'hammered',.021)
  d.rod([x-1.229,2.811,.346],[x+1.229,2.811,.346],.017,bronze,'hammered',6)
}

export function bookshop(ctx,d){
  d.at(7.478,0,0,0,()=>readingLight(d))
  for(const s of pair){
    for(let j=0;j<3;j++)cabinet(d,s*(4.526+3.017*j),j)
    const left=s*3.086,right=s*11.742
    d.block(s*7.401,4.608,.179,8.521,1.334,.156,0x151736,'cloisons',.027)
    for(const y of [4.651,5.931]){
      d.rod([left,y,.299],[right,y,.299],.033,bronze,'hammered',7)
      d.rod([left,y+.063,.287],[right,y+.063,.287],.011,straw,'hammered',5)
    }
    if(s<0){
      for(let k=0;k<13;k++){
        const a=k/12
        star(d,-3.794-7.332*a,5.232+.213*sin(2*TAU*a),.319,.080+.078*(k%3),k%3?honey:ash)
      }
      for(let k=0;k<2;k++){
        const path=Array.from({length:45},(_,j)=>{
          const a=j/44
          return [-3.687-7.461*a,5.238+(.298-k*.349)*sin(2*TAU*a),.302+.089*k]
        })
        bend(d,path,k?.018:.027,k?bronze:ash,k?'hammered':'diffuser',6)
      }
    }
    for(const y of [4.562,5.997]){
      const x=2.917*s
      d.rod([x,y,.296],[x-.316*s,y,.326],.019,honey,'diffuser',5)
      d.rod([x,y,.296],[x,y+(y>5?-.323:.323),.317],.019,honey,'diffuser',5)
    }
    d.column(s*2.986,.642,.351,.042,3.443,bronze,'hammered',.042,9)
    d.block(s*2.297,.63,.185,.513,2.731,.184,oak,'marketWalnut',.032)
    d.block(s*2.297,.714,.271,.425,2.587,.054,lapis,'cloisons',.027)
    star(d,s*2.297,2.12,.325,.253)
    for(const y of [1.411,1.642,2.69])d.ball(s*2.297,y,.311,.037,.036,.031,straw,'hammered',7)
    d.rod([s*.021,3.906,1.842],[s*3.13,3.906,1.842],.017,ash,'diffuser',5)
  }
  ctx.glow(...d.world(7.446,7.911,1.571),0xffb971,4.117,.149,'porch')
  ctx.nav.air(-178.158,5.041,136.522,1.952,4.658,7.829)
  ctx.nav.wall(-178.158,5.041,136.522,1.952,4.658,7.829)
  ctx.nav.wall(-178.128,3.878,144,1.994,.391,6.662)
  ctx.nav.wall(-178.498,4.347,144,.621,.223,23.986)
}
