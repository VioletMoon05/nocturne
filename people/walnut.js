import { foldingTop } from './foldingTop.js'
import { mirrors, reflectors, lookingGlass, MIRROR } from './lookingGlass.js'
import * as THREE from 'three'
import { Form, TAU, abs, clamp, cos, max, sin, tint } from './form.js'
import { stripe, disc, lettering } from './coachTrim.js'
import { Channel } from '../city/packed.js'
import { instrumentPrint, sweep } from './instrumentPrint.js'
import { instruments } from './instrumentCase.js'
import { spindle } from './instrumentMounts.js'
import { carriage, finishes } from './coachCabinet.js'
import { coachWheel } from './coachWheel.js'

const ebony=0x110e15,nickel=0x919499,pewter=0x454f5d
const brass=0xb8894e,ivory=0xfce4ac,black=0x0c131b,scarlet=0xed4f1a
const signs=[-1,1]

// All the fittings share one material. Two coordinates follow the surface
// and a third selects the finish. A transfer uses the printer's coordinates
// instead of the position on the wood, even on an inclined instrument.
// -2 and -1 follow the wrist for studs and leather. 0–3 are cloth, wood,
// plating and enamel. 4–6 are scales, ivory and red lacquer. 7–9 are the
// mirrors. 10–14 are print, padding, lamps, bone and hard rubber.
class Cabinet extends Form {
  constructor() {
    super()
    this.indexes=new Channel()
    this.atlas(0)
  }
  atlas(kind,x=0,y=0,r=1) {
    this.zone=kind
    this.cx=x
    this.cy=y
    this.rad=1/r
    return this
  }
  vertex(p,c) {
    this.indexes.triple((p[0]-this.cx)*this.rad,(p[1]-this.cy)*this.rad,this.zone)
    return super.vertex(p,c)
  }
  decal(kind,points,paint=0xffffff) {
    const first=this.points.length/3
    for(const [p,u,v] of points) {
      this.indexes.triple(u,v,kind)
      const i=super.vertex(p,paint)
      if(i>=first+2)this.triangles.push(first,i-1,i)
    }
  }
  surface() {
    const g=super.surface()
    g.setAttribute('cabinet',this.indexes.attribute(3))
    return g
  }
}

function* dashboard(variant) {
  const f=new Cabinet()
  carriage(f,variant)
  yield
  lap(f)
  const update=instruments(f,variant,finishes[variant].edge)
  yield
  const panel=mirrors(f,variant)
  yield
  return {panel,update,rim:wheel(variant)}
}

function wheel(variant) {
  const f=new Cabinet()
  if(variant!==1)return coachWheel(f,variant,finishes[variant],true)
  // The Marlowe has its own brass-jointed hard rubber wheel.
  const {edge,rim,boss}=finishes[variant]
  const ring=(r,z,n=72)=>Array.from({length:n+1},(_,i)=>[r*sin(TAU*i/n),r*cos(TAU*i/n),z])
  f.atlas(14).grid(72,12,(a,j)=>{
    const t=TAU*j/12,r=.207+.0145*sin(t)
    return [r*sin(a),r*cos(a),.0145*cos(t)]
  },rim)
  for(const [b,width,c] of [[-1.85,.141,edge],[2.35,.1,pewter]]){
    f.atlas(2).grid(72,2,(a,j)=>{
      const t=b+width*(j-1),h=j===1?.0159:.0142,r=.207+h*sin(t)
      return [r*sin(a),r*cos(a),h*cos(t)]
    },c)
  }
  // Raised cuffs cover each join in the rim.
  for(let i=0;i<8;i++) {
    const a=TAU*(i+.5)/8
    const join=(da,r)=>[.207*sin(a+da),.207*cos(a+da),0,r]
    f.sweep([join(-.021,.0143),join(-.015,.0164),join(.015,.0164),join(.021,.0143)],.015,edge,8,false,[0,0,1])
  }
  for(const a of [Math.PI,1.296,-1.296]) {
    const at=(r,u=0,z=0)=>[r*sin(a)+u*cos(a),r*cos(a)-u*sin(a),z]
    const profile=[[.042,.006,.03],[.061,-.003,.028],[.098,-.001,.021],[.167,.003,.015],[.199,.006,.021]]
    f.atlas(14).grid(10,4,(t,j)=>{
      const [r,z,w]=profile[j]
      return at(r,sin(t)*w,z+.006*cos(t))
    },rim,true,true)
    for(const s of signs)f.atlas(2).sweep(profile.map(([r,z,w])=>at(r,.708*w*s,z-.004)),.0024,nickel,6,false)
    f.sweep(profile.map(([r,z])=>at(r,0,z-.006)),.0031,edge,6,false)
    for(const r of [.062,.176,.186])f.sweep([at(r,-.014,-.006),at(r,.014,-.006)],.00264,r===.176?edge:pewter,6)
    for(const s of signs)f.sweep([at(.182,s*.014),at(.196,s*.014)],.005,pewter,7)
  }
  const rows=[[.036,.023,pewter],[.054,.01,pewter],[.061,-.004,nickel],[.06,-.013,edge],
    [.057,-.016,pewter],[.055,-.019,ebony],[.054,-.025,nickel],[.05,-.033,nickel],
    [.046,-.037,edge],[.042,-.038,edge],[.041,-.036,ebony],[.037,-.04,ebony]]
  f.grid(48,rows.length-1,(a,j)=>[rows[j][0]*sin(a),rows[j][0]*cos(a),rows[j][1]],(a,j)=>rows[j][2])
  f.atlas(3,0,0,.038).grid(48,4,(a,j)=>{
    const r=.038*(1-j*.249)
    return [r*sin(a),r*cos(a),-.046+.006*(r/.038)**2]
  },boss)
  const at=d=>(x,y)=>[-x,y,-.0465+.0056*(x*x+y*y)/.001444-d]
  f.atlas(2)
  for(const s of signs) {
    for(let j=0;j<3;j++)stripe(f,at(.001),[[s*.017,.008-j*.006],[s*(.034-j*.004),.012-j*.007]],.0023,edge)
  }
  f.sweep(ring(.021,-.0467,36),.00159,edge,6,false,[0,0,1])
  disc(f,(u,v)=>[-u,v,-.0473],0,0,.0196,.0196,black,32)
  lettering(f,at(.0023),'M',0,0,.021,.021,.0031,ivory)
  return f.surface()
}

// Tangent X follows the fingers. Y is radially outward and -Z faces the
// driver. Cut the thumb separately against the inside of the wooden rim.
function glove(s) {
  const f=new Cabinet()
  const hide=0x46251e,welt=0x251618,piping=0x945735
  const leather=(a,j)=>tint(hide,0xac6e45,.176*max(0,cos(a+.6))**4+.018*j)
  const sections=[[0,.014,-.118,.033,.023],[.001,.014,-.092,.033,.024],
    [.004,.016,-.073,.037,.027],[.003,.019,-.053,.042,.028],[0,.021,-.033,.047,.022],
    [0,.022,-.018,.043,.017],[0,.022,-.007,.041,.011]]
  f.grid(18,sections.length-1,(a,j)=>{
    const [x,y,z,w,h]=sections[j]
    return [s*x-w*sin(a),y+h*cos(a),z]
  },leather,true,true)
  for(let i=0;i<4;i++) {
    const x=s*(i-1.5)*.0229
    const reach=[.023,.028,.025,.018][i]
    const hand=[[x+s*.007,.018,-.041,.010],[x,.031,-.026,.0122],
      [x,.035,-.012,.0129],[x,.027,.011,.012],[x,.016,reach,.0115],
      [x,-.001,reach,.01],[x,-.012,reach-.006,.0092],[x,-.013,.007,.0071]]
    f.sweep(hand,.011,leather,9,true)
    f.stroke([[x,.043,-.024],[x,.048,-.012],[x,.039,.011]],.00093,piping,4)
  }
  f.sweep([[-s*.013,.004,-.062,.017],[-s*.024,-.002,-.046,.018],[-s*.033,-.014,-.032,.016],
    [-s*.042,-.019,-.017,.015],[-s*.049,-.017,-.004,.012],[-s*.054,-.013,.007,.011],
    [-s*.053,-.006,.016,.008]],.014,leather,12,true)
  f.stroke([[-s*.016,-.012,-.061],[-s*.024,-.02,-.046],[-s*.035,-.028,-.032],[-s*.044,-.033,-.017],
    [-s*.05,-.028,-.004],[-s*.056,-.022,.005]],.00102,piping,5)
  // A softer gusset at the web of the thumb and two compressed folds
  // across its joint, lying just clear of the wood under the leather.
  f.sweep([[-s*.024,.01,-.046,.014],[-s*.036,.001,-.03,.015],
    [-s*.044,.002,-.016,.012],[-s*.049,.002,-.004,.009]],.012,hide,9)
  for(const t of [0,.005]){
    const x=-s*(.043+t*.4)
    f.stroke([[x-s*.013,-.017,-.018+t],[x-s*.01,-.026,-.016+t],
      [x,-.033,-.017+t]],.00069,welt,4)
  }
  // Follow actual seam vertices so the stitching stays planted through
  // every bend of the wrist, including the view from the passenger seat.
  function seam(i,lift=0){
    const a=TAU*i/18
    return sections.slice(1,5).map(([x,y,z,w,h])=>[s*x-(w+lift)*sin(a),y+(h+lift)*cos(a),z])
  }
  for(const i of [-1,0,1]) {
    f.stroke(seam(i),.00152,welt,5)
    f.stroke(seam(i,.0011),.00079,piping,4)
  }
  f.sweep([[0,.014,-.118,.033,.024],[0,.014,-.115,.036,.026],
    [0,.014,-.094,.036,.026],[0,.014,-.091,.034,.024]],.033,welt,18)
  for(const i of [3,6])f.stroke(seam(s*i),.00108,piping,5)
  // Each stitch follows a measured seam on a section of the glove.
  // The holes are shallow round punch marks down the visible side panel.
  for(const i of [3,6]) {
    const line=seam(s*i,.001)
    for(let j=0;j<line.length-1;j++)for(let k=0;k<3;k++) {
      const pt=t=>line[j].map((v,n)=>v+(line[j+1][n]-v)*(k+t)/3)
      f.stroke([pt(.12),pt(.65)],.00062,0xd1975a,4)
    }
  }
  for(const [x,y,z,w,h] of sections.slice(1,5)) {
    const local=(a,b)=>[s*(x-.991*w),y+h*a,z+b]
    for(const side of signs) {
      const at=(u,v)=>local(side*.182+u/h,v)
      disc(f,at,0,0,.00175,.00245,0x170f10,7)
      stripe(f,at,[[-.00168,0],[-.00126,.00168],[0,.00241],[.0013,.00154]],.00053,0xad7545)
    }
  }
  for(const j of [-.113,-.096]) {
    const band=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/9
      return [-s*.036*sin(a),.014+.026*cos(a),j]
    })
    f.sweep(band,.00083,piping,4,false,[0,0,1])
  }
  f.atlas(-2).oval(-s*.036,.014,-.104,.0021,.0065,.0065,brass,12,5)
  f.oval(-s*.037,.014,-.104,.0017,.0042,.0042,pewter,10,3)
  f.oval(-s*.039,.014,-.104,.0008,.002,.002,ivory,8,3)
  const geometry=f.surface()
  const {position,cabinet}=geometry.attributes
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),y=.207+position.getY(i),z=position.getZ(i)
    const radius=Math.hypot(x,y)
    const d=Math.hypot(radius-.207,z)
    // Let only the leather's inner lining compress against the wooden rim.
    if(d<.01368){
      const press=.01368/max(.00001,d)
      const k=(.207+(radius-.207)*press)/radius
      position.setXYZ(i,x*k,y*k-.207,z*press)
    }
    const w=clamp((-z-.015)/.063)
    cabinet.setXYZ(i,s,w*w*(3-2*w),cabinet.getZ(i)<-1.5?-2:-1)
  }
  geometry.computeVertexNormals()
  geometry.boundingSphere.center.set(0,0,0)
  geometry.boundingSphere.radius=.168
  return geometry
}

function cuff() {
  const f=new Cabinet()
  const rows=[[0,.066,.069],[.36,.061,.063],[.554,.057,.06],[.612,.059,.062],[.711,.052,.054],[.747,.056,.057],
    [.8,.05,.052],[.878,.046,.048],[.898,.047,.048],[.912,.044,.044]]
  f.loft(rows,(a,j)=>tint(0x0a101d,0x626483,.091+.117*sin(6*a+j*.43)+.046*cos(a*3-j*.63)),20,
    (p,a,j)=>{if(j>1&&j<7)p[1]+=.014*sin(j*2.01+a*2)})
  f.loft([[.904,.043,.043],[.924,.041,.042],[.946,.038,.039]],0x988b88,18)
  f.loft([[.932,.041,.041],[.936,.04,.041]],0x524858,18,null,false)
  f.loft([[.938,.035,.036],[.981,.032,.033],[1.013,.031,.03]],0x36211c,16)
  f.loft([[.874,.047,.05],[.884,.047,.049]],0x272f49,18,null,false)
  // The upper sleeve folds turn under the smaller worked buttonholes.
  f.atlas(2)
  for(const [y,z] of [[.843,-.049],[.809,-.051],[.774,-.055]]) {
    f.grid(9,3,(a,j)=>{
      const w=j<2?.006:j===2?.0049:.0001
      return [w*sin(a),y+2*w*cos(a),z-(j===3?.004:.0026*j)]
    },(a,j)=>j<2?0x121821:j===2?brass:pewter)
  }
  return f.surface()
}

// Folded trousers on the bench. The flexed knees leave a clear channel
// for the stationary column and the entire swept lower arc of the wheel.
function lap(f) {
  const navy=0x131a2b,trim=0x30354a
  const rows=[[-.197,.082,.745,.088,.085],[-.115,.092,.753,.094,.092],[-.044,.099,.748,.094,.084],
    [.036,.11,.74,.091,.087],[.093,.121,.746,.089,.077],[.15,.128,.744,.084,.083],
    [.224,.136,.748,.079,.076],[.276,.14,.754,.077,.071],[.309,.141,.751,.073,.068],
    [.329,.14,.748,.064,.061],[.352,.14,.73,.054,.059],[.366,.14,.71,.039,.051]]
  f.atlas(0)
  for(const s of signs) {
    const fold=(a,j)=>{
      const [z,x,y,w,h]=rows[j]
      const k=clamp((j-1)*.4)*clamp((10-j)*.5)
      const ridge=.008*k*max(0,cos(a+.21))**48
      const pleat=.004*k*cos(5*a+j*.83)
      return [.329+s*(x+(w+pleat)*sin(a)),y+ridge+(h+pleat)*cos(a),z+.013*k*sin(2*a+.81*j)]
    }
    f.grid(12,rows.length-1,fold,(a,j)=>tint(navy,trim,.33+.29*cos(a*3+j*.31)),true,true)
    f.sweep(rows.slice(1,10).map((_,j)=>fold(TAU*2/12,j+1)),.0017,trim,4,false,[0,1,0])
    const x=.329+.14*s
    f.loft([[.593,.055,.059,.395,x],[.632,.065,.059,.374,x],[.658,.061,.058,.371,x],
      [.683,.068,.062,.359,x],[.72,.063,.054,.327,x],[.752,.067,.06,.296,x]],navy,12)
    f.oval(x,.624,.486,.069,.031,.109,0x14111a,8,3)
    // Carry the jacket over the bend of the elbow to the shoulder.
    f.sweep([[.329+.231*s,.784,-.164,.064],[.329+.226*s,.828,-.183,.073],
      [.329+.222*s,.927,-.213,.063],[.329+.201*s,1.051,-.259,.07]],.063,navy,10)
  }
  const jacket=[[.696,.19,.109,-.146,.329],[.799,.195,.126,-.153,.329],[.849,.187,.109,-.163,.329],
    [.923,.193,.116,-.179,.329],[1.006,.204,.099,-.229,.329],
    [1.062,.183,.074,-.268,.329]]
  f.loft(jacket,navy,16)
  // The lapels follow the seams on the chest, including the bend at
  // the waist. A slight roll in the facing catches the dash light.
  const cut=[[.001,.018],[.038,.087],[.076,.138],[.083,.121]]
  for(const s of signs)f.grid(3,3,(a,j,i)=>{
    const [y,w,h,z,x]=jacket[j+2]
    const u=(cut[j][0]*(3-i)+cut[j][1]*i)/3
    return [x+s*u,y,z+h*Math.sqrt(1-(u/w)**2)+(i===1?.013:.006)]
  },(a,j,i)=>i===3?navy:trim,false)
  f.loft([[.811,.201,.129,-.153,.329],[.842,.197,.126,-.159,.329]],0x25171a,18)
  f.atlas(2).sweep([[.309,.828,-.027],[.349,.828,-.027]],.0055,brass,6)
}

function pointer() {
  const f=new Cabinet()
  // A dark counterweight and a narrow brass edge under the red lacquer.
  f.atlas(2).patch([[-.0027,-.009,-.006],[.0027,-.009,-.006],[.001,.057,-.006],[-.001,.057,-.006]],brass,true)
  f.atlas(6).patch([[-.0021,-.008,-.007],[.0021,-.008,-.007],[.001,.058,-.007],[-.001,.058,-.007]],scarlet,true)
  f.atlas(2).oval(0,0,-.009,.0066,.0066,.0038,brass,12,4)
  f.oval(0,0,-.012,.0037,.0037,.002,black,10,3)
  return f.surface()
}

// The screen, side light and warm reflection from the lower lip of the
// cabinet move across the plating, curved crystal and polished horn cap.
const finish=/* glsl */ `
  varying vec3 veneer;
  uniform sampler2D dialPrint;
  uniform vec2 pilotLamps;
  ${MIRROR}
  // Glints are locked to the same lamps that illuminate the pavement.
  // They travel across the cut glass and bevels as the driver turns a corner.
  vec3 passingLight(vec3 ray, float breadth) {
    vec3 flux=vec3(0.);
    for(int i=0;i<nLit;++i){
      vec3 L=nLight[i].xyz-nWorld;
      float dd=max(.001,dot(L,L));
      float reach=1.-nLight[i].w*dd;
      if(reach<=0.)continue;
      vec3 w=L*inversesqrt(dd);
      float miss=max(0.,1.-dot(w,ray));
      float haze=1./(1.+42.*miss);
      float catchLight=1./(1.+miss*260./(1.+8.*breadth));
      flux+=nPower[i]*reach*reach*(.24*haze+.82*catchLight*catchLight);
    }
    return min(flux,vec3(1.3));
  }
  vec3 coachRoom(vec3 painted,vec3 dye,vec3 n,vec3 v) {
    vec3 ray=reflect(-v,n);
    float side=dot(ray.xz,vec2(aftHeading.y,-aftHeading.x));
    float soft=min(.23,fwidth(ray.y));
    float lip=1.-smoothstep(.019,.088+soft,abs(ray.y-.173));
    float beam=1.-smoothstep(.018,.214+soft,abs(ray.y-.432));
    float dash=1.-smoothstep(.032,.24+soft,abs(ray.y+.226));
    float sky=smoothstep(.21,1.,ray.y);
    float edge=1.-clamp(dot(n,v),0.,1.);
    float sideLight=(1.-smoothstep(.035,.26+soft,abs(side+.71)))*smoothstep(-.14,.19,ray.y);
    vec3 bright=vec3(.528,.671,.829)*lip+vec3(.258,.335,.456)*beam
      +vec3(.272,.087,.032)*dash+vec3(.073,.094,.181)*sky+vec3(.49,.22,.091)*sideLight;
    vec2 q=veneer.xy;
    float finish=veneer.z;
    vec3 glint=passingLight(ray,soft);
    bright+=glint;
    vec3 result=painted;
    float stain=.5,scuff=.5;
    #ifdef INK_FINISH
      vec4 wear=texture2D(nScuff,nFibre*2.063);
      stain=wear.b;
      scuff=wear.a;
    #endif
    if(finish< -1.5) {
      result=painted*.513+bright*(.214+.596*stain)+dye*.168;
    } else if(finish<-.5) {
      float ridge=smoothstep(.042,.91,n.y);
      vec3 leather=.71*painted+dye*vec3(.339,.267,.222);
      leather+=vec3(.111,.042,.021)*(edge*edge+.36*ridge);
      leather+=bright*(.029+.146*edge*edge)*(.53+scuff);
      // Suppress the broad orange sheen except at the thumb and knuckles.
      float pores=stain+.35*(scuff-.5);
      result=leather*(.62+.45*pores)+glint*.029;
    } else if(finish<.5) {
      float line=486.*q.x-.39*sin(31.*q.y);
      float weave=smoothstep(.86,.998,cos(line))*(1.-smoothstep(.4,2.1,fwidth(line)));
      result=(.81*painted+.061*dye)*(.814+.372*stain)+vec3(.0012,.0017,.0022)*weave;
    } else if(finish<1.5) {
      // Book-matched veneer with ribbon figure around the eye of a burl.
      vec2 vane=vec2(abs(q.x+.032),q.y);
      vec2 knot=(vane-vec2(.134,.985))*vec2(.69,1.4);
      float lens=dot(knot,knot);
      float wave=(knot.y-.009)*.002/(lens+.0017);
      float grain=vane.y-wave+.012*sin(14.*vane.x+1.72*sin(10.*vane.y))+.0037*sin(vane.x*59.+113.*vane.y)+.006*stain;
      float phase=grain*527.+2.2*sin(67.*grain)+1.7*scuff;
      float filterWidth=fwidth(phase);
      float swirl=sin(phase)*(1.-smoothstep(1.3,3.9,filterWidth));
      float pore=pow(max(0.,sin(phase*2.37)),6.)*(1.-smoothstep(.55,1.51,filterWidth));
      float curl=sin(grain*167.+1.49*sin(53.*vane.x)+1.3*sin(56.*grain));
      vec3 wood=dye*vec3(1.36,1.16,1.01)+vec3(.004,.003,.002);
      wood*=.251+.089*swirl+.13*curl+.34*stain-.079*pore;
      float rim=1.-smoothstep(.003,.034,abs(q.y-1.045));
      result=(.33*painted+wood*.86)*(1.-.39*rim)+bright*(.02+.19*edge*edge+.008*curl);
    } else if(finish<2.5) {
      float metal=smoothstep(.019,.144,dye.g);
      float gold=smoothstep(.024,.147,dye.r-dye.b);
      vec3 plate=mix(vec3(1.),vec3(1.28,.66,.247),gold);
      float tarnish=(1.-smoothstep(.28,.54,stain))*(.48+.52*gold);
      result=painted*.51+plate*bright*(.028+.74*metal)*(.68+.56*scuff)*(1.-.56*tarnish)+dye*(.021+.14*stain);
      result+=vec3(.005,.013,.012)*tarnish;
    } else if(finish<3.5) {
      float r=length(q);
      float dome=1.-smoothstep(.18,.98,r);
      result=.35*painted+dye*(.043+.367*dome)+bright*(.03+.185*dome);
    } else if(finish<4.5) {
      vec2 p=(fract(q*vec2(4.,2.))-.5)*vec2(2.,-2.);
      float r=length(p);
      vec3 face=texture2D(dialPrint,vec2(q.x,1.-q.y*(2./3.))).rgb;
      float fall=1.-smoothstep(.796,.957,r);
      float shift=ray.y+.27*p.y-.128*p.x+.095*side;
      float windowLight=1.-smoothstep(.014,.216,abs(shift-.418));
      float filament=1.-smoothstep(.014,.025,abs(shift-.523));
      float sideGlow=(1.-smoothstep(.02,.128,abs(p.x+side*.32+.696)))*smoothstep(.24,.82,p.y);
      vec3 glass=vec3(.023,.037,.062)*(windowLight+.46*filament)+vec3(.047,.023,.009)*sideGlow;
      vec3 lensRay=normalize(ray+.22*vec3(p.x*aftHeading.y,p.y,-p.x*aftHeading.x));
      vec3 arc=passingLight(lensRay,soft)*(.16+.22*r);
      float iris=smoothstep(.61,.91,r);
      float shade=1.-.71*iris*smoothstep(-.37,.63,p.y);
      result=(face*vec3(1.14,1.08,1.04)*shade+glass+arc)*fall+vec3(.003,.004,.008);
    } else if(finish<5.5)result=dye*vec3(1.22,1.04,.844)+.07*painted;
    else if(finish<6.5)result=vec3(1.63,.127,.014);
    else if(finish<9.5)result=silvering(veneer,nWorld,v);
    else if(finish<10.5) {
      vec3 ink=texture2D(dialPrint,vec2(q.x,1.-q.y*(2./3.))).rgb;
      result=1.174*dye*ink+vec3(.002,.003,.006)+.019*bright;
    } else if(finish<11.5) {
      float grain=.71+.54*stain;
      float seam=q.y+.026*q.x*q.x-1.057;
      float thread=1.-smoothstep(.00032,.00091+fwidth(seam),abs(seam));
      float pick=smoothstep(-.23,.31,cos(730.*q.x))*(1.-smoothstep(.002,.005,fwidth(q.x)));
      result=(.41*painted+.23*dye)*grain+bright*(.009+.033*edge*edge)*(.53+scuff);
      result+=vec3(.189,.098,.053)*pick*thread*smoothstep(.84,1.03,q.y);
    } else if(finish<12.5) {
      float on=mix(pilotLamps.x,pilotLamps.y,step(.18,dye.g));
      result=.23*painted+dye*(.044+1.137*on)+.057*bright;
    } else if(finish<13.5) {
      result=.51*painted+dye*(.216+.123*stain)+.149*bright;
    } else if(finish>14.5) {
      // Engine-turned blue aluminium. Stagger the polishing rosettes on
      // alternate rows, then filter their fine concentric tool marks.
      vec2 metal=q*43.;
      metal.x+=mod(floor(metal.y),2.)*.5;
      vec2 offset=fract(metal)-.5;
      float radius=length(offset);
      vec2 direction=offset/max(.018,radius);
      float angle=dot(direction,vec2(side,ray.y));
      float rolled=.5+.5*cos(radius*76.)*(1.-smoothstep(.9,3.,fwidth(radius)*76.));
      float sheen=pow(abs(angle),4.)*(.56+.44*rolled);
      float bead=1.-smoothstep(.29,.665,radius);
      result=painted*.64+dye*(.245+.32*bead+.23*sheen);
      result+=(bright+.091*vec3(.46,.68,.94))*(.081+.51*sheen)*(.63+.52*stain);
    } else {
      result=.614*painted+.196*dye+bright*(.074+.183*edge*edge)*(.47+scuff);
    }
    return result;
  }
`

function material(ink) {
  const m=ink(0xffffff,{name:'Instrument cabinet',lit:.86,metal:.127,rim:.17,vertexColors:true,side:THREE.DoubleSide})
  if(m.userData.cabinet)return m
  const backlight=m.userData.mirrors=lookingGlass()
  m.userData.cabinet=signs.map(()=>new THREE.Quaternion())
  m.userData.dialPrint={value:null}
  m.userData.pilotLamps={value:new THREE.Vector2()}
  const wash=m.onBeforeCompile
  m.customProgramCacheKey=()=> 'nocturne:instrument-cabinet'
  m.onBeforeCompile=shader=>{
    wash(shader)
    Object.assign(shader.uniforms,backlight.uniforms)
    shader.uniforms.dialPrint=m.userData.dialPrint
    shader.uniforms.pilotLamps=m.userData.pilotLamps
    shader.uniforms.cant={value:m.userData.cabinet}
    shader.vertexShader=/* glsl */ `
      attribute vec3 cabinet;
      varying vec3 veneer;
      uniform vec4 cant[2];
      vec3 bend(vec3 p) {
        if (cabinet.z>=0.)return p;
        vec4 q=cabinet.x<0.?cant[0]:cant[1];
        return p+2.*cabinet.y*cross(q.xyz,cross(q.xyz,p)+q.w*p);
      }
    `+shader.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=bend(objectNormal);')
      .replace('#include <begin_vertex>',/* glsl */ `
        #include <begin_vertex>
        vec3 pivot=vec3(0.,.014,-.019);
        transformed=pivot+bend(transformed-pivot);
        veneer=cabinet;
      `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+finish)
      .replace('#include <opaque_fragment>',/* glsl */ `
      vec3 facing=normalize(nFace)*(gl_FrontFacing?1.:-1.);
      outgoingLight=coachRoom(outgoingLight,diffuseColor.rgb,facing,normalize(cameraPosition-nWorld));
      #include <opaque_fragment>
    `)
  }
  return m
}

// Share the gloved arms and instruments across the entire fleet. Press the
// case for a model only when its first driver gets in. Outside the car,
// put back the road wheel and the original material on the live column.
export function createDriversSeat({ink,scene,rearView,city,renderer}) {
  const surface=material(ink),hood=foldingTop(ink)
  const rear=surface.userData.mirrors
  const group=new THREE.Group()
  group.name='Driving gloves • walnut and brass'
  group.visible=false
  scene.add(group)
  const panel=new THREE.Mesh(undefined,surface)
  const empty=panel.geometry
  const needle=new THREE.Mesh(pointer(),surface)
  needle.position.set(spindle[0],spindle[1],spindle[2])
  needle.rotation.x=spindle[3]
  group.add(panel,needle)
  const jacket=cuff(),cases=[]
  const arms=signs.map(side=>{
    const hand=new THREE.Mesh(glove(side),surface)
    const sleeve=new THREE.Mesh(jacket,surface)
    sleeve.position.set(.329+.231*side,.785,-.164)
    group.add(hand,sleeve)
    return {side,hand,sleeve,cant:surface.userData.cabinet[side<0?0:1]}
  })
  let column=null,street,outer,kit,driver,metres=0
  const aim=new THREE.Vector3(),axis=new THREE.Vector3(0,0,-1)
  const inverse=new THREE.Quaternion()
  function release() {
    if(!column)return
    rearView?.clear()
    column.geometry=street
    column.material=outer
    group.visible=false
    column=null
  }
  // An ordinary entrance lasts longer than a second. Use part of that time
  // to build one section per frame, starting only after the player has
  // chosen a door. A direct switch, replay or slow device can finish the
  // same work synchronously. The print and its upload serve the whole fleet.
  const pending=[]
  let sheet=instrumentPrint(),upload=false
  function prepare(variant) {
    if(sheet) {
      const stage=sheet.next()
      if(stage.done) {
        sheet=null
        surface.userData.dialPrint.value=stage.value
        upload=!!(stage.value&&renderer?.initTexture)
      }
      return
    }
    if(upload) {
      renderer.initTexture(surface.userData.dialPrint.value)
      upload=false
      return
    }
    const work=pending[variant]??=dashboard(variant)
    const stage=work.next()
    if(stage.done) {
      cases[variant]=stage.value
      pending[variant]=null
    }
  }
  function update(car,first,boarding,clock=city?.clockTime??0) {
    hood.update(clock)
    const choice=boarding||car
    if(choice&&renderer&&!cases[choice.variant]&&(!car||!first))prepare(choice.variant)
    // A camera change never resets the mechanical registers.
    if(car!==driver){driver=car;metres=0}
    if(car)metres+=abs(car.distanceRoll||0)
    if(!car||!first)return release()
    if(column!==car.steering) {
      release()
      while(!cases[car.variant])prepare(car.variant)
      kit=cases[car.variant]
      column=car.steering
      street=column.geometry
      outer=column.material
      column.geometry=kit.rim
      column.material=surface
      panel.geometry=kit.panel
      group.visible=true
      car.body.add(group)
    }
    reflectors(panel.geometry,car)
    rear.update(car)
    rearView?.watch(car,rear.uniforms,panel.geometry.userData.silver.mask)
    needle.rotation.z=sweep*(2*clamp(abs(car.speed)*2.23694/60)-1)
    kit.update(panel.geometry,car,city?.clockTime||0,metres)
    surface.userData.pilotLamps.value.set(car.braking?1:0,car.speed<-.12?1:0)
    for(const {side,hand,sleeve,cant} of arms) {
      const a=side*1.16-column.rotation.z
      hand.rotation.set(.514,0,-a)
      hand.position.set(.329+.207*sin(a),1.016+.207*cos(a)*cos(.514),.359+.207*cos(a)*sin(.514))
      aim.set(0,.014,-.019).applyQuaternion(hand.quaternion).add(hand.position).sub(sleeve.position)
      sleeve.scale.y=aim.length()-.094
      sleeve.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,aim.normalize())
      cant.setFromUnitVectors(axis,aim.negate().applyQuaternion(inverse.copy(hand.quaternion).invert()))
    }
  }
  function dispose() {
    release()
    hood.dispose()
    rear.reflectTraffic([])
    group.removeFromParent()
    for(const a of arms)a.hand.geometry.dispose()
    for(const geometry of [empty,needle.geometry,jacket])geometry.dispose()
    for(const kit of cases)if(kit){kit.panel.dispose();kit.rim.dispose()}
    for(const work of pending)work?.return()
    pending.length=0
    sheet?.return()
    surface.userData.dialPrint.value?.dispose()
    surface.userData.dialPrint.value=null
  }
  return {update,dispose,roof:hood.toggle,resetRoof:hood.reset,reflectTraffic:rear.reflectTraffic}
}
