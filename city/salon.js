import * as THREE from 'three'
import { Draft, BLACK, BLUE, BRONZE, BRASS, CREAM, WINE, TAU, HALF, sin, cos, tint, rounded } from './draft.js'
import { lamp, rose } from './ornament.js'
import { label } from './finishes.js'
import { openScore } from './manuscript.js'
import { runner } from './livery.js'
import { wineglass } from './supper.js'
import { ROOF } from './navigation.js'

const ebony=0x090b16, velvet=0x331226, thread=0x99604f

function chair(d,x,z,a,col=velvet) {
  d.at(x,0,z,a,()=>{
    d.disc(0,.016,0,.415,.421,0x010412,'shadow',12)
    for (const s of [-1,1]) for(const t of [-1,1])
      d.rod([.243*s,.016,.21*t],[.202*s,.377,.178*t],.021,0x171323,'metal',6,.034)
    d.solid(0,.342,0,rounded(.662,.62,.231,5),.102,0x211325,'velvet')
    d.solid(0,.444,.011,rounded(.64,.599,.217,5),.083,col,'velvet',.979)
    const inner=[], outer=[], top=[]
    for(let i=0;i<=18;i++) {
      const a=TAU*(i/18-.5)*.687
      const k=sin(a), l=cos(a)
      const y=.706+.255*Math.max(0,l)**2
      const mid=[k*.331,y,-l*.326]
      const lo=[k*.28,.382,-l*.283]
      const edge=[k*.368,y-.011,-l*.365]
      const bottom=[k*.326,.38,-l*.328]
      if (i>0) {
        const [a,b]=inner[i-1], [u,v]=outer[i-1]
        d.face([a,lo,mid,b],col,'velvet')
        d.face([v,edge,bottom,u],tint(col,.71),'velvet')
        d.face([b,mid,edge,v],0x672033,'velvet')
      }
      inner.push([lo,mid])
      outer.push([bottom,edge])
      top.push(edge)
    }
    for(const i of [0,18]) {
      const [a,b]=inner[i], [u,v]=outer[i]
      d.face(i===0?[a,b,v,u]:[u,v,b,a],col,'velvet')
    }
    d.chain(top,.009,thread,'metal',4)
  })
}

function lampette(ctx,d,color,size=.94) {
  const k=size
  d.column(0,0,0,.093*k,.014*k,BRONZE,'metal',.086*k,14)
  d.column(0,.014*k,0,.07*k,.043*k,BRASS,'metal',.023*k,12)
  d.column(0,.052*k,0,.016*k,.168*k,BRONZE,'metal',.013*k,8)
  d.column(0,.207*k,0,.03*k,.065*k,BRASS,'metal',.028*k,8)
  d.ball(0,.276*k,0,.043*k,.057*k,.043*k,CREAM,'lamp',8)
  const n=20
  for(let i=0;i<n;i++) {
    const a=i*TAU/n,b=(i+1)*TAU/n
    const x=k*cos(a),z=k*sin(a),u=k*cos(b),v=k*sin(b)
    const p=[x*.166,.238*k,z*.166], q=[x*.106,.435*k,z*.106]
    d.face([p,q,[u*.106,.435*k,v*.106],[u*.166,.238*k,v*.166]],tint(color,.74+.23*(i%2)),'shade')
    if(i%2===0) d.rod(p,q,.0028*k,0x893f36,'metal',4)
  }
  for(const [y,r] of [[.236,.165],[.435,.106]]) d.ring(0,y*k,0,r*k,.005*k,BRONZE,'metal',20)
  lamp(ctx,...d.world(0,.28*k,0),color,.973*k,.31,1.476*k,1.483,'pendant')
}

// Cobalt and gilt service at the west window. Keep the spout and the
// loop of the handle in silhouette against the amber sky.
function teaService(d,part='pair') {
  const glaze=0xb1b1bb,blue=0x24468b,gold=0xe3ad68
  function foot(y,r,rt,h,color) {
    d.column(0,y,0,r,h,color,'metal',rt,16,0,false)
  }
  // Each bend uses one shared cross section. On a small handle a gap of
  // only a millimetre is already visible from the seat beside the window.
  function sweep(points,color,radius,z=0,lip=false) {
    const n=lip?10:7
    let previous
    for(let i=0;i<points.length;i++) {
      const [x,y,r=radius]=points[i]
      const [a,b]=points[Math.max(0,i-1)]
      const [u,v]=points[Math.min(points.length-1,i+1)]
      const dx=u-a,dy=v-b,k=r/Math.hypot(dx,dy)
      const ring=Array.from({length:n},(_,j)=>{
        const t=TAU*j/n
        return [x-k*dy*cos(t),y+k*dx*cos(t),z+r*sin(t)]
      })
      if(previous)for(let j=0;j<n;j++) {
        const q=(j+1)%n
        const finish=lip && i===points.length-1?gold:color
        d.face([previous[j],previous[q],ring[q],ring[j]],finish,'metal')
      }
      previous=ring
    }
    if(lip)d.face(previous,BLACK,'stone')
  }
  const serving=part==='pair'
  if(part!=='cup')d.at(serving?.104:.139,.774,serving?-.377:-.196,serving?HALF:.211,()=>{
    d.disc(0,.001,0,.149,.121,0x100e22,'shadow',16)
    foot(0,.071,.082,.014,blue)
    foot(.014,.082,.088,.005,gold)
    foot(.019,.088,.109,.039,glaze)
    foot(.058,.109,.111,.05,glaze)
    foot(.108,.111,.09,.037,glaze)
    foot(.145,.09,.082,.012,blue)
    foot(.157,.082,.089,.006,gold)
    d.column(0,.163,0,.089,.018,glaze,'metal',.061,16)
    d.column(0,.181,0,.061,.009,blue,'metal',.025,16)
    d.column(0,.19,0,.012,.016,gold,'metal',.018,8)
    d.ball(0,.208,0,.021,.018,.021,glaze,'metal',8)
    const handle=[[.076,.137],[.136,.153],[.158,.144],[.171,.127],[.177,.087],[.164,.056],[.15,.042],[.081,.031]]
    sweep(handle,blue,.014)
    sweep(handle,gold,.0027,.013)
    sweep([[-.066,.055,.036],[-.113,.068,.034],[-.138,.087,.026],[-.152,.118,.021],
      [-.165,.14,.016],[-.187,.157,.015],[-.196,.16,.018],[-.202,.162,.019]],glaze,0,0,true)
    for(const i of [0,1,3,4,5,7]) d.at(0,.084,0,i*TAU/8,()=>{
      const r=i%2?.009:.028
      d.rod([0,0,.096],[0,0,.112],r,blue,'metal',9,r,true)
      if(i%2===0)d.rod([0,0,.112],[0,0,.114],.015,gold,'metal',6,.015,true)
    })
  })
  if(part!=='pot')d.at(serving?.314:-.019,.774,serving?.233:.196,serving?HALF:-HALF,()=>{
    d.disc(0,.001,0,.121,.113,0x100e22,'shadow',16)
    foot(.002,.062,.101,.013,glaze)
    d.column(0,.015,0,.102,.004,gold,'metal',.102,16)
    d.column(0,.019,0,.095,.002,glaze,'metal',.094,16)
    foot(.021,.038,.054,.048,glaze)
    foot(.069,.054,.055,.008,blue)
    d.disc(0,.075,0,.055,.055,0x522132,'metal',16)
    d.ring(0,.078,0,.054,.0024,gold,'metal',16)
    sweep([[.036,.036],[.072,.033],[.082,.046],[.083,.058],[.074,.071],[.046,.068]],glaze,.006)
    d.rod([-.023,.025,.06],[.093,.028,.053],.0035,gold,'metal',5)
    d.ball(-.036,.026,.061,.02,.005,.011,gold,'metal',6)
  })
}

function programs(d,sign) {
  const gold=0xc68d59
  const quad=(y,z,w,h)=>[[-w/2,y,z+h/2],[w/2,y,z+h/2],[w/2,y,z-h/2],[-w/2,y,z-h/2]]
  // Two folded paper programs. Keep cover, gilt border and ink above the
  // previous leaf so a low camera can skim across the marble tabletop.
  d.at(-.232,.773,.268*sign,1.38,()=>{
    d.block(0,0,0,.128,.003,.196,0x896b65,'stone',.003)
  })
  d.at(-.194,.7765,.256*sign,1.043,()=>{
    d.block(0,0,0,.128,.003,.196,0xac8d75,'stone',.003)
    d.face(quad(.0032,0,.128,.196),0x451725,'dark')
    d.face(quad(.0037,0,.114,.182),gold,'dark')
    d.face(quad(.0041,0,.11,.178),0x421121,'dark')
    d.face(quad(.0046,-.008,.103,.029),gold,'sign',[[0,.9375],[.25,.9375],[.25,1],[0,1]])
    d.face(quad(.0046,.017,.079,.019),gold,'sign',[[.25,.9375],[.5,.9375],[.5,1],[.25,1]])
    for(const s of [-1,1]) {
      d.face(quad(.0046,s*.048,.071,.0017),gold,'dark')
      d.face([[0,.0046,s*.059],[s*.009,.0046,s*.067],[0,.0046,s*.079],[-s*.009,.0046,s*.067]].reverse(),gold,'dark')
    }
  })
}

function table(ctx,d,x,z,bulb,chairs,accent=0x7e7182,tea=false) {
  const radius=.628
  d.at(x,0,z,0,()=>{
    d.disc(0,.015,0,.756,.772,0x030616,'shadow',22)
    d.column(0,.024,0,.279,.035,0x191528,'metal',.271,16)
    d.column(0,.06,0,.24,.094,0x422c3a,'metal',.087,16)
    d.column(0,.153,0,.079,.482,0x141424,'metal',.059,12)
    d.column(0,.623,0,.075,.069,BRONZE,'metal',.222,16)
    d.column(0,.684,0,radius,.038,BLUE,'marble',radius,32)
    d.column(0,.722,0,radius+.012,.016,BRONZE,'metal',radius+.012,32)
    d.column(0,.738,0,radius,.034,accent,'marble',radius-.008,32)
    const patch=.414
    d.face([[-patch,.773,patch],[patch,.773,patch],[patch,.773,-patch],[-patch,.773,-patch]],
      tint(bulb,.126),'bloom',[[0,0],[1,0],[1,1],[0,1]])
    d.at(0,.773,0,0,()=>lampette(ctx,d,bulb))
    const sign=z>5 ? 1 : -1
    if(tea)teaService(d)
    else {
      wineglass(d,.068,.775,.364*sign,true,.976)
      d.column(.21,.774,-.291*sign,.119,.019,0x777083,'marble',.143,16)
      d.column(.21,.793,-.291*sign,.111,.002,0x534456,'marble',.111,16)
    }
    programs(d,sign)
  })
  ctx.nav.wall(x,ROOF,z,1.271,.769,1.271,true)
  for(const a of chairs) {
    const u=x+.94*sin(a),v=z+.94*cos(a)
    chair(d,u,v,Math.PI+a)
    ctx.nav.wall(u,ROOF,v,.698,.926,.698,true)
  }
}

function chandelier(ctx,d,x,z,k) {
  d.at(x,0,z,0,()=>{
    const h=5.68
    d.column(0,h,0,.028,2.191,BRONZE,'metal',.026,8)
    for(let i=0;i<3;i++) {
      const r=(.98-i*.238)*k
      const y=h-i*.284*k
      d.column(0,y,0,r*.961,.116*k,0x473444,'metal',r,16)
      d.column(0,y-.263*k,0,r*.839,.292*k,0xd89358,'lamp',r*.922,16)
      d.column(0,y-.293*k,0,r*.888,.037*k,BRONZE,'metal',r*.88,16)
      for(let j=0;j<16;j++) {
        const a=TAU*j/16,x=sin(a),z=cos(a)
        d.rod([r*.845*x,y-.263*k,r*.845*z],[r*.961*x,y,r*.961*z],.016*k,0x613b3b,'metal',4)
        if(!i && j%4===0) d.rod([r*.941*x,y,r*.941*z],[0,7.417,0],.011,BRONZE,'metal',4)
      }
    }
    d.ball(0,h-.873*k,0,.226*k,.153*k,.226*k,0xf0ae75,'lamp',10)
    lamp(ctx,...d.world(0,h-.73*k,0),0xff9f72,3.647*k,.217,5.3,.69)
  })
}

// The top bevel catches the green desk lamp. Each key retains the same
// pickable geometry throughout the stroke, including its beveled edges.
function keytop(length,height,width,cut,isEbony=false) {
  const g=new THREE.BoxGeometry(length,height,width,2,2,1).toNonIndexed()
  const p=g.attributes.position
  const tint=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(y>0) p.setXYZ(i,x-Math.sign(x)*cut,y,z-Math.sign(z)*cut)
    if(y===0) p.setY(i,height*.5-cut)
  }
  g.computeVertexNormals()
  const n=g.attributes.normal
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i)
    const light=(x<0 ? .68 : 1)*(y<0 ? .39 : y<height*.48 ? .81 : 1)
    // A bevel only a millimetre wide catches a line of cool skylight on
    // one side and a warmer glint from the reading lamp on the other.
    const edge=isEbony && n.getY(i)>.32 && n.getY(i)<.92
    if(edge && n.getZ(i)<-.1) tint.set([1.76*light,2.18*light,2.78*light],i*3)
    else if(edge) tint.set([3.24*light,2.72*light,1.94*light],i*3)
    else tint.set([light,light,light*(x<0?1.14:1)],i*3)
  }
  g.setAttribute('color',new THREE.BufferAttribute(tint,3))
  return g
}

// Intersect the sight line reflected by the fallboard with the actual key
// bed. A softened edge and a subdued wash keep the gilded lyre legible.
// One short draw at the bench avoids rendering a second view of the room.
function keyReflection(d,action) {
  const heat=new Float32Array(104)
  const coat=new THREE.Mesh(new THREE.PlaneGeometry(1.452,.172),
    new THREE.ShaderMaterial({
      uniforms:{heat:{value:heat}},
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
      vertexShader:`
        varying vec3 p;
        void main() {
          vec4 world = modelMatrix * vec4(position,1.);
          p = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader:`
        uniform vec2 heat[52];
        varying vec3 p;
        void main() {
          vec3 eye = cameraPosition - p;
          float scale = (p.y-96.882)/max(.01,eye.y);
          vec2 q = p.xz + scale*vec2(eye.x,-eye.z);
          float x = q.x+7.236;
          float k = (q.y+5.551)/.0276 + 25.5;
          float a = smoothstep(-.052,.043,x)*(1.-smoothstep(.236,.36,x));
          a *= 1.-smoothstep(24.5,26.,abs(k-25.5));
          a *= smoothstep(.025,.23,eye.y)*(1.-smoothstep(1.21,2.51,length(eye)));
          a *= 1.-smoothstep(96.972,97.081,p.y);
          float key = clamp(k,0.,51.);
          int left = int(floor(key));
          int right = min(51,left+1);
          float f = fract(key);
          float edge = abs(f-.5);
          int degree = left - (left/7)*7;
          float dark = (degree==0 || degree==4 || left==51) ? 0. :
            (1.-smoothstep(.095,.5,edge)) * (1.-smoothstep(.123,.208,x));
          float white = mix(heat[left].x, heat[right].x, smoothstep(.21,.79,f));
          float pulse = mix(white,heat[left].y,dark);
          vec3 ivory = mix(vec3(.0048,.0036,.0054),vec3(.0011,.0011,.0021),dark);
          vec3 shine = ivory*(.8+.2*smoothstep(0.,.34,edge));
          shine += mix(vec3(.032,.012,.003),vec3(.066,.041,.014),smoothstep(.7,1.8,pulse))*pulse;
          gl_FragColor = vec4(a*shine,1.);
        }
      `
    }))
  coat.name='The Opal Room • reflected notes'
  coat.position.set(...d.world(0,.984,.55676))
  coat.rotation.y=HALF
  action.add(coat)
  return {coat,heat}
}

function keyboard(ctx,d) {
  const action=new THREE.Group()
  action.name='The Opal Room • piano action'
  ctx.scene.add(action)
  const {coat,heat}=keyReflection(d,action)
  const material=ctx.ink(0xffffff,{keytop:true,vertexColors:true,lit:.28,rim:.13,metal:.053})
  const ivory=[],ebonies=[]
  // Viewed from the bench, C8 is on the right (north). The C/B and
  // F/E boundaries are the two semitones without an intervening sharp.
  for(let k=0;k<52;k++) {
    const note=108-12*Math.floor(k/7)-[0,1,3,5,7,8,10][k%7]
    ivory.push({index:k,note})
    if(k<51 && k%7!==0 && k%7!==4) ebonies.push({index:k+.5,note:note-1})
  }
  const matrix=new THREE.Matrix4(), pigment=new THREE.Color()
  const amber=new THREE.Color(1.11,.298,.041), struck=new THREE.Color(2.08,1.39,.614)
  const row=(name,geometry,keys,base,arm,y)=>{
    const mesh=new THREE.InstancedMesh(geometry,material,keys.length)
    mesh.name='The Opal Room • '+name+' keys'
    mesh.userData.pitches=keys.map(k=>k.note)
    const normal=new THREE.Color(base)
    const place=(i,key,depth)=>{
      const angle=-.046*depth
      matrix.makeRotationZ(angle)
      matrix.setPosition(-7.236+arm*cos(angle),ROOF+y+arm*sin(angle),-5.551+(key.index-25.5)*.0276)
      mesh.setMatrixAt(i,matrix)
    }
    keys.forEach((key,i)=>{
      key.depth=0
      key.guide=0
      key.strike=0
      place(i,key,0)
      mesh.setColorAt(i,normal)
    })
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
    action.add(mesh)
    return (dt,levels,jam,pose)=>{
      let moved=false, lit=false
      for(let i=0;i<keys.length;i++) {
        const k=keys[i], press=levels?.[k.note]
        const depth=press??(pose?.includes(k.index)?Math.min(1,k.depth+dt*30):Math.max(0,k.depth-dt*14))
        const guide=jam?.guides?.[k.note]??0, strike=jam?depth:0
        heat[k.index*2]=jam ? .56*guide+(1.72-.56*guide)*strike : .071*depth
        if(depth!==k.depth) {
          place(i,k,depth)
          k.depth=depth
          moved=true
        }
        if(guide!==k.guide || strike!==k.strike) {
          pigment.copy(normal).lerp(amber,guide).lerp(struck,strike)
          mesh.setColorAt(i,pigment)
          k.guide=guide
          k.strike=strike
          lit=true
        }
      }
      if(moved) mesh.instanceMatrix.needsUpdate=true
      if(lit) mesh.instanceColor.needsUpdate=true
    }
  }
  const whites=row('ivory',keytop(.286,.019,.026,.00072),ivory,0xcdb9b6,.143,.8725)
  const blacks=row('ebony',keytop(.174,.014,.018,.00141,true),ebonies,0x121425,.09,.888)
  ctx.updates.push((dt,t,people)=>{
    const p=ctx.camera.position
    action.visible=p.y>63 && Math.abs(p.x+7)<34 && Math.abs(p.z+5.55)<34
    if(!action.visible) return
    coat.visible=p.x>coat.position.x && p.y>ROOF+.914 && p.distanceToSquared(coat.position)<9
    const jam=ctx.sound?.jam?.active?ctx.sound.jam:null
    const levels=jam?jam.levels:ctx.sound?.performance?.keys
    whites(dt,levels,jam,people?.state?.piano)
    blacks(dt,levels,jam)
  })
  d.block(0,.858,.573,1.44,.026,.035,0x881334,'velvet')
  d.block(0,.895,.559,1.44,.003,.009,BRASS,'metal')
  for(const s of [-1,1]) {
    d.block(.753*s,.861,.711,.068,.044,.354,0x121225,'metal',.005)
    d.block(.743*s,.905,.711,.002,.001,.342,BRASS,'metal')
  }
}

function bookLight(ctx,d) {
  const shade=0x12554e
  d.block(.39,1.072,.518,.108,.05,.089,BRONZE,'metal',.019)
  d.column(.39,1.119,.518,.027,.046,BRASS,'metal',.016,10)
  const tube=[[.39,1.163,.518],[.39,1.309,.518]]
  for(let i=1;i<=14;i++) {
    const a=HALF*i/14
    tube.push([.164+.226*cos(a),1.309+.184*sin(a),.518+.072*sin(a)])
  }
  d.chain(tube,.012,BRASS,'metal',8)
  d.rod([-.177,1.493,.59],[.182,1.493,.59],.014,BRONZE,'metal',8)
  const point=(x,i,r)=>[x,1.476+r*cos(i*Math.PI/16-.21),.59+r*sin(i*Math.PI/16-.21)]
  for(let i=-7;i<8;i++) {
    const col=tint(shade,i===0?1.88:1+.37*cos(i*.341))
    d.face([point(-.154,i,.076),point(-.154,i+1,.076),point(.154,i+1,.076),point(.154,i,.076)],col,'metal')
    for(const s of [-1,1]) {
      d.rod(point(s*.154,i,.076),point(s*.154,i+1,.076),.0038,BRASS,'metal',4)
    }
  }
  for(const s of [-1,1]) {
    d.ball(s*.17,1.493,.59,.014,.017,.017,BRASS,'metal',8)
    d.rod(point(.154,s<0?-7:8,.076),point(-.154,s<0?-7:8,.076),.004,BRASS,'metal',4)
  }
  d.rod([-.145,1.487,.594],[.145,1.487,.594],.022,0xffddb0,'lamp',10,.022,true)
  lamp(ctx,...d.world(0,1.462,.607),0xffbb69,.522,.176,1.374,1.526)
}

function fallboard(d) {
  const gold=0xcc986a
  d.block(0,.866,.522,1.505,.221,.069,0x070912,'metal')
  d.block(0,1.072,.538,1.484,.016,.041,BRONZE,'metal')
  label(d,'NOCTURNE',0,.926,.557,.219,.061,0xb48b6b)
  // Inlaid lyre and two rising wings directly above the keys.
  for(const s of [-1,1]) {
    const path=points=>d.chain(points.map(([x,y])=>[s*x,y,.5575]),.0015,gold,'metal',5)
    path([[.026,1.029],[.019,1.033],[.014,1.029],[.015,1.023],[.021,1.014],[.019,1.005],[.012,.997],[0,.992]])
    path([[.017,1.019],[0,1.019]])
    path([[.013,.991],[0,.991]])
    for(const x of [.003,.009]) path([[x,1.018],[x,.996]])
    for(let j=0;j<3;j++) {
      const a=.029+j*.006, y=1.016-j*.006
      d.face([[s*a,y,.5573],[s*(.112-j*.024),y+.006,.5573],[s*a,y+.003,.5573]],gold,'shade')
    }
    d.block(s*.407,.91,.557,.641,.002,.001,BRONZE,'metal')
    d.block(s*.039,.91,.557,.049,.002,.001,BRONZE,'metal')
    d.block(s*.719,.922,.557,.003,.131,.001,BRONZE,'metal')
  }
}

// A folded claret cloth case on the reverse of the two score pages.
// It shares the tilt and centre crease of openScore().
function binding(d){
  const brass=0xd5975c,amber=0xf8c179,leather=0x49162c,edge=0x2d1225
  for(const s of [-1,1]){
    const p=(x,y,k=.01)=>[s*x,1.094+y,.562-y*.243-.07*x-k]
    const rect=(x,y,w,h,c,k=.011)=>{
      const q=[p(x,y,k),p(x,y+h,k),p(x+w,y+h,k),p(x+w,y,k)]
      d.face(s===1?q:q.reverse(),c,'shade')
    }
    const back=[p(0,-.001),p(0,.321),p(.298,.321),p(.298,-.001)]
    d.face(s>0?back:back.reverse(),leather,'velvet')
    for(const [y,a]of [[.321,.318],[-.001,0]]){
      const q=[p(0,y),p(.298,y),p(.296,a,.002),p(0,a,.002)]
      d.face(s*y<0?q:q.reverse(),edge,'metal')
    }
    const lip=[p(.298,0),p(.298,.321),p(.296,.318,.002),p(.296,0,.002)]
    d.face(s<0?lip:lip.reverse(),edge,'metal')
    rect(0,.001,.016,.317,edge)
    for(const b of [.014,.023]){
      for(const x of [b+.009,.298-b])rect(x,b,.0016,.321-b*2,brass,.012)
      for(const h of [b,.321-b])rect(b+.009,h,.289-b*2,.0016,brass,.012)
    }
    for(const h of [.033,.058,.249,.274])rect(0,h,.017,.006,brass,.013)
    const px=(x,y)=>p(.155+x,.164+y,.014)
    for(const sign of [-1,1]) {
      for(let k=0;k<6;k++){
        const x=(k-2.5)*.0158,h=.111-.011*Math.abs(k-2.5)
        const q=[px(x,.035*sign),px(x-.005,h*.88*sign),px(x,h*sign),px(x+.005,h*.88*sign)]
        d.face(q,k%2?amber:brass,'shade')
      }
    }
    for(const h of [.111,.119,.209,.217])rect(.057,h,.196,.0019,brass,.013)
    for(let i=0;i<16;i++){
      const q=(j,r)=>px(r*cos(TAU*j/16),r*sin(TAU*j/16))
      d.face([q(i,.029),q(i,.036),q(i+1,.036),q(i+1,.029)],i%2?brass:amber,'shade')
    }
    d.face([px(0,.023),px(.013,0),px(0,-.023),px(-.013,0)],amber,'shade')
  }
}

function score(ctx,d) {
  d.block(0,1.071,.553,.678,.024,.071,0x372133,'metal')
  openScore(ctx,d)
  if(ctx.art)binding(d)
  d.block(0,.086,.621,.258,.079,.107,ebony,'metal',.018)
  for(const s of [-1,1]) d.column(.093*s,.162,.619,.019,.52,BRASS,'metal',.019,8)
  for(const x of [-.085,0,.085]) d.block(x,.079,.733,.031,.021,.147,BRASS,'metal',.012)
}

function grand(ctx,d) {
  d.at(-7.826,0,-5.551,HALF,()=>{
    const ebony=0x070912
    if(ctx.art){
      runner(d,0,.011,-.014,3.366,4.219,2.51)
      for(const s of [-1,1]){
        for(const [v,c,w] of [[2.062,0x211327,.09],[2.017,0xc07851,.018],[2.091,0x995334,.011]]){
          const welt=c===0x211327
          d.block(0,welt?.0085:.009,s*v-.014,welt?2.916:2.918,welt?.0033:.0035,w,c,'velvet')
        }
        for(let i=-29;i<=29;i++)d.face([[i*.055,.0118,s*2.095-.014],[(i+.166)*.055,.009,s*2.15-.014],[(i+.321)*.055,.0118,s*2.095-.014]],0xb27254,'shade')
      }
    }
    const shape=[[-.793,-1.44],[-.657,-1.573],[-.361,-1.618],[-.127,-1.58],[.065,-1.454],
      [.205,-1.237],[.321,-.967],[.391,-.739],[.48,-.516],[.604,-.371],[.789,-.273],[.789,.899],[-.793,.899]]
    d.disc(0,.013,-.19,1.087,1.545,BLACK,'shadow',24)
    for(const [x,z] of [[-.648,.698],[.648,.698],[-.401,-1.277]]) {
      d.column(x,.018,z,.043,.068,BRASS,'metal',.046,8)
      d.column(x,.091,z,.042,.495,ebony,'metal',.067,10)
      d.column(x,.582,z,.089,.074,BRONZE,'metal',.116,8)
      d.block(x,.65,z,.206,.061,.227,BLACK,'metal')
    }
    d.solid(0,.66,0,shape,.129,ebony,'metal')
    d.solid(0,.789,0,shape,.026,BRONZE,'metal')
    d.solid(0,.815,0,shape,.046,ebony,'metal')
    d.block(0,.826,.72,1.482,.036,.381,0x13162a,'metal')
    keyboard(ctx,d)
    score(ctx,d)
    bookLight(ctx,d)
    fallboard(d)
    const body=shape.slice(0,11).concat([[.789,.489],[-.793,.489]])
    d.solid(0,.855,0,body,.147,ebony,'metal')
    d.solid(0,1.002,0,body,.022,0x5f3e38,'metal',.967)
    d.block(-.204,1.025,-.279,.706,.019,1.345,0x382b32,'metal')
    for(let i=0;i<27;i++) d.rod([-.713+i*.041,1.049,.421],[-.637+i*.037,1.049,-1.36+i*.039],.0038,BRASS,'metal',4)
    const top=body.map(([x,z])=>[-.793+(x+.793)*.839,1.079+(x+.793)*.528,z])
    const thick=top.map(([x,y,z])=>[x,y+.055,z])
    d.face([...thick].reverse(),ebony,'metal')
    d.face(top,0x251f2a,'metal')
    for(let j=0;j<top.length;j++) {
      const m=(j+1)%top.length
      d.face([top[j],thick[j],thick[m],top[m]],0x17182a,'metal')
      d.rod(top[j],top[m],.007,BRONZE,'metal',4)
    }
    d.rod([.674,1.018,.262],[.438,1.86,.251],.018,BRONZE,'metal')
    d.block(0,.392,1.321,1.1,.054,.418,0x171523,'metal',.042)
    d.solid(0,.446,1.321,rounded(1.085,.441,.073,3),.057,WINE,'velvet')
    for(const s of [-1,1]) for(const t of [-1,1]) d.block(s*.439,.012,1.321+t*.133,.047,.39,.048,0x161724,'metal')
    // Follow the swept curve of the rim, keeping the bench eye position
    // clear even when the camera eases forward to frame a narrow display.
    for(const [rear,front,right] of [[-1.625,-1.23,.22],[-1.23,-.728,.409],[-.728,.677,.795]]) {
      const mid=d.world((right-.795)/2,0,(front+rear)/2)
      ctx.nav.wall(...mid,front-rear,1.963,right+.795)
    }
    ctx.nav.wall(...d.world(0,0,.7945),.235,.91,1.59)
  })
  ctx.nav.wall(-6.505,ROOF,-5.542,.481,.51,1.107)
}

import { supperClub } from './eclipse.js'

function westernLight(d) {
  // Western panes throw their light through the gap between the supper tables.
  // Keep the central reflection dim and let the two sidelights draw sharp edges.
  const ray=(x,z)=>[x,.011,z+(.158+.069*(z-5.5))*(x+12.14)]
  for(const [a,b,k,col] of [
    [2.89,3.11,.054,0xfd9754], [3.18,3.37,.042,0xf15c40],
    [3.51,5.07,.023,0xe45e42], [5.07,7.51,.026,0xeb4849],
    [7.62,7.82,.049,0xf45139], [7.89,8.11,.038,0xf98141],
  ]) {
    d.face([ray(-12.14,b),ray(-4.19,b),ray(-4.19,a),ray(-12.14,a)],
      tint(col,k),'bloom',[[.08,.634],[.99,.634],[.99,.365],[.08,.365]])
  }
  // Dark bands from the upholstery, tapering beyond the legs.
  for(const [x,z,r,l] of [
    [-10.018,4.266,.59,2.51],[-10.018,6.734,.59,2.51],
    [-9.14,4.605,.329,3.372],[-9.131,6.432,.329,3.316],
    [-9.79,3.355,.331,2.764],[-9.79,7.638,.331,2.871],
  ]) {
    const y=.017,u=x+l,v=z+l*(.158+.069*(z-5.5))
    d.face([[x,y,z+r],[u-.19,y,v+r*1.146],[u,y,v+r*.672],[u,y,v-r*.85],
      [u-.24,y,v-r*1.1],[x,y,z-r]],0x010614,'shadow')
    for(const s of [-1,1]) {
      const a=z+s*r*.674,b=v+s*r*.761
      d.face([[x,y,a+.021],[u+.51,y,b+.121],[u+.51,y,b+.076],[x,y,a-.019]],BLACK,'shadow')
    }
  }
}

export function furnishSalon(ctx) {
  const d=new Draft(ctx.materials,'The Opal Room • supper and piano')
  d.at(0,ROOF,0,0,()=>{
    if(ctx.art)supperClub(ctx,d,teaService,programs)
    else {
      westernLight(d)
      table(ctx,d,-10.018,4.266,0xffb457,[1.203,2.894,4.425],0x675769,true)
      table(ctx,d,-10.018,6.734,0xe12933,[.249,1.902,4.986],0x675769)
    }
    table(ctx,d,-5.079,2.709,0xffb46a,[.275,2.764,4.753],0x655765)
    table(ctx,d,-10.361,-3.094,0xea533a,[.02,2.826],0x826f77)
    grand(ctx,d)
    d.disc(-5.832,.013,9.653,2.267,2.267,0x17162d,'marble',44)
    rose(d,-5.832,.017,9.653,2.026,.706,24,0x644451)
    chandelier(ctx,d,0,5.53,1.166)
    chandelier(ctx,d,-7.48,8.86,.766)
    chandelier(ctx,d,-8.11,-5.591,.655)
  })
  const group=d.finish(ctx.scene)
  // The projected window light stays underneath contact shadows whichever
  // side of the seating the camera is on.
  for(const mesh of group.children) if(mesh.material===ctx.materials.bloom) mesh.renderOrder=-2
  ctx.updates.push(()=>{ group.visible=ctx.camera.position.y>63 })
}
