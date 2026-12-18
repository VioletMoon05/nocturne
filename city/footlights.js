import { furnishings } from './kerb.js'
import { Draft, HALF, TAU, sin, cos, BRASS } from './draft.js'
import { signPanel, illuminated } from './gaslight.js'
import { firebirdGlass } from './royaleFan.js'

const iron=0x141526, enamel=0x1e152d, nickel=0xa88570, bronze=0x684136
const pink=0xf93654, vermilion=0xff3b28, honey=0xffb242, ice=0x6bd7fa, pearl=0xffc77d
const sides=[-1,1]

function radiance(ctx,d,x,y,z,c,span,power) {
  ctx.glow?.(...d.world(x,y,z),c,span,power,'tube')
}

function ellipse(x,y,w,h,n=24) {
  return Array.from({length:n},(_,i)=>[x+w*cos(TAU*i/n),y+h*sin(TAU*i/n)])
}
function ribbon(d,xy,z,w,col,kind='lamp',loop=false) {
  for(let i=0;i<xy.length-(loop?0:1);i++){
    const [x,y]=xy[i],[u,v]=xy[(i+1)%xy.length]
    const scale=w*.5/Math.hypot(x-u,y-v),a=(y-v)*scale,b=(u-x)*scale
    d.face([[x-a,y-b,z],[u-a,v-b,z],[u+a,v+b,z],[x+a,y+b,z]],col,kind)
  }
}
function point(d,x,y,z,rx,ry,c) {
  d.face([[x-rx,y,z],[x,y-ry,z],[x+rx,y,z],[x,y+ry,z]],c,'lamp')
}
function hanger(d,x,y,z,end,rise) {
  const dark=0x1b202d
  d.block(x,y-.066,(z+end)/2,.143,.133,z-end,dark,'metal')
  d.block(x,y-.048,(z+end)/2,.147,.026,z-end,bronze,'metal')
  d.rod([x,y,z],[x,y-rise,end],.047,bronze,'metal',5)
  const n=Math.floor((z-end)*1.85)
  for(let i=1;i<=n;i++){
    const a=i/(n+1),p=z+(end-z)*a
    d.rod([x,y,p],[x,y-a*rise,p],.032,dark,'metal',4)
  }
  d.block(x,y-.173,end+.15,.329,.391,.312,iron,'metal')
}
function upright(ctx,d,id,bottom,h,w,c,style=0) {
  const top=bottom+h,r=w*.5,half=.175+.031*style
  const wall=-2.342-r
  for(const t of [.108,.835])hanger(d,0,bottom+t*h,-r+.046,wall-(t>.6?1.74:.48),t>.6?1.074:-.922)
  if(h>7)hanger(d,0,bottom+h*.5,-r+.035,wall-1.22,1.221)
  d.block(0,bottom,0,half*2,h,w+.124,style===1?0x273047:enamel,'metal',.051)
  for(const side of sides)d.at(side*half,0,0,HALF*side,()=>{
    signPanel(d,id,0,bottom,.012,w,h,c,true)
    for(const s of sides) {
      d.block(s*(r+.019),bottom,.014,.043,h,.046,nickel,'metal')
      d.panel(s*(r+.006),bottom+.047,.042,.017,h-.094,pearl,'lamp')
    }
  })
  for(const s of sides){
    const y=s===1?top:bottom
    for(let i=0;i<4;i++){
      const sw=w*(1.17-.167*i),height=i===0?.105:i===2?.082:.133
      const b=y+s*(i*.11)-(s===1?0:height)
      d.block(0,b,0,half*(2.33-i*.13),height,sw,i===2?c:i===0?BRASS:iron,i===2?'lamp':'metal',.065)
    }
  }
  // The narrow spine reads as a run of fluted opaline glass from end on.
  for(let i=-1;i<=1;i++){
    const u=i*half*.5,b=bottom+.57+Math.abs(i)*.38
    d.block(u,b,r+.082,.041,top+bottom-2*b,.053,i===0?c:BRASS,i===0?'lamp':'metal')
  }
  const n=Math.ceil(h/3.144)
  for(let i=0;i<n;i++)ctx.glow?.(...d.world(0,bottom+(i+.5)*h/n,.067),c,w*2.57,.201,'plate')
  radiance(ctx,d,0,bottom+h*.406,.136,c,3.04,.19)
  if(style===1) {
    const y=top+.37
    for(let i=-2;i<=2;i++){
      const dy=.45+(2-Math.abs(i))*.537
      d.column(0,y,i*w*.145,.073,dy,BRASS,'metal',.052,6)
      d.column(0,y+dy*.169,i*w*.145,.079,dy*.694,pearl,'lamp',.067,6)
    }
  } else if(style===2) {
    const y=top+.912
    d.rod([-.199,y,0],[.199,y,0],r*.88,enamel,'metal',24,r*.88,true)
    for(const s of sides)d.at(.206*s,y,0,s*HALF,()=>{
      ribbon(d,ellipse(0,0,r*.811,r*.811),.013,.04,c,'lamp',true)
      point(d,0,0,.022,r*.374,r*.727,pearl)
      point(d,0,0,.028,r*.701,r*.242,pearl)
    })
    ctx.glow?.(...d.world(0,y,0),c,2.841,.181,'plate')
  }
}
function words(ctx,d,id,y,w,h,c,z=1.04,back=-.21) {
  for(const s of sides)hanger(d,s*w*.366,y+h*.68,z-.084,back,h*.54)
  d.block(0,y-.056,z-.132,w+.211,h+.128,.264,iron,'metal',.072)
  signPanel(d,id,0,y,z+.014,w,h,c)
  for(const s of sides){
    const v=s>0?y+h:y-.047
    d.block(0,v,z-.074,w+.359,.049,.254,BRASS,'metal',.032)
    for(let i=0;i<3;i++) {
      const span=w*(.114-.021*i)+.061
      d.block(s*(w*.5+span*.5),y+h*(.5+(i-1)*.142),z-.022,span,.097,.125,bronze,'metal')
      d.panel(s*(w*.5+span*.5),y+h*(.5+(i-1)*.142)+.032,z+.044,span,.044,i===1?pearl:c,'lamp')
    }
  }
  const n=Math.ceil(w/4)
  for(let k=0;k<n;k++)ctx.glow?.(...d.world(w*((k+.5)/n-.5),y+h*.587,z+.032),c,w*.786,.194,'plate')
  const [dye,span,strength]=id===0?[0xff3956,3.81,.22]:id===5?[0x66dfff,4.12,.235]:
    id===6?[0xff503a,5.06,.33]:[c,3.631,.233]
  radiance(ctx,d,0,y+h*.512,z+.127,dye,span,strength)
}
function tower(d,i,j,sx,sz,at,build) {
  d.at(i*48,0,j*48,Math.atan2(sx,sz),()=>d.at(0,0,at,0,build))
}
function front(d,i,j,k,x,build){
  d.at(i*48,0,j*48,HALF*k,()=>d.at(x,0,13,0,build))
}

// The feathered lantern at the bend in the tram line. Each rib is separately
// boxed in sheet copper. The five arcs on the side wings continue the colour
// of the little vertical ROYALE sign one bay beyond it.
function firebird(ctx,d) {
  for(const s of sides) {
    for(const h of [7.01,11.98,14.37])hanger(d,s*.848,h,.91,-3.951,1.305)
    d.rod([s*2.83,10.053,.617],[s*.749,7.09,.617],.117,iron,'metal',5)
    d.rod([s*.848,13.858,.617],[-s*.848,9.602,.617],.069,bronze,'metal',5)
  }
  for(const h of [7.01,11.98,14.37])d.block(0,h-.093,.688,h<14?5.752:3.461,.159,.211,bronze,'metal')
  firebirdGlass(ctx,d)
  words(ctx,d,6,4.512,5.753,2.478,honey,2.32,-2.841)
  // The luminous board is pinched between two wrapped enamel returns.
  // Keep the new metal strictly beyond the lettering, including from a
  // grazing angle on the tram platform. The lower lip conceals the wiring.
  for(const s of sides){
    const x=s*2.985
    d.block(x,4.413,2.157,.193,2.672,.433,enamel,'metal',.039)
    for(const v of sides)d.panel(x+v*.065,4.517,2.379,.018,2.444,nickel,'lamp')
    for(const h of [4.452,6.897]){
      d.block(x,h,2.173,.256,.121,.492,bronze,'metal',.029)
      d.panel(x,h+.086,2.423,.194,.018,pearl,'lamp')
    }
    for(const h of [4.824,5.766,6.649]){
      d.rod([x,h,2.365],[x,h,2.405],.067,BRASS,'metal',8,.056,true)
      d.rod([x,h,2.406],[x,h,2.421],.037,pearl,'lamp',6,.029,true)
    }
    for(let k=0;k<3;k++){
      const y=4.292-.076*k
      d.block(s*(2.836-k*.075),y,2.118,.409,.074,.416,bronze,'metal',.022)
      d.panel(s*(2.836-k*.075),y+.048,2.337,.372,.022,k===1?vermilion:pearl,'lamp')
    }
  }
  d.block(0,4.313,2.113,6.082,.129,.527,iron,'metal',.057)
  d.block(0,4.289,2.102,5.551,.038,.477,BRASS,'metal',.029)
  for(let i=-11;i<=11;i++){
    const x=i*.222
    d.column(x,4.239,2.196,.047,.047,pearl,'lamp',.063,6)
    d.column(x,4.279,2.196,.075,.038,bronze,'metal',.076,6)
  }
}

// Suspended astronomical dial on the hi-fi store. A rotating bronze globe
// sits inside a fixed inclined frame. The latitude bands and seam of lamps
// are visible from the windows of the passing tram.
function orrery(ctx,d,mats,turn) {
  const g=new Draft(mats,'Atlas radio • rotating meridians')
  const r=1.416,y=10.267,z=2.218
  for(const s of sides)hanger(d,s*.523,8.766,z+.121,-1.86,1.517)
  for(let i=0;i<4;i++)d.column(0,8.448+i*.124,z,.932-.119*i,.131,i===1?honey:bronze,i===1?'lamp':'metal',.93-.119*i,12)
  d.column(0,8.848,z,.159,3.202,nickel,'metal',.085,8)
  for(const t of [-.93,-.613,-.312,0,.312,.613,.93])g.ring(0,sin(t)*r,0,cos(t)*r,.019,t===0?pearl:0x5ab0dd,'lamp',24)
  for(let k=0;k<7;k++)g.at(0,0,0,k*Math.PI/7,()=>{
    g.chain(ellipse(0,0,r,r,28).concat([[r,0]]).map(([x,y])=>[x,y,0]),.024,k%2?ice:BRASS,k%2?'lamp':'metal',4)
  })
  g.ball(0,0,0,.27,.28,.27,pearl,'lamp',12)
  for(let k=0;k<31;k++){
    const a=k*TAU/31
    g.ball(sin(a)*r,.071,cos(a)*r,.043,.052,.043,k%3===1?pearl:honey,'lamp',5)
  }
  const earth=g.finish(ctx.scene)
  earth.position.set(...d.world(0,y,z))
  earth.rotation.order='ZXY'
  earth.rotation.z=.323
  turn.push(earth)
  for(const s of sides)d.at(0,y,z,s<0?Math.PI:0,()=>{
    d.chain(ellipse(0,0,1.571,1.571,32).slice(0,17).map(([x,y])=>[y,-x,0]),.079,nickel,'metal',6)
  })
  ctx.glow?.(...d.world(0,y,z),ice,4.812,.381,'plate')
  words(ctx,d,5,5.791,6.677,2.501,ice,2.524,-.54)
}

export function footlights(ctx) {
  furnishings(ctx)
  if(!ctx.art)return
  const clock={value:0},rotors=[]
  const mats={...ctx.materials,tube:illuminated(clock)}
  const d=new Draft(mats,'Star Avenue • after-hours lights')
  tower(d,1,1,-1,-1,17.693,()=>firebird(ctx,d))
  front(d,0,0,1,1.122,()=>orrery(ctx,d,mats,rotors))

  // Radiating blades show an identical reading face on the two approaches.
  for(const [i,j,sx,sz,id,bottom,h,w,c,style] of [
    [0,0,1,1,0,6.692,11.501,2.074,pink,1],
    [0,1,1,-1,1,4.93,6.274,1.461,honey,2],
    [1,0,-1,1,5,6.172,8.336,1.773,vermilion,1],
    [1,1,1,-1,8,4.561,8.693,1.741,ice,2],
    [-1,0,1,1,7,4.038,5.221,1.043,honey,0],
    [-1,1,1,-1,3,4.08,5.064,1.168,ice,0],
    [0,0,-1,-1,2,5.271,7.471,1.421,vermilion,2],
    [1,-1,-1,1,9,4.954,9.438,1.632,pink,2],
    [0,-1,1,1,6,4.002,8.083,1.358,ice,1],
    [2,0,-1,1,2,5.017,11.733,1.813,honey,1],
    [0,2,1,-1,10,4.467,8.641,1.373,pink,2],
    [-2,0,1,1,11,6.967,10.578,1.86,0x80eedb,2],
  ])tower(d,i,j,sx,sz,19.857+w*.5,()=>upright(ctx,d,id,bottom,h,w,c,style))

  for(const [i,j,k,x,id,y,w,h,c,z] of [
    [0,0,0,-6.87,0,7.261,7.591,3.133,pink,2.58],
    [0,0,3,7.136,1,4.541,4.846,2.14,honey,1.198],
    [0,1,2,-7.319,3,4.811,4.991,2.102,vermilion,2.228],
    [0,1,3,-5.42,10,4.864,5.287,2.213,ice,.981],
    [1,1,2,-3.892,2,9.137,7.741,3.441,vermilion,2.304],
    [1,1,3,.722,14,6.405,7.414,3.121,pink,1.496],
    [1,0,3,-.316,4,7.233,7.744,3.691,honey,1.153],
    [-1,1,2,.141,8,9.427,7.137,3.198,pink,2.299],
    [-1,0,0,5.412,7,8.894,6.683,3.104,ice,2.234],
    [0,-1,0,7.174,12,4.498,5.194,2.114,honey,.926],
    [2,0,0,-6.44,15,8.791,7.443,3.014,pink,1.898],
    [1,-1,0,-5.226,11,9.237,6.922,3.209,ice,1.796],
  ])front(d,i,j,k,x,()=>words(ctx,d,id,y,w,h,c,z,-1.973))

  const group=d.finish(ctx.scene)
  for(const mesh of group.children)if(mesh.name.endsWith(' • metal'))ctx.reflectionLimits.push({mesh})
  ctx.updates.push((dt,t)=>{
    clock.value=t
    const p=ctx.camera.position
    group.visible=p.y<67&&Math.abs(p.x-22)<216&&Math.abs(p.z-19)<216
    for(const rotor of rotors){
      rotor.visible=group.visible&&rotor.position.distanceToSquared(p)<8629
      if(rotor.visible)rotor.rotation.y=-t*.237
    }
  })
}
