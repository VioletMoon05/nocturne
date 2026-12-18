import { cos, sin, tint } from './form.js'

// Both plate series advance by a stride with modular inverse 73.
// Interleave the routes, rotating the suits after each turn of the hats.
// Reserve the original cloche and pearl set for M643.
export function fareNumber(variant,plate) {
  if(variant===1&&plate===643)return 0
  const n=variant===1?plate*73%1000:48+plate*73%100
  return 1+n%72
}

export const faceOf=n=>n?1+(n-1)%12:0
export const suitOf=n=>n?1+(n-1+2*Math.floor((n-1)/12))%12:0

// Cut, skin and hair live on the head. Colour and cut of the coat belong
// to the shoulders, so the same afternoon hat can travel with another suit.
function head(cut,skin,shade,hair,hat,tape,gaze,jaw,bridge,brow,lady=false) {
  return {cut,skin,shade,hair,hat,tape,gaze,jaw,bridge,brow,lady}
}
export const faces=[
  head('',0xdf9c73,0x955047,0x723526,0x89203b,0x381326,-.517,1,1,0,true),
  head('trilby',0xcf8968,0x854437,0x30181c,0x835137,0x3b2525,.16,1.02,1.08,-.003),
  head('tilt',0x985438,0x46202a,0x170e1a,0x194945,0xe8ad5d,-.39,.942,1.028,.004,true),
  head('bowler',0xb67d5a,0x754333,0x958b7d,0x161d30,0x6c5b52,-.52,1.097,1.1,.006),
  head('beret',0xebb18c,0x925349,0xba7739,0x425274,0xc7b082,.43,.955,.922,.002,true),
  head('straw',0x9f5234,0x552529,0x1c101a,0xc89d66,0x3a2029,-.079,1.042,.988,-.004),
  head('roll',0xc5896c,0x864638,0x211521,0x9b621f,0x601428,-.67,1.069,.991,-.001,true),
  head('waves',0xe7a27b,0x965149,0x7a4226,0x7a4226,0x5b3019,-.24,.954,.974,.004),
  head('pillbox',0xb96c45,0x622d28,0x392021,0x5c2f62,0xc99178,-.13,.983,1.056,-.002,true),
  head('porkpie',0xa26946,0x502830,0x1f161f,0x333c36,0x947053,-.64,1.066,.964,-.005),
  head('marcel',0xd39770,0x95534a,0x9a8c7e,0x9a8c7e,0xe4b55b,.24,1.024,1.116,.006,true),
  head('snap',0xb47650,0x61322c,0x2a1a18,0x746254,0x361c22,-.38,1.064,1.04,.003),
  head('brim',0xde936c,0x94423e,0x64211b,0xbaa381,0x234043,-.3,.974,.94,.004,true)
]

function suit(cut,coat,lapel,scarf,glove) {
  return {cut,coat,lapel,scarf,glove}
}
export const suits=[
  suit('pearls',0x841830,0xca4b47,0xdeccac,0xd4b78d),
  suit('bow',0x20253a,0x3b4657,0xe9ca9d,0x5f4034),
  suit('stole',0x273c42,0x8e6751,0xe7b391,0x975331),
  suit('tie',0x534435,0x87643e,0x791624,0x553628),
  suit('cameo',0x23445b,0x52728b,0xcb995c,0xb68959),
  suit('reefer',0x38463c,0x232936,0xb67c44,0x6f402b),
  suit('fox',0x724431,0xb99477,0xe4c3a9,0x9e6341),
  suit('ascot',0x452f36,0x684144,0x508592,0x875834),
  suit('collar',0x416357,0x8bafa0,0x695043,0xd8b482),
  suit('stripe',0x313947,0x5c616e,0x2e6a6c,0x935d40),
  suit('scarf',0x62355a,0x9c596c,0xc89352,0x4b3036),
  suit('cravat',0x836148,0x473335,0x71374c,0x533a30),
  suit('brooch',0x927450,0x493446,0xcc8a54,0x623d26)
]

const gilt=0xe8b65e,ink=0x190f1b,pearl=0xf2dec0
const sides=[-1,1]

// Concentrate the rings on the face. A small return under the chin keeps
// the flat closing triangles from pulling down the lower cheek normals.
export function cheeks(f,{skin,shade,lady,cut,beard},face){
  const width=lady?.942:1
  const profile=[
    [1.201,.016,.018,.064],[1.205,.035,.037,.055],[1.213,.05,.054,.041],
    [1.222,.06,.068,.028],[1.235,.067,.077,.018],[1.251,.07,.08,.018],
    [1.272,.076,.085,.011],[1.288,.081,.09,.008],[1.299,.082,.092,.006],
    [1.312,.081,.093,.003],[1.326,.081,.098,.004],[1.351,.084,.097,.005],
    [1.394,.075,.093],[1.416,.05,.06]
  ]
  const fill=[.15,.32,.48,.6,.68,.71,.78,.84,.79,.48,.53,.48,.32,.2]
  const turn=a=>a-.35*sin(a)
  // The chauffeurs and the cloche wear a low brim. Omit two hidden
  // rings inside those hats and spend the extra points around the eyes.
  f.grid(cut?22:16,cut?profile.length-1:11,(a,j)=>{
    const [y,w,d,z=0]=profile[j],t=turn(a),front=cos(t),side=sin(t)
    const pad=Math.max(0,1-Math.abs(j-7)*.39)
    const arc=Math.max(0,1-Math.abs(j-9)*.8)
    const hollow=Math.max(0,1-((Math.abs(side)-.42)*2.7)**2)*Math.max(0,front)
    const lift=.026*(1-front)*Math.max(0,1-j*.168)
    const crown=!cut&&j===11?.023:0
    return face([width*w*side,y+lift+crown,z+d*front+hollow*(.003*pad-.0027*arc)])
  },(a,j)=>{
    const t=turn(a),flush=Math.max(0,cos(t+.65))**4
    const amber=Math.max(0,cos(t-.57))**4
    const blusher=Math.max(0,1-Math.abs(j-7)*.49)
    // Carry the brim shade down into the orbit, leaving a narrow plane
    // of reflected light on the nose and the crest of the cheek.
    const hollow=Math.max(0,1-((Math.abs(sin(t))-.434)*2.7)**2)*Math.max(0,cos(t))
    const socket=hollow*Math.max(0,1-Math.abs(j-9)*.584)
    const color=tint(shade,skin,fill[j])
    const warmth=tint(tint(color,0xff9572,.147*flush*(.31+blusher)),0xffbd8e,amber*(.064+.191*blusher))
    const glow=tint(warmth,0x271b2c,.58*socket+.17*(j>9)+.16*(!lady&&j<5))
    if(beard&&j<7){
      const whisker=Math.min(1,Math.max(0,.5*(4.2-j)+Math.abs(sin(t))))
      return tint(glow,beard,whisker*(.73+.19*cos(5*t)))
    }
    return glow
  },true,true)
}

// Sweep the helix around a recessed concha, tapering towards the lobe.
export function ear(f,{skin,shade,cut},face,side){
  const rings=[[.073,.78,.23],[.084,1,.66],[.093,.917,.95],[.096,.74,.91],
    [.093,.58,.62],[.094,.44,.74],[.091,.285,.42],[.089,.06,.28]]
  if(!cut)rings.splice(5,1)
  f.grid(cut?10:8,rings.length-1,(a,j)=>{
    const [x,r]=rings[j]
    const up=-side*r*sin(a)-.13*(1-r),front=r*cos(a)+.24*(1-r)
    const taper=1+.24*up
    return face([side*(x-.002*front),1.28+.031*up,-.007+.018*front*taper-.006*up])
  },(a,j)=>tint(shade,skin,rings[j][2]-.09*side*sin(a)),true,true)
}

// Follow the arc under the brow. The far eye turns out of sight without
// an iris standing away from the face when seen in profile.
export function eyelids(f,{skin,shade,lady,iris=0x533032},face,side){
  const depth=x=>.0044+.0923*Math.sqrt(1-(x/.0818)**2)
  const point=(x,y,z)=>face([side*x,1.307+y,depth(x)+z])
  const lid=[],corner=tint(shade,0x30243c,.57),white=tint(0xd8c4b7,skin,.17)
  f.grid(6,2,(a,j,i)=>{
    const x=.0179+i*.0057,h=Math.sin(i*Math.PI/6),u=side>0?j:2-j
    const y=(u-1)*h*.0044+.0022*(i/6-.5)
    const p=point(x,y,.0024*h-.0014+(u===1?.0008:0))
    if(u===2)lid.push([...p.slice(0,3),.0007+h*(lady?.002:.0013)])
    return p
  },(a,j,i)=>tint(corner,white,.07+(j===1?.41:.24)*Math.sin(i*Math.PI/6)),false,false)
  f.sweep(lid,.001,ink,3,false)
  // The iris follows the slant of the socket. Only its convex front
  // shows through the lids. No hidden back hemisphere or floating bead.
  const centre=f.vertex(point(.034,0,.00372),0x0b0b16)
  const eye=(u,v,h)=>point(.034+Math.sign(side)*u,v,h)
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4
    const p=eye(.0059*cos(a),.0042*sin(a),.00206)
    const index=f.vertex(p,tint(ink,iris,.43-.38*sin(a)))
    f.triangles.push(centre,index,centre+1+(i+1)%8)
  }
  f.patch([eye(-.0031,.0013,.00371),eye(-.0018,.0001,.00386),
    eye(-.0006,.0013,.00398),eye(-.0018,.0025,.00374)],0xfdddb1)
}

export function tailoring(f,v,s,c){
  const {cut,lapel,scarf}=c
  const line=(pts,r,col,n=5)=>f.sweep(pts.map(([x,y,z,w])=>[...v(s*x,y,z),w]),r,col,n)
  const gem=(x,y,z,r,col)=>f.oval(...v(x*s,y,z),r,r,r*.67,col,7,4)
  if(cut==='pearls') {
    for(let i=1;i<5;i++){
      const p=v(s*.016*i,1.058+.0047*i*i,.108-i*.009)
      f.oval(...p,.008,.008,.008,scarf,5,3)
    }
  }else if(['bow','tie','stripe','cravat','ascot','reefer'].includes(cut)){
    f.patch([v(0,1.039,.116),v(s*.065,1.145,.068),v(s*.037,1.174,.065),v(0,1.154,.08)],pearl,s<0)
    f.patch([v(0,1.151,.078),v(s*.046,1.177,.063),v(s*.06,1.127,.08),
      v(s*.033,1.112,.101)],0xf9f0d6,s>0)
    if(cut==='bow'){
      f.sweep([[...v(0,1.135,.091),.013],[...v(s*.038,1.135,.102),.024],
        [...v(s*.051,1.138,.093),.021]],.012,ink,6)
      if(s>0)gem(0,1.134,.105,.014,lapel)
    }else{
      const w=cut==='ascot'||cut==='cravat'?.032:.018
      f.patch([v(0,1.121,.099),v(w*.7*s,1.108,.113),v(w*s,1.04,.119),
        v(0,1.026,.121)],scarf,s<0)
      if(s>0){
        gem(0,1.128,.103,.016,scarf)
        gem(0,1.073,.122,.005,gilt)
      }
    }
    if(cut==='stripe'||cut==='reefer')for(let j=0;j<2;j++)gem(.052,1.02-j*.052,.118,.007,gilt)
    if(cut==='stripe')for(let i=0;i<3;i++){
      const x=.086+i*.018
      line([[x,1.02,.092-i*.009],[x,.944,.092-i*.012],[x,.875,.086-i*.012]],.0012,lapel,3)
    }
    if(s>0)f.patch([v(.079,1.063,.11),v(.096,1.082,.101),v(.105,1.074,.093),
      v(.128,1.089,.085),v(.128,1.061,.091)],cut==='cravat'?scarf:pearl)
  }else{
    if(cut==='stole'||cut==='fox'){
      line([[.052,1.152,-.053,.047],[.117,1.144,.019,.042],[.108,1.102,.071,.048],
        [.074,1.052,.098,.039],[.018,.974,.118,.021]],.045,
        (a,j)=>tint(lapel,scarf,.21+.18*cos(a*3+j*.76)),10)
    }else if(cut==='scarf'||cut==='collar'){
      line([[.041,1.144,-.058,.041],[.078,1.162,.018,.034],[.051,1.143,.08,.032],
        [0,1.123,.098,.026]],.023,scarf,8)
      if(s<0)f.patch([v(0,1.121,.12),v(-.036,1.12,.121),v(-.069,1.034,.123),
        v(-.046,1.047,.125)],scarf)
    }
    if(s<0){
      const x=cut==='cameo'?.02:.103,y=cut==='cameo'?1.121:1.085,z=x<.05?.106:.112
      gem(x,y,z,.018,gilt)
      gem(x,y,z+.009,.013,cut==='brooch'?0x296056:pearl)
      if(cut==='brooch')for(let j=0;j<5;j++)gem(x+.021*sin(j*1.257),y+.021*cos(j*1.257),z,.008,gilt)
    }
  }
}

// All shapes are in the same sloped portrait frame as the driver's
// cheeks, including the wire of the spectacles and the wave over an ear.
export function millinery(f,c,face){
  const {cut,hat,tape,hair}=c
  const oval=(x,y,z,r,h,k,color)=>f.oval(...face([x,y,z]).slice(0,3),r,h,k,color,9,5)
  const braid=(pts,col,r=.01,n=6)=>f.sweep(pts.map(face),r,col,n,false,[0,1,0])
  if(cut==='bowler'||cut==='marcel'||cut==='snap'){
    const wire=cut==='snap'?ink:gilt
    for(const s of sides){
      const ring=[]
      for(let j=0;j<=16;j++){
        const u=j*Math.PI/8,x=.037+.029*sin(u)
        ring.push([s*x,1.304+.023*cos(u),.124-.401*x,.0026])
      }
      braid(ring,wire,.002,4)
      braid([[.061*s,1.309,.099],[.083*s,1.309,.04],[.088*s,1.304,-.013]],wire,.0023,4)
    }
    braid([[-.009,1.31,.121],[0,1.314,.122],[.009,1.31,.121]],wire,.0024,4)
  }
  if(cut==='trilby'||cut==='bowler'||cut==='porkpie'){
    const bush=cut==='bowler'
    for(const s of sides)braid([[0,1.258,.109,.004],[.011*s,1.255,.106,bush?.009:.006],
      [.024*s,1.254,.098,bush?.008:.005],[(bush?.04:.032)*s,1.249,.087,.002]],hair,.005,6)
  }
  if(c.lady){
    for(const s of sides)for(let j=0;j<3;j++){
      const a=1.33-.035*j,w=.012*sin(j*2.4)
      const long=cut==='beret'||cut==='pillbox'
      braid([[s*.059,a+.015,.05-j*.01,.011],[s*.082,a+w,.022-j*.009,.018],
        [s*.085,a-.006,-.044,.023],[s*.067,a-.037,-.077,.026],
        [s*.035,a-(long?.059:.027)+w,-.106,.022],[0,a-(long?.04:.013),-.109,.021]],
        (a,j)=>tint(hair,pearl,.115*(j===1||j===3)*Math.max(0,cos(a))),.018,7)
    }
    if(cut==='tilt'||cut==='brim')oval(0,1.224,-.111,.063,.051,.046,hair)
  }
  if(cut==='waves'||cut==='marcel'){
    for(let i=0;i<6;i++){
      const d=i*.012,b=1.374+.012*sin(i*.64)
      braid([[.07,b-.028,.072-d,.009],[.013,b-.009,.097-d,.016],[-.044,b+.018,.083-d,.021],
        [-.076,b-.022,.05-d,.019],[-.082,b-.012,.014-d,.012]],(a,j)=>tint(hair,pearl,
        (.064+.066*cos(i*2))*Math.max(0,sin(a+.77*j))),.016,7)
    }
    if(c.lady)for(const s of sides)braid([[s*.076,1.357,.05,.005],[s*.09,1.364,.016,.004],
      [s*.084,1.36,-.02,.003]],gilt,.004,5)
    return
  }
  const lean=({trilby:-.132,tilt:.315,beret:-.32,brim:-.22,pillbox:.168,snap:-.17})[cut]||0
  const brim=({bowler:.144,tilt:.176,trilby:.162,straw:.173,porkpie:.135,snap:.17,brim:.18})[cut]
  if(brim){
    const lip=cut==='trilby'||cut==='snap'
    f.loft([[1.364,.085,.09,-.009],[1.36,brim,brim+.011],[1.371,brim+.001,brim+.012],
      [1.378,.089,.091,-.009]],(a,j)=>j===1?ink:j===2&&c.lady?tint(hat,tape,.44):hat,20,([x,y,z],a,j)=>{
        const curve=lip?1.27*x*x-.107*z:cut==='bowler'?.68*x*x:cut==='brim'?-.564*z*z:0
        return face([x,y+curve+x*lean,z+(lip?.012:0)])
      },false)
  }
  const crown={
    bowler:[[1.425,.107,.126],[1.482,.087,.097],[1.507,.052,.067],[1.513,.021,.025]],
    trilby:[[1.405,.1,.12],[1.485,.09,.101],[1.47,.041,.052]],
    straw:[[1.409,.111,.119],[1.461,.108,.116],[1.465,.089,.095]],
    snap:[[1.424,.109,.121],[1.488,.086,.111],[1.493,.08,.09],[1.467,.055,.069]],
    porkpie:[[1.415,.112,.119],[1.463,.109,.123],[1.452,.091,.107],[1.459,.078,.085]],
    tilt:[[1.408,.098,.109],[1.463,.093,.103],[1.484,.055,.068]],
    brim:[[1.414,.109,.122],[1.47,.091,.1],[1.479,.058,.062]],
    beret:[[1.391,.141,.133],[1.425,.139,.13],[1.451,.072,.08],[1.455,.027,.035]],
    roll:[[1.401,.124,.13],[1.477,.098,.107],[1.502,.054,.073]],
    pillbox:[[1.422,.096,.11],[1.479,.088,.108],[1.486,.081,.094]]
  }[cut]
  const deep=cut==='roll'||cut==='beret'
  const base=deep?1.334:cut==='pillbox'?1.396:1.359
  f.loft([[base,.101,.112],[base+.017,.109,.124],[base+.034,.107,.12],...crown],
    (a,j)=>j===1||j===2?tape:hat,16,([x,y,z],a,j)=>{
      const bias=cut==='beret'&&j>1?-.033:cut==='pillbox'?.032:0
      return face([x+bias,y+lean*x*(deep?.67:1),z-(cut==='pillbox'?.022:.008)])
    })
  if(cut==='roll')for(let i=0;i<3;i++){
    const h=i*.019
    braid([[-.101,1.359+h,-.048,.024],[-.116,1.38+h,.038,.021],
      [-.056,1.351+h,.101,.021],[.052,1.394+h,.104,.022],
      [.105,1.389+h,.04,.023],[.098,1.381+h,-.057,.019]],i===1?tape:hat,.021,8)
  }
  if(c.lady){
    const side=cut==='pillbox'?1:-1,b=cut==='pillbox'?1.427:1.388+lean*side*.098
    oval(side*.114,b,.024,.011,.018,.016,gilt)
    for(let j=0;j<3;j++){
      braid([[side*.112,b,.018,.005],[side*(.128+.006*j),b+.018,-.009,.014],
        [side*.118,b+.039+.013*j,-.067+j*.014,.003]],j===1?pearl:tape,.01,5)
    }
  }else if(cut!=='bowler'){
    const b=1.388-.104*lean+(cut==='snap'||cut==='trilby'?.015:0)
    for(const s of sides)oval(-.109,b,.021*s,.011,.011,.024,tape)
    if(cut==='snap'||cut==='trilby'){
      oval(-.117,b,.004,.008,.014,.008,gilt)
      braid([[-.116,b,.004],[-.119,b+.019,-.022],[-.115,b+.059,-.053]],tape,.004,4)
    }
  }
}

// At street range, retain the profile and colours at a few pixels wide.
export function distantFare(f,n){
  const {coat,lapel}=suits[suitOf(n)]
  const {cut,lady,skin,hair,hat,tape}=faces[faceOf(n)]
  const low=lady?-.031:-.026
  const brim=({tilt:.176,brim:.18,trilby:.162,straw:.173,snap:.17,bowler:.144})[cut]||.12
  const bare=cut==='waves'||cut==='marcel'
  f.loft([[.894,.222,.102],[1.075,.249,.109,-.019],[1.134,.091,.072,-.025]],
    (a,j)=>j===2?lapel:coat,7)
  f.loft([[1.121,.054,.062],[1.279+low,.087,.11,.012],[1.369+low,.09,.106,.023]],
    a=>cos(a)>.07?skin:hair,8)
  f.loft([[1.342+low,brim,brim+.012,.019],[1.368+low,brim,brim+.012,.019],
    [1.394+low,.113,.12,.013],[(bare?1.428:1.47)+low,.085,.107,.012]],
    (a,j)=>j===2&&!bare?tape:hat,8)
}
