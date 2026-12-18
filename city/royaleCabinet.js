import { Draft, TAU, cos, sin, tint } from './draft.js'
import { paint } from './lapidary.js'

// The Carlton's three busts span the first west case. Solve each chain
// against the elliptical velvet form rather than draping a plane in
// front of it. The stock stays inside the 70 cm depth of the show window.
const gold=0xfdd078,bronze=0x935639,night=0x101723
const silver=0xd3e2e7,honey=0xed9456
const velour=0x131c27,claret=0x501327,green=0x285141
const pome=[0x772034,0xef7746,0xea3938,0xffb7a7]
const emerald=[0x103745,0x59f4bb,0x13b294,0xa3ffdb]
const sapphire=[0x151b72,0x3ca8e6,0x3763c7,0xc4ecff]
const sides=[-1,1]
const alloy='metal',silk='velvet',lamp='shade'
const section=[
  [0,.299,.188],[.193,.304,.192],[.421,.352,.214],[.545,.359,.199],
  [.685,.227,.126],[.799,.162,.104],[.893,.154,.104]
]

function jewel(d,x,y,z,r,h,c,frame){
  const n=r>.03?12:8
  const p=(j,rho=1,v=0)=>[x+r*rho*sin(j*TAU/n),y-h*rho*cos(j*TAU/n),z+v]
  const q=[x-r*.085,y+h*.113,z+r*.649]
  for(let j=0;j<n;j++){
    const a=p(j),b=p(j+1),s=p(j,.862,r*.211),t=p(j+1,.862,r*.211)
    const u=p(j+.5,.412,r*.562),v=p(j+1.5,.412,r*.562)
    d.face([a,b,t,s],j%3?frame:bronze,alloy)
    d.face([b,a,p(j,.893,-.009),p(j+1,.893,-.009)],bronze,alloy)
    paint(d,[s,t,u],[c[j%4],c[(j+3)%4],c[j%2?3:0]],lamp)
    paint(d,[u,t,v],[c[2],c[j%2?1:3],c[0]],j%3===1?alloy:lamp)
    paint(d,[u,v,q],[c[j%2?3:1],c[2],tint(c[3],1.36)],lamp)
    if(n===12&&j%3===0)d.rod(a,p(j,.733,r*.405),.004,frame,alloy,5,.002,true)
  }
}

function necklace(d,k){
  const c=k===0?emerald:k>0?sapphire:pome
  const metal=k<0?silver:gold
  const size=k===0?1:.805
  const profile=v=>{
    const i=Math.max(1,section.findIndex(row=>row[0]>=v))
    const a=section[i-1],b=section[i],p=(v-a[0])/(b[0]-a[0])
    return [a[1]*(1-p)+b[1]*p,a[2]*(1-p)+b[2]*p]
  }
  const sample=(u,v,delta=.003)=>{
    const [w,r]=profile(v)
    return [w*size*sin(u),v*size,(r*size+delta)*cos(u)]
  }
  // Dim edges fade into the curtain, leaving a distinct rim of velvet
  // over the upper fold of each neck. Keep the front free of seams.
  for(let j=1;j<section.length;j++){
    const h=section[j][0],low=section[j-1][0]
    for(let i=-9;i<9;i++){
      const a=i*TAU/22,b=(i+1)*TAU/22
      d.face([sample(a,low,0),sample(b,low,0),sample(b,h,0),sample(a,h,0)],k<0?0x271627:velour,silk)
    }
  }
  d.disc(0,.893*size,0,.154*size,.104*size,velour,silk,22)
  const offset=k===0?.018:.013
  // The fine gold return strands over the shoulders go behind the neck.
  for(let i=0;i<3;i++){
    const base=.373+i*(k===0?.097:.059)
    const thread=t=>sample(2.327*t,base+((k===0?.819:.774)-base)*(t*t*(3-2*Math.abs(t))),offset)
    const points=[]
    for(let j=-16;j<=16;j++)points.push(thread(j/16))
    d.chain(points,i===0?.009:.005,i===1?bronze:metal,alloy,5)
    if(i!==0)continue
    for(let j=-8;j<=8;j++){
      if(j===0)continue
      const [x,y,z]=thread(j/14)
      const r=.017*size
      d.ball(x,y,z,r,r,r,j%2?metal:silver,alloy,5)
      if(j%2){
        const h=k===0?.072:k<0?.043:.058
        d.rod([x,y,z],[x,y-h,z+.025],.006,metal,alloy,4)
        jewel(d,x,y-h,z+.026,.023*size,.034*size,c,metal)
      }
    }
  }
  const y=.369*size,z=.214*size
  const h=.143*size
  d.rod([0,y,z+.014],[0,y-h,z+.019],.018,metal,alloy,7)
  jewel(d,0,y,z+.028,.066*size,.049*size,c,metal)
  jewel(d,0,y-h,z+.016,.068*size,.093*size,c,metal)
  for(const s of sides){
    const u=.093*size*s
    d.chain([[0,y-.018,z+.021],[u,y-h,z+.014],[0,y-h*1.848,z+.011]],.007,metal,alloy,5)
    d.ball(u,y-h,z+.016,.016,.016,.016,metal,alloy,6)
  }
}

function cabochons(d){
  for(const k of [-1,0,1]){
    const h=k===0?1.041:.869
    const x=.759*k
    d.block(x,.731,-.015,.751,h-.753,.501,night,alloy,.067)
    d.block(x,h-.035,-.015,.749,.021,.50,bronze,alloy,.061)
    d.block(x,h-.015,-.015,.752,.015,.496,gold,alloy,.06)
    d.at(x,h-.005,-.056,-k*.172,()=>necklace(d,k))
    // Spindles on two fine chains with light on the underside.
    const p=k===0?2.317:2.387
    for(const side of sides)
      d.rod([x+.133*side,p,0],[x+.164*side,3.886,0],.007,bronze,alloy,4)
    d.column(x,p,0,.191,.118,bronze,alloy,.092,16)
    d.column(x,p-.024,0,.198,.031,gold,alloy,.184,16)
    d.column(x,p-.042,0,.157,.027,0xffdda4,lamp,.17,16)
  }
}

// Each flower has overlapping cups. A lifted rim on every petal catches
// the neighbouring lamp. The angular spacing varies from whorl to whorl.
function peony(d,x,y,z,r,t,hue){
  const [dark,core,rim]=hue
  const p=(a,s,lift)=>{
    const u=s*r*cos(a),v=s*r*sin(a),w=lift*r
    return [x+u,y+v*.86+w*.51,z+w*.86-v*.51]
  }
  for(let j=0;j<3;j++){
    const n=6+2*j,b=.486+.302*j
    for(let i=0;i<n;i++){
      const a=TAU*i/n+t+1.07*j,fold=sin(t+i*2.499+.83*j)
      const q=.714-.163*j+fold*.102
      const left=p(a-.47,b*.738,q),right=p(a+.43,b*.854,q+.087)
      const tip=p(a,b,q+.094),low=p(a,b*.461,.135),high=p(a,b*.831,q-.087)
      const m=p(a-.268,b*.977,q+.162),v=p(a+.263,b*.987,q+.178+fold*.061)
      const shade=tint(core,.638+.317*fold)
      paint(d,[low,right,high],[dark,shade,core],lamp)
      paint(d,[low,high,left],[dark,core,shade],lamp)
      paint(d,[left,high,m],[core,core,rim],lamp)
      paint(d,[m,high,tip],[rim,core,rim],lamp)
      paint(d,[tip,high,v],[rim,shade,rim],lamp)
      paint(d,[v,high,right],[rim,core,shade],lamp)
    }
  }
  d.ball(x,y+.291*r,z+.547*r,.217*r,.279*r,.22*r,honey,alloy,6)
}

function blossom(d){
  const hues=[[0x713448,0xd65765,0xffb783],[0x69262e,0xb42f3c,0xff7153],
    [0x905b37,0xf2a86f,0xffe5c8],[0x57233d,0xb46688,0xfdabb5]]
  for(let i=-1;i<=1;i++){
    const x=i*.743,h=i===0?.574:i>0?.419:.387
    const u=.747,v=u+h
    const color=i===0?0x284849:claret
    for(const [y,w,H,r,c] of [[0,.179,.072,.164,bronze],[.072,.124,.382,.22,color],
      [.454,.22,.093,.212,gold],[.547,.214,.363,.098,color],[.91,.108,.09,.146,bronze]]){
      d.column(x,u+y*h,0,w,H*h,c,alloy,r,18)
    }
    d.column(x,v-.014,0,.15,.019,bronze,alloy,.149,22)
    d.disc(x,v+.006,0,.123,.123,night,alloy,22)
    d.ring(x,v+.007,0,.14,.009,gold,alloy,24)
    for(let j=-2;j<=2;j++){
      const a=j*.51
      d.chain([[x+.124*sin(a),u+h*.083,.124*cos(a)],[x+.219*sin(a),u+.461*h,.219*cos(a)],
        [x+.217*sin(a),u+.557*h,.217*cos(a)],[x+.106*sin(a),u+.916*h,.106*cos(a)]],.007,gold,alloy,4)
    }
    for(let j=-3;j<=3;j++){
      const a=2.396*(i+j),k=cos(a)
      const reach=i===0?.686:.584
      const b=x+j*.089+.044*k,y=v+reach-.101*Math.abs(j)+.062*sin(a)
      const z=.105*k+.016,r=.092-.011*k-.004*Math.abs(j)
      const base=[x+.016*j,v-.044,z*.213],q=[x+.04*j,v+.111,z*.28]
      const bend=[x+.065*j-.044*sin(a),v+.243,z*.716]
      d.chain([base,q,bend,[b,y,z]],.007,green,alloy,5)
      // Folded, curved leaves. Each petiole leaves the stem at a
      // different angle so the bouquet is not a flat repeated spray.
      for(const s of sides){
        const leaf=(t,k)=>{
          const width=.032*sin(t*Math.PI)
          return [q[0]+(.115+.069*cos(a))*s*t+.081*t*j+width*k,
            q[1]+(.161+.082*sin(a+.84*s))*sin(t*1.467)+.077*t-.096*t*t-.025*k,
            q[2]+.089*t+.043*t*sin(a)-.027*Math.abs(k)*sin(t*Math.PI)]
        }
        for(let l=0;l<4;l++){
          const t=l/4,u=(l+1)/4
          for(const k of sides){
            const lo=leaf(t,0),hi=leaf(u,0),A=leaf(t,k),B=leaf(u,k)
            const hue=k<0?0x6e7842:0x434d31
            const points=l===0?[lo,B,hi]:l===3?[lo,A,hi]:[lo,A,B,hi]
            paint(d,points,points.length===3?[green,hue,0x8b954d]:[green,hue,hue,0x667448],lamp)
          }
        }
      }
      peony(d,b,y,z,r,a,hues[(3*i+j+8)%hues.length])
    }
  }
}

export function carltonCase(ctx,wall,u,flowers){
  const d=new Draft(ctx.materials,flowers?'Fleurs • peonies':'Carlton • evening jewels')
  const [x,,z]=wall.world(u,0,0)
  d.at(x,0,z,Math.atan2(wall.s,wall.c),()=>{
    if(flowers)blossom(d)
    else cabochons(d)
  })
  const mesh=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh,x,z,range:14})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    mesh.visible=p.y<28&&(p.x-x)**2+(p.z-z)**2<49**2
  })
}