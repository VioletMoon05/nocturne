import * as THREE from 'three'
import { hollows, weather } from './guttersRain.js'
import { pointing } from './guttersStone.js'
import { streetWorks, roadbed } from './roadWorks.js'
import { gutters } from './gutters.js'

// The lit and unlit parts of the pavement follow the facade on each side of
// every block. Each frontage occupies a narrow band in a shared texture, with
// a channel for ink, one for window light and one for the wine-red spill.
// The world geometry still supplies all reflected figures and moving lights.
const width=768, row=176, pixels=24, count=15
const interiors={hotel:7,showroom:10,'café':6,barber:8,cinema:9}
const shops=[1,2,11,12,13,14,3,4,5]

function impressions() {
  if(typeof document==='undefined'||!document.createElementNS)return null
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=row*count
  const g=canvas.getContext('2d')
  const rect=(x,z,w,h,c)=>{
    g.fillStyle=c
    g.fillRect(x-w*.5,z,w,h)
  }
  const shape=(points,c)=>{
    g.beginPath()
    g.moveTo(...points[0])
    for(let i=1;i<points.length;i++)g.lineTo(...points[i])
    g.closePath()
    g.fillStyle=c
    g.fill()
  }
  const cast=(x,z,low,high,w,h,color)=>{
    shape([[x-low*.5,z],[x+low*.5,z],[x+w+high*.5,z+h],[x+w-high*.5,z+h]],color)
  }
  const fall=(x,z,rx,rz,light,shade,skew=0)=>{
    g.save()
    g.translate(x,z)
    g.transform(rx,0,skew,rz,0,0)
    const gradient=g.createRadialGradient(0,0,0,0,0,1)
    gradient.addColorStop(0,light)
    gradient.addColorStop(.563,shade)
    gradient.addColorStop(1,'rgba(80,0,0,0)')
    rect(0,-1,2,2,gradient)
    g.restore()
  }
  function lintel(x,w,d,bright=false){
    cast(x,.112,w+.17,w+.283,.314,d+.886,'rgba(46,0,5,.76)')
    fall(x,d*.529,w*.721,d*1.26,'#ffaa17','#ba5d0a96',.207)
    cast(x,.128,w-.173,w-.022,.219,d-.022,bright?'#c08b296a':'#d9991b48')
    const n=Math.max(3,Math.round(w/1.273))
    for(let j=0;j<=n;j++) {
      const t=x-w/2+.142+(w-.284)*j/n
      cast(t,.062,.06,.12,.226,d+.537,'rgba(19,0,3,.37)')
    }
    for(const k of [.278,.683,1.02]){
      const dx=k*.226
      rect(x+dx,k*d,w,.059,'rgba(23,0,5,.35)')
    }
    cast(x,d+.071,w+.27,w+.652,.399,.388,'rgba(50,9,8,.39)')
    cast(x,d+.582,w-.133,w+.617,.682,.917,'rgba(88,29,6,.29)')
    for(const side of [-1,1]) {
      const u=x+side*w*.448
      cast(u,.098,.28,.326,.186,d*.8,'rgba(25,6,0,.28)')
      cast(u,.091,.038,.083,-.031,d*.8,'rgba(17,2,0,.36)')
    }
  }
  function awning(x,w,d,scallop) {
    cast(x,.028,w+.113,w+.058,.667,d+.655,'rgba(30,0,24,.77)')
    const n=Math.ceil(w/.476)
    for(let j=0;j<n;j++){
      const t=x-w*.5+w*(j+.5)/n
      cast(t,.08,w/n,w/n,.67,d+.648,j%2?'rgba(66,0,15,.43)':'rgba(81,3,88,.324)')
      if(scallop){
        g.beginPath()
        g.ellipse(t+.66,d+.65,w/n*.5,.23,0,0,Math.PI*2)
        g.fillStyle='rgba(34,2,34,.72)'
        g.fill()
      }
    }
    for(const s of [-1,1])cast(x+s*w*.5,.112,.073,.131,.649,d+.778,'rgba(11,1,0,.49)')
  }
  // The brightest part of each image is the illuminated opening. The
  // mullions and sill interrupt its footprint, which is raked outwards
  // across the slabs and loses its hard edge at the curb.
  function windowCast(x,w,run,skew,style='pale',bars=[-.29,.29]) {
    const wine=style==='red',sleep=style==='low',blue=style==='cool'
    const edge=wine?'#af0f92a3':sleep?'#9848213d':blue?'#80662960':'#d7732495'
    const wash=wine?'#93077378':sleep?'#78230631':blue?'#6e333462':'#a83e1062'
    fall(x,.262,w*.72,run+.236,edge,wash,skew*.633)
    cast(x,.077,w,w+.377,skew,run,wine?'rgba(223,9,185,.29)':sleep?'rgba(141,69,21,.16)':'rgba(228,131,46,.195)')
    for(const t of bars)cast(x+t*w,.082,.061,.123,skew+t*.382,run+.045,'rgba(12,0,0,.50)')
    const f=run*.416
    cast(x+skew*.416,f,w+.172,w+.167,skew*.051,.077,'rgba(29,0,3,.44)')
    cast(x+skew*.784,.784*run,w+.298,w+.316,skew*.044,.081,'rgba(21,0,2,.37)')
    cast(x+skew,run,w+.367,w+.389,skew*.032,.067,'rgba(26,0,7,.33)')
  }
  function joint(x,w,swing) {
    cast(x,.068,w,w*1.244,swing,2.283,'rgba(12,0,0,.532)')
    cast(x,.071,w*.382,w*.495,swing*1.293,2.784,'rgba(18,0,1,.329)')
    fall(x,.07,w*1.145,.723,'#120306f6','#240705d9',swing*.282)
    rect(x,.091,w+.095,.211,'rgba(9,0,2,.91)')
  }
  function opening(x,w,run,style) {
    const swing=x>0?-.29:.25
    const warm=style==='red'
    fall(x,.085,w*.786,run+.467,warm?'#da447ba3':'#da8f34b3',warm?'#84325372':'#9a553389',swing)
    cast(x,.086,w,w+.659,swing,run,warm?'rgba(236,87,81,.31)':'rgba(228,131,49,.23)')
    for(const s of [-1,1]){
      cast(x+s*w*.489,.068,.114,.249,s*.269+swing,run,'rgba(8,0,0,.48)')
      cast(x+s*w*.413,.067,.143,.077,-s*.467,.695,'rgba(25,0,8,.441)')
    }
  }
  for(let i=0;i<count;i++){
    g.save()
    g.translate(0,i*row)
    g.beginPath()
    g.rect(0,0,width,row)
    g.clip()
    g.translate(width*.5,16)
    g.scale(pixels,pixels)
    rect(0,-1,32,9,'#ff0000')
    if(!i){g.restore();continue}
    const cafe=i===6,hotel=i===7,salon=i===8,film=i===9,motor=i===10
    const classic=i<=2||i>=11
    if(hotel) {
      rect(0,-.2,4.941,4.376,'#130307f4')
      cast(0,4.131,4.929,5.588,.266,.893,'rgba(33,6,12,.627)')
      for(const s of [-1,1]){
        const x=s*5.52
        windowCast(s*10.069,2.597,3.177,.369*s,'pale',[-.408,-.321,.321,.408])
        opening(x,2.429,3.112,'red')
        for(const sign of [-1,1])windowCast(x+sign*1.73,.727,2.511,.413*sign,'red',[0])
        for(const [u,w] of [[2.72,.891],[8.285,.899],[11.783,.681]])joint(s*u,w,s*.338)
        fall(s*8.285,.757,1.34,1.972,'#ffae38d9','#bd59267d',-.231*s)
        cast(s*8.285,.134,.092,.258,.245*s,1.378,'rgba(74,19,0,.347)')
      }
    } else {
      const posts=classic?[3.017,6.034,9.051,12.068]:
        motor?[1.551,6.989,11.823]:i<6?[2.291,6.034,9.051,12.068]:[1.459,5.006,8.614,11.87]
      if(i===3)lintel(0,8.691,1.961)
      if(i===4){
        for(const s of [-1,1])awning(s*7.486,8.419,1.557,true)
        lintel(0,5.622,.991)
      }
      if(i===5)lintel(0,7.535,1.817)
      if(i===11||i===14)cast(0,.05,i===14?23:6.55,i===14?23.2:6.84,.218,1.996,'rgba(36,5,6,.758)')
      if(film) {
        cast(0,.02,11.354,11.954,.388,3.979,'rgba(52,5,18,.779)')
        fall(0,1.563,8.806,3.454,'#ff891893','#d1631e96')
        for(let j=0;j<3;j++)rect(j*.073,.686+j*.894,10.366,.311,'rgba(215,132,42,.258)')
      }
      if(cafe||salon) {
        const cover=cafe?24.044:6.105
        cast(0,.064,cover,cover+.227,.416,2.319,'rgba(37,8,16,.622)')
      }
      const colour=classic?'low':film?'red':motor?'cool':'pale'
      for(const s of [-1,1]) {
        for(let j=1;j<posts.length;j++){
          const x=(posts[j]+posts[j-1])*.5*s
          const w=posts[j]-posts[j-1]-(classic?.781:.591)
          const reach=2.689+.557*Math.sin(x*6.13+i*.87)
          const offset=.241-.623*s
          const bars=salon?[-.306,0,.306]:motor||cafe?[-.396,-.331,.331,.396]:[-.371,-.177,.177,.371]
          windowCast(x,w,reach,offset,colour,bars)
        }
        for(const u of posts) joint(u*s,classic?.443:.529,.23-s*.463)
        if(cafe)for(const x of [1.493,4.327,7.161,9.995]) {
          fall(x*s,1.314,1.195,1.619,'#ffc845f0','#d18a278b',-.083*s)
          fall(x*s,1.309,.707,.837,'#ffda69b3','#ffc86666',.037*s)
        }
        if(salon)fall(s*2.109,.672,1.613,1.911,'#bc793ede','#8749226c',.092)
        if(i===11||i===14){
          const n=i===11?1:3
          for(let j=1;j<=n;j++)fall(s*j*(i===11?2.18:3.31),1.174,1.558,1.741,'#eb965fc1','#b35b2654')
        } else if(classic)fall(s*2.316,.333,.784,1.516,'#df8d2eae','#87461a71')
        if(film)fall(s*4.716,1.573,3.322,2.638,'#cc364bb5','#aa0e626a')
      }
      opening(0,2.572,classic?1.741:3.113,film||i===13||i===1?'red':'warm')
      if(salon||i===11||i===14)fall(0,1.014,1.377,2.541,'#ffcb58cc','#de842797')
    }
    g.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.NoColorSpace
  map.flipY=false
  map.anisotropy=4
  return map
}

export function paving(ctx,uniforms) {
  const bytes=new Uint8Array(9*9*4)
  function face(i,j,turn,type) {
    bytes[((j+4)*9+i+4)*4+turn]=type
  }
  for(const room of ctx.rooms.values())face(room.i,room.j,room.turn,interiors[room.role])
  // Shops are assigned after the roadway. The lookup uploads on first use,
  // by which point the fronts and the board above every door are complete.
  ctx.shopPaving=(i,j,k,type)=>face(i,j,k,shops[type])
  const lookup=new THREE.DataTexture(bytes,9,9)
  lookup.magFilter=lookup.minFilter=THREE.NearestFilter
  lookup.needsUpdate=true
  const sheet=impressions()
  // The door and the figure passing it share the same projections.
  const paint=ctx.ink?.lightUniforms
  if(paint?.nDoorIndex){
    paint.nDoorIndex.value=lookup
    paint.nDoorImage.value=sheet
  }
  ctx.glow?.streetWindows?.(lookup,sheet)
  const outlets=gutters(ctx,uniforms)
  return {canopy:{value:null},setts:{value:streetWorks()},shopMap:{value:lookup},imprint:{value:sheet},
    hollows:{value:hollows()},...pointing(ctx,uniforms.curbLines.value,outlets)}
}

export const pavingMaps=/* glsl */ `
  #define STREET_PATINA
  uniform sampler2D shopMap;
  uniform sampler2D setts;
  uniform sampler2D imprint;
  uniform sampler2D hollows;
  uniform sampler2D canopy;
  uniform sampler2D stoneCut;
  uniform sampler2D stoneCourse;
  uniform sampler2D stoneLengths;
  uniform vec3 stoneLamp;
`

// Laid stone borders run along the curb and around each rounded corner.
// The last few metres of the lamp light fall across the wet cobbles and
// crossing. Reflections and the amber pools under moving cars pass over it.
export const pavingPaint=/* glsl */ `
  if(h<84.&&cameraPosition.y<18.){
    vec2 tileBlock=floor((p+24.)/48.);
    vec2 local=p-48.*tileBlock;
    vec2 u=abs(local);
    bool northSouth=u.y>u.x;
    float along=northSouth?local.x*sign(local.y):-local.y*sign(local.x);
    float sideDistance=strip-13.;
    float soft=max(.0013,dot(abs(apron.yz),pixel.yx));
    float nearRoad=close*(1.-smoothstep(10.,18.,cameraPosition.y));
    float gritFactor=.486+.618*grit.r+.238*gravel.x;
    float shade=1.;
    float frame=abs(along);
    if(sideDistance>-.63&&sideDistance<5.87&&frame<14.6){
      vec4 ward=texture2D(shopMap,(tileBlock+4.5)/9.);
      float style=northSouth?(local.y>0.?ward.x:ward.z):(local.x>0.?ward.y:ward.w);
      float band=floor(255.*style+.5);
      vec2 coord=vec2(.5+along/32.,(band+(16.+sideDistance*24.)/${row}.)/${count}.);
      coord+=vec2(gravel.xy-.5)*.00031;
      vec3 row=texture2D(imprint,coord).rgb;
      float trim=smoothstep(-.524,.016,sideDistance)*(1.-smoothstep(4.6,5.85,sideDistance));
      trim*=1.-smoothstep(11.8,14.2,frame);
      float opacity=trim*nearRoad;
      float inscription=.063+.938*row.r*row.r;
      float variation=.888+.199*patches.g+.143*wetness.b;
      shade*=mix(1.,inscription*variation,opacity);
      paint+=opacity*gritFactor*(1.-.687*seam)
        *(vec3(.119,.044,.017)*row.g+vec3(.083,.0049,.021)*row.b);
      float baseJoint=1.-smoothstep(.127,.884,sideDistance);
      float cornerPost=1.-smoothstep(.43,.935,abs(frame-11.74));
      shade*=1.-.721*opacity*baseJoint;
      shade*=1.-.497*opacity*cornerPost*(1.-smoothstep(.05,1.82,sideDistance));
    }
    // The standards are rooted in the slabs. Their light source projects
    // almost a metre beyond the base, slanting its shadow back to the wall.
    vec2 direction=step(vec2(0.),local);
    bool boulevard=abs(tileBlock.x)<3.&&
      (tileBlock.y==0.&&direction.y>0.||tileBlock.y==1.&&direction.y==0.);
    bool alongX=mod(tileBlock.x+tileBlock.y+direction.x+direction.y,2.)==0.||boulevard;
    vec2 post=(alongX?u:u.yx)-vec2(12.10,16.04);
    float under=length(post);
    float shaft=1.-smoothstep(.057,.142+.03*abs(post.y),abs(post.x));
    shaft*=smoothstep(-3.71,-.190,post.y)*(1.-smoothstep(-.06,.237,post.y));
    float base=1.-smoothstep(.193,.514,under);
    float flange=1.-smoothstep(.01,.086,abs(under-.364));
    shade*=1.-nearRoad*max(.953*base,.843*shaft);
    paint+=nearRoad*flange*vec3(.101,.062,.031);
    float kerb=rimDistance;
    float clocking=frame,drainRun=128.;
    if(abs(kerb)<.91){
      vec2 toe=local+kerb*apron.yz;
      float q=abs(toe.x)>abs(toe.y)?(toe.x>.0?.5:2.5)+.5*toe.y/toe.x:(toe.y>.0?1.5:3.5)-.5*toe.x/toe.y;
      float row=max(abs(tileBlock.x),abs(tileBlock.y))<3.5?24.5+tileBlock.x+tileBlock.y*7.:49.5;
      vec2 uv=vec2((.5+256.*q)/1025.,row/50.);
      vec4 ticks=texture2D(stoneLengths,uv);
      clocking=dot(ticks.rg,vec2(256.,1.))*(255./384.);
      drainRun=dot(ticks.ba,vec2(256.,1.))*(255./512.);
    }
    float edgeSoft=max(.002,curbWidth);
    float period=.626;
    float interval=abs(fract(clocking/period+.5)-.5)*period;
    float details=nearRoad*(1.-smoothstep(.023,.179,soft));
    float nearStone=nearWet*(1.-smoothstep(5.19,13.67,h));
    if(tram&&!sidewalk){
      float gauge=abs(abs(p.y-24.)-3.3);
      float reach=abs(gauge-.7175);
      float brass=stroke(abs(reach-.038),.009,lineWidth);
      float flange=stroke(abs(reach-.077),.018,lineWidth);
      float span=.287+.52*wetness.x+.582*gravel.z;
      float shoulder=stroke(abs(gauge-.977),.013,lineWidth);
      float basalt=stroke(abs(gauge-1.066),.096,lineWidth);
      float join=stroke(abs(fract(p.x*.66+.5)-.5),.015,soft);
      float drain=basalt*join;
      paint+=details*vec3(.163,.117,.071)*brass*span;
      paint+=details*vec3(.029,.036,.055)*shoulder*gritFactor;
      shade*=1.-details*max(.763*flange,basalt*(.321+.561*drain));
    }
    if(sidewalk&&kerb<.79){
      float joints=stroke(interval,.009,soft)*(1.-.682*nearStone);
      float edgeBand=1.-smoothstep(.168,.172+edgeSoft,abs(kerb-.189));
      float key=stroke(abs(kerb-.282),.007,edgeSoft);
      float bevel=stroke(abs(kerb-.052),.013,edgeSoft);
      float groove=stroke(abs(kerb-.38),.014,edgeSoft);
      float diamond=abs(kerb-.166)+.676*abs(interval-.155);
      float setting=stroke(abs(diamond-.072),.009,edgeSoft+.268*soft);
      float center=stroke(diamond,.028,edgeSoft+.248*soft);
      float gold=key+bevel*.679+setting*.86+center*.994;
      // On the central shopping walks the coping carries a brass palmette.
      // Use the survey distance, so it turns corners without changing pitch.
      if (nearWet>.0 && kerb>.0 && kerb<.39 && curb>.74 &&
          max(abs(tileBlock.x),abs(tileBlock.y))<=1.) {
        vec2 xy=vec2(interval-.1565,kerb-.066);
        float arc=length(xy);
        float aa=clamp(.48*max(soft,edgeSoft),.001,.032);
        float cut=stroke(arc,.139,aa)*smoothstep(-aa,aa,xy.y);
        float f=abs(xy.x);
        float rib=min(f,min(abs(.866*f-.5*xy.y),abs(.5*f-.866*xy.y)));
        float sun=stroke(arc,.036,aa)+stroke(abs(arc-.052),.005,aa);
        float fan=max(stroke(rib,.006,aa),stroke(abs(arc-.126),.007,aa));
        float foil=cut*max(sun,fan*smoothstep(.051,.069,arc));
        float frameGold=key+.78*bevel+.72*stroke(abs(kerb-.239),.006,aa);
        float intact=smoothstep(.125,.55,grit.w*.45+gravel.x*.39+wetness.z*.16);
        float visibility=nearWet*(1.-smoothstep(.010,.047,aa));
        gold=mix(gold,(frameGold+foil*1.25)*intact,visibility);
        float glint=clamp(.31+.52*warm+.62*water+.61*grit.w,.35,1.67);
        // The darker cut underneath a brass insert is visible where it
        // has worn away. The bevel catches one moving crescent of light.
        float inset=stroke(abs(arc-.126),.014,aa)*smoothstep(-aa,aa,xy.y);
        vec2 sunDir=vec2(dot(across,apron.yz)*sign(xy.x),-dot(tangent,apron.yz));
        float bevelSun=clamp(dot(vec2(f,xy.y),sunDir)*7.,.0,1.);
        paint*=1.-visibility*(.41*inset+.17*cut);
        paint+=visibility*(gold*glint*vec3(.159,.084,.026)+cut*vec3(.003,.013,.014)
          +.193*bevelSun*inset*gold*vec3(1.,.74,.36));
        #ifdef PAVING_SCANS
          // The shallow chisel cut and the ridge of the rib are about
          // three millimetres apart. Keep them together below a pixel.
          float detail=survey*(1.-smoothstep(.0019,.007,aa));
          if(detail>.0){
            float edge=min(abs(arc-.039),abs(abs(arc-.052)-.005));
            edge=min(edge,min(abs(arc-.119),abs(arc-.133)));
            if(arc>.067&&arc<.119)edge=min(edge,abs(rib-.006));
            float raised=stroke(edge,.0019,aa)*cut;
            float chase=stroke(edge,.0048,aa)*cut;
            float rim=stroke(abs(kerb-.232),.0023,aa)+stroke(abs(kerb-.29),.002,aa);
            float wear=clamp(.62+.76*strata.a+.54*(gravel.g-.5)-.49*strata.b,.11,1.);
            float fleck=clamp(.76+1.71*strata.g+1.17*strata.a,.2,1.41);
            float aged=detail*(1.-wear)*foil;
            paint*=1.-detail*(.384*chase+.093*cut)-.51*aged;
            paint+=aged*vec3(.006,.033,.028);
            paint+=detail*fleck*(raised*(.391+bevelSun*1.48)+rim)*vec3(.501,.262,.073);
            clearReturn*=1.-detail*(.42*foil+.208*chase);
          }
        #endif
      }
      shade*=1.-details*clamp(.442*edgeBand+.472*groove+.738*joints*edgeBand,0.,.946);
      paint+=details*gritFactor*(gold*vec3(.109,.061,.029)+edgeBand*vec3(.018,.019,.027));
      shade*=1.-details*edgeBand*.233;
      clearReturn*=1.-details*clamp(.472*edgeBand+.411*joints+.516*groove,.0,.951);
    }else if(!sidewalk){
      float gorge=stroke(abs(kerb+.213),.166,edgeSoft);
      float grate=stroke(interval,.018,soft)*(1.-.753*nearStone);
      ${roadbed}
    }
    float ownCorner=1.-smoothstep(13.32,17.412,frame);
    shade*=1.-.244*nearRoad*ownCorner*max(0.,1.-abs(sideDistance-.327)*.755);
    paint*=mix(vec3(.193,.221,.373),vec3(1.),clamp(shade,0.,1.));
    // The bevel and facing of every cut stone follow this block's rim.
    ${weather}
  }
`
