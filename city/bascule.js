import * as THREE from 'three'
import { Draft, HALF, cos, sin, tint, rectangle, random } from './draft.js'
import { bridgeZ, hingeY, leafLength, soffit } from './river.js'
import { landing } from './lockPlan.js'
import { slate, stone, edge, dark, brass, copper, iron, bronze, pearl, honey, green, red, post, arch, glint, railing } from './tidework.js'

// The timber carriageway sits above paired arched plate girders. Between the
// ribs, the web is open from either bank and from immediately below the span.
function girder(d,x,y,u,v,z,w,h,c,lip) {
  const f=w*.5/Math.hypot(u-x,v-y),a=(y-v)*f,b=(u-x)*f
  const p=[x-a,y-b,z],q=[u-a,v-b,z],s=[u+a,v+b,z],t=[x+a,y+b,z]
  const e=p=>[p[0],p[1],z-h]
  d.face([p,q,s,t],c,'metal')
  d.face([e(q),e(p),e(t),e(s)],c,'metal')
  d.face([t,s,e(s),e(t)],lip||0x6a4742,'metal')
  d.face([p,e(p),e(q),q],0x5d3941,'metal')
  if(lip)d.face([[t[0],t[1],z+.009],[s[0],s[1],z+.009],[s[0],s[1]-.038,z+.009],[t[0],t[1]-.038,z+.009]].reverse(),lip,'metal')
}

const deck=5.176
const rise=deck-hingeY
const N=10
const bay=(leafLength-.086)/N
function leafRib(d,z,facade) {
  for(let i=0;i<N;i++){
    const a=bay*i,b=a+bay,p=soffit(a),q=soffit(b)
    const top=rise-.62
    girder(d,a,p,b,q,z,.481,.37,0x352637,facade&&brass)
    if(facade)girder(d,a,p-.159,b,q-.159,z+.054,.092,.449,0x7b5443,0xb78158)
    if(i!==0) {
      girder(d,a,p,a,top,z-.081,.154,.216,0x955840)
      girder(d,a,p,b,top,z-.114,.161,.16,0x704435)
      if(facade) {
        d.face([[a-.391,p+.162,z+.012],[a+.416,p+.227,z+.012],[a,p+.561,z+.012]],copper,'metal')
        d.panel(a,top-.342,z+.019,.341,.429,0x4c3337,'metal')
        d.panel(a,p+.302,z+.028,.072,.069,0xffbf77,'metal')
      }
    } else {
      girder(d,a,p,b,q,z+.118,.718,.61,dark,brass)
      girder(d,a,p,b,top,z,.271,.298,bronze)
      girder(d,a,p,a,top,z,.341,.251,iron)
    }
  }
}


// The gallery looks directly onto the surface of each leaf as it rises.
// Staggered oak wearing courses sit between six longitudinal iron stringers.
// Broad painted bands under the lanterns trace their fixed pools of light.
function carriageway(d,road) {
  const y=rise+.009
  const strip=(x,z,u,v,h,c,kind='metal')=>
    d.face([[x,h,z],[x,h,v],[u,h,v],[u,h,z]],c,kind)
  const r=random(940)
  const lengths=[0,1.269,2.864,4.521]
  const starts=[.139,.237,.101]
  const lamps=[4.93,11.12,17.42,21.45]
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const a=lengths[j],b=lengths[j+1]
      const outer=s<0 ? .052-b : a+.051,inner=s<0 ? -.043-a : b-.053
      let u=.043
      for(let x=starts[j];u<road-.036;x+=.223) {
        const end=Math.min(x,road-.036)
        if(end-u<.031)break
        const near=Math.min(...lamps.map(p=>Math.abs(p-x)))
        const rank=near*near+(4.613-b)**2
        const beam=1.861*Math.exp(-rank*.393)
        const tone=.752+r()*.366
        // These colors include the broad cold reflection of the sky, cut by
        // amber strokes from each lamp. The deck is open to rain and wind.
        const paint=tint(j===1?0x433844:0x533f48,tone)
        paint[0]+=beam*.062;paint[1]+=beam*.031;paint[2]+=beam*.011
        strip(u,outer,end-.009,inner,y,paint)
        strip(u,outer,u+.014,inner,y+.002,tint(paint,1.21))
        if(r()<.41) {
          const z=outer+(inner-outer)*r()*.513
          strip(u+.088,z,u+.097,z+.18+r()*.284,y+.004,tint(paint,.51))
        }
        u=end
      }
      const z=b*s
      strip(.042,z-.058,road-.051,z+.058,y+.013,0x21182a)
      strip(.042,z-.036,road-.051,z+.036,y+.021,j===2?0xb87e60:0x796476)
      strip(.042,z,road-.051,z+.024,y+.026,0xb69782)
      for(let i=0;i<10;i++){
        const x=bay*(i+.527)
        strip(x-.117,z-.093,x+.117,z+.093,y+.019,0x413241)
        strip(x-.029,z-.022,x+.024,z+.022,y+.031,0xc6996e)
      }
    }
    for(let i=0;i<10;i++){
      const x=bay*(i+.527)
      strip(x-.811,3.996*s-.043,x+.811,3.996*s+.043,y+.006,0xa47a5b)
      strip(x-.996,4.941*s-.268,x+.996,4.941*s+.268,rise+.149,0x473949)
    }
    for(const x of [.307,road-.313]){
      strip(x-.116,Math.min(0,s*4.492),x+.116,Math.max(0,s*4.492),y+.029,0x322833)
      for(let i=0;i<10;i++)d.disc(x,y+.042,s*(.204+i*.424),.052,.052,0xb79277,'metal',5)
    }
  }
  strip(.042,-.082,road-.037,.082,y+.013,0x211727)
  strip(.042,-.039,road-.037,.039,y+.023,0xc09370)
}

function movingLeaf(ctx,root,side) {
  // Build both halves in their own trunnion coordinate frame, then reflect
  // one frame with a half-turn. No mirrored normals or negative scales.
  const pivot=new THREE.Group()
  pivot.position.set(268-side*leafLength,hingeY,bridgeZ)
  pivot.rotation.y=side<0?Math.PI:0
  pivot.name=side<0?'East trunnion':'West trunnion'
  root.add(pivot)
  const d=new Draft(ctx.materials,'Rivergate • split leaf')
  const half=leafLength*.5,road=leafLength-.038
  d.block(half,rise-.433,0,road,.433,10.928,iron,'metal')
  d.block(half,rise-.481,0,road,.067,10.341,0x4b3540,'metal')
  carriageway(d,road)
  const lights=[]
  const add=(x,y,z,tone,power,size,opacity)=>{
    const a=ctx.water?.lamp?.(0,0,0,tone,power)
    const b=ctx.glow(0,0,0,tone,size,opacity)
    lights.push({x,y,z,a,b})
  }
  for(const s of [-1,1]) {
    leafRib(d,s*1.872+.185,false)
    leafRib(d,s*5.192+.185,true)
    d.block(half,rise-.742,s*5.189,road,.392,.342,0x443142,'metal')
    d.block(half,rise-.669,s*5.369,road,.079,.087,0xae6949,'metal')
    d.block(half,rise-.538,s*5.411,road,.087,.146,0x110e20,'metal')
    d.block(half,rise-.18,s*5.466,road,.061,.127,brass,'metal')
    d.block(half,rise,s*4.983,road,.143,.891,0x4f4452)
    railing(d,.096,road-.087,rise+.14,s*5.327,.846,.259)
    for(const x of [4.93,11.12,17.42,21.45]){
      const z=s*5.33
      const h=s===1?1.949:1.769
      d.column(x,rise+.076,z,.088,h-.076,iron,'metal',.052,6)
      d.column(x,rise+h-.146,z,.085,.134,brass,'metal',.183,7)
      d.ball(x,rise+h+.088,z,.174,.186,.174,tint(0xffe2a7,2.3),'lamp',7)
      add(x,rise+h+.098,z,0xffc966,.746,3.718,.831)
    }
    // A string of gold service lights follows the bend of the lower chord.
    for(let i=1;i<=9;i++) {
      const x=i*bay,y=soffit(x)-.172,z=s*4.956
      d.column(x,y-.051,z,.081,.097,0xffaf67,'lamp',.085,5)
      if(i===3||i===7)add(x,y-.041,z,0xff913e,.31,.914,.41)
    }
  }
  for(let i=0;i<=N;i++) {
    const x=i*bay+.018,mid=x+bay*.5,y=soffit(x)
    d.block(x,y-.116,0,.244,.28,10.319,0x5d3a3d,'metal')
    d.block(x,y-.142,0,.281,.04,10.377,0x92604b,'metal')
    d.block(x,rise-.712,0,.331,.322,10.431,0x38232f,'metal')
    if(i===N)break
    for(const s of [-1,1]) {
      const a=x+bay
      d.rod([x,y+.018,s*5.192],[a,soffit(a)+.05,0],.066,0x815541,'metal',4)
      d.rod([a,soffit(a)+.05,s*5.192],[x,y+.018,0],.066,0x66423e,'metal',4)
      d.block(mid,rise-.494,2.999*s,.607,.026,.107,tint(0xffad6c,1.1),'lamp')
    }
    d.block(mid,rise-.493,0,bay,.029,.054,0xd07446,'lamp')
  }
  d.block(road-.186,rise-.979,0,.355,.646,10.636,0x211729,'metal')
  d.block(road-.142,rise-.756,0,.232,.091,10.837,0xab664a,'metal')
  const mesh=d.finish(pivot)
  return angle=>{
    mesh.rotation.z=angle
    const c=cos(angle),s=sin(angle)
    for(const o of lights) {
      const x=pivot.position.x+side*(c*o.x-s*o.y),y=hingeY+s*o.x+c*o.y,z=bridgeZ+side*o.z
      if(o.a){o.a.x=x;o.a.y=y;o.a.z=z}
      if(o.b&&typeof o.b==='object'){o.b.x=x;o.b.y=y;o.b.z=z}
    }
  }
}

// Four lanterns, not just bright caps: frosted panes inside an open bronze
// crown, each pane divided by a rising fan of fine soldered ribs.
function lotus(ctx,d,x,z,h) {
  const y=h-2.366
  d.block(x,y-.327,z,2.461,.242,2.461,edge,'metal',.418)
  d.block(x,y-.109,z,2.18,.137,2.18,brass,'metal',.422)
  d.column(x,y,z,1.168,1.646,tint(0xffd885,1.288),'lamp',1.209,8,Math.PI/8)
  d.column(x,y+1.588,z,1.21,.598,0xffb64d,'lamp',.328,8,Math.PI/8)
  d.column(x,y+2.167,z,.36,.19,brass,'metal',.114,8)
  for(let i=0;i<8;i++)d.at(x,y,z,i*Math.PI*.25,()=>{
    d.rod([-.465,0,1.112],[-.467,1.707,1.136],.062,0x5b3528,'metal',5)
    d.rod([-.467,1.675,1.136],[-.086,2.27,.231],.061,0x593229,'metal',5)
    d.rod([-.478,1.609,1.146],[.478,1.609,1.146],.052,0x9c6233,'metal',5)
    d.rod([-.482,.19,1.142],[.484,.19,1.142],.049,0x884827,'metal',5)
    d.rod([0,0,1.141],[0,.964,1.141],.038,0x56332f,'metal',5)
    for(const s of [-1,1])d.chain([[0,.824,1.141],[.177*s,1.159,1.141],[.469*s,1.439,1.141]],.044,0x56332f,'metal',5)
  })
  glint(ctx,d,x,y+.942,z,0xffb64a,2.767,10.8,.684)
  ctx.lights.push({x,y:y+.57,z,color:0xffa748,radius:5.16,strength:1.156})
}

function watchtower(ctx,d,x,z,h) {
  const waist=h-8.73,y=h-2.66
  d.block(x,-1.6,z,5.78,1.61,5.41,dark,'stone',.81)
  d.block(x,-.066,z,5.562,.38,5.164,slate,'stone',.68)
  d.solid(x,.306,z,rectangle(5.17,4.873,.54),4.37,0x393853,'stone',.885)
  for(const [low,w,thick,c] of [[.273,5.44,.12,0x665568],[4.132,4.914,.186,iron],[4.316,4.94,.413,stone],[4.723,4.747,.092,edge],[4.821,4.614,.281,dark]])
    d.block(x,low,z,w,thick,w*.93,c,'stone',.471)
  d.solid(x,5.067,z,rectangle(4.183,4.041,.447),waist-5.056,0x4d4053,'stone',.887)
  d.block(x,waist-.064,z,3.777,.128,3.776,copper,'metal',.43)
  d.solid(x,waist,z,rectangle(3.562,3.562,.378),y-waist,slate,'stone',.913)
  for(let j=0;j<4;j++)d.at(x,0,z,j*HALF,()=>{
    const body=y-waist
    d.block(0,waist+.214,1.762,1.688,body-.471,.089,0x100f24)
    for(const s of [-1,1]){
      d.solid(1.213*s,waist,1.591,rectangle(.351,.56,.078),body+.118,0x685c6c,'stone',.693)
      d.solid(1.024*s,waist+.421,1.783,rectangle(.132,.252),body-.673,0x725863,'metal',.657)
      d.block(.784*s,waist+.857,1.858,.051,body-.95,.129,0x73505a,'metal')
    }
    d.panel(0,waist+.417,1.812,1.258,body-1.091,0x121022,'dark')
    for(let k=-2;k<=2;k++)d.block(k*.248,waist+.729,1.82,.086,body-.968,.12,0x413747)
    for(const s of [-1,1]){
      d.rod([s*1.338,waist+.421,1.831],[s*1.291,y-.127,1.785],.046,0xeea256,'metal',4)
      d.panel(s*.972,y-1.232,1.843,.043,.942,0xffb764,'lamp')
    }
    d.block(0,y-.198,1.817,2.94,.139,.341,copper,'metal')
    d.block(0,y-.048,1.817,2.94,.088,.361,brass,'metal')
    d.block(0,5.208,1.976,.726,Math.max(.432,waist-5.401),.151,0x24172a)
    d.block(0,5.269,2.057,.418,.389,.062,0xf0915a,'lamp')
    d.block(0,2.731,2.358,.161,.804,.134,dark)
    for(const s of [-1,1])d.block(s*1.431,2.197,2.346,.082,.569,.16,dark)
  })
  d.solid(x,y-.273,z,rectangle(3.412,3.412,.386),.457,0x65505b,'metal',.803)
  lotus(ctx,d,x,z,h)
}

function viaduct(ctx,d,side) {
  const span=leafLength
  const x=268-side*span
  d.at(x,0,bridgeZ,side<0?Math.PI:0,()=>{
    // View corridors between arches remain dark and clear of the throat.
    d.block(-16.405,-1.87,0,32.752,2.098,13.447,slate,'stone',.311)
    d.block(-16.441,.155,0,32.797,.253,13.426,edge,'stone',.146)
    d.block(-16.419,.397,0,32.712,4.428,11.781,dark)
    d.block(-16.62,4.439,0,33.187,.746,13.218,0x574956)
    for(const s of [-1,1])d.at(0,0,0,s<0?Math.PI:0,()=>{
      for(let j=0;j<5;j++){
        const u=s*(-29.824+j*5.59)
        arch(d,u,.391,6.543,4.878,2.141,1.697,4.107,.656,0x433d52,0x866267)
        d.block(u+2.797*s,.298,6.332,.764,4.201,.76,stone)
        d.block(u+2.797*s,.281,6.335,1.035,.624,.993,slate,'stone',.14)
        d.block(u+2.797*s,2.451,6.342,.991,.207,.919,edge,'stone',.064)
        d.panel(u,.417,5.915,3.847,2.013,0x121226,'dark')
        if(j%2===0) {
          d.panel(u,1.748,5.94,1.761,.376,0x98513f,'lamp')
          for(const b of [-.482,0,.482])d.panel(u+b,1.731,5.974,.104,.429,dark)
          glint(ctx,d,u,1.841,6.42,0xf68e42,.58)
        }
      }
      for(const [y,w,c] of [[4.341,.214,dark],[4.555,.173,0x83616b],[4.79,.066,brass],[4.953,.154,0x352739]])
        d.block(-16.62*s,y,6.612,33.226,w,.273,c,'metal')
      if(side===1&&s<0) {
        railing(d,3.88,x-landing[1],5.185,6.477,.928,.229)
        railing(d,x-landing[0],30.289,5.185,6.477,.928,.229)
      }else railing(d,s>0?-30.289:3.88,s>0?(side===1?-5.061:-3.88):30.289,5.185,6.477,.928,.229)
      for(let j=0;j<4;j++)post(ctx,d,s*(-29.641+j*7.981),5.18,6.493,2.914,pearl,.968,3.541)
      // The fixed journal carries the luminous channel marks. From either
      // direction port is ruby and starboard is blue-green.
      const t=s<0?green:red
      d.block(.873*s,.21,6.267,4.418,4.772,.893,iron,'metal')
      d.block(2.741*s,1.891,6.835,.54,1.243,.445,blackIron,'metal',.064)
      d.column(2.741*s,2.174,6.918,.214,.669,tint(t,1.67),'lamp',.219,7)
      glint(ctx,d,2.741*s,2.522,7.093,t,1.241,2.847,.788)
    })
    for(const z of [-5.322,5.322]){
      d.rod([0,hingeY,z-.491],[0,hingeY,z+.491],.988,iron,'metal',16,.988,true)
      d.rod([0,hingeY,z-.511],[0,hingeY,z+.511],.771,copper,'metal',16,.771,true)
      d.rod([0,hingeY,z-.532],[0,hingeY,z+.532],.571,blackIron,'metal',12,.571,true)
      for(let i=0;i<10;i++){
        const u=.668*cos(i*Math.PI/5),v=hingeY+.668*sin(i*Math.PI/5)
        d.rod([u,v,z-.549],[u,v,z+.549],.061,brass,'metal',5,.061,true)
      }
    }
  })
}


// The ship's bell hangs above the stationary west gate. Its crown stays on
// the axle. A second, lighter pendulum strikes the inside of the moving lip.
function signalBell(ctx,root,d){
  const x=241.082,y=8.149,z=-90.227
  d.at(x,5.185,z,-HALF,()=>{
    for(const s of [-1,1]){
      const u=.682*s
      d.block(u,0,0,.179,3.182,.205,iron,'metal',.039)
      d.block(u,0,.128,.038,3.167,.054,0xb17a4b,'metal')
      for(const h of [1.058,2.038,2.726,3.041])d.block(u,h,0,.226,.066,.259,brass,'metal',.035)
      d.block(u,3.166,0,.213,.074,.25,0xffc074,'lamp',.026)
      d.rod([u,3.269,0],[0,3.71,0],.091,0x5d3d3a,'metal',4)
      d.rod([u,3.376,.08],[0,3.788,.08],.033,brass,'metal')
      d.rod([u*.367,3.251,.014],[0,3.616,.014],.031,copper,'metal')
    }
    d.block(0,3.167,0,1.692,.137,.484,0x805445,'metal',.083)
    d.block(0,3.117,0,1.287,.063,.317,tint(0xffc379,1.417),'lamp')
    d.rod([0,2.877,-.263],[0,2.877,.263],.091,copper,'metal',12,.088,true)
    d.column(0,3.748,0,.094,.331,brass,'metal',.046,9)
    d.ball(0,4.078,0,.093,.093,.093,pearl,'lamp',8)
    glint(ctx,d,0,3.061,0,0xffad52,.762,2.838,.493)
  })
  const b=new Draft(ctx.materials,'Rivergate • the watch bell')
  for(const [low,high,a,c,tone] of [
    [-.073,.093,.08,.081,brass],[-.113,-.07,.2,.146,0x673c25],
    [-.177,-.109,.266,.219,0xd49a57],[-.219,-.177,.272,.264,0xffbf72],
    [-.447,-.218,.294,.258,0x9e5a30],[-.524,-.446,.326,.293,brass],
    [-.562,-.523,.334,.326,0xffd58b],[-.703,-.561,.441,.324,0xac683d],
    [-.755,-.702,.446,.442,0xffb46c],[-.791,-.755,.396,.446,0x7d4736]
  ])b.column(0,low,0,a,high-low,tone,'metal',c,24,0,false)
  const bell=b.finish(root)
  bell.position.set(x,y,z)
  const tongue=new Draft(ctx.materials,'Rivergate • clapper')
  tongue.rod([0,0,0],[0,-.637,0],.032,iron,'metal',8)
  tongue.ball(0,-.658,0,.094,.118,.094,0xbe8254,'metal',10)
  const clapper=tongue.finish(bell)
  clapper.position.set(0,-.183,0)
  let before=0,prior=0,elapsed=0,since=5
  ctx.updates.push(dt=>{
    const a=ctx.nav.bridgeAngle
    const current=Math.abs(a-before)>.003*dt?Math.sign(a-before):0
    if(current!==0&&current!==prior)elapsed=0
    if(current!==0){
      if(elapsed===0||elapsed>=1.5){
        elapsed=0
        since=0
      }
      elapsed+=dt
    }
    if(dt>0)prior=current
    before=a
    since+=dt
    const strength=Math.exp(-2.083*since)
    bell.rotation.x=.314*sin(8.83*since)*strength
    clapper.rotation.x=-.398*sin(12.03*since-.97)*strength
  })
}

const blackIron=0x0b0c1b
export function bascule(ctx,estuary) {
  const root=new THREE.Group()
  root.name='Rivergate • the Copper Bridge'
  estuary.add(root)
  const fixed=new Draft(ctx.materials,'Rivergate • lanterns and bronze journals')
  const lifts=[]
  for(const side of [1,-1]) {
    viaduct(ctx,fixed,side)
    for(const s of [-1,1]) {
      const h=side===1?14.46:15.526
      watchtower(ctx,fixed,268-side*24.5,bridgeZ+s*7.249,h)
    }
    lifts.push(movingLeaf(ctx,root,side))
  }
  signalBell(ctx,root,fixed)
  fixed.finish(root)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    root.visible=Math.abs(p.z-bridgeZ)<352&&p.x>84
  })
  return lifts
}
