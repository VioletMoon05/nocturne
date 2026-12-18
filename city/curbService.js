import * as THREE from 'three'
import { Draft, HALF, tint } from './draft.js'
import { WALK } from './navigation.js'
import { streetSightlines } from './streetSightlines.js'
import { despatch, pillarBox, shipping, nightMail } from './curbParcels.js'
import { cabStand, bookStall, recordShop, relay, flowers, atlasDesk, listening } from './curbHalls.js'

// Each open face looks back into the walk. The broad canopy can cover the
// waiting passenger while leaving both directions of travel below it free.
// All heights, including the stops for camera rays, start at pavement level.
export function curbService(ctx){
  const map=typeof document==='undefined'?null:new THREE.TextureLoader().load(new URL('./curbPrint.webp',import.meta.url).href)
  if(map){
    map.colorSpace=THREE.SRGBColorSpace
    map.name='Night service • waybills, music covers and enamel'
    map.anisotropy=2
  }
  const print=ctx.ink(0xffffff,{vertexColors:true,emissive:.216,map,side:THREE.DoubleSide,alphaTest:.349})
  const d=new Draft({metal:ctx.materials.metal,print},'Kerbside • night service')
  const iron=[],enamel=[]
  function stop(x,y,z,w,h,b,round=false){
    const [a,j,c]=d.world(x,y,z)
    const side=Math.abs(d.s)>.5
    ctx.nav.wall(a,j,c,side?b:w,h,side?w:b,round)
  }
  function light(u,y,v,color,radius,strength,halo=1.91){
    const [x,j,z]=d.world(u,y,v)
    ctx.glow?.(x,j,z,color,halo,.212,'plate')
    ctx.lights.push({x,y:j,z,color,radius,strength})
  }
  function foil(n,points,c=0xffffff,crop=0){
    const u=n%4*.25,v=1-Math.floor(n/4)/6
    d.face(points,c,'print',[[u+.005+crop,v-.163],[u+.245-crop,v-.163],[u+.245-crop,v-.005],[u+.005+crop,v-.005]])
  }
  function card(n,x,y,z,w,h,gain=1){
    foil(n,[[x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z]],tint(0xffffff,gain))
  }
  const block=(x,y,z,w,h,b,c,t=0)=>d.block(x,y,z,w,h,b,c,'metal',t)
  const wire=(a,b,r,c,n=5)=>d.rod(a,b,r,c,'metal',n)
  const posts=(x,y,z,r,h,c,top=r,n=8)=>d.column(x,y,z,r,h,c,'metal',top,n)
  const steel=0x1f3038,gilt=0xd89f68,oak=0x9a5232,rust=0x673528
  function fern(x,z,bloom=false,height=1.25){
    posts(x,0,z,.24,.064,steel,.24,10)
    posts(x,.061,z,.189,.44,0x2e5450,.282,10)
    posts(x,.467,z,.29,.05,gilt,.291,10)
    posts(x,.517,z,.299,.047,steel,.311,10)
    for(let i=0;i<4;i++)d.at(x,0,z,i*Math.PI/4,()=>{
      card(bloom&&i%2?17:14,0,.503,0,.72,height-.503,.575+.036*i)
    })
    stop(x,0,z,.595,height-.03,.595,true)
  }
  function seat(w,back=true){
    for(const side of [-1,1]){
      const x=side*(w*.5-.157)
      for(const s of [-1,1]){
        block(x,0,s*.196,.158,.06,.121,steel,.035)
        wire([x,.042,s*.196],[x,.395,s*.136],.043,steel)
      }
      wire([x,.39,-.237],[x,.39,.241],.053,steel)
      if(!back)continue
      wire([x,.323,-.158],[x,.965,-.285],.037,steel)
      d.chain([[x,.401,.183],[x,.574,.158],[x,.645,.122],[x,.654,-.234]],.023,gilt,'metal',6)
    }
    for(let j=0;j<5;j++)block(0,.408,.211-j*.104,w,.046,.093,j%2?rust:oak)
    if(back)for(let j=0;j<4;j++)block(0,.529+j*.112,-.182-j*.021,w,.094,.037,j%2?oak:rust)
    stop(0,0,.008,w,back?.624:.467,.512)
    if(back)stop(0,.485,-.236,w,.485,.146)
  }
  const kit={d,block,wire,posts,foil,card,stop,light,seat,fern}
  function site(x,z,turn,draw){
    d.at(x,WALK,z,turn*HALF,()=>draw(kit))
    iron.push(d.batch('metal').i.length)
    enamel.push(d.batch('print').i.length)
  }
  // Grand and Orchard. The travelling trunks at Pacific belong to the liner desk.
  // The mail run, across Grand, uses a separate four-wheel postal trolley.
  site(-79.51,-55.631,-1,cabStand)
  site(-79.51,-88.831,-1,shipping)
  site(-91.426,-64.49,0,atlasDesk)
  site(-97.158,-79.51,2,()=>{
    seat(2.214)
    fern(1.684,0,false,1.496)
    fern(-1.655,0,true,1.133)
  })
  site(-141.988,-64.49,0,nightMail)
  site(-52.722,-64.49,0,despatch)
  site(-37.631,-64.49,0,pillarBox)
  site(-49.381,-79.51,2,()=>{
    seat(1.874)
    fern(-1.465,.042,false,1.303)
  })
  // Mercer. Stagger the record stall opposite the waiting place and
  // the news seller further down, keeping the full width of the crossings.
  site(64.49,8.104,-1,recordShop)
  site(79.51,6.896,1,()=>{
    seat(2.166)
    fern(1.643,0,true,1.241)
    listening(kit,-1.564)
  })
  site(79.51,-38.117,1,bookStall)
  site(64.49,-54.339,-1,()=>seat(1.813,false))
  // A street relay outside the radio hall faces the loose cut flowers.
  site(31.51,53.619,1,relay)
  site(16.49,44.876,-1,flowers)
  const group=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:group,x:-14,z:-15,range:142})
  const retain=streetSightlines(ctx,(box,eye)=>box.distanceToPoint(eye)<97,true)
  for(const mesh of group.children)retain(mesh,mesh.material===print?enamel:iron)
}
