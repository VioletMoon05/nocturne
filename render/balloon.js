import * as THREE from 'three'
import { Draft, TAU, rectangle } from '../city/draft.js'
import { HAZE_GLSL } from './ink.js'
import { art } from './atelier.js'

const navy=0x0a1226, port=0x29101e, hide=0x271420, cord=0x80544b
const gold=0x92623b, brass=0x69462e, ivory=0xffcd86, opal=0xffde98
const sin=Math.sin, cos=Math.cos

// The deck is the local origin. The opening faces -Z and the pilot looks
// along +Z. The fabric profile stays fixed in metres throughout the journey.
function silk(parent,clock,heat) {
  const profile=new THREE.SplineCurve([
    [2.10,-13.12],[2.85,-11.50],[5.78,-7.00],[9.26,-2.42],
    [10.84,1.24],[10.42,4.85],[8.13,7.58],[4.18,9.07],[0,9.48],
  ].map(([x,y])=>new THREE.Vector2(x,y)))
  const geo=new THREE.LatheGeometry(profile.getPoints(56),144)
  const positions=geo.getAttribute('position'),uv=geo.getAttribute('uv')
  for(let i=0;i<positions.count;++i) {
    const fold=sin(uv.getX(i)*TAU*12)
    const s=.975+.025*Math.abs(fold)
    positions.setX(i,positions.getX(i)*s)
    positions.setZ(i,positions.getZ(i)*s)
  }
  geo.computeVertexNormals()
  const material=new THREE.ShaderMaterial({
    defines:art?{OPAL:1}:{},
    uniforms:{clock,heat},side:THREE.DoubleSide,
    vertexShader:/* glsl */`
      varying vec3 normalW;
      varying vec3 world;
      varying vec2 v;
      void main() {
        world=(modelMatrix*vec4(position,1.)).xyz;
        normalW=mat3(modelMatrix)*normal;
        v=vec2(uv.x*24.,position.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader:/* glsl */`
      ${HAZE_GLSL}
      uniform float clock;
      uniform float heat;
      varying vec3 normalW;
      varying vec3 world;
      varying vec2 v;
      // Integral of the alternating gores. At the west window a strip at
      // the edge of the envelope can be narrower than a single pixel.
      float redWidth(float x) {
        float pair=floor(.5*x);
        return pair+max(0.,x-2.*pair-1.);
      }
      void main() {
        vec3 n=normalize(normalW);
        vec3 eye=normalize(cameraPosition-world);
        float inside=gl_FrontFacing?0.:1.;
        float seam=abs(fract(v.x)-.5);
        float face=max(0.,dot(n,vec3(.59,.46,.67)));
        float rim=pow(clamp(1. - abs(dot(n,eye)),.0,1.),2.);
        vec2 pixel=max(fwidth(v),vec2(.001));
        vec3 blue=vec3(.002,.006,.036);
        vec3 red=vec3(.183,.006,.013);
        float stripe=(redWidth(v.x+.5*pixel.x)-redWidth(v.x-.5*pixel.x))/pixel.x;
        vec3 pigment=mix(blue,red,stripe);
        float level=abs(v.y-3.43);
        float belt=1.-smoothstep(1.32-pixel.y,1.32+pixel.y,level);
        float welt=1.-smoothstep(.018,.04+pixel.y,abs(level-1.46));
        float scale=1.-smoothstep(.048,.27,pixel.y);
        float point=abs(level+seam*1.6-.82);
        float diamond=1.-smoothstep(.02,.042+pixel.y,point);
        float thread=smoothstep(.483-pixel.x,.50,seam);
        float quilting=.976+.024*cos(12.566*v.y+sin(9.*seam));
        vec3 braid=vec3(.31,.083,.018);
        pigment=mix(pigment,braid,.75*belt);
        pigment*=.38+.60*face+.125*max(0.,n.y);
        pigment*=quilting*(1.-.46*smoothstep(.39,.50,seam));
        pigment+=vec3(.042,.026,.066)*rim + vec3(.018,.027,.084)*face*face*rim;
        pigment+=scale*(welt+.48*diamond*step(seam,.49))*braid;
        pigment+=scale*thread*(1.-smoothstep(.06,.2,pixel.x))*vec3(.026,.017,.006);
        float flame=(.24+.94*heat)*(.96+.035*sin(clock*9.)+.023*sin(clock*16.4));
        float height=max(0.,v.y+13.10);
        float warmth=exp2(-height*(.79-.36*heat));
        float lantern=flame*warmth*(1.-.3*thread);
        vec3 silk=mix(vec3(.28,.059,.037),vec3(.81,.14,.011),stripe);
        pigment+=silk*(lantern+.18*heat*inside)*(.61+.49*inside);
        pigment*=mix(.85,1.,smoothstep(.0,.21,face)+.24*inside);
        #ifdef OPAL
          // Embroidered fan scallops on each gore. Filter the ribs as
          // they turn away and use the broad welt at distance.
          float scallop=v.y+6.5+seam*seam*5.;
          float threadWidth=pixel.y+pixel.x*10.*seam;
          float coverage=1.-smoothstep(.045,.49,threadWidth);
          float scalloped=(1.-smoothstep(.038,.072+threadWidth,abs(scallop)))*coverage;
          float braidLine=(1.-smoothstep(.009,.027+threadWidth,abs(scallop+.17)))*coverage;
          float panel=smoothstep(-.08,.03,scallop)*(1.-smoothstep(-6.47,-6.4,v.y));
          float rays=abs(fract(8.*seam)-.5);
          float edging=(1.-smoothstep(.023,.063+pixel.x*7.,rays))*(1.-smoothstep(.005,.056,pixel.x));
          vec3 copper=vec3(.77,.377,.113)*(.42+.87*face+.91*lantern);
          pigment+=copper*(scalloped+.57*braidLine+panel*(.26*edging+.064));
          float stitch=1.-smoothstep(.007,.015+pixel.y,abs(fract(v.y*1.46)-.5));
          pigment*=1.-.155*stitch*(1.-smoothstep(.015,.092,pixel.y));
          float windowDistance=smoothstep(67.,121.,length(world-cameraPosition));
          float lightLine=1.-smoothstep(.096,.199+pixel.y,abs(v.y+10.152));
          float seamLight=.47+.53*smoothstep(.31,.49,seam);
          vec3 dusk=pigment*mix(vec3(.82,1.271,1.172),vec3(.716,.971,1.07),stripe);
          dusk*=1.-belt*.294;
          dusk+=vec3(.87,.233,.071)*lightLine*seamLight*(1.21+.6*heat);
          pigment=mix(pigment,dusk,windowDistance);
        #endif
        gl_FragColor=vec4(haze(pigment,world,0.),1.);
      }
    `
  })
  const mesh=new THREE.Mesh(geo,material)
  mesh.position.y=18.84
  mesh.name='Silk • 24 stitched gores'
  parent.add(mesh)
}

function wicker() {
  const n=128, pixels=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
    const row=(j+.5)*12/n, column=(i+.5)*5/n
    const weave=sin(TAU*column+(Math.floor(row)%2)*Math.PI)
    const y=row%1, x=column%1
    const reed=Math.max(0,1-4*(y-.5)**2)
    const luster=(.37+.176*weave+.047*sin(i*101+j*179))*reed**.63
    const strand=.095*cos(TAU*x)**10
    const s=255*Math.min(1,.047+luster+strand)
    const k=4*(j*n+i)
    pixels[k]=pixels[k+1]=pixels[k+2]=s
    pixels[k+3]=255
  }
  const map=new THREE.DataTexture(pixels,n,n)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// Each side is made of a cane panel captured between leather bolsters.
// The little quarter-turn gate uses the same section at its own hinge.
function railing(d,x,z,yaw,width) {
  d.at(x,0,z,yaw,()=>{
    const w=width/2
    d.block(0,.018,0,width+.002,.951,.068,hide,'wood')
    for(const side of [-1,1]) {
      const c=.036*side
      d.face([[-w,.13,c],[w,.13,c],[w,.9,c],[-w,.9,c]],0x653837,'cane',
        [[0,0],[width*4,0],[width*4,3],[0,3]])
      for(const y of [.12,.86])d.block(0,y,c,width,.026,.012,brass,'metal')
      if(width>.4) {
        const n=Math.max(1,Math.round(width/.47))
        for(let i=1;i<n;i++) {
          const at=width*(i/n-.5)
          d.block(at,.111,c*1.24,.046,.795,.019,port,'wood')
          d.block(at,.111,c*1.46,.009,.795,.009,brass,'metal')
          for(const y of [.164,.828])d.ball(at,y,c*1.53,.014,.014,.008,gold,'metal',6)
        }
      }
    }
    d.rod([-w,1,0],[w,1,0],.061,port,'wood',10,.061,true)
    d.rod([-w,1.178,0],[w,1.178,0],.017,gold,'metal',10,.017,true)
    d.rod([-w,.919,0],[w,.919,0],.015,gold,'metal',6)
    if(width>.34)for (const s of [-1,1]) {
      const a=(w-.048)*s
      d.column(a,1.044,0,.011,.139,gold,'metal',.014,8)
      d.ball(a,1.178,0,.024,.024,.024,brass,'metal',8)
      for(const dx of [-.023,.023])
        d.rod([a+dx-.009,1,0],[a+dx+.009,1,0],.065,brass,'metal',10)
    }
  })
}

function makeCar(parent,mats) {
  const d=new Draft(mats,'Westward • willow and calfskin')
  const sides=rectangle(2.26,2.68,.174)
  d.solid(0,-.256,0,sides,.244,navy,'wood',1.007)
  d.solid(0,-.222,0,sides,.039,brass,'metal',1.021)
  d.solid(0,-.073,0,sides,.06,hide,'wood',1.013)
  d.solid(0,-.037,0,sides,.026,gold,'metal',1.018)
  for(let i=-6;i<=6;i++) {
    const x=i*.167
    d.block(x,-.026,0,.164,.026,Math.abs(i)===6?2.34:2.63,i%2?0x351924:0x421e25,'wood')
    for(const s of [-1,1])d.column(x,.001,1.121*s,.009,.003,brass,'metal',.009,6)
  }
  for(let j=1;j<sides.length;j++) {
    const [x,z]=sides[j], [u,v]=sides[(j+1)%sides.length]
    railing(d,.5*(x+u),.5*(z+v),Math.atan2(z-v,u-x),Math.hypot(x-u,z-v))
  }
  for(const s of [-1,1]) {
    railing(d,.733*s,-1.34,0,.446)
    d.block(.519*s,.006,-1.34,.044,.98,.087,gold,'metal',.009)
    d.block(.519*s,.036,-1.34,.058,.884,.103,navy,'wood',.014)
  }
  for(const x of [-1,1])for(const z of [-1,1]) {
    d.column(x*1.033,-.254,z*1.235,.071,1.38,navy,'wood',.066,10)
    for(const y of [-.154,.102,.931,1.096])
      d.column(x*1.033,y,z*1.235,.078,.045,brass,'metal',.083,10)
    for(let k=0;k<5;k++)d.ring(x*1.033,1.14+k*.018,z*1.235,.047,.012,cord,'wood',8)
  }
  for(const s of [-1,1])d.at(s*1.188,0,-.107,s*Math.PI*.5,()=>{
    d.block(0,.194,0,1.12,.627,.028,navy,'wood',.025)
    d.block(0,.216,.016,1.07,.583,.008,brass,'metal',.014)
    d.block(0,.225,.023,1.05,.565,.01,navy,'wood',.009)
    for(const side of [-1,1]) {
      for(const y of [.245,.771]) {
        d.ball(.508*side,y,.029,.011,.011,.007,gold,'metal',6)
        d.block(.426*side,y,.029,.079,.004,.004,gold,'metal')
      }
      d.block(.48*side,.277,.029,.004,.453,.004,gold,'metal')
      for(let i=0;i<6;i++) {
        const x=(i+.42)*.051*side
        const h=.714-.026*i
        d.rod([x,.307+.04*i,.038],[x,h,.038],.005,brass,'metal',4)
        d.rod([x,h,.038],[x+.026*side,h-.043,.038],.004,gold,'metal',4)
      }
    }
  })
  d.finish(parent)
  const door=new Draft(mats,'Basket • swing gate')
  railing(door,-.488,0,0,.952)
  for(const y of [.119,.835]) {
    door.column(0,y,0,.036,.114,brass,'metal')
    door.block(-.948,y,.041,.109,.055,.035,gold,'metal')
  }
  door.block(-.91,.923,.048,.187,.052,.072,brass,'metal',.01)
  const gate=door.finish(parent)
  gate.position.set(.483,0,-1.34)
  return gate
}

// Each helical strand casts its own little silhouette against the sky. Use
// shared vertices along the length so a close-up needs only one extra draw.
function braid(d,from,to,turns,r=.037) {
  const batch=d.batch('wood')
  const axis=new THREE.Vector3().subVectors(new THREE.Vector3(...to),new THREE.Vector3(...from)).normalize()
  const a=new THREE.Vector3(0,0,1).cross(axis).normalize()
  const b=new THREE.Vector3().crossVectors(a,axis)
  const count=Math.ceil(turns*9), n=5
  for(let k=0;k<3;k++) {
    const color=new THREE.Color([0x4d2f24,0x35222a,0x211823][k]).toArray()
    for(let j=0;j<=count;j++) {
      const t=j/count, angle=TAU*(t*turns+k/3)
      const x=r*.53*cos(angle),y=r*.53*sin(angle)
      const i=batch.p.length/3
      for(let l=0;l<n;l++) {
        const phi=TAU*l/n+angle
        const u=cos(phi),v=sin(phi)
        const dx=x+r*.51*u,dy=y+r*.51*v
        d.vertex(batch,
          from[0]+(to[0]-from[0])*t+a.x*dx+b.x*dy,
          from[1]+(to[1]-from[1])*t+a.y*dx+b.y*dy,
          from[2]+(to[2]-from[2])*t+a.z*dx+b.z*dy,
          a.x*u+b.x*v,a.y*u+b.y*v,a.z*u+b.z*v,color,u,t)
        if(j) {
          const p=i+l,q=i+(l+1)%n
          batch.i.push(p-n,p,q,q,q-n,p-n)
        }
      }
    }
  }
}

function tackle(d,rope) {
  // Four leather-clad uprights carry the burner and climbing ropes. Wire
  // stays divide the load into the 24 seams of the envelope above them.
  for(const x of [-1,1])for(const z of [-1,1]) {
    const shoe=[x*1.033,1.103,z*1.235]
    const top=[x*.837,2.612,z*.935]
    d.rod(shoe,top,.015,port,'wood',9,.015)
    braid(rope,shoe,top,12.8,.034)
    const part=t=>shoe.map((a,i)=>a+(top[i]-a)*t)
    for(const t of [.04,.07,.93,.96])
      d.rod(part(t),part(t+.018),.044,brass,'metal',9)
    d.ball(...top,.069,.078,.069,gold,'metal',8)
    d.rod(top,[x*.32,2.641,z*.32],.024,brass,'metal')
    d.rod(top,[x*.86,3.145,z*.93],.013,cord,'wood')
    braid(rope,top,[x*.86,3.145,z*.93],4.4,.028)
    if(x>0)d.rod(top,[-x*.837,2.612,z*.935],.024,brass,'metal')
    if(z>0)d.rod(top,[x*.837,2.612,-z*.935],.024,brass,'metal')
    const corner=Math.atan2(z,x)
    for(const da of [-.465,0,.465]) {
      d.rod([x*.86,3.145,z*.93],[1.786*cos(corner+da),4.661,1.786*sin(corner+da)],.019,cord,'wood')
    }
  }
  d.ring(0,2.602,0,1.25,.024,gold,'metal',40)
  d.ring(0,3.146,0,1.271,.037,gold,'metal',24)
  for(let i=0;i<24;i++) {
    const angle=TAU*i/24
    const x=cos(angle),z=sin(angle)
    d.rod([1.787*x,4.66,1.787*z],[2.91*x,7.343,2.91*z],.026,brass,'metal')
    d.rod([2.10*x,5.746,2.10*z],[2.91*x,7.343,2.91*z],.024,gold,'metal')
    d.ball(1.79*x,4.66,1.79*z,.057,.052,.057,ivory,'glass',6)
    if(!(i%2)) {
      const a=angle+TAU/24
      d.rod([1.271*x,3.14,1.271*z],[1.79*cos(a),4.66,1.79*sin(a)],.017,cord,'wood')
    }
  }
  for(const [y,r,t] of [[4.66,1.786,.031],[5.746,2.096,.041],[7.29,2.871,.045]])
    d.ring(0,y,0,r,t,gold,'metal',48)
  // Pilot's valve, handle, braided hose and burnished heat shield.
  const hose=new THREE.CatmullRomCurve3([
    [-1.023,.36,-1.286],[-1.06,1.267,-1.27],[-.971,2.361,-1.221],
    [-.683,2.615,-.732],[-.344,2.612,.121],[-.29,2.734,.121]
  ].map(p=>new THREE.Vector3(...p)))
  d.chain(hose.getPoints(20).map(p=>p.toArray()),.019,hide,'wood')
  for(const s of [-1,1])d.rod([-.49,2.51,.114],[s*.09-.49,2.07,.114],.011,brass,'metal')
  d.rod([-.602,2.07,.114],[-.381,2.07,.114],.025,port,'wood',9,.025,true)
  d.column(0,2.517,0,.178,.146,navy,'wood',.407,16)
  d.column(0,2.639,0,.392,.127,hide,'wood',.36,16)
  d.ring(0,2.646,0,.406,.023,gold,'metal')
  d.ring(0,2.716,0,.382,.018,brass,'metal')
  for(let i=0;i<12;i++) {
    const a=i*TAU/12
    d.rod([cos(a)*.138,2.53,sin(a)*.138],[cos(a)*.403,2.656,sin(a)*.403],.009,brass,'metal',4)
    d.rod([cos(a)*.36,2.732,sin(a)*.36],[cos(a)*.41,3.025,sin(a)*.41],.013,brass,'metal',5)
    d.ball(cos(a)*.153,2.522,sin(a)*.153,.021,.021,.021,ivory,'glass',6)
  }
  d.ring(0,3.025,0,.411,.017,gold,'metal')
  d.column(0,2.766,0,.22,.131,opal,'glass',.147,14)
  d.rod([-.93,2.265,-.56],[-.837,2.612,-.56],.009,gold,'metal')
  d.ball(-.93,2.265,-.56,.023,.031,.023,brass,'metal')
}

const lampPivot=[.894,2.212,1.302]
function makeLamp(parent,mats,frame) {
  const chain=new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(.945,1.866,1.078),new THREE.Vector3(1.113,2.31,1.213),
    new THREE.Vector3(...lampPivot))
  frame.chain(chain.getPoints(11).map(p=>p.toArray()),.012,brass,'metal',7)
  frame.ball(...lampPivot,.027,.028,.027,gold,'metal')
  const d=new Draft(mats,'Opal • lantern')
  d.column(0,-.217,0,.008,.217,gold,'metal',.008,6)
  d.ball(0,-.165,0,.018,.024,.018,brass,'metal')
  d.column(0,-.237,0,.132,.056,port,'wood',.032,8)
  d.column(0,-.269,0,.133,.038,gold,'metal',.141,8)
  d.column(0,-.462,0,.084,.204,0xffac4a,'glass',.12,8)
  d.column(0,-.524,0,.039,.063,opal,'glass',.084,8)
  d.column(0,-.534,0,.036,.054,brass,'metal',.076,8)
  d.ball(0,-.545,0,.017,.027,.017,gold,'metal',8)
  for(let j=0;j<8;j++) {
    const a=j*TAU/8,x=cos(a),z=sin(a)
    d.rod([.085*x,-.469,.085*z],[.127*x,-.257,.127*z],.006,hide,'wood')
    d.rod([.085*x,-.467,.085*z],[.04*x,-.521,.04*z],.005,brass,'metal')
    d.rod([.13*x,-.236,.13*z],[.033*x,-.177,.033*z],.004,brass,'metal',4)
    for(const k of [-1,1]) {
      const b=a+k*Math.PI/8
      d.rod([x*.124,-.264,z*.124],[.109*cos(b),-.303,.109*sin(b)],.004,brass,'metal',4)
      d.rod([x*.086,-.469,z*.086],[.084*cos(b),-.434,.084*sin(b)],.004,brass,'metal',4)
    }
  }
  for(const [r,y] of [[.121,-.268],[.086,-.464],[.094,-.438]])
    d.ring(0,y,0,r,.007,gold,'metal',8)
  const lantern=d.finish(parent)
  lantern.position.set(...lampPivot)
  return lantern
}

// All three gauges share one face sheet. The bearing, altitude and burner
// needles are geometry, so even the lettering stays still when they turn.
function makeScales() {
  const canvas=document.createElement('canvas')
  canvas.width=3*384
  canvas.height=384
  const g=canvas.getContext('2d')
  for(let dial=0;dial<3;dial++) {
    g.save()
    g.translate(192+384*dial,192)
    const ground=g.createRadialGradient(-28,49,12,0,0,189)
    ground.addColorStop(0,'#ffdb95')
    ground.addColorStop(.78,'#e0b071')
    ground.addColorStop(1,'#693924')
    g.fillStyle=ground
    g.beginPath()
    g.arc(0,0,187,0,TAU)
    g.fill()
    g.textAlign='center'
    g.textBaseline='middle'
    const n=[40,30,25][dial]
    for(let i=0;i<=n;i++) {
      const t=i/n, angle=dial?(.81*Math.PI)*(2*t-1):t*TAU
      const x=sin(angle),y=-cos(angle)
      g.strokeStyle=g.fillStyle=dial===2&&i>20?'#9b1614':'#372021'
      g.lineWidth=i%5?2.3:4.7
      const r=i%5?151:140
      g.beginPath()
      g.moveTo(x*r,y*r)
      g.lineTo(x*168,y*168)
      g.stroke()
      if(i%5)continue
      g.font=dial===0?'bold 37px Georgia':'bold 32px Georgia'
      const value=dial===0?['N','','E','','S','','W','','N'][i/5]:dial===1?String(i*10):String(i*4)
      g.fillText(value,x*103,y*103)
    }
    if(dial>0) {
      g.font='bold 21px Georgia'
      g.fillStyle='#372021'
      g.fillText(dial===1?'METRES':'HEAT',0,74)
      for(const s of [-1,1])for(let j=0;j<3;j++)
        g.fillRect(s*9,101+7*j,s*(30-6*j),3.5)
    }
    g.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

function makeDial(parent,mats,ink) {
  const panel=new THREE.Group()
  panel.position.set(.122,1.061,1.186)
  panel.rotation.x=-.929
  parent.add(panel)
  const dial=ink(0xffffff,{side:THREE.DoubleSide,map:makeScales(),alphaTest:.31})
  const d=new Draft({...mats,dial},'Aneroid • gilt case')
  d.block(0,-.124,0,.726,.088,.302,port,'wood',.032)
  d.block(0,-.042,0,.729,.023,.304,brass,'metal',.031)
  d.block(0,-.024,0,.719,.012,.294,navy,'wood',.031)
  const needles=[]
  for(const s of [-1,1])for(const z of [-1,1])
    d.ball(s*.319,-.011,z*.112,.009,.005,.009,gold,'metal',8)
  for(let i=0;i<3;i++) {
    const x=(1-i)*.223,r=i===1?.111:.076
    d.column(x,-.024,0,r+.018,.023,brass,'metal',r+.011,32)
    d.column(x,-.002,0,r+.007,.005,navy,'wood',r+.002,32)
    d.ring(x,.006,0,r+.004,.004,gold,'metal',32)
    d.face([[x+r,.005,-r],[x-r,.005,-r],[x-r,.005,r],[x+r,.005,r]],0xffffff,'dial',
      [[i/3,0],[(i+1)/3,0],[(i+1)/3,1],[i/3,1]])
    d.ball(x,.013,0,.009,.005,.009,brass,'metal',8)
    const n=new Draft(mats,'Westward • needle')
    n.face([[-.0042,.009,-.25*r],[.0042,.009,-.25*r],[0,.009,.89*r]],0x961d18,'glass')
    const mesh=n.finish(panel)
    mesh.position.x=x
    needles.push(mesh)
  }
  d.finish(panel)
  return (distance,altitude,heading,heat)=>{
    panel.visible=distance<20
    needles[0].rotation.y=heading+Math.PI
    needles[1].rotation.y=.81*Math.PI*(1-2*THREE.MathUtils.clamp(altitude/300,0,1))
    needles[2].rotation.y=.81*Math.PI*(1-2*heat)
  }
}

function flame(parent,clock,heat) {
  const geometry=new THREE.LatheGeometry([
    [0,0],[.17,.019],[.23,.24],[.27,.39],[.207,.65],[.176,.72],[.10,.91],[0,1]
  ].map(p=>new THREE.Vector2(...p)),14)
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{clock,heat},
    vertexShader:/* glsl */`
      uniform float clock;
      uniform float heat;
      varying vec2 v;
      void main(){
        vec3 p=position;
        float y=p.y;
        v=vec2(uv.x,y);
        p.xz*=.59+heat*.61+.09*sin(clock*16.+p.y*8.);
        p.xz+=y*y*vec2(.083*sin(clock*10.+y*5.),.064*sin(clock*6.+y*3.));
        p.y*=.38+3.04*heat+.086*sin(clock*24.5)+.064*sin(clock*14.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform float clock;
      varying vec2 v;
      void main(){
        float core=.76+.20*sin(v.x*18.85-v.y*12.+clock*11.);
        vec3 flame=mix(vec3(.18,.42,1.),vec3(1.3,.85,.21),smoothstep(.0,.21,v.y));
        flame=mix(flame,vec3(1.,.13,.009),smoothstep(.13,.78,v.y));
        gl_FragColor=vec4(flame,.89*core*(1.-smoothstep(.38,1.,v.y)));
      }
    `
  })
  const mesh=new THREE.Mesh(geometry,material)
  mesh.position.y=2.797
  mesh.name='Westward • sunburst'
  mesh.renderOrder=4
  mesh.frustumCulled=false
  parent.add(mesh)
}

export function createBalloon(scene,ink,atmosphere,lights,camera) {
  const root=new THREE.Group()
  root.name='Westward • basket deck'
  scene.add(root)
  const heat={value:.30}
  const basic={vertexColors:true,side:THREE.DoubleSide}
  const mats={
    wood:ink(0xffffff,{...basic,lit:.68,rim:.23}),
    cane:ink(0xffffff,{...basic,map:wicker(),lit:.81,rim:.14}),
    metal:ink(0xffffff,{...basic,lit:.83,rim:.28,metal:.39}),
    glass:ink(0xffffff,{...basic,emissive:1})
  }
  silk(root,atmosphere.clock,heat)
  const gate=makeCar(root,mats)
  const frame=new Draft(mats,'Westward • rigging')
  const braidwork=new Draft(mats,'Westward • rope')
  tackle(frame,braidwork)
  const ropes=braidwork.finish(root)
  const lamp=makeLamp(root,mats,frame)
  const pilotLamp=lamp.clone()
  lamp.scale.setScalar(.77)
  pilotLamp.position.set(-.93,2.265,-.56)
  pilotLamp.scale.setScalar(.79)
  root.add(pilotLamp)
  frame.finish(root)
  const dial=makeDial(root,mats,ink)
  flame(root,atmosphere.clock,heat)

  const burner={x:0,y:0,z:0,color:0xff8c41,radius:6.27,strength:.82}
  const wick={x:0,y:0,z:0,color:0xffb573,radius:2.31,strength:.93}
  const cabin={x:0,y:0,z:0,color:0xff6749,radius:2.12,strength:.95}
  lights.push(burner,wick,cabin)
  const lantern=atmosphere.glow(0,0,0,0xffb965,1.06,.19,'pendant')
  const pilotLight=atmosphere.glow(0,0,0,0xffa751,1.39,.227,'pendant')
  const ember=atmosphere.glow(0,0,0,0xff9938,4.42,.23)
  const throat=atmosphere.glow(0,0,0,0xff7138,8,.14)
  const pos=new THREE.Vector3()
  function locate(object,p) {
    object.x=p.x
    object.y=p.y
    object.z=p.z
  }
  let idle=true
  function getIdlePose(t=0) {
    return {x:art?-136+2*sin(t*.021):-118+4*sin(t*.021),
      y:(art?137:115.16)+1.34*sin(t*.105),
      z:art?7.73+3.6*sin(t*.032):5+11*sin(t*.032),
      yaw:Math.atan2(-cos(t*.014),sin(t*.014)),pitch:0,roll:0}
  }
  function setPose(x,y,z,yaw,pitch=0,roll=0,opening=0,burn=.3) {
    idle=false
    root.position.set(x,y,z)
    root.rotation.set(pitch,yaw,roll,'YXZ')
    gate.rotation.y=1.53*opening
    heat.value=THREE.MathUtils.clamp(burn,0,1)
  }
  function update(t) {
    if(idle) {
      const {x,y,z,yaw}=getIdlePose(t)
      root.position.set(x,y,z)
      root.rotation.set(0,yaw,0,'YXZ')
      gate.rotation.y=0
      heat.value=.232+.071*sin(t*2.18)+.317*(.5+.5*sin(t*.63))**7
    }
    const distance=camera.position.distanceTo(root.position)
    ropes.visible=distance<26
    dial(distance,root.position.y,root.rotation.y,heat.value)
    lamp.rotation.set(.042*sin(t*2.7)-root.rotation.x*.87,.15*sin(t*.33),.063*sin(t*2.4)-root.rotation.z*.9)
    lamp.updateWorldMatrix(true,false)
    pos.set(0,-.373,0).applyMatrix4(lamp.matrixWorld)
    locate(lantern,pos)
    locate(wick,pos)
    wick.strength=1.05+.07*sin(7.13*t)
    pilotLamp.rotation.copy(lamp.rotation)
    pilotLamp.rotation.z*=-1
    pilotLamp.updateWorldMatrix(false,false)
    pos.set(0,-.373,0).applyMatrix4(pilotLamp.matrixWorld)
    locate(pilotLight,pos)
    locate(cabin,pos)
    cabin.strength=.91+.08*sin(t*4.29)
    pos.set(0,2.85,0).applyMatrix4(root.matrixWorld)
    locate(burner,pos)
    burner.strength=.233+heat.value*(1.47+.107*sin(t*13.7))
    pos.set(0,3.03+.72*heat.value,0).applyMatrix4(root.matrixWorld)
    locate(ember,pos)
    ember.opacity=.126+.271*heat.value
    pos.set(0,5.27,0).applyMatrix4(root.matrixWorld)
    locate(throat,pos)
    throat.opacity=.034+.223*heat.value
  }
  update(0)
  return {root,update,setPose,getIdlePose,get idle(){return idle},release(){idle=true}}
}
