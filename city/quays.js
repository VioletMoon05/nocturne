import { Draft, HALF, rectangle, random, tint } from './draft.js'
import { riverX, riverRadius, bridgeZ } from './river.js'
import { principalPier, customsPier } from './channel.js'
import { launchFittings } from './quayLaunch.js'
import { eastOpening } from './eastCellars.js'
import { slate, stone, edge, dark, brass, copper, iron, bronze, pearl, honey, post, glint, railing } from './tidework.js'

function waterside(ctx,d,pier,berth) {
  if(berth){launchFittings(ctx,d);return}
  const {w,top,z,d:width}=pier
  const r=random(64)
  const n=Math.ceil(w/.241)
  d.at(212,0,z,0,()=>{
    d.block(w*.5,-.387,0,w,.411,width-.073,0x261723)
    for(let j=0;j<n;j++) {
      const x=(j+.5)*w/n,c=tint(0x503948,.69+.52*r())
      d.block(x,.018,0,w/n-.012,top-.018,width,c)
      if(r()>.38)d.panel(x,-.22,width*.5-.032,.057,.253,0x674441,'metal')
    }
    const sockets=[.627,4,7.318,10.841,14.113,17.684,20.829,23.264,25.561]
    for(const s of [-1,1]) {
      d.block(w*.5,-.27,s*(width*.5-.031),w+.044,.283,.103,0x604453,'metal')
      d.block(w*.5,.033,s*(width*.5-.066),w,.108,.145,0x9c6552,'metal')
      for(const x of sockets) {
        const v=s*(width*.5-.135)
        const high=.733
        const color=x<2?iron:0x312232
        d.column(x,-2.651,v,.128,high+2.651,color,'stone',.119,9)
        d.column(x,high-.11,v,.134,.113,copper,'metal',.136,9)
        d.column(x,high-.031,v,.137,.05,edge,'metal',.137,9)
      }
    }
    for(const x of [1.11,11.03,25.554]){
      post(ctx,d,x,.143,2.397,2.984,pearl,.874,2.961)
      ctx.lights.push({x:x+212,y:2.76,z:z+2.397,color:honey,radius:6.359,strength:1.137})
      ctx.nav.wall(x+212,0,z+2.397,.369,3.211,.369,true)
    }
  })
}

function grandStair(ctx,d) {
  const step=(x,y,z,w,a,n,h,l)=>{
    d.at(x,y,z,a,()=>{
      const u=h/n,v=l/n
      for(let j=0;j<n;j++){
        const high=u*(j+1)
        d.block(0,0,-v*(j+.5),w,high,v,0x4c4256)
        d.block(0,high-.049,-v*(j+.5)+.012,w+.017,.05,v+.034,0x9f7770,'metal')
      }
      for(const s of [-1,1]) {
        const x=s*(w*.5+.021)
        const shape=[[x,0,0],[x,.429,0],[x,h+.429,-l],[x,0,-l]]
        d.face(s>0?shape.reverse():shape,0x41364a)
        const inside=shape.map(p=>[p[0]-.087*s,p[1],p[2]])
        d.face(inside.reverse(),0x30263b)
        d.face([[x,0,0],[x,.427,0],[x-.091*s,.427,0],[x-.091*s,0,0]],0x463743,'shade')
        d.rod([x,.424,0],[x,h+.424,-l],.19,0xc3987b,'metal',4)
        d.rod([x,.461,0],[x,h+.461,-l],.163,0x685467,'metal',4)
        d.block(x,0,0,.431,.468,.417,stone,'stone',.039)
        if(a!==0) {
          d.rod([x,.917,0],[x,h+.917,-l],.041,copper,'metal',5)
          for(let i=0;i<=n;i++)d.rod([x,.437+i*u,-i*v],[x,.925+i*u,-i*v],.021,iron,'metal',4)
        }
      }
    })
  }
  const a=bridgeZ+13.113
  d.block(225.841,-1.447,bridgeZ+9.739,27.68,3.365,6.783,slate,'stone',.341)
  d.block(225.789,1.875,bridgeZ+9.782,27.607,.124,6.753,stone,'stone',.128)
  d.block(224.96,1.74,bridgeZ+13.13,25.978,.157,.12,0xa87a63,'metal')
  // East stairs face the boat. A short landing turns them toward the pilot
  // house; the brass gates separate the public promenade from the works.
  const x=230.318
  d.block(x,.087,a+.093,6.39,.361,.147,0x775b5c)
  step(x,.12,a+3.496,6.162,0,11,1.879,3.534)
  step(234.006,1.999,bridgeZ+11.487,3.113,-HALF,19,3.182,6.112)
  d.block(241.367,-.849,bridgeZ+10.603,2.847,6.017,4.984,slate,'stone',.379)
  d.block(241.367,5.094,bridgeZ+10.603,2.994,.152,5.164,0x8a6870,'metal',.22)
  d.block(240.682,4.879,-78.259,1.631,.357,3.524,slate,'stone',.086)
  d.block(241.367,.189,bridgeZ+12.76,2.807,.166,.58,edge)
  d.block(241.367,4.402,bridgeZ+12.76,2.876,.166,.68,0x82616c)
  // Layered masonry has a dark margin to the water and paired bronze
  // reveals beneath the top landing, at the left of the approach.
  for(const [base,width,tall,c] of [[-.475,3.058,.366,0x231e31],[-.109,3.093,.261,0x514056],[.156,3.037,.092,0x98705e],[3.824,2.924,.14,0x543b47],[4.639,2.981,.176,0x876969]]){
    d.block(241.367,base,bridgeZ+10.603,width,tall,5.021,c,'stone',.317)
  }
  d.at(241.367,0,bridgeZ+13.096,0,()=>{
    d.panel(0,.783,.018,1.492,2.742,0x231b31)
    for(const s of [-1,1]){
      d.block(.911*s,.717,.047,.108,2.968,.126,0x574759)
      d.block(.742*s,.771,.058,.058,2.814,.113,0x886658,'metal')
    }
    for(let j=-3;j<=3;j++)d.block(j*.197,.802,.042,.103,2.042-.14*Math.abs(j),.117,0x534654)
    d.block(0,3.316,.059,.577,.162,.113,0xf5954b,'lamp')
    d.block(0,3.256,.085,.811,.066,.173,0x291d30,'metal')
    glint(ctx,d,0,3.384,.062,0xff9351,.327,1.499,.341)
  })
  // The service hatches are cast with the matching hydraulic works.
  for(const u of [227.184,233.451]){
    d.block(u,.117,a+3.526,.384,.532,.46,stone,'stone',.032)
    glint(ctx,d,u,.55,a+3.632,0xffb34a,.492)
  }
  post(ctx,d,226.611,1.988,a-.018,2.926,pearl,1.061,3.92)
  post(ctx,d,240.97,5.237,a-.583,2.459,pearl,1.21,3.62)
  d.block(223.184,1.965,a-.015,7.03,.193,.221,dark)
  railing(d,212.14,226.826,2.013,a-.151,.869,.274)
  railing(d,240.084,242.39,5.234,a-.141,.924,.225)
  d.at(239.862,5.236,-77.939,HALF,()=>railing(d,-1.526,1.502,0,0,.89,.195))
  d.at(241.398,5.236,-75.314,HALF,()=>railing(d,-2.231,1.34,0,0,.89,.195))
  d.at(212.27,2.001,-75.991,HALF,()=>railing(d,-2.983,3.198,0,0,.911,.238))
  d.at(212.286,5.185,bridgeZ,HALF,()=>railing(d,-6.489,6.489,0,0,.963,.273))
  for(const s of [-1,1])railing(d,212.28,214.673,5.185,bridgeZ+s*6.476,.931)
  // A fixed grille separates the stationary gallery from the leaves.
  d.at(241.106,5.185,bridgeZ,HALF,()=>{
    railing(d,-5.498,5.498,0,0,1.108,.181)
    for(const v of [-5.012,-1.698,1.698,5.012]) {
      d.block(v,0,0,.24,1.228,.263,bronze,'metal',.032)
      d.column(v,1.207,0,.145,.117,brass,'metal',.183,8)
      d.ball(v,1.447,0,.135,.178,.135,tint(pearl,1.32),'lamp',7)
      glint(ctx,d,v,1.447,0,honey,.885,2.193,.524)
    }
  })
  for(const dz of [-5.934,-5.668,-2.447,2.447,5.668,5.934])
    d.block(226.628,5.186,bridgeZ+dz,28.594,.014,.064,brass,'metal')
  // Inlaid compass roses use the bridge finish in lockWorksDeck.js.
}

function banks(ctx,d) {
  // Piecewise-planar embankments track the current, even on the two long
  // bends where a single stretched strip would twist through the water.
  for(let z=-625;z<625;z+=4)for(const s of [-1,1]){
    const p=riverX(z)+s*riverRadius,b=riverX(z+4)+s*riverRadius
    const upper=s===1||z< -145||z>153
    const y=upper?3.693:.124
    const face=(q,c)=>d.face(s<0?q:q.reverse(),c)
    const layer=(a,h,u,w,c)=>face([[p+u*s,a,z],[p+w*s,h,z],[b+w*s,h,z+4],[b+u*s,a,z+4]],c)
    const vault=s===1&&eastOpening(z)
    if(vault){
      layer(-3.2,-.592,0,0,0x15102a)
      layer(-.592,y,1.563,1.563,0x171021)
    }else{
      layer(-3.2,-.167,0,0,0x15102a)
      layer(-.167,y-.212,.079,.079,z%3===0?0x353149:0x3e3a56)
      layer(y-.212,y-.039,.063,0,0x765a64)
      layer(y-.039,y,0,0,0xa37770)
    }
    layer(y,y,0,upper?31:6.551,upper?0x211e36:0x26263d)
    if(!upper||Math.abs(z)>457)continue
    const basalt=Math.abs(z)<195?0x312e48:0x25233f
    if(!vault)d.solid(p+(z< -170||z>184?1.247:.813)*s,-.804,z,rectangle(1.69,.59,.071),4.628,basalt,'stone',.669)
    d.block(p+1.04*s,3.697,z,.918,.232,.731,0x594553)
    if((z+625)%12===0)post(ctx,d,p+1.64*s,y,z,3.3,z>136&&z<278?0xff894c:0xffca6d,1.2,3.98)
    if(vault&&z%3===0)glint(ctx,d,p-.015,1.341,z+2,honey,.761)
  }
  for(const s of [-1,1]) {
    const z=s<0?-145:155
    d.block(206.894,0,z,10.212,3.7,.385,slate,'stone')
    d.block(207.091,3.664,z,10.415,.192,.527,0x634957,'metal')
  }
}

export function quays(ctx,root) {
  const wall=new Draft(ctx.materials,'Rivergate • embankments')
  banks(ctx,wall)
  wall.finish(root)
  const river=new Draft(ctx.materials,'Rivergate • Vesper and customs steps')
  waterside(ctx,river,principalPier,true)
  waterside(ctx,river,customsPier,false)
  grandStair(ctx,river)
  river.finish(root)
}
