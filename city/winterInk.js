import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { random } from './draft.js'
import { patina } from './winterPatina.js'
import { quarterSurface } from './quarterSurface.js'

const panels={
  main:[0,0,1024,182],tea:[0,182,512,96],seed:[512,182,512,96],
  orchid:[0,278,256,370],wings:[256,278,256,370],
  free:[512,278,256,82],night:[768,278,256,82],gate:[512,360,512,96],
  moth:[768,360,256,82],
  vander:[512,456,512,96],number:[512,552,256,96],cafe:[768,552,256,96],
  lily:[0,648,256,376],palm:[256,648,256,376],rose:[512,648,256,376],iris:[768,648,256,376],
}
export function labelUV(id,left=1,top=1,right,bottom){
  const [a,b,s,t]=panels[id],l=(a+left)/1024,r=(a+(right??s-1))/1024
  const m=1-(b+(bottom??t-1))/1024,n=1-(b+top)/1024
  return [[l,m],[r,m],[r,n],[l,n]]
}
export function notice(d,id,x,y,z,w,h,color=0xffffff){
  // The second (interior) fascia reads through both walls of glass on
  // the approach, 50 m from the eye. Lift each porcelain sign out of its
  // dark backboard on a rolled rim. Never put a second face behind the
  // lettering at decal depth.
  const v=z+(w>1?.046:.019),b=w>.5?.021:.006
  const rim=(r,k)=>[[x-w*.5-r,y-r,k],[x+w*.5+r,y-r,k],[x+w*.5+r,y+h+r,k],[x-w*.5-r,y+h+r,k]]
  const p=rim(0,v),q=rim(b,z-.027)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    d.face([p[i],q[i],q[j],p[j]],i===2?0xf3bd79:0xa57041,'metal')
  }
  d.face(p,color,'botanical',labelUV(id))
}

function enamel(){
  if(!globalThis.document||!globalThis.Path2D)return null
  const c=document.createElement('canvas')
  c.width=1024;c.height=1024
  const g=c.getContext('2d'),rng=random(71732)
  const ink='#0a1820',teal='#123337',green='#1b5256',gold='#dd9954',lemon='#ffe3a1',mint='#88dec2'
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const line=(color,w,s)=>{g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(s))}
  const oval=(x,y,w,h,color,a=0)=>{
    g.beginPath();g.ellipse(x,y,w,h,a,0,2*Math.PI);g.fillStyle=color;g.fill()
  }
  const text=(s,x,y,size,w,color=lemon,style='bold',face='Georgia')=>{
    g.font=style+' '+size+'px '+face;g.fillStyle=color
    g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)
  }
  const cell=(id,bg,paint)=>{
    const [x,y,w,h]=panels[id]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    rect(bg,0,0,w,h)
    g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(6,6,w-12,h-12)
    g.lineWidth=1;g.strokeRect(11,11,w-22,h-22)
    paint(w,h)
    g.restore()
  }
  cell('main',teal,()=>{
    const slate=g.createLinearGradient(0,17,0,165)
    slate.addColorStop(0,'#43303a')
    slate.addColorStop(.34,'#191327')
    slate.addColorStop(.94,'#0b222f')
    slate.addColorStop(1,'#361428')
    rect(slate,23,17,978,148)
    line('#dc956a',2,'M57 63 Q82 59 82 26 H934 Q938 54 968 63 M60 144 H965')
    text('V  A  N  D  E  R',512,46,31,369,gold,'bold','Arial')
    const s='WINTER   GARDEN'
    const pearl=g.createLinearGradient(0,70,0,142)
    for(const [y,col]of [[0,'#ffcf80'],[.42,'#fffed5'],[.48,'#fff7b1'],[.54,'#ffc77f'],[1,'#ffebc2']])
      pearl.addColorStop(y,col)
    g.shadowColor='#fa7129';g.shadowBlur=12
    text(s,512,115,92,862,'#ef9559')
    g.shadowBlur=0
    text(s,512,118,92,861,'#72313a')
    text(s,512,112,92,862,pearl)
    for(const side of [-1,1]){
      g.save();g.translate(512,0);g.scale(side,1)
      for(let i=0;i<3;i++)rect(gold,164+17*i,37+i*8,239-i*46,2)
      line(gold,3,'M446 103 L467 67 L486 103 L467 141 Z')
      oval(467,104,9,19,mint)
      g.restore()
    }
  })
  const labels={tea:'STARDUST   •   TEA',seed:'SEED   EXCHANGE',gate:'NORTH   QUAY',vander:'VANDER   STREET',free:'OPEN  ALL  NIGHT',night:'MOON  ORCHID',moth:'MOON  MOTHS',number:'PALM  HOUSE',cafe:'TEA  •  10¢'}
  for(const [id,s]of Object.entries(labels))cell(id,id==='seed'||id==='cafe'?'#672237':teal,(w,h)=>{
    text(s,w*.5,h*.539,h*.49,w-43,lemon,'bold',id==='free'||id==='night'||id==='moth'?'Arial':'Georgia')
  })
  for(const wing of [false,true])cell(wing?'wings':'orchid',ink,()=>{
    rect(wing?green:'#492039',14,14,228,342)
    text('V  A  N  D  E  R',128,39,19,184)
    text('WINTER  GARDEN',128,61,17,190,gold)
    for(let i=0;i<25;i++){
      const x=32+rng()*194,y=75+rng()*157
      rect(lemon,x,y,2,2)
    }
    oval(128,175,90,91,lemon)
    oval(141,155,85,82,wing?ink:'#5a2140')
    for(const s of [-1,1]){
      g.save();g.translate(128,176);g.scale(s,1)
      if(wing){
        g.fillStyle='#339b89'
        g.fill(new Path2D('M0 -6 Q46 -51 95 -54 Q87 20 32 12 Q77 42 19 87 Q43 52 4 25Z'))
        line(gold,3,'M0 -6 Q46 -51 95 -54 Q87 20 32 12 Q77 42 19 87 Q43 52 4 25Z')
        oval(59,-21,13,14,gold);oval(63,-25,11,10,ink);oval(63,-24,3,4,lemon)
        line(gold,3,'M1 0 L90 -49 M4 0 Q29 -1 68 -3 M4 15 Q37 20 24 62')
      }else{
        oval(36,-27,33,58,'#f4a395',.881)
        oval(44,4,51,26,'#d66371',.331)
        oval(16,-27,23,56,'#ffe9ca',.42)
        oval(29,12,25,49,'#87e3cd',-.701)
        oval(9,11,17,38,'#90263c',-.26)
      }
      g.restore()
    }
    oval(128,176,6,26,gold)
    text(wing?'Moon moths':'Night orchids',128,289,34,205,lemon,'italic')
    text(wing?'E N A M E L   W I N G S':'A F T E R   D U S K',128,321,13,209,mint,'bold','Arial')
  })
  for(const [id,title,bg,hue,count]of [
    ['lily','Water Lily','#882731','#efaf98',9],['palm','Fan Palm',green,'#428367',15],
    ['rose','Tea Rose','#a56433','#ba243c',14],['iris','Blue Iris','#30406b','#4160c5',5]
  ])cell(id,bg,()=>{
    text('V A N D E R',128,43,27,201,lemon)
    oval(128,166,98,105,'#f3d7a3')
    line(green,6,'M100 258 Q136 215 128 140')
    for(const s of [-1,1])oval(117+s*36,208,17,49,green,.839*s)
    for(let j=0;j<count;j++){
      const a=id==='palm'?(j-7)*.173:j*2.41
      const r=id==='palm'?46:id==='rose'?51-j*2.447:35
      oval(128+r*Math.sin(a),148-r*Math.cos(a),id==='palm'?8:22,r+.5,j%2?hue:id==='palm'?green:'#e26559',a)
    }
    oval(128,142,15,17,gold)
    text(title,128,304,44,209,lemon,'italic')
    text('F I N E    S E E D S',128,344,18,188,lemon,'bold','Arial')
  })
  for(let i=0;i<21673;i++)rect(i%2?'#ffdca31a':'#08172a28',rng()*1024,rng()*1024,1.5+rng(),.6+rng())
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4
  map.name='Vander • enamel and handbills'
  return map
}

const vertex=`
  varying vec3 p,n,col;
  varying vec2 leaf;
  void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;
    n=mat3(modelMatrix)*normal;
    leaf=uv;
    col=color;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const common=`
  varying vec3 p,n,col;
  uniform float seconds;
  float hash(vec2 x){
    vec3 u=fract(vec3(x.xyx)*vec3(.0831,.1193,.0917));
    u+=dot(u,u.zxy+36.571);
    return fract((u.x+u.y)*u.z);
  }
  float wrap(vec2 p){
    vec2 cell=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
      mix(hash(cell+vec2(0.,1.)),hash(cell+vec2(1.)),f.x),f.y);
  }`
export function gardenInks(ctx){
  const surface=(name,code,opts={})=>new THREE.ShaderMaterial({
    name:'Vander • '+name,vertexColors:true,toneMapped:false,vertexShader:vertex,
    uniforms:{seconds:{value:0}},
    fragmentShader:HAZE_GLSL+common+code,...opts
  })
  // Jewellery and blown-glass cameos carry hand-cut colour facets, a
  // rippled rolled-glass reflection and the fine scan in the other lamps.
  const opal=surface('iridescent enamel',`
    uniform sampler2D glassgrain;
    void main(){
      vec3 eye=normalize(cameraPosition-p);
      vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
      vec2 a=abs(N.y)>.684?p.xz:vec2(abs(N.x)>.687?p.z:p.x,p.y);
      vec4 vein=texture2D(glassgrain,a*.69);
      float surface=wrap(a*6.3+.483*wrap(a*2.8));
      float edge=1.-smoothstep(.07,.793,abs(dot(eye,N)));
      vec3 reflected=reflect(-eye,N);
      float pattern=sin(a.y*6.+surface*.56+sin(a.x*2.2+surface*.774));
      float shine=pow(max(0.,dot(reflected,normalize(vec3(-.222,.385,.83)))),28.);
      float lunar=pow(max(0.,dot(reflected,normalize(vec3(.463,-.109,.88)))),15.);
      float high=smoothstep(.08,.719,reflected.y+surface*.14);
      vec3 rgb=col*(.742+.443*surface+.221*pattern+.086*high+.784*(vein.b-.337));
      rgb+=edge*vec3(.143,.068,.107)*(.246+surface)+vec3(.017,.023,.054)*high;
      float body=smoothstep(.021,.413,max(col.r,col.g));
      rgb+=(shine*vec3(.629,.36,.211)+lunar*vec3(.223,.295,.376))*(.23+.77*body);
      gl_FragColor=vec4(haze(rgb,p,.069),1.);
      #include <colorspace_fragment>
    }`,{uniforms:{glassgrain:{value:ctx.materials.marble.userData?.veins??ctx.materials.slate.map}},side:THREE.DoubleSide})
  const glasshouse=surface('leaded glass',`
    uniform sampler2D district;
    uniform sampler2D rain;
    uniform sampler2D lyric;
    uniform float streetLit;
    uniform float theatre;
    float zone(vec2 pos,vec2 px){
      vec2 rect=abs(pos-.5);
      vec2 value=1.-smoothstep(.5-px,.5+px,rect);
      return value.x*value.y;
    }
    void main(){
      vec3 q=p+vec3(96.,0.,144.);
      vec3 eye=normalize(cameraPosition-p);
      vec3 m=abs(normalize(n));
      vec2 a=vec2(p.x*m.z+p.z*m.x,p.y+p.z*m.y);
      if(m.y>.6)a=p.xz;
      vec2 uv=a*vec2(8.1,7.7);
      float r=hash(floor(uv));
      vec2 b=fract(uv)-vec2(.18+.64*r,.21+.53*hash(floor(uv)+9.1));
      b.y*=.73;
      float dew=(1.-smoothstep(.022,.065,length(b)))*smoothstep(.67,1.,r);
      float f=length(cameraPosition-p);
      float rim=pow(max(0.,1.-abs(dot(eye,normalize(n)))),3.);
      float mist=wrap(a*1.46);
      float night=wrap(a*vec2(2.18,.37)+vec2(0.,seconds*.015));
      float glow=.59+.33*sin(p.y*.473)+.33*mist+.147*night;
      vec3 rgb=col*glow+vec3(.025,.043,.084)*rim;
      // The glass picks up two colours from the trellis and a cream
      // reflection of the brightest room across the avenue. Broad lobes
      // are stationary in the house, glints travel with the eye.
      vec3 reflected=reflect(-eye,normalize(n));
      vec2 wing=abs(q.xz);
      float hanging=length(vec3(wing.x-9.964,p.y-3.946,wing.y-14.047));
      float wings=1./(1.+.341*hanging*hanging);
      float violet=exp(-.293*abs(p.y-5.91))*smoothstep(7.,12.3,max(wing.x,wing.y));
      float crown=smoothstep(11.6,17.6,p.y);
      vec2 bay=vec2(dot(reflected.xz,vec2(1.,-1.)),reflected.y);
      bay+=.037*(mist-.54);
      float glint=pow(max(0.,cos(18.*bay.x)),6.)*pow(max(0.,cos(34.*bay.y)),3.)*rim;
      float east=step(0.,q.x*q.z);
      rgb+=vec3(.244,.062,.37)*violet*night+mix(vec3(.13,.538,.863),vec3(1.032,.391,.118),east)*wings;
      float edge=smoothstep(12.,13.,wing.y)*smoothstep(6.,8.,wing.x);
      float rondel=length(vec2(wing.x-10.03,p.y-3.876));
      float petals=exp(-1.08*rondel)*edge;
      rgb+=mix(vec3(.112,.181,.374),vec3(.743,.031,.103),east)*petals;
      rgb+=crown*vec3(.037,.28,.339)*(.419+mist);
      rgb+=vec3(.581,.397,.214)*glint;
      rgb+=vec3(.3,.39,.44)*dew*(1.-smoothstep(4.,13.,f));
      float alpha=.206+.28*rim+.113*night+.14*m.y+.32*smoothstep(21.,95.,f)+.069*edge;
      // On the four lower elevations the glass sees the same lamp
      // rows and shopfronts as the windows opposite. Reverse their
      // projected position across the real plane of each wall. Droplet
      // relief moves highlights without disturbing the distant mip level.
      if(streetLit>.5&&max(wing.x,wing.y)>12.82&&m.y<.01&&p.y<6.442){
        vec2 dir=m.xz*sign(q.xz);
        vec2 across=vec2(dir.y,-dir.x);
        float side=dot(dir,eye.xz);
        float fade=smoothstep(.02,.19,side)*(1.-smoothstep(14.,34.,f));
        float axis=dot(p.xz,dir),band=floor(axis/48.+.5);
        float face=dir.x>.5?1.:dir.x<-.5?3.:dir.y>.5?0.:2.;
        float reach=35.+48.*band-axis;
        vec2 tangent=vec2(dot(eye.xz,across),-eye.y)/max(.071,side);
        vec2 aim=vec2(-dot(p.xz,across),p.y)+tangent*reach;
        aim+=vec2(.064,.047)*(mist-.41);
        float bandY=face*8.+band+5.-(3.+min(40.,abs(aim.y)*2.765))/48.;
        vec2 opposite=vec2(.5+aim.x/384.,1.-bandY*(48./1664.));
        float span=(1.-smoothstep(161.,192.,abs(aim.x)))*(1.-smoothstep(10.,26.,abs(aim.y)));
        vec4 film=texture2D(rain,a*vec2(.682,.416));
        vec2 ripple=(film.rg-.502)*vec2(.008,.004);
        vec3 reflection=textureGrad(district,opposite+ripple,dFdx(opposite),dFdy(opposite)).rgb;
        if(dir.y>.9&&theatre>.5){
          // The radio house across Vander is built after the street.
          // Project its real lettering, soffit lights and music bills
          // from their own heights and setbacks into the southern panes.
          vec2 over=aim-vec2(96.,0.);
          vec2 fascia=over-.532*tangent;
          float lane=clamp(floor(fascia.x/8.086+.5),-1.,1.);
          float centre=1.-abs(lane);
          vec2 box=vec2(7.129+centre*.691,1.203);
          vec2 start=vec2(8.086*lane,5.8555);
          vec2 local=(fascia-start)/box+.5;
          vec2 size=vec2(.75,.125+centre*.015625);
          vec2 anchor=vec2(0.,lane<-.5?.125:lane>.5?.0:.859375);
          vec2 coord=anchor+size*clamp(local,.01,.99);
          vec2 dx=dFdx(fascia)*size/box,dy=dFdy(fascia)*size/box;
          vec3 print=textureGrad(lyric,coord+ripple,dx,dy).rgb;
          float name=zone(local,clamp(fwidth(fascia)/box,.001,.173));
          reflection=mix(reflection,print*1.18,name);
          vec2 poster=over-.421*tangent;
          float id=poster.x<0.?2.:poster.x>7.52?0.:1.;
          vec2 origin=vec2(id>1.5?-10.481:id<.5?10.481:4.493,1.9605);
          vec2 dims=vec2(1.313,2.593);
          vec2 bill=(poster-origin)/dims+.5;
          vec2 delta=vec2(.25,.5);
          vec2 cover=vec2(id*.25,.25)+delta*clamp(bill,.03,.97);
          vec3 paper=textureGrad(lyric,cover+ripple,dFdx(poster)*delta/dims,dFdy(poster)*delta/dims).rgb;
          reflection=mix(reflection,paper*.881,zone(bill,clamp(fwidth(poster)/dims,.001,.191)));
          vec2 light=over-1.231*tangent;
          float penumbra=dot(fwidth(light),fwidth(light));
          vec2 bulb=vec2(light.x-1.489*clamp(floor(light.x/1.489+.5),-7.,7.),light.y-4.267);
          reflection+=vec3(.764,.364,.151)*exp2(-12.*dot(bulb,bulb))/(1.+penumbra*6.);
        }
        float floorFade=.257+.743*smoothstep(-.29,.05,aim.y);
        rgb+=reflection*span*fade*floorFade*(.744+1.289*rim);
        rgb+=vec3(.136,.177,.223)*(film.a+.816*film.b)*fade;
        alpha+=fade*(.079*rim+.22*film.b+.087*film.a);
      }
      gl_FragColor=vec4(haze(rgb,p,.12),clamp(alpha,.2,.91));
      #include <colorspace_fragment>
    }`,{transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
      uniforms:{seconds:{value:0},district:{value:null},rain:{value:null},streetLit:{value:0},
        lyric:{value:null},theatre:{value:0}}})
  const mirror=surface('lily pool',`
    void main(){
      vec2 q=p.xz+vec2(96.,144.);
      vec3 eye=normalize(cameraPosition-p);
      float r=length(q);
      float t=seconds;
      float ripple=sin(31.*r-t*3.6+wrap(q*6.)*2.28);
      float relief=wrap(q*vec2(2.7,5.1)+vec2(.09,-.24)*t);
      vec2 v=q+eye.xz*.243+vec2(.034*ripple,.111*relief);
      float gleam=pow(max(0.,cos(v.y*6.2+v.x+relief*3.)),11.);
      float petal=exp(-.48*dot(v,v));
      vec3 rgb=mix(vec3(.004,.031,.045),vec3(.031,.336,.257),relief*.639+.45*petal);
      rgb+=vec3(.078,.31,.26)*max(0.,ripple)*gleam;
      rgb+=vec3(.827,.377,.097)*pow(max(0.,sin(6.*atan(v.y,v.x)+relief)),16.)*gleam;
      rgb*=.19+.81*smoothstep(0.,.468,3.018-r);
      gl_FragColor=vec4(haze(rgb,p,.01),1.);
      #include <colorspace_fragment>
    }`)
  return {...ctx.materials,...quarterSurface(ctx),...patina(ctx,surface),glasshouse,mirror,opal,
    botanical:ctx.ink(0xffffff,{map:enamel(),vertexColors:true,emissive:.815,lit:.162,rim:.077,
      scan:ctx.materials.metal?.userData?.veins,profile:[3.774,.667,.363,1.315]})}
}
