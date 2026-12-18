import { Draft, HALF, TAU, cos, sin, tint, random } from './draft.js'
import { copper, brass, pearl, iron, bronze, glint } from './tidework.js'
import { print } from './wharfEtch.js'
import { shades } from './wharfLights.js'
import { counters } from './wharfPlan.js'

const jade=0x174254,ruby=0x8f2530,amber=0xffbc6b,ink=0x111127
const silver=[0x1a3547,0x4e727b,0xabcac9,0xc0c3a3,0x98afa9,0x456975]
const perch=[0x911e25,0xc44728,0xe27d3f,0xf5bd70,0xf7924d,0xdc4a23]
const sides=[-1,1]

// Cross sections run from the narrow peduncle to the snout. The same
// silversides lie flat on the ice or turn on their long axis in the well.
export function fish(d,size,dye,flat=false){
  const p=(x,y,z)=>flat==='hung'?[y*size,-x*size,z*size]:[x*size,(flat?z:y)*size,(flat?-y:z)*size]
  const sections=[[-.289,.035],[-.153,.108],[.117,.156],[.284,.131],[.418,.063],[.473,.009]]
  const ring=(i,j)=>{
    const [x,h]=sections[i],a=j*Math.PI/3
    return p(x,h*cos(a),h*sin(a)*.614)
  }
  for(let i=0;i<5;i++)for(let j=0;j<(flat?3:6);j++){
    const tone=tint(dye[j],i===3?.88:i===2?1.21:1)
    d.face([ring(i,j),ring(i,j+1),ring(i+1,j+1),ring(i+1,j)],tone,'shade')
  }
  d.face([p(-.285,-.031,0),p(-.285,.031,0),p(-.544,.153,0),p(-.461,.004,0)],dye[0],'shade')
  d.face([p(-.286,-.031,0),p(-.461,.004,0),p(-.513,-.118,0)],dye[1],'shade')
  d.face([p(-.149,.094,0),p(.127,.142,0),p(.042,.224,.013)],dye[0],'shade')
  d.face([p(-.122,-.097,0),p(.018,-.193,-.013),p(.072,-.128,0)],dye[1],'shade')
  for(const s of flat?[1]:sides){
    d.face([p(.219,.021,s*.092),p(.026,-.081,s*.096),p(.134,-.089,s*.096)],dye[0],'shade')
    d.face([p(.256,.071,s*.081),p(.217,-.048,s*.085),p(.218,.079,s*.087)],0xad493f,'shade')
    for(let k=0;k<4;k++){
      const x=.126-.067*k
      d.face([p(x,.133-k*.009,s*.041),p(x-.028,.018,s*.089),p(x-.051,.105-k*.009,s*.059)],dye[0],'shade')
    }
    const eye=(x,y,h,r,c)=>d.face([p(x-r,y,s*h),p(x,y-r,s*h),p(x+r,y,s*h),p(x,y+r,s*h)],c,'shade')
    eye(.344,.034,.064,.044,0xffdea2)
    eye(.344,.034,.066,.029,ink)
    eye(.356,.042,.067,.009,0xfffbe4)
  }
}

function school(ctx,root){
  const d=new Draft(ctx.materials,'Lanternfish • mackerel circling the well')
  const shoal=[],r=random(7926)
  for(let j=0;j<10;j++){
    const start=d.batch('shade').p.length
    const size=j<2?.837:.314+.302*r()
    fish(d,size,j===1||j===4?perch:silver)
    shoal.push({start,end:d.batch('shade').p.length,height:.905+1.739*((j+.3)/10),
      speed:.394+r()*.31,phase:TAU*r(),size})
  }
  const group=d.finish(root)
  group.rotation.y=HALF;group.position.set(205.823,0,23.75)
  const geom=group.children[0].geometry
  geom.boundingSphere.radius=4.13
  const attr=geom.attributes.position,p=attr.array,rest=p.slice()
  ctx.updates.push((dt,t)=>{
    const eye=ctx.camera.position
    group.visible=eye.y<9&&Math.abs(eye.x-205.7)<28&&Math.abs(eye.z-23.75)<24
    if(!group.visible)return
    for(const f of shoal){
      const a=f.phase+t*f.speed,u=1.347*sin(a),v=-.774+.496*cos(a)
      const y=f.height+.068*sin(a*2.87)
      const angle=Math.atan2(.496*sin(a),1.347*cos(a)),c=cos(angle),s=sin(angle)
      const flick=sin(10.7*t+f.phase)*.277
      for(let i=f.start;i<f.end;i+=3){
        const x=rest[i],z=rest[i+2]+flick*Math.min(x+.054,0)
        p[i]=u+x*c+z*s
        p[i+1]=y+rest[i+1]+.097*x*cos(a*2.87)
        p[i+2]=v+z*c-x*s
      }
    }
    attr.needsUpdate=true
  })
}

function tank(ctx,d,near){
  d.at(205.788,0,23.75,HALF,()=>{
    d.block(0,.124,-.813,4.32,.607,1.774,jade,'metal',.043)
    d.block(0,.627,-.806,4.188,.089,1.783,brass,'metal')
    print(d,'well',0,.708,-1.632,4.298,2.423)
    for(const s of sides){
      d.block(s*1.991,.695,-.801,.151,2.417,1.725,bronze,'metal')
      d.block(s*1.87,.681,.046,.097,2.412,.107,brass,'metal')
      d.panel(s*1.821,.683,.104,.019,2.426,0x7cedc7,'lamp')
    }
    d.block(0,3.016,-.799,4.271,.176,1.754,bronze,'metal')
    d.block(0,2.964,-.177,3.691,.061,.11,tint(0x77f4d1,1.576),'lamp')
    d.panel(0,.692,.051,3.727,2.342,0x5ae1d0,'glass')
    print(d,'live',0,3.349,.173,2.703,.811,tint(0xffffff,1.541))
    glint(ctx,d,0,2.919,.104,0x3ef5d1,1.246,3.571,.267)
  })
  near.at(205.788,0,23.75,HALF,()=>{
    const r=random(5724)
    for(let i=0;i<104;i++){
      const x=r()*3.701-1.846,v=-.079-r()*1.472
      const h=.048+r()*.113,w=.096+r()*.082
      near.face([[x-w,.722,v],[x,.732+h,v-.018],[x+w,.719,v]],tint(i%3===0?0x588781:0x123949,.67+r()*.67),'shade')
    }
    for(let j=0;j<27;j++){
      const x=3.547*r()-1.772,v=-1.562+.247*r()
      const h=.345+r()*.883
      const col=j%4===0?0xef6744:0x124b51
      const pt=a=>[x+.073*sin(5*a+j),.745+h*a,v]
      for(let k=0;k<4;k++)near.rod(pt(k/4),pt((k+1)/4),.025,col,'shade',3,.022-k*.005)
      for(const s of sides)near.rod(pt(.54),[x+.153*s,.745+h*.848,v],.013,col,'shade',3,.004)
    }
    for(let j=0;j<5;j++){
      const x=-1.518+j*.711
      for(let k=0;k<8;k++){
        const y=.835+r()*2.145,size=.012+r()*.014
        near.panel(x+r()*.096,y,-.125,size,size,0x86ecd7,'lamp')
      }
    }
    for(let i=-3;i<3;i++){
      const x=i*.64
      near.face([[x,.697,.06],[x+.067,.697,.06],[x+.585,2.965,.06],[x+.437,2.965,.06]],0x62ddcc,'glass')
    }
  })
}

function shellfish(d){
  d.ball(0,.046,0,.135,.063,.096,0xa92726,'metal',6)
  d.ball(0,.077,-.024,.081,.034,.067,0xc73821,'shade',5)
  for(const s of sides){
    d.ball(.063*s,.076,.063,.014,.015,.014,ink,'metal',5)
    for(let i=0;i<3;i++){
      const z=.019-.054*i
      d.rod([.098*s,.041,z],[.176*s,.048,z-.01],.013,0xd94126,'shade',4)
      d.rod([.176*s,.048,z-.01],[.207*s,.006,z-.057],.012,0xff612a,'shade',4,.005)
    }
    d.rod([.101*s,.044,.031],[.157*s,.076,.092],.024,0xdd4831,'shade',4)
    d.ball(.154*s,.074,.114,.046,.036,.061,0xdd4828,'shade',5)
    for(const k of sides)d.rod([.156*s+.027*k,.073,.135],[.14*s+.018*k,.082,.19],.016,0xe86631,'shade',4,.004)
  }
}

function display(ctx,d,near,k){
  const [x,z,depth,width,h]=counters[k]
  const fishSale=k===1
  // The wrapped purchase slides along the clear strip of copper between
  // the scale and the left tray, from the fishmonger's hands to the guest.
  const boxes=fishSale?[[-1.439,.732],[.268,.944],[1.299,.969]]:[[-.819,1.578],[.819,1.578]]
  d.at(x,0,z,HALF,()=>{
    d.block(0,.147,0,width-.097,h-.221,depth-.072,fishSale?jade:0x662f32,'metal',.035)
    d.block(0,h-.109,0,width,.11,depth,copper,'metal')
    d.block(0,.186,depth*.5-.013,width-.056,.108,.071,iron,'metal')
    for(const [i,[u,w]] of boxes.entries()){
      d.block(u,h-.013,0,w,.046,depth-.08,0x8aaab8,'shade')
      d.block(u,h-.081,depth*.5-.013,w,.133,.04,0x99614a)
      print(d,fishSale?i===0?'sole':'bass':'crabs',u,h-.164,depth*.5+.042,.367,.167,0xd0a991)
      glint(ctx,d,u,h+.091,.1,fishSale?0x55cfbf:0xff906f,.386)
    }
  })
  near.at(x,0,z,HALF,()=>{
    const r=random(1553+k)
    for(let j=0;j<17;j++)near.panel((j-8)*(width-.203)/16,.31,depth*.5-.032,.046,h-.446,bronze)
    for(const [i,[u,w]] of boxes.entries()){
      for(const s of sides)near.block(u+w*.493*s,h-.024,0,.036,.122,depth-.021,brass,'metal')
      for(let j=0;j<44;j++){
        const a=u+(r()-.5)*(w-.106),b=(r()-.5)*(depth-.157)
        near.at(a,h+.024,b,TAU*r(),()=>{
          const c=tint(0xbce7ee,.477+.397*r())
          near.face([[-.081,0,-.053],[0,.059,.006],[.063,.003,.031]],c,'shade')
          near.face([[.063,.003,.031],[0,.059,.006],[.016,.004,-.06]],tint(c,.651),'shade')
        })
      }
      if(fishSale){
        for(let j=-1;j<=1;j++)near.at(u+j*w*.218,h+.089,.013*r(),-1.328+.218*(r()-.5),()=>fish(near,.519+.105*r(),i===2?perch:silver,true))
      }else{
        for(let j=-1;j<=1;j++)for(let f=0;f<2;f++)
          near.at(u+.475*j,h+.075,f*.42-.184,.632*r()-.313,()=>shellfish(near))
      }
    }
    for(const s of sides){
      const u=(width*.5-.062)*s,v=-depth*.452
      near.column(u,.231,v,.036,2.758,copper,'metal',.031,6)
      near.rod([u,2.546,v],[u,2.976,.494],.025,brass,'metal',4)
      near.rod([u,2.989,v],[u,2.989,.5],.029,brass,'metal',4)
    }
    near.rod([-width*.48,2.931,.472],[width*.48,2.931,.472],.036,iron,'metal',4)
    for(const u of [-1.067,.936])shades(ctx,near,u,2.532,.456,fishSale?0xffcb94:0xffa769,.151)
    if(fishSale){
      // Old spring balance with a suspended brass pan above the catch.
      const u=1.404
      near.column(u,2.41,.237,.016,.522,brass,'metal',.013,5)
      near.rod([u,2.281,.156],[u,2.281,.27],.162,bronze,'metal',16,.162,true)
      near.rod([u,2.281,.272],[u,2.281,.281],.132,0xf9d6a1,'shade',16,.132,true)
      near.rod([u,2.251,.289],[u-.064,2.372,.289],.009,ruby,'metal',4)
      for(let j=0;j<3;j++){
        const a=TAU*j/3
        near.rod([u,2.126,.224],[u+.188*cos(a),1.668,.224+.188*sin(a)],.008,brass,'metal',3)
      }
      near.column(u,1.594,.22,.074,.077,brass,'metal',.204,11)
    }
  })
}

function cocktail(d,u,z,y){
  d.column(u,y,z,.067,.01,brass,'metal',.054,8)
  d.column(u,y+.01,z,.009,.104,pearl,'shade',.009,5)
  d.column(u,y+.097,z,.014,.109,0xb76843,'shade',.097,9)
  d.column(u,y+.201,z,.103,.012,0xffb050,'lamp',.102,9)
  d.rod([u,y+.128,z],[u+.078,y+.279,z],.005,brass,'metal',4)
  d.ball(u+.057,y+.242,z,.023,.024,.022,0xc33027,'shade',5)
}

function pearlBar(ctx,d,near){
  const [x,z,depth,width,h]=counters[0]
  d.at(x,0,z,HALF,()=>{
    d.block(0,.128,0,width-.096,h-.145,depth-.16,0x351b2c,'metal',.082)
    d.block(0,h-.11,0,width,.11,depth,0x9c745c,'metal',.075)
    d.block(0,h-.096,.027,width-.037,.035,depth-.013,brass,'metal')
    d.block(0,.279,.309,width-.176,.739,.029,ruby)
    print(d,'tide',0,.41,.357,1.891,.491,0xfcd3b4)
    for(const s of sides){
      d.block(s*1.467,.293,.339,1.012,.713,.052,jade)
      for(let j=-3;j<=3;j++)d.panel(s*1.467+j*.123,.317,.368,.035,.656,0xbf8353,'metal')
    }
    d.block(-.719,3.138,1.779,4.413,.929,.156,bronze,'metal',.054)
    print(d,'oysters',-.719,3.194,1.866,4.276,.843,tint(0xffffff,1.459))
    glint(ctx,d,-.719,3.586,1.85,amber,1.138,4.73,.237)
  })
  near.at(x,0,z,HALF,()=>{
    near.rod([-2.065,.259,.491],[2.065,.259,.491],.027,brass,'metal',6)
    for(let j=-2;j<=2;j++)near.rod([j*.907,.241,.493],[j*.907,.242,.209],.026,copper,'metal',5)
    for(const u of [-.537,.393])cocktail(near,u,.26,h)
    for(const u of [-1.471,1.294]){
      near.column(u,h,0,.256,.034,pearl,'metal',.278,16)
      near.column(u,h+.008,0,.248,.031,0x8ca2a8,'metal',.241,12)
      for(let k=0;k<6;k++){
        const a=TAU*k/6
        near.at(u+.151*cos(a),h+.036,.151*sin(a),-a,()=>{
          near.ball(0,.012,0,.092,.034,.06,0xe3d5ad,'metal',6)
          near.ball(0,.039,0,.061,.008,.044,0x885648,'shade',6)
          near.ball(-.012,.043,0,.047,.009,.037,0xeaaf8b,'shade',6)
        })
      }
      near.ball(u,h+.089,0,.061,.067,.066,0xffba2e,'shade',7)
    }
    for(const u of [-1.836,1.829]){
      near.column(u,h,-.223,.048,.241,jade,'metal',.047,7)
      near.column(u,h+.23,-.223,.044,.055,jade,'metal',.018,7)
      near.column(u,h+.283,-.223,.017,.081,0x572531,'metal',.018,7)
      near.column(u,h+.079,-.223,.049,.104,0xe4b474,'shade',.05,7)
    }
    for(const u of [-1.437,1.269]){
      near.column(u,2.673,.09,.022,.59,iron,'metal',.022,5)
      shades(ctx,near,u,2.327,.09,0xffb66f,.181)
    }
  })
  d.at(206.346,.134,25.996,HALF,()=>{
    d.block(0,.069,0,.781,1.106,.106,copper,'metal',.031)
    print(d,'chalk',0,.107,.061,.703,1.024)
    for(const s of sides){
      d.block(s*.346,0,0,.053,.181,.192,brass,'metal')
      d.rod([s*.34,.055,-.426],[s*.34,1.13,0],.038,copper,'metal',4)
    }
  })
}

function dryingRack(d,z,n){
  d.at(204.495,0,z,HALF,()=>{
    d.rod([-1.821,2.776,0],[1.824,2.776,0],.033,brass,'metal',5)
    for(const u of [-1.66,1.66])d.column(u,2.768,0,.021,.35,bronze,'metal',.027,5)
    for(let j=0;j<5;j++){
      const x=(j-2)*.549+.094*sin(j+n)
      const size=.829+.243*cos(j*4.16+n)
      const y=1.92+.17*cos(j*1.71+n)
      d.rod([x,2.797,0],[x,y+.395*size,0],.013,brass,'metal',4)
      d.at(x,y,0,sin(j+.41*n)*.67,()=>fish(d,size,[0x262732,0x333c48,0x603e39,0x7e6555,0x462d36,0x302436],'hung'))
    }
  })
}

export function catchSale(ctx,d,near,market){
  tank(ctx,d,near)
  school(ctx,market)
  display(ctx,d,near,1)
  display(ctx,d,near,2)
  pearlBar(ctx,d,near)
  dryingRack(near,14.75,1)
  dryingRack(near,19.25,2)
}
