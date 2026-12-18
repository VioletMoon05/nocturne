import * as THREE from 'three'
import { LAMP_BANK_GLSL } from '../render/ink.js'
import { Draft, random, sin, cos, HALF, TAU, tint } from './draft.js'
import { chambers } from './roadWorks.js'
import { WALK } from './navigation.js'
import { apronDistance, apronFrame, apronDrop } from './aprons.js'
import { faces, inks, plate, sheetSize } from './guttersInk.js'
import { streetService } from './guttersService.js'
import { pedestrians } from './guttersCast.js'
import { lateEdition } from './guttersEdition.js'

// The flat pieces take their colour from the local lamps. A narrow highlight
// skims the raised parts of the iron while the paper stays matte. Everything
// fades out before the far end of a block, well before the road haze.
function print(ctx,{reflection,wet,mirror,marks}) {
  return new THREE.ShaderMaterial({
    name:'Street • brass, paper and wet leaves',
    uniforms:{...ctx.ink.lightUniforms,scraps:{value:inks()},reflection,wet,mirror,marks,drainTime:{value:0}},
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    vertexColors:true,toneMapped:false,
    vertexShader:/* glsl */`
      ${LAMP_BANK_GLSL}
      uniform mat4 mirror;
      varying vec2 sheet;
      varying vec4 shade;
      varying vec3 glint;
      varying vec3 glass;
      varying vec3 panel;
      void main() {
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        vec3 ray=cameraPosition-p;
        vec3 light=vec3(.297,.302,.398);
        vec3 flash=vec3(0.);
        for(int i=0;i<nLit;i++) {
          vec3 d=nLight[i].xyz-p;
          float r=max(.01,dot(d,d));
          float fall=1.-r*nLight[i].w;
          if(fall<=0.)continue;
          vec3 lamp=nPower[i]*fall*fall;
          light+=lamp*.441;
          vec3 h=normalize(normalize(ray)+d*inversesqrt(r));
          flash+=lamp*smoothstep(.948,.997,h.y)*.62;
        }
        shade=vec4(color*light,1.-smoothstep(14.,23.,length(ray)));
        glint=flash;
        glass=(mirror*vec4(p.x,-.74*p.y,p.z,1.)).xyw;
        panel=vec3(p.xz,1.-abs(normalize(ray).y));
        sheet=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D scraps;
      uniform sampler2D reflection;
      uniform sampler2D marks;
      uniform float wet;
      uniform float drainTime;
      varying vec2 sheet;
      varying vec4 shade;
      varying vec3 glint;
      varying vec3 glass;
      varying vec3 panel;
      void main() {
        vec4 ink=texture2D(scraps,sheet);
        vec2 mark=vec2(sheet.x,1.-sheet.y)*vec2(${sheetSize[0]}.,${sheetSize[1]}.);
        bool iron=mark.y>1025.||(mark.y>412.&&mark.y<780.&&(mark.x<362.||mark.x>646.));
        bool lens=mark.y>1283.&&mark.y<1467.&&mark.x>512.;
        bool tile=mark.y>1467.&&mark.x>462.;
        vec3 c=ink.rgb*(shade.rgb+(iron?vec3(.287,.283,.34)+glint:vec3(.0)));
        float cut=dot(ink.rgb,vec3(.48,.38,.14));
        vec2 slope=vec2(dFdx(cut),dFdy(cut));
        if(iron&&glass.z>.02&&wet>.001){
          // Worn shoulders take a long highlight from a moving cab. The
          // glass below the pierced web picks up less of the overhead sky.
          vec2 grain=texture2D(marks,panel.xy*.287).rg-.5;
          vec2 uv=.5+.5*glass.xy/glass.z+(slope+.142*grain)*vec2(.011,.053);
          // Recessed runoff only moves beneath the stationary iron ribs.
          bool sump=mark.y>1030.&&mark.y<1260.&&mark.x>518.;
          float foam=0.;
          if(sump){
            vec2 water=(mark-vec2(520.,1031.))/vec2(502.,227.);
            vec2 samplePos=water*vec2(1.11,.47);
            float phase=drainTime*.327+sin(panel.x+panel.y)*.13;
            vec2 eddy=texture2D(marks,samplePos+vec2(.054,phase)).rg-.5;
            float wave=sin(water.y*53.+phase*33.+eddy.x*21.+grain.x*13.);
            foam=smoothstep(.66,.99,wave)*(.59+.41*sin(water.x*39.+phase*5.));
            uv+=(eddy+.12*wave)*vec2(.044,.113);
          }
          vec2 edge=min(uv,1.-uv);
          float area=wet*smoothstep(.0,.042,min(edge.x,edge.y));
          vec3 image=texture2D(reflection,uv).rgb;
          float film=.049+.193*panel.z+.373*min(.33,cut)+.218*length(slope);
          c+=image*area*film*(tile?.69:lens?.47:1.);
          c+=area*foam*(.22*image+vec3(.014,.019,.03));
          c+=min(.31,length(slope))*(vec3(.047,.039,.032)+.233*glint);
          if(lens)c+=ink.rgb*vec3(.386,.353,.41);
        }
        gl_FragColor=vec4(c,ink.a*shade.a);
        #include <colorspace_fragment>
      }
    `
  })
}

function flat(d,id,x,z,h,w,b,colour,angle=0) {
  const u=w*.5,v=b*.5
  d.at(x,h,z,angle,()=>{
    d.face([[-u,0,v],[u,0,v],[u,0,-v],[-u,0,-v]],colour,'print',faces[id])
  })
}

// Use the lower half of a soft spot so the deepest tone starts flush
// with a sill, or the face of the first step. The corners fade too.
function sill(d,x,z,h,half,reach,spread=.26) {
  d.face([[x-half,h,z+reach],[x+half,h,z+reach],[x+half,h,z],[x-half,h,z]],0x020411,'print',
    [[-1,1],[1,1],[1,.5],[-1,.5]].map(([u,v])=>plate('pool',.5+u*spread,v)))
}

function debris(d,id,x,z,h,size,a,level) {
  const ratio=id==='ash'?3.87:id==='stub'?2.1:id==='fan'?.851:id==='news'?.92:.79
  const width=size*ratio
  const dye=tint(0xffeedf,level)
  d.at(x,h,z,a,()=>{
    flat(d,'pool',.005,-.002,.001,width*1.34,size*1.07,0x01020b)
    const point=(u,v)=>[(u-.5)*width,.002+size*(.082*v*v+.021*(1+sin(9*u+v))),(v-.5)*size]
    for(let i=0;i<2;i++){
      const u=i*.5
      const coords=[[u,1],[u+.5,1],[u+.5,0],[u,0]]
      d.face(coords.map(([s,t])=>point(s,t)),tint(dye,i?.67:1),'print',coords.map(([s,t])=>plate(id,s,t)))
    }
  })
}

// The perforated cover is printed twice. Close the ends and the two
// returns of each dogleg between them, including the inside wall of
// the frame. The atlas pitch is 22 pixels on a 374 by 150 iron casting.
function drainWeb(d){
  const [x,,z]=d.world(0,0,0)
  if(z<13||z>35||x< -63||x>114)return
  const point=(u,v,h)=>[(u-187)*1.021/372,h,(v-75)*.409/148]
  const wall=(a,b,u,v,c)=>d.face([point(a,b,.0041),point(u,v,.0041),
    point(u,v,.011),point(a,b,.011)],c,'print',faces.white)
  for(let j=0;j<15;j++){
    const x=31+j*22
    for(const y of [16,134]){
      wall(x-15,y,x,75,0x31202a)
      wall(x-4,y,x+11,75,0x171525)
    }
  }
  for(const y of [1,16,134,149])wall(1,y,373,y,y===1||y===149?0x614039:0x161522)
  for(const x of [1,13,361,373])wall(x,1,x,149,0x45343b)
}

function catcher(d,rand,station) {
  flat(d,'pool',.038,.012,.001,1.61,.562,0x030410)
  // Look through the slots to the wet sump. A lower, blackened copy of
  // the casting gives the ribs their thickness as the camera passes.
  flat(d,'well',0,0,.002,1.015,.403,0xe8dee5)
  flat(d,'drain',0,0,.0042,1.021,.409,0x423638)
  drainWeb(d)
  flat(d,'drain',0,0,.011,1.021,.409,0xffefe0)
  const amount=station?15:4+Math.floor(rand()*5)
  for(let i=0;i<amount;i++){
    const id=station&&i%4===0?'stub':i%5===1?'ash':i%2?'fan':'leaf'
    const x=(rand()-.5)*1.76,z=-.087+rand()*.159
    const size=id==='ash'?.012:id==='stub'?.059:.089+rand()*.126
    debris(d,id,x,z,.012,size,rand()*TAU,.422+rand()*.47)
  }
  if(station)debris(d,'news',-.833,-.011,.008,.216,2.58,.572)
}

// An open throat behind the slotted top takes overflow under the curb.
// Follow the chord of the existing vertical face. A dropped drive has
// no room beneath its shallow nose, so keeps just the horizontal grate.
function throat(d,gap) {
  const back=u=>{
    const [x,,z]=d.world(u,0,-gap)
    if(apronDrop(x,z)>.004)return null
    return -gap-(apronDistance(x,z)??0)+.0051
  }
  const u=back(-.442),v=back(.442),mid=back(0)
  if(u===null||v===null||mid===null||Math.abs(u+v-2*mid)>.007)return
  const at=(x,y,z)=>[x,y,u+(v-u)*(x/.884+.5)+z]
  const strip=(x,w,y,z,r,s,c)=>{
    d.face([at(x-w,y,z),at(x+w,y,z),at(x+w,r,s),at(x-w,r,s)],c,'print',faces.white)
  }
  strip(0,.448,.005,0,.098,0,0x141321)
  strip(0,.413,.009,.001,.077,.001,0x01030a)
  strip(0,.417,.002,.046,.013,.002,0x3e3339)
  strip(0,.39,.004,.022,.011,.008,0x0a0e1c)
  for(let j=-4;j<=4;j++){
    const x=.099*j
    strip(x,.0122,.011,.002,.078,.002,0x483638)
    strip(x,.007,.012,.019,.077,.008,0x83614c)
    strip(x+.005,.0025,.012,.02,.077,.009,0xbca08a)
    for(const s of [-1,1]){
      const h=x+s*.007
      d.face([at(h,.012,.019),at(h,.077,.008),at(h,.077,.002),at(h,.012,.002)],
        s<0?0x463a31:0x1c1523,'print',faces.white)
    }
  }
  for(const x of [-.428,.428]){
    strip(x,.018,.004,.01,.096,.006,0x53454a)
    strip(x-.009,.004,.004,.014,.096,.008,0xb59369)
  }
  strip(0,.449,.072,.023,.093,.016,0x6f5246)
  strip(0,.449,.093,.016,.099,.001,0xab8a71)
  strip(0,.412,.071,.022,.076,.022,0x281f25)
  for(const s of [-1,1]){
    const x=.432*s
    for(let j=0;j<6;j++){
      const tip=k=>at(x+.013*cos(k*TAU/6),.051+.013*sin(k*TAU/6),.017)
      d.face([at(x,.051,.021),tip(j),tip(j+1)],j<3?0x987353:0x473342,'print',faces.white)
    }
  }
}

function vent(d,rand,quiet) {
  flat(d,'pool',.011,-.023,.001,1.747,.945,0x00020b)
  // The rim and raised louvres have different heights. Register the
  // artwork to each and leave the slots open to the existing well.
  const xs=[0,.038,1-.038,1],zs=[0,.084,1-.084,1]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const a=xs[i],b=xs[i+1],u=zs[j],v=zs[j+1]
    const coords=[[a,v],[b,v],[b,u],[a,u]]
    const height=i===1&&j===1?.0284:.0144
    d.face(coords.map(([x,y])=>[(x-.5)*1.109,height,(y-.5)*.596]),
      0xfff5e3,'print',coords.map(([x,y])=>plate('steam',x,y)))
  }
  const count=quiet?2:4+Math.floor(rand()*4)
  for(let j=0;j<count;j++){
    const x=j===0?-.41:.695+rand()*.812,z=(rand()-.564)*.47
    const id=quiet||j%3===0?'fan':j%3===1?'leaf':'ash'
    debris(d,id,x,z,j===0?.032:.004,id==='ash'?.013:.096+.129*rand(),TAU*rand(),.819)
  }
  if(!quiet)debris(d,'stub',-.672,-.242,.006,.067,.394,.746)
}

// The pair of advertisements is confined to the dark plinth below each
// West Station ticket window. A small misalignment at each tongue and
// groove joint breaks the edge and reveals the thickness of the boards.
function station(d,s) {
  const id=s<0?'owl':'swift'
  const h=.52,w=2.687
  sill(d,0,0,WALK+.003,1.792,.432,.193)
  for(let i=0;i<5;i++){
    const y=.699-i*h/5,step=h/5,part=.026+.004*sin(i*7.112+s)
    const sign=i%2===0?-1:1
    const a=-w*.5+.005*sign,b=w*.5+.007*sign
    const p=[[a,y-step,part],[b,y-step,part],[b,y,part],[a,y,part]]
    const u=i/5,v=(i+1)/5
    d.face(p,0xf4d8b7,'print',[[0,v],[1,v],[1,u],[0,u]].map(([a,b])=>plate(id,a,b)))
    d.face([[a,y,part],[b,y,part],[b,y,0],[a,y,0]],0x69513d,'print',faces.white)
    for(const x of [a,b])d.face([[x,y,0],[x,y,part],[x,y-step,part],[x,y-step,0]],0x936851,'print',faces.white)
  }
  debris(d,'news',s*.967,.306,WALK+.004,.211,s*.418,.623)
  for(let j=-2;j<=2;j++)debris(d,j%2?'stub':'leaf',j*.581+.103*cos(33*j+s),
    .224+.118*cos(j+s),WALK+.011,j%2?.062:.125,j*3.36+.814*s,.76)
}

function castings(d,sites) {
  const rand=random(16762)
  const outlets=[]
  const site=(x,y,z,a,draw)=>{
    const batch=d.batch('print')
    const start=batch.i.length
    d.at(x,y,z,a,draw)
    sites.push({x,z,start,end:batch.i.length})
  }
  // A drain spans a metre of straight iron. On the curving forecourts
  // choose the flattest short run near the old inlet, towards mid-block.
  // The leaves and papers caught against the slots move with the grate.
  function inlet(x,z,a,station=false){
    const draw=gap=>()=>{
      const [u,,v]=d.world(0,0,-gap)
      outlets.push([u,v])
      throat(d,gap)
      catcher(d,rand,station)
    }
    const first=apronFrame(x,z)
    if(!first)return site(x,0,z,a,draw(a===HALF?.276:.273))
    const along=cos(a)*(x-48*Math.round(x/48))-sin(a)*(z-48*Math.round(z/48))
    const step=-.389*Math.sign(along)
    let best,score=Infinity
    for(let n=0;n<5;n++){
      const curb=n?apronFrame(x+cos(a)*step*n,z-sin(a)*step*n):first
      const {nx,nz}=curb
      let keep=0,bend=0
      for(let i=-3;i<=3;i++){
        const u=i*.259
        const wet=apronDistance(curb.x+u*nz,curb.z-u*nx)
        keep=Math.max(keep,-wet)
        bend=Math.max(bend,Math.abs(wet))
      }
      const fit=bend+.011*n
      if(fit<score){
        score=fit
        best={x:curb.x+(.276+keep)*nx,z:curb.z+(.276+keep)*nz,a:curb.yaw,gap:.276+keep}
      }
      if(bend<.014)break
    }
    site(best.x,0,best.z,best.a,draw(best.gap))
  }
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++) {
    const x=i*48,z=j*48
    const yard=i===-1&&(j===-1||j===2)
    for(const s of [-1,1]) {
      const avenue=(j===0&&s===1||j===1&&s===-1)
      const cinema=avenue&&j===1&&i===1
      if(i===0&&j===-1)continue
      const sign=s>0?0:Math.PI
      const hand=rand()<.5?-1:1
      if(avenue||rand()<.268)for(const side of [-1,1]) {
        const a=x+7.64*side
        site(a,WALK,z+s*16.55,sign,()=>vent(d,rand,cinema))
        if(side===hand||avenue)inlet(a+side*1.53,z+s*17.273,sign)
      }
      if(s===1&&i<3&&!(i===0&&j===0)) {
        const u=z+(yard?9.4:hand*9.4)
        inlet(x+17.276,u,HALF,yard)
        if(yard)inlet(x+17.276,z-8.41,HALF,true)
      }
    }
    if(i===0&&j===-1)continue
    const x0=x+10.73*signOf(i,j),z0=z+18.763
    site(x0,0,z0,.164*rand(),()=>flat(d,'water',0,0,.005,.924,.924,0xffffff))
    if(yard)site(x+18.321,0,z+11.11,HALF,()=>{
      flat(d,'water',0,0,.005,.984,.984,0xffdbc8)
      debris(d,'stub',.157,-.32,.009,.054,-.389,.972)
      debris(d,'fan',.113,-.431,.009,.193,.834,.862)
    })
    if(yard)site(-32.14,WALK,z+9.751,0,()=>{
      sill(d,0,-.242,.001,1.092,.637,.45)
      for(const s of [-1,1]){
        flat(d,'pool',.794*s,.007,.002,.621,.479,0x030312)
        if(s<0)debris(d,'stub',-.887,.274,.004,.064,-1.181,.791)
        debris(d,'leaf',.754*s,.418+.094*s,.004,.138+.037*s,s*.692,.96)
        debris(d,'ash',.638*s-.074,.554-.249*s,.004,.013,s*2.111,.74)
      }
      debris(d,'stub',.226,.691,.005,.063,-.317,.743)
      debris(d,'stub',.921,.330,.005,.061,-.119,.645)
    })
  }
  // Face the thin bevel of each iron lid in its own plane. Draw the
  // polished disc last so that it covers the rear wall of the rim.
  chambers((x,z,angle,kind)=>site(x,0,z,angle,()=>{
    const id=kind===0||kind===1?'line':'works'
    const low=[],high=[],face=[]
    for(let i=0;i<16;i++){
      const a=i*TAU/16,c=cos(a),s=sin(a)
      low.push([.336*c,.0015,.336*s])
      high.push([.317*c,.011,.317*s])
      face.push(plate(id,.5+.499*c,.5+.499*s))
    }
    for(let i=0;i<16;i++){
      const j=(i+1)%16
      const edge=tint(0x70544b,.491+.282*sin(i*TAU/16+.49))
      d.face([low[i],high[i],high[j],low[j]],edge,'print',faces.white)
    }
    d.face(high.reverse(),0xfff5ea,'print',face.reverse())
  }))
  for(const s of [-1,1])site(-178.142,0,24-s*8.832,HALF,()=>station(d,s))
  // The thin signal posts and tram roundels have solid feet. Keep this
  // stain on the stone, even at the narrow apron of the central stop.
  for(let i=-4;i<=3;i++)for(const s of [-1,1]) {
    const x=48*i+15.19*s
    if(x< -177)continue
    for(let j=-4;j<=3;j++) {
      if(!i&&j===-1)continue
      site(x,WALK,48*j+15.21,0,()=>flat(d,'pool',0,0,.002,.549,.447,0x010215))
    }
  }
  for(let i=-3;i<=3;i++)for(const s of [-1,1]) {
    if(i===0&&s<0)continue
    const z=s<0?16.773:i===0?31.121:31.227
    site(48*i-2.571*s,WALK,z,0,()=>{
      flat(d,'pool',0,.037*s,.002,.741,i===0?.302:.494,0x010216)
      flat(d,'pool',-.074,.302*s,.002,.349,.762,0x03031b)
    })
  }
  streetService(site,(...args)=>flat(d,...args))
  return outlets
}
function signOf(i,j) {return (i+j)&1?1:-1}

// One real folded sheet blows a short way along the foot of the marquee,
// resting on a soaked corner between gusts. It travels between the tram
// sign and street crossing, outside the two lines of passing feet.
function programme(ctx,surfaces) {
  const d=new Draft(surfaces,'The Royale • lost programme')
  flat(d,'pool',0,0,.001,.51,.62,0x020310)
  const cols=4,rows=7
  const point=(u,v)=>[(u-.5)*.321,.012,(v-.5)*.436]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=i/cols,v=j/rows,r=(i+1)/cols,t=(j+1)/rows
    const coords=[[u,t],[r,t],[r,v],[u,v]]
    d.face(coords.map(([x,y])=>point(x,y)),tint(0xffeed6,i===2?1.084:1),'print',
        coords.map(([x,y])=>plate('bill',x,y)))
  }
  const bill=d.finish(ctx.scene)
  const pos=bill.children[0].geometry.attributes.position
  pos.setUsage(THREE.DynamicDrawUsage)
  const ref=pos.array.slice()
  ctx.reflectionLimits.push({mesh:bill})
  return (eye,time)=>{
    bill.visible=(eye.x-46.61)**2+(eye.z-32)**2+eye.y**2<23**2
    if(!bill.visible)return
    const phase=.434*time+.811*sin(.77*time)
    const gust=Math.max(0,sin(phase*2.03+.287))**3
    const pulse=.5+.5*sin(time*3.827)
    bill.position.set(46.61+1.26*sin(phase),WALK,32.011+.18*cos(phase*1.11)+.113*gust)
    bill.rotation.y=2.746+.821*sin(phase+.489)+.426*gust*sin(6.381*time)
    for(let i=4;i<pos.count;i++){
      const x=ref[3*i],z=ref[3*i+2],v=z/.436+.5,u=x/.321+.5
      const lift=.019+.148*gust*(.6+.4*pulse)
      const crease=.016*Math.abs(u-.5)+.012*v*v
      const curl=sin(time*9.174+u*3.111+v*2.88)
      pos.setXYZ(i,x,.004+crease+lift*(.076+v*v*(.833+.265*curl)),z-v*v*lift*.313)
    }
    pos.needsUpdate=true
  }
}

export function gutters(ctx,uniforms) {
  const surfaces={print:print(ctx,uniforms)}
  const sites=[], d=new Draft(surfaces,'Avenue • castings and silt')
  const outlets=castings(d,sites)
  const group=d.finish(ctx.scene)
  const mesh=group.children[0],index=mesh.geometry.index
  const complete=index.array.slice()
  index.setUsage(THREE.DynamicDrawUsage)
  ctx.reflectionLimits.push({mesh:group})
  const drift=programme(ctx,surfaces)
  lateEdition(ctx)
  pedestrians(ctx)
  const last=new THREE.Vector3(0,1e4,0)
  // Reuse the original positions, colours and UVs. Only a small prefix
  // of the index is uploaded each time we cross another pair of slabs.
  ctx.updates.push((dt,time)=>{
    const eye=ctx.camera.position
    surfaces.print.uniforms.drainTime.value=time
    drift(eye,time)
    if(eye.distanceToSquared(last)<4)return
    last.copy(eye)
    let cursor=0
    if(eye.y<25)for(const s of sites){
      if((s.x-eye.x)**2+(s.z-eye.z)**2+eye.y**2>28**2)continue
      index.array.set(complete.subarray(s.start,s.end),cursor)
      cursor+=s.end-s.start
    }
    group.visible=cursor>0
    mesh.geometry.setDrawRange(0,cursor)
    if(cursor){
      index.clearUpdateRanges()
      index.addUpdateRange(0,cursor)
      index.needsUpdate=true
    }
  })
  return outlets
}
