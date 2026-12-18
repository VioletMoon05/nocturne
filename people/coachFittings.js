import * as THREE from 'three'
import { capture } from './coachParts.js'
import { Form, TAU, sin, cos } from './form.js'
import { disc, lettering, stripe } from './coachTrim.js'

const dark=0x0c1019, bead=0x1e2128, tyre=0x131720, wire=0x738398
const silver=0x9baab6, lip=0xc5c2af, brass=0xbd8446, shadow=0x354557

// The projected spoke, the shot and the rotating metal share a single
// wheel transform. The front axle also turns into the approaching bend.
export function rollingMount(car,side,z,height,frame,axle,spin) {
  const turn=z>0?car.turn||0:0
  spin.makeRotationX((car.roll||0)*side)
  axle.makeRotationY((side<0?Math.PI:0)+turn).multiply(spin)
  return axle.setPosition(side*.811,height,z).premultiply(frame)
}

// The hub points out along X. The axle takes care of mirroring and steering.
// The tread stays on the existing .413 m rolling circle.
export function roadWheel() {
  const f=new Form()
  function turn(n,rows) {
    f.grid(n,rows.length-1,(a,j)=>{
      const [x,r]=rows[j]
      return [x,r*cos(a),r*sin(a)]
    },(a,j)=>rows[j][2])
  }
  turn(44,[
    [-.105,.004,dark],[-.119,.301,dark],[-.107,.367,tyre],[-.081,.4,tyre],[-.063,.409,bead],
    [-.031,.412,tyre],[.031,.413,tyre],[.067,.408,bead],[.085,.4,tyre],
    [.103,.384,bead],[.115,.365,tyre],[.121,.348,bead],[.124,.344,dark],
    [.124,.339,tyre],[.126,.334,bead],[.125,.328,dark],
    [.126,.324,0x564f47],[.129,.321,0xb1a38e],[.132,.297,0xbfb69e],
    [.133,.269,0xb7aa94],[.131,.265,0x6f6558],[.129,.264,dark],
    [.129,.259,tyre],[.132,.252,bead],[.131,.247,dark],[.128,.239,tyre],[.123,.229,dark]
  ])
  // Rolled rim, inset well and the dark brake drum behind the lacing.
  turn(40,[
    [.114,.235,dark],[.133,.233,shadow],[.14,.228,wire],[.141,.223,lip],[.136,.219,silver],
    [.131,.217,shadow],[.131,.211,0x1a2637],[.133,.208,brass],[.13,.205,wire],
    [.114,.199,shadow],[.081,.196,dark],[.06,.187,0x091120],[.055,.053,dark]
  ])
  for(let i=0;i<18;i++) {
    const a=i*TAU/18
    for(const s of [-1,1]) {
      const point=(r,t,x)=>[x,r*cos(a+t),r*sin(a+t)]
      const p=point(.084,-.288*s,s>0?.125:.105)
      const q=point(.201,.145*s,s>0?.106:.093)
      f.sweep([p,q],.0038,s>0?wire:0x485363,4,false)
      f.sweep([point(.182,.113*s,s>0?.112:.097),q],.0059,s>0?0x798695:shadow,4,false)
    }
  }
  turn(36,[
    [.055,.071,dark],[.108,.103,shadow],[.129,.107,dark],[.138,.109,0x28394d],
    [.142,.106,silver],[.144,.101,lip],[.144,.097,shadow],[.15,.095,wire],
    [.169,.086,silver],[.184,.065,silver],[.187,.058,wire],[.186,.054,shadow],
    [.189,.05,lip],[.193,.046,brass],[.192,.043,dark],[.193,.004,0x162539]
  ])
  const face=x=>(u,v)=>[x,v,-u]
  for(const s of [-1,1]) {
    stripe(f,face(.194),[[0,.026],[s*.016,.003],[0,-.024]],.0047,brass)
    for(let j=0;j<3;j++)stripe(f,face(.194),[[s*.013,.011-j*.007],[s*(.037-j*.006),.014-j*.008]],.0035,lip)
  }
  disc(f,face(.196),0,0,.006,.009,lip,8)
  // Fine rubber capitals follow the shoulder, clear of the ivory insert.
  const arc=t=>(u,v)=>{
    const r=.356+v,a=t-u/.356
    return [.1195-v*.402,r*cos(a),r*sin(a)]
  }
  lettering(f,arc(0),'AVALON',0,0,.227,.020,.0042,0x474747)
  lettering(f,arc(Math.PI),'SILENT PLY',0,0,.308,.019,.0035,0x454749)
  for(const s of [-1,1]) {
    const stamp=arc(s*Math.PI*.5)
    for(let i=-1;i<=1;i++)
      stripe(f,stamp,[[-.02,.001],[0,.008],[.02,.001],[0,-.008],[-.02,.001]].map(([x,y])=>[x+.054*i,y]),.003,0x363941)
  }
  f.sweep([[.123,-.207,0],[.139,-.18,0]],.0056,dark,6)
  f.sweep([[.137,-.184,0],[.141,-.175,0]],.0061,brass,6)
  const g=f.surface()
  return g.setAttribute('nOriginal',g.attributes.position)
}

// Narrow ridges finish the front faces of the radiator vanes and return
// around each side of the bumper. The dark relief breaks up broad sky bars.
function brightwork(f,parts) {
  const grille=capture(f,parts,'grille')
  const front=(x,y)=>2.364-Math.abs(x)*.138-(y-.44)*.058
  for(let i=-11;i<=11;i++) {
    const x=i*.244/11,u=(i/11)**2,w=i?.0051:.0126
    const rows=[.351+.048*u,.379+.048*u,.539,.629,.72,.833,.992-.094*u,1.017-.094*u]
    f.grid(3,rows.length-1,(a,j,k)=>{
      const y=rows[j]
      return [x+w*[-1,-.28,.19,1][k],y,front(x,y)+[-.005,.0015,.001,-.005][k]]
    },(a,j,k)=>!j||j===rows.length-1?shadow:k===1?(i?silver:lip):k===2?wire:0x202c39,false)
  }
  const shield=z=>(u,v)=>[u,.931+v,front(u,.931+v)+z]
  const edge=[[.034,.052,.01,shadow],[.035,.053,.019,wire],
    [.033,.049,.032,brass],[.03,.046,.036,lip],[.026,.042,.037,dark]]
  f.grid(20,edge.length-1,(a,j)=>shield(edge[j][2])(-edge[j][0]*sin(a),edge[j][1]*cos(a)),(a,j)=>edge[j][3])
  disc(f,shield(.037),0,0,.026,.042,dark,20)
  for(const s of [-1,1]) {
    stripe(f,shield(.039),[[0,.026],[s*.012,0],[0,-.026]],.005,brass)
    for(let i=0;i<2;i++)stripe(f,shield(.039),[[s*.007,.011-i*.009],[s*.022,.016-i*.011]],.0035,lip)
  }
  grille()
  const path=[[-.91,.388,.132],[-.893,.372,.091],[-.584,.336,.032],[-.256,.338,0],
    [.256,.338,0],[.584,.336,.032],[.893,.372,.091],[.91,.388,.132]]
  for(const d of [-1,1]) {
    const end=d>0?2.461:-2.512
    const bar=capture(f,parts,'bar',d)
    f.grid(3,path.length-1,(a,j,k)=>{
      const [x,y,z]=path[j]
      return [x,y+[-.011,-.007,.004,.008][k],end+d*([.027,.032,.032,.027][k]-z)]
    },(a,j,k)=>k===3?wire:k===0?shadow:0x101927,false)
    bar()
    for(const s of [-1,1]) {
      const guard=capture(f,parts,'guard',s*(d>0?1:2))
      const x=.532*s
      const rest=[[.243,.018,.024],[.268,.027,.031],[.34,.037,.054],[.443,.026,.026],[.473,.019,.014]]
      f.grid(4,4,(a,j,k)=>{
        const [y,w,z]=rest[j]
        return [x+(k-2)*.5*w,y,end+d*(z+[-.016,-.002,.004,-.002,-.016][k])]
      },(a,j,k)=>k===2?silver:k===0||k===4?shadow:wire,false)
      f.oval(x,.34,end+d*.056,.011,.011,.007,lip,8,4)
      guard()
    }
  }
}

// The lamp bezels seat over the touring-distance housings. Their original
// glass stays inside so a switch to the lighter model never opens a hole.
export function lamps() {
  const f=new Form(),parts=[]
  brightwork(f,parts)
  for(const s of [-1,1]) {
    function turn(n,rows,x,y,k=1) {
      const d=rows[0][0]>0?1:-1
      f.grid(n,rows.length-1,(a,j)=>[s*x-d*rows[j][1]*sin(a),y+k*rows[j][1]*cos(a),rows[j][0]],(a,j)=>rows[j][2])
    }
    const lamp=capture(f,parts,'head',s)
    turn(32,[
      [2.137,.135,dark],[2.144,.138,shadow],[2.15,.138,wire],[2.153,.137,dark],[2.16,.141,wire],
      [2.19,.14,silver],[2.204,.138,silver],[2.216,.132,lip],[2.22,.129,wire],
      [2.219,.126,shadow],[2.222,.124,silver],[2.224,.12,lip],[2.224,.116,dark],
      [2.226,.113,0x5c635e],[2.23,.11,0x918d84],[2.242,.084,0xabaa9d],
      [2.25,.052,0xbfb698],[2.254,.00001,0xdbc587]
    ],.563,.849)
    for(const a of [0,TAU/3,-TAU/3]) {
      const x=s*.563+.127*sin(a),y=.849+.127*cos(a)
      f.oval(x,y,2.222,.005,.005,.003,wire,6,3)
      f.stroke([[x-.003,y-.001,2.225],[x+.003,y+.001,2.225]],.0008,dark,3)
    }
    lamp()
    turn(18,[
      [2.221,.064,shadow],[2.273,.068,silver],[2.285,.066,lip],[2.292,.061,shadow],
      [2.295,.057,silver],[2.295,.053,dark],[2.298,.05,0x9a4b1a],[2.306,.03,0xe9a44e],[2.308,.00001,0xfac573]
    ],.369,.531)
    const tail=capture(f,parts,'tail',s)
    turn(20,[
      [-2.271,.099,wire],[-2.322,.097,silver],[-2.338,.088,lip],[-2.342,.082,shadow],
      [-2.345,.08,silver],[-2.347,.076,dark],[-2.35,.074,0x5c0b14],[-2.366,.056,0xae141a],[-2.374,.00001,0xf13022]
    ],.709,.638,.592)
    tail()
  }
  const g=f.surface(),pos=g.attributes.position
  // The projection follows each bulb even when a wing is crushed. Store
  // the apex of the moulded glass, not the surrounding bright nickel rim.
  const seats=[]
  for(const z of [2.254,-2.374])for(const sign of [-1,1]) {
    const x=sign*(z>0?.563:.709),y=z>0?.849:.638
    let id=0,best=1e6
    for(let i=0;i<pos.count;i++){
      const d=(pos.getX(i)-x)**2+(pos.getY(i)-y)**2+(pos.getZ(i)-z)**2
      if(d<best){best=d;id=i}
    }
    seats.push(id)
  }
  g.userData.lenses=seats
  g.userData.parts=parts
  // BufferGeometry.clone separates the undamaged coordinates before the
  // first dent. Healthy cars and all four tyres share their position VBO.
  return g.setAttribute('nOriginal',pos)
}

const relief=/* glsl */ `
  varying vec3 localPart;
  varying vec3 localSight;
  varying float glassShift;
  uniform float ignition;
  // Warm shopfronts reflect low in the hub. The sky sits on the opposite
  // side of the dark horizon. Keep the narrow strips smooth at street scale.
  vec3 nickel(vec3 r) {
    float dy=min(.4,fwidth(r.y));
    float horizon=1.-smoothstep(.009,.041+dy,abs(r.y-.072));
    float band=1.-smoothstep(.025,.152+dy,abs(r.y-.31));
    float sky=smoothstep(.23,.97,r.y);
    float shop=1.-smoothstep(.054,.35+dy,abs(r.y+.17));
    float row=(r.x-.324*r.z)*14.3;
    float pane=(1.-smoothstep(.16,.43,abs(fract(row)-.5)))*(1.-smoothstep(.25,.84,fwidth(row)));
    return vec3(.013,.022,.043)+vec3(.221,.31,.511)*sky
      +vec3(.936,1.132,1.308)*horizon+vec3(.454,.574,.825)*band
      +vec3(.334,.122,.059)*shop*(.73+.96*pane);
  }
  vec3 glassOptics(vec2 p,vec3 sight,float role,vec3 shine,float broken) {
    float r=length(p),edge=max(.0,1.-r*r);
    float aux=step(.5,role),red=step(1.5,role);
    float dx=fwidth(p.x),dy=fwidth(p.y);
    // Three banks of fluted glass refract the image of a deeper parabolic
    // silver reflector. Ease fine grooves away as they fall below one pixel.
    float wave=p.x*(10.-4.*aux+3.*step(.31,abs(p.y)))+.26*step(.31,p.y);
    float sharp=1.-smoothstep(.22,.75,fwidth(wave));
    vec2 rib=vec2(cos(wave*6.283185),sin(wave*6.283185))*sharp;
    float stepLine=1.-smoothstep(.004,.012+dy,abs(abs(p.y)-.31));
    float ring=1.-smoothstep(.006,.026+dx,abs(r-.882));
    float lip=1.-smoothstep(.008,.037+dx,abs(r-.956));
    float pane=1.-smoothstep(.06,.143,dy);
    float flank=smoothstep(.57,.81,abs(p.x));
    float flake=.39+.61*smoothstep(.033,.337,abs(p.y));
    vec2 q=p+.362*sight.xy*edge;
    q.x+=.081*rib.y*flake;
    q.y+=.042*rib.x*flake+.062*(step(.31,abs(p.y))-.5);
    vec3 n=normalize(vec3(-q*1.13,1.));
    vec3 beam=reflect(-vec3(sight.xy,abs(sight.z)),n);
    float floorRay=1.-smoothstep(.052,.44,abs(beam.y+.22));
    float windowRay=1.-smoothstep(.036,.156,abs(beam.y-.176));
    float sky=smoothstep(.11,.844,beam.y);
    float wire=1.-smoothstep(.017,.064+dx,abs(beam.y+.049));
    float ray=1.-smoothstep(.031,.37,abs(.81*beam.y-.36*beam.x-.29));
    float stem=1.-smoothstep(.011,.038+dx,abs(q.x));
    float bulb=1.-smoothstep(.047,.209,length(q));
    vec3 silver=vec3(.027,.035,.048)+vec3(.235,.31,.428)*sky;
    silver+=vec3(.264,.149,.073)*floorRay+vec3(.44,.382,.227)*windowRay;
    silver+=vec3(.519,.513,.427)*wire+vec3(.176,.207,.294)*ray;
    silver*=.95+.325*rib.x-.195*flank;
    silver*=1.-.57*stepLine*pane;
    silver*=1.-.68*stem*step(q.y,0.)*smoothstep(-.377,-.215,q.y)*pane;
    silver=mix(silver,vec3(.763,.446,.172),bulb);
    silver*=1.-.62*smoothstep(.78,.932,r);
    silver+=vec3(.091,.154,.224)*ring+vec3(.119,.101,.073)*lip;
    silver+=vec3(.208,.181,.136)*smoothstep(.53,.93,rib.x)*flake;
    float shattered=max(broken,smoothstep(.117,.164,glassShift));
    float power=step(.5,ignition)*(1.-shattered);
    vec3 light=vec3(1.,.566,.182)*(1.09+1.76*bulb+.315*rib.x);
    silver+=light*power*(1.-.48*smoothstep(.73,.917,r));
    vec3 tint=mix(vec3(1.),vec3(1.367,.336,.031),aux);
    tint=mix(tint,vec3(.742,.017,.031),red);
    silver*=tint;
    silver+=red*step(1.5,ignition)*(1.-shattered)*vec3(2.42,.065,.009);
    // Fine star fractures interrupt the prismatic ribs after a hard hit.
    if(shattered>.003) {
      vec2 v=p-vec2(.22*sign(localPart.x),.087);
      float a=atan(v.y,v.x+.00001);
      float spoke=abs(sin(4.5*a+.387*sin(3.*a)+.423*sin(21.*r+4.*a)));
      float split=1.-smoothstep(.032,.19,spoke*length(v));
      float edgeRadius=.543+.157*cos(5.*a+.6)+.085*sin(11.*a)+.086*sin(23.*a);
      float torn=smoothstep(.849,.891,shattered)*(1.-smoothstep(edgeRadius,edgeRadius+.042,r));
      float cut=1.-smoothstep(.003,.028+dx,abs(edgeRadius-r));
      vec3 cracked=silver*(.144+.813*split)+vec3(.141,.179,.225)*split;
      silver=mix(silver,cracked,shattered);
      silver=mix(silver,vec3(.005,.007,.011)+shine*.052,torn);
      silver+=vec3(.307,.414,.52)*cut*shattered;
    }
    return silver+shine*(.062+.025*rib.x+.067*ring);
  }
  vec3 fittings(vec3 paint,vec3 dye,vec3 n,vec3 v,float height) {
    vec3 p=localPart;
    vec3 ray=reflect(-v,n);
    vec3 shine=nickel(ray);
    vec3 result=paint;
    if(abs(p.z)>.5) {
      if(abs(p.x)<.294||p.y<.47||abs(p.z)>2.41) {
        float weight=smoothstep(.018,.182,dye.g);
        float bronze=smoothstep(.02,.174,dye.r-dye.b);
        vec3 tint=mix(vec3(1.),vec3(1.62,1.07,.525),bronze);
        result=.64*paint+weight*shine*tint*.573;
      } else {
        bool tail=p.z<0.;
        bool town=p.y<.641&&!tail;
        vec2 center=tail?vec2(.709,.638):town?vec2(.369,.531):vec2(.563,.849);
        vec2 uv=(p.xy-center*vec2(sign(p.x),1.))/(tail?vec2(.074,.0438):town?vec2(.051):vec2(.112));
        if(length(uv)<1.01)result=glassOptics(uv,normalize(localSight),tail?2.:town?1.:0.,shine,1.-smoothstep(.001,.011,dye.r));
        else result=.42*paint+shine*smoothstep(.025,.174,dye.g)*.73;
      }
    } else {
      float r=length(p.yz);
      float seat=smoothstep(.013,.217,height)*(1.-.57*smoothstep(.469,.85,height));
      if(r<.233) {
        float metal=smoothstep(.023,.162,dye.g);
        vec3 tint=mix(vec3(1.),vec3(1.25,.717,.315),smoothstep(.06,.189,dye.r-dye.b));
        float rim=smoothstep(.089,.145,p.x);
        float fine=1.-smoothstep(1.63,6.32,length(localSight));
        float spokes=smoothstep(.105,.111,r)*(1.-smoothstep(.193,.201,r));
        float gleam=(.154+.664*rim)*(1.-spokes*(.57-.241*fine));
        result=(.51*paint+metal*shine*tint*gleam)*(.35+.65*seat);
      } else {
        float shoulder=smoothstep(.372,.405,r);
        float angle=atan(p.z,p.y);
        float crosscut=(angle*(72./6.283185)+abs(p.x)*6.);
        float lines=abs(fract(crosscut)-.5);
        float aa=fwidth(crosscut);
        float cut=(1.-smoothstep(.032,.091+aa*.48,lines))*(1.-smoothstep(.31,.86,aa));
        float dx=fwidth(p.x);
        float grooves=abs(fract((p.x+.14)*28.571)-.5);
        float tread=(1.-smoothstep(.056,.093+19.*dx,grooves))*(1.-smoothstep(.01,.043,dx));
        float track=smoothstep(.371,.394,r)*cut*(.34+.66*smoothstep(.039,.068,abs(p.x)));
        float groovesMask=max(track,tread*smoothstep(.404,.41,r));
        float rim=1.-abs(dot(v,n));
        float edge=pow(clamp(rim,0.,1.),3.);
        float coat=.012+.094*edge;
        float rubber=smoothstep(.322,.339,r);
        vec3 base=paint*(.55+.37*seat)+shine*mix(.026,coat,rubber);
        float ivory=smoothstep(.264,.27,r)*(1.-smoothstep(.319,.325,r))*step(.114,p.x);
        float bead=abs(abs(r-.294)-.021);
        float line=1.-smoothstep(.00054,.00166+fwidth(r),bead);
        float hot=smoothstep(.2,.55,n.y);
        base=mix(base,dye*(.54+.178*hot)+.008*shine,ivory*.57);
        base*=1.-.157*line*ivory;
        base+=vec3(.005,.007,.011)*shoulder*(.52+edge);
        base*=1.-.845*groovesMask;
        result=base*(.27+.73*seat);
      }
    }
    return result;
  }
`

// A single opaque program is shared by all four spinning wheels, the two
// pairs of front lamps and both brake lenses. No extra reflection pass.
export function fittingFinish(ink,mode) {
  const mat=ink(0xffffff,{name:'Coach fittings '+mode,lit:.91,rim:.07,metal:.042,vertexColors:true,side:THREE.DoubleSide})
  if(mat.userData.fittings)return mat
  mat.userData.fittings=true
  const setup=mat.onBeforeCompile
  mat.customProgramCacheKey=()=> 'nocturne:coach-fittings'
  mat.onBeforeCompile=shader=>{
    setup(shader)
    shader.uniforms.ignition={value:mode}
    shader.vertexShader='attribute vec3 nOriginal; varying vec3 localPart,localSight; varying float glassShift;\n'+shader.vertexShader.replace('#include <project_vertex>',/* glsl */ `
      #include <project_vertex>
      localPart=nOriginal;
      glassShift=distance(position,nOriginal);
      #ifdef USE_INSTANCING
        // Every traffic lamp has its own viewing angle. The wheel
        // instances include the steering and axle turns as well.
        mat4 mount=modelMatrix*instanceMatrix;
        localSight=(cameraPosition-mount[3].xyz)*mat3(mount)-position;
      #else
        localSight=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-position;
      #endif
    `)
    shader.fragmentShader=relief+shader.fragmentShader.replace('#include <opaque_fragment>',/* glsl */ `
      vec3 surface=normalize(nFace)*(gl_FrontFacing?1.:-1.);
      outgoingLight=fittings(outgoingLight,diffuseColor.rgb,surface,normalize(cameraPosition-nWorld),nWorld.y);
      #include <opaque_fragment>
    `)
  }
  return mat
}
