// All dimensions below are millimetres on the actual rest meshes.
// The face flexes before the rig, so the mouth corners and eyelids travel
// together when a performer turns, leans over the counter or lifts a shoulder.
const profiles={
  lady:      [31.90,1636.83,1574.6,15.6, 3.32, 42, 0],
  bartender: [31.52,1571.63,1513.0,15.2, 2.50, 36, 1],
  sax:       [33.84,1694.12,1623.8,16.5, 2.14, 67, 2]
}
profiles.hero=[34.96,1696.77,1623.56,16.7,1.32,79,2]
// Street portraits have independent timing, skin pigment and lash tints.
profiles.salon=     [33.51,1658.97,1591.3,15.9,0.95,59,2,.59, 9.23]
profiles.peacock=   [33.97,1637.86,1572.5,16.8,2.92,68,0,.36, 7.26]
profiles.cornelian= [34.64,1657.48,1593.2,16.0,1.42,67,2,.33, 4.77]
profiles.plume=     [34.58,1647.77,1581.9,16.2,2.86,76,0,1.0,13.89]
profiles.driver=    [33.29,1660.87,1583.9,15.8,1.93,78,2,1.04,15.53]
profiles.violet=    [31.97,1636.22,1569.3,16.5,2.45,72,1,1.0, 4.09]
profiles.amber=     [33.44,1670.02,1598.9,16.2,1.33,71,2,1.12,6.34]
profiles.bistro=    [35.18,1610.59,1548.4,17.3,2.75,78,0,.51,17.66]
profiles.berry=     [34.25,1662.23,1593.3,15.2,1.94,75,1,1.03,9.81]
profiles.porter=    [34.94,1676.82,1601.6,16.7,1.47,68,2,.62,18.17]
profiles.canary=    [32.86,1662.21,1595.3,16.8,2.72,86,0,.27,26.46]
profiles.tweed=     [34.30,1658.31,1584.2,15.3,1.96,77,2,1.17,34.10]
profiles.carmine=   [33.08,1595.61,1535.8,16.3,2.56,80,0,.82,2.86]
profiles.midwinter= [34.57,1680.72,1612.6,15.5,1.26,60,2,1.07,21.54]
profiles.scarlet=   [34.13,1643.87,1579.9,16.9,2.70,65,0,1.04,28.73]
profiles.lighthouse=[33.85,1594.27,1532.2,16.5,2.29,72,1,1.12,11.61]
profiles.jules=     [33.75,1659.32,1588.9,15.8,1.85,67,2,.37,29.95]
profiles.watch=profiles.sax
profiles.sentinel=[31.33,1689.20,1617.55,15.08,1.33,43,2]
const clamp=t=>t<0?0:t>1?1:t
function ease(x) {x=clamp(x);return x*x*(3-2*x)}
function interval(t,start,end,rise,fall) {
  return ease((t-start)/rise)*(1-ease((t-end+fall)/fall))
}
const blinks=[
  [2.69, 6.96, 10.45, 16.24, 16.62, 21.95, 27.34, 32.62, 35.49, 39.91],
  [1.82, 5.34, 10.08, 13.91, 19.29, 25.36, 25.65, 30.78, 36.64, 40.98],
  [1.27, 4.85, 9.74, 15.61, 18.73, 24.83, 29.35, 34.51, 38.08, 41.81]
]
function animate(role,kind,v,t) {
  // Lids descend quickly. The other actor responds a little later.
  let q=t%42.5
  let blink=0
  for(const at of blinks[kind]){
    const age=q-at
    if(age>=0 && age<.29) blink=Math.max(blink,interval(age,0,.223+.024*Math.sin(at*2),.068,.137))
  }
  const bar=kind!==2
  const counter=kind===1
  const player=role!=='sax'
  // Look away as a glass is set down and meet the partner's eye again.
  // Express gaze as a displacement over a 12 mm globe, in the head frame.
  const tick=(t+(counter? .51:0))%12.631579
  let glance=interval(tick,2.68,4.33,.123,.093)
  let answer=interval(tick,6.82,7.66,.095,.10)
  let warm=interval(tick,counter?5.13:4.09,counter?9.2:7.45,.85,1.75)
  const rest=interval(tick,10.32,11.9,.17,.164)
  const saccade=.25*interval(tick,.35,1.31,.07,.08)-.34*interval(tick,8.59,9.25,.06,.056)
  let dx=(counter? .61:-.52)*(1.-glance)+(counter?-.8:1.3)*glance+(counter?-1.38:1.09)*answer+saccade
  let dy=(counter? .51:-.36)-(counter?2.5:2.2)*glance-.76*answer-1.19*rest
  if(!bar){
    dx=.39*Math.sin(t*.83)+.77*answer-.84*glance+saccade
    dy=(player?-.34:-.82)-1.34*glance+.4*answer
    if(!player){
      // Relax both eyes through the end of a long note.
      blink=Math.max(blink,interval(tick,8.88,10.29,.15,.258))
      warm=0
    } else warm*=.35
  }
  v[0]=blink
  v[1]=dx
  v[2]=dy
  v[3]=warm
}

// Resting commissures measured on each face. Height, rise to the outer
// corner, half width, iris warmth. The original lip pigment stays in place.
const lineOfMouth={
  lady:[1574.55,.41,24.1,.27],bartender:[1512.45,3.58,23.5,.09],
  amber:[1596.52,1.65,26.3,.88],salon:[1590.05,.73,27.3,.77],
  peacock:[1570.36,3.03,27.8,.94],cornelian:[1593.13,-.73,26.6,1],
  plume:[1580.72,2.09,24.4,.22],driver:[1583.88,.28,25.1,.73],
  violet:[1569.18,1.24,24.3,.04],bistro:[1542.71,6.34,26.1,.91],
  berry:[1589.18,5.65,25.2,.18],porter:[1603.92,.23,25.5,.76],
  canary:[1594.22,1.39,25.7,.94],tweed:[1584.84,-.37,24.8,.58],
  midwinter:[1610.48,1.93,25.7,.81],scarlet:[1578.19,3.42,25.5,.94],
  lighthouse:[1531.87,2.83,25.9,.13],jules:[1587.32,2.1,26.2,1]
}
// The body controller cues each reply. These measurements only shape
// articulation within a reply, leaving pauses and a closed mouth on a sip.
// Durations in seconds, then opening, rounding and horizontal stretch.
const sounds=[
 [0,0,0,0],[.09,.38,.51,.07],[.17,.55,.62,0],[.24,.12,.12,.06],
 [.33,.76,.14,.23],[.41,.58,.17,.17],[.49,.04,.13,0],[.53,0,.02,.04],
 [.64,.42,.02,.76],[.72,.25,0,.9],[.80,.42,.28,.44],[.92,0,0,0],
 [1.09,0,0,0],[1.16,.41,.16,.04],[1.31,.85,.29,.08],[1.39,.43,.41,0],
 [1.46,.13,.51,0],[1.56,.49,.72,.01],[1.68,.19,.61,0],[1.76,0,.13,0],
 [1.84,0,0,0],[1.94,.39,0,.81],[2.06,.52,.02,.62],[2.13,.16,0,.42],
 [2.21,.64,.05,.13],[2.33,.51,.31,0],[2.42,.11,.09,0],[2.51,0,0,0],
 [2.75,0,0,0],[2.82,.52,.45,0],[2.96,.39,.83,0],[3.04,.13,.25,0],
 [3.12,.47,.08,.3],[3.21,.15,0,.36],[3.3,.28,0,.75],[3.42,0,0,0]
]
function inflect(speech,actor,t,phase,glance) {
  if(!actor||!actor.mesh.visible)return
  const height=actor.figure?.speech??actor.speech??0
  const hush=Math.max(actor.tilt||0,actor.sip||0,actor.celebrating||0)
  const acting=clamp(height*1.21)*(1-clamp(1.36*hush))
  const beat=(t*(1+.094*Math.sin(phase*360))+.029*Math.sin(t*3.5)+phase)%3.42
  if(acting<=.0001)speech.fill(0)
  else {
    let i=1
    while(i<sounds.length-1&&beat>sounds[i][0])i++
    const a=sounds[i-1],b=sounds[i],mix=ease((beat-a[0])/(b[0]-a[0]))
    for(let j=0;j<3;j++)speech[j]=acting*(a[j+1]+(b[j+1]-a[j+1])*mix)
    speech[3]=Math.sin(t*4.7+phase)*acting
    glance[3]=Math.max(glance[3],speech[2]*.34)
  }
  if(actor.style?.role==='hero'){
    const running=actor.pace?.run||0
    const strain=Math.max(actor.effort||0,running*.53)
    const tip=actor.gesture||0
    // Offsets in millimetres. The eyes lead the turn. A hard stride
    // narrows both lids and parts the lips on the exhalation.
    const lead=Math.tanh(1.78*actor.look+.084*(actor.pace?.turn||0))
    glance[1]=glance[1]*(1-.78*strain)+2.41*lead+(actor.attendX||0)
    glance[2]=glance[2]*(1-.73*strain)-3.37*actor.nod+(actor.attendY||0)
    glance[0]=Math.max(glance[0],.22*strain)
    glance[3]=glance[3]*(1-strain)+.57*tip
    speech[0]=strain*(.333+.16*Math.sin(t*6.82))
    speech[1]=strain*.12
  }else if(actor.greeting>0){
    const interest=interval(actor.greeting,0,1.81,.38,.115)
    glance[1]+=2.59*interest*(actor.attention||0)
    glance[3]+=.46*interest
  }
  if(actor.conversation) {
    // Glance towards the person who is speaking, then down to the
    // glass just before the hand arrives. A blink anticipates the sip.
    glance[1]+=1.79*actor.conversation.target*(1.-.53*acting)
    glance[2]-=hush*2.8
    glance[0]=Math.max(glance[0],.43*(actor.tilt||0))
    glance[3]=.39*glance[3]+.29*(actor.greeting>0?clamp(actor.greeting*.87):0)
  }
}

const common=`
  uniform vec4 ahGlance, ahSeam, ahWords;
  varying vec3 ahRest;
  // eye centre, mouth height, horizontal radius and canthus slope
  uniform vec4 ahEyes;
  uniform vec4 ahTraits;
  uniform float ahPigment;
  #define ahTilt ahTraits.x
  #define ahFront ahTraits.y
`
const vertex=common+`
  #ifdef INK_COMPANY
    // In bind space use the measured eye line and forward plane to
    // soften the turn of the cheekbone under a hard sign light. Leave
    // the eyelids, nose, lips, silhouette and geometry in their own cut.
    vec3 cheekNormal(vec3 n,vec3 point) {
      float x=abs(point.x),y=point.y-ahEyes.y,z=point.z-ahFront;
      if(x>=72.||y>=43.||y<=-93.||z<=-22.)return n;
      vec3 arc=normalize(vec3(1.15*point.x,(y+26.)*.586,z+57.));
      float area=smoothstep(9.,24.,x)*(1.-smoothstep(59.,72.,x));
      area*=smoothstep(-93.,-59.,y)*(1.-smoothstep(6.,43.,y));
      float lids=smoothstep(7.,21.,abs(y));
      float roll=smoothstep(.11,.76,dot(arc,n));
      return normalize(mix(n,arc,.594*area*lids*smoothstep(-22.,1.,z)*roll));
    }
  #endif
  vec3 expression(vec3 localPosition) {
    ahRest=localPosition*1000.;
    // Keep per-vertex work off the body, eyes behind the head and earrings.
    if(ahRest.y<ahEyes.z-32.||ahRest.y>ahEyes.y+42.||ahRest.z<ahFront)return localPosition;
    vec2 p=vec2(abs(ahRest.x),ahRest.y);
    float side=sign(ahRest.x);
    vec2 q=p-ahEyes.xy;
    float closure=ahGlance.x;
    float lift=ahGlance.w*(1.+.13*side);
    vec2 c=p-vec2(23.,ahEyes.z+3.);
    float smile=1.-smoothstep(.03,1.0,dot(c*vec2(.046,.035),c*vec2(.046,.035)));
    vec2 cheek=q-vec2(7.,-23.);
    float raise=1.-smoothstep(.05,1.,dot(cheek*.039,cheek*.039));
    vec2 lid=q*vec2(.054,.079);
    float mobile=1.-smoothstep(.01,1.,dot(lid,lid));
    vec2 brow=(q-vec2(-3.,18.))*vec2(.040,.065);
    float arch=1.-smoothstep(.01,1.,dot(brow,brow));
    float fit=smoothstep(ahFront,ahFront+16.,ahRest.z);
    vec3 push;
    push.x=side*lift*(1.72*smile+1.19*raise);
    push.y=lift*(2.85*smile+2.19*raise)+arch*(.73*lift-.79*closure+.14*ahGlance.z);
    push.y+=closure*mobile*clamp(-.145*q.y-.17,-1.13,.91);
    push.z=lift*(.82*raise-1.18*smile)+.34*closure*mobile;
    // A slight downward rotation of the mandible keeps the chin and
    // cheek volume travelling with the lower lip.
    float across=1.-smoothstep(18.,69.,p.x);
    float jaw=across*smoothstep(-9.,9.,ahSeam.x-p.y)*(1.-smoothstep(36.,62.,ahSeam.x-p.y));
    float mouth=across*(1.-smoothstep(7.,34.,abs(ahSeam.x-p.y)));
    float lower=smoothstep(-2.8,6.,ahSeam.x-p.y);
    push.y-=(3.14*jaw+mouth*(3.11*lower-.64))*ahWords.x;
    push.x+=mouth*ahRest.x*dot(ahWords.yz,vec2(-.156,.079));
    push.z+=mouth*(2.8*ahWords.y-.68*ahWords.z)-1.73*ahWords.x*jaw;
    push.y+=mouth*side*.51*ahWords.w;
    return localPosition+fit*push*.001;
  }
`
const fragment=common+`
  float ahBand(float d,float w) { return 1.-smoothstep(-w,w,d); }
  // A catchlight reflects the source directly. Keep it out of the
  // pigment passed to the skin, kohl and hair colour separations.
  float ahCornea=0.;
  vec3 expressionColor(vec3 value) {
    // Draw the cornea, iris, eyelids and lashes on the sculpted orbital
    // surfaces. fwidth dissolves sub-pixel detail in wider street views.
    vec2 pos=vec2(abs(ahRest.x),ahRest.y)-ahEyes.xy;
    vec2 fw=fwidth(pos);
    float pixel=max(fw.x,fw.y);
    float xM=abs(ahRest.x);
    float yM=ahRest.y-ahSeam.x;
    if(ahWords.x>.009&&xM<32.&&abs(yM)<12.&&pixel<4.5&&ahRest.z>ahFront+3.){
      float q=xM/ahSeam.z;
      yM-=q*q*ahSeam.y;
      float r=q/max(.22,.73+.18*ahWords.z-.35*ahWords.y);
      float lens=1.-r*r;
      float opening=(6.1*ahWords.x+.17)*clamp(lens,0.,1.);
      float top=opening*(.27+.085*ahWords.y);
      float bottom=top-opening;
      float f=clamp(.357*pixel,.17,1.31);
      float opacity=ahBand(max(max(yM-top,bottom-yM),-lens*8.4),f);
      opacity*=smoothstep(.009,.16,ahWords.x)*(1.-smoothstep(2.1,4.5,pixel));
      float inner=.021+.28*ahBand(yM-bottom-.75,f+.5);
      vec3 cavity=vec3(.022,.0025,.0045)+vec3(.163,.032,.031)*inner;
      float pearl=ahBand(top-yM-min(1.75,opening*.32),f+.26)*(1.-smoothstep(.53,.92,r));
      pearl*=smoothstep(.087,.561,ahWords.x+.14*ahWords.z)*(.78-.49*ahWords.y);
      cavity=mix(cavity,vec3(.459,.334,.25),pearl);
      return mix(value,cavity,opacity);
    }
    else if(abs(pos.x)>23.||abs(pos.y)>14.||ahRest.z<ahFront+3.||pixel>=6.2)return value;
    float g=1.-smoothstep(2.7,6.2,pixel);
    float blur=clamp(.50*pixel,.155,1.96);
    float signX=sign(ahRest.x);
    float men=ahTraits.z;
    float blond=ahTraits.w;
    float x=pos.x/ahEyes.w;
    float sl=ahTilt*x;
    float y=pos.y-sl;
    float l=max(0.,1.-x*x);
    float close=ahGlance.x;
    float grin=ahGlance.w;
    float lower=(-4.41+.65*grin+.71*close)*l;
    float upper=lower+max(0.,8.94-.5*men-.71*grin+.32*ahGlance.z)*l*(1.-close);
    float edge=max(max(y-upper,lower-y),abs(pos.x)-ahEyes.w);
    float slit=ahBand(edge,blur)*(1.-smoothstep(.93,.999,close));
    // The globe rotates beneath the lids. The highlight stays on the key side.
    vec2 glance=vec2(ahGlance.y*signX-.27,ahGlance.z+1.);
    vec2 d=(pos-glance)*vec2(.99,1.);
    float r=length(d);
    vec3 paint=mix(vec3(.068,.091,.088),vec3(.168,.26,.276),blond);
    paint=mix(paint,vec3(.069,.028,.016),ahSeam.w);
    vec3 iris=paint*(.91-.36*clamp(d.y*.25,-1.,1.));
    vec2 radial=d/max(1.,r);
    float spoke=sin(26.*radial.x+18.*radial.y+.41*r);
    iris*=.92+.192*spoke*(1.-smoothstep(.43,1.52,pixel));
    iris*=1.-.78*smoothstep(4.3,6.21,r);
    vec3 ink=vec3(.009,.004,.006);
    vec3 pupil=mix(iris,vec3(.0018,.002,.004),ahBand(r-3.24,blur));
    vec3 globe=vec3(.751,.686,.621)*(.39+.54*l);
    globe=mix(globe,pupil,ahBand(r-6.38,blur));
    globe*=.62+.38*smoothstep(-.45,2.,upper-y);
    float lightDot=length(d-vec2(-1.92*signX,1.42));
    float glint=ahBand(lightDot-1.15,blur)*(.367/(1.+.31*pixel*pixel));
    float wet=ahBand(abs(y-lower-.71)-.48,blur)*l;
    ahCornea=g*slit*(glint+.014*wet+.006*ahBand(abs(r-4.04)-1.58,blur));
    float shadow=smoothstep(-13.5,-1.2,y)*(1.-smoothstep(4.,13.4,y));
    vec3 skin=mix(vec3(.951,.593,.493),vec3(.565,.242,.134),men);
    vec3 kohl=mix(vec3(.106,.040,.032),vec3(.297,.126,.086),men);
    kohl=mix(kohl,vec3(.195,.125,.127),blond);
    vec3 lidColor=ahPigment*mix(skin,kohl,shadow*(.5+.19*x));
    lidColor*=.96+.14*smoothstep(-2.,3.,y-lower);
    float foldLine=abs(y-(3.82*l+2.25-.96*close));
    lidColor*=1.-.4*ahBand(foldLine-.33,blur+.45)*l;
    lidColor+=ahPigment*vec3(.085,.044,.029)*l*ahBand(abs(y-lower-2.7)-1.5,1.96)*close;
    float lidRegion=ahBand(abs(pos.x)-ahEyes.w-3.33,2.9+blur);
    lidRegion*=ahBand(y-10.6-.9*x,1.85+blur)*ahBand(-y-9.8,2.95+blur);
    lidRegion*=smoothstep(ahFront+3.,ahFront+13.,ahRest.z);
    vec3 eye=mix(value,lidColor,lidRegion);
    eye=mix(eye,globe,slit);
    float liner=min(1.,.85+.32*x)*mix(1.27,.75,men);
    float pressure=smoothstep(.26,.99,x);
    liner*=1.+.56*pressure*(1.-men);
    float tail=max(0.,x-1.);
    float stroke=abs(y-upper-.47-(12.5+21.*tail)*tail);
    float wing=ahBand(stroke-liner,blur) * (1.-smoothstep(1.,1.266-.146*men,x)) * smoothstep(-1.12,-.7,x);
    float flick=ahBand(abs(y-upper-.8-11.*(x-.7))-.6,blur+.25)*
      smoothstep(.64,.96,x)*(1.-smoothstep(.96,1.16,x))*(1.-men);
    eye=mix(eye,ink,.985*max(wing,.8*flick));
    float crease=ahBand(abs(y-lower+1.97)-.37,blur+.8)*l*slit;
    eye*=1.-crease*.26;
    float bottom=ahBand(abs(y-lower+.19)-.59,blur)*min(1.,2.*l);
    eye=mix(eye,ink,.49*bottom);
    return mix(value,eye,g);
  }
`
export function makeExpression(role){
  const m=profiles[role]
  if(!m || !Array.isArray(m))return null
  const value=new Float32Array(4)
  let offset=m[8]??0
  const speech=new Float32Array(4)
  let actor=null
  const seam=lineOfMouth[role]??[m[2],2,24,m[6]===2?.93:.18]
  animate(role,m[6],value,offset)
  return {
    program:'eyes-2',
    follow(a) {
      actor=a
      if(!a.figure)offset=(m[8]??0)+a.seed*.719
    },
    uniforms:{
      ahGlance:{value},
      ahSeam:{value:new Float32Array(seam)},
      ahWords:{value:speech},
      ahEyes:{value:new Float32Array(m.slice(0,4))},
      ahTraits:{value:new Float32Array([m[4],m[5],+(m[6]===2),+(m[6]===1)])},
      ahPigment:{value:m[7]??1}
    },
    vertex,fragment,
    update(t){
      if(actor&&!actor.mesh.visible)return
      animate(role,m[6],value,t+offset)
      if(actor)inflect(speech,actor,t,offset,value)
    }
  }
}
