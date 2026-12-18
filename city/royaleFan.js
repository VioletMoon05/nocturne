import * as THREE from 'three'
import { Draft, TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { HAZE_GLSL } from '../render/ink.js'
import { crank, premiere } from './royalePremiere.js'
import { tubeLetters, electrics } from './royaleTubes.js'

const brass=0xcb8453, straw=0xffcd7e, ivory=0xffe4ad, umber=0x572c2b
const rose=0xff284d, wine=0x6c1939, blue=0x37c7ff, midnight=0x0e2244
const sides=[-1,1], centre=8.453

// Two movements on the same spindle. The compass turns over a stationary
// dial. Behind it the blue and ruby panes light in order, from the foot
// of each feather to the cut stone at the tip. The vertex attributes carry
// a circuit number and a phase, so no geometry is uploaded as it turns.
function enamel(ctx,stage) {
  const clock={value:0}
  const motor=new THREE.ShaderMaterial({
    name:'The Royale • opal glass',vertexColors:true,toneMapped:false,
    uniforms:{clock,veins:{value:ctx.materials.diffuser.userData.veins}},
    vertexShader:`
      uniform float clock;
      uniform float voltage[19];
      ${crank}
      varying vec3 glass;
      varying vec3 world;
      varying vec2 localPane;
      void main(){
        vec3 p=position;
        localPane=p.xy;
        float bank=uv.y, phase=uv.x;
        float power=1.;
        if(bank>6.5){
          power=(.82+.56*cos(phase*1.377+clock*7.4))*mix(.014,1.,voltage[18]);
        }else if(bank>5.5){
          int letter=int(phase/.053+.5)+(p.y<5.46?9:0);
          power=(.98+.081*sin(clock*1.892+phase))*mix(.015,1.,voltage[letter]);
        }else if(bank>4.5){
          float side=sign(p.x);
          vec3 pin=theatrePin(side);
          p=pin+theatreArc(side)*(p-pin);
        }else if(bank>3.5){
          float t=fract(clock*.221-phase);
          power=.844+.892*(smoothstep(.04,.116,t)-smoothstep(.121,.383,t));
        }else if(bank>2.5){
          float a=clock*.124;
          vec2 q=p.xy-vec2(0.,${centre});
          p.xy+=mat2(cos(a)-1.,-sin(a),sin(a),cos(a)-1.)*q;
          power=1.+.31*pow(max(0.,cos(2.*a+phase)),6.);
        }else if(bank>1.5){
          float k=max(0.,cos(clock*2.976-phase));
          power=.66+.91*k*k*k;
        }else if(bank>.5){
          float t=fract(clock*.221-phase);
          float sweep=smoothstep(.07,.19,t)*(1.-smoothstep(.24,.48,t));
          power=.998+sweep*.93;
        }
        world=(modelMatrix*vec4(p,1.)).xyz;
        glass=power*color;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader:`
      ${HAZE_GLSL}
      varying vec3 glass;
      varying vec3 world;
      varying vec2 localPane;
      uniform sampler2D veins;
      void main(){
        vec3 v=normalize(cameraPosition-world);
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        vec3 ray=reflect(-v,n);
        float seam=texture2D(veins,localPane*.63).b-.416;
        float shine=pow(max(dot(ray,normalize(vec3(-.37,.21,-.92))),0.),80.);
        vec3 lit=glass*(1.+seam*1.13)+vec3(.42,.61,.85)*shine;
        gl_FragColor=vec4(haze(lit,world,1.),1.);
        #include <colorspace_fragment>
      }
    `
  })
  const d=new Draft({opal:motor},'The Royale • firebird')
  electrics(motor,{center:stage.world(0,5.751,2.334),normal:[stage.s,0,stage.c],
    pitch:457*5.753/(510*9),subtitle:295*5.753/(510*9)})
  const face=(p,c,phase=0,bank=0)=>{
    const colors=typeof c==='number'?p.map(()=>c):c
    paint(d,p,colors,'opal',p.map(()=>[phase,bank]))
  }
  for(let i=-5;i<=5;i++)blade(ctx,stage,face,i)
  ribbon(face)
  compass(face)
  tubeLetters(stage,face)
  const shafts=premiere(ctx,stage,face,clock)
  const group=d.finish(ctx.scene)
  group.add(shafts)
  group.position.set(...stage.world(0,0,0))
  group.rotation.y=Math.atan2(stage.s,stage.c)
  const reduce=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  ctx.updates.push((dt,t)=>{
    const eye=ctx.camera.position
    group.visible=eye.y<67&&group.position.distanceToSquared(eye)<158*158
    if(group.visible&&!reduce)clock.value=t
  })
}

function blade(ctx,d,face,i){
  const j=Math.abs(i),a=i*.146,z=1.663-j*.122
  const h=9.697-j*.927,w=.567-j*.017
  const core=j===5?rose:j?blue:straw
  const dark=j===5?wine:j?midnight:umber
  const flash=j===5?0xff9a76:j?0xb7f3ff:ivory
  const pt=(x,y,k=0)=>[x*cos(a)+y*sin(a),7.583+y*cos(a)-x*sin(a),z+k]
  const cut=(gap,k)=>[pt(-.074,.219,k),pt(.074,.219,k),pt(w-gap,h-.867,k),
    pt(0,h-1.68*gap,k),pt(gap-w,h-.867,k)]
  const rim=cut(0,0),inside=cut(.054,.046),inner=cut(.124,.016)
  const back=cut(0,-.227)
  d.face(back.slice().reverse(),umber,'metal')
  for(let n=0;n<5;n++){
    const m=(n+1)%5
    d.face([back[n],back[m],rim[m],rim[n]],n<3?brass:umber,'metal')
    if(!n)continue
    face([rim[n],rim[m],inside[m],inside[n]],[umber,brass,ivory,straw])
    face([inside[n],inside[m],inner[m],inner[n]],[ivory,straw,brass,umber])
  }
  face(inner,dark)
  // The two faces of each chevron meet on the raised central vein.
  const count=5+Math.floor(h*.51)
  for(let n=0;n<count;n++){
    const u=n/count,v=(n+1)/count
    const y=q=>1.08+q*(h-1.976),b=q=>.065+q*(w-.201)
    const phase=.055*j+.47*u
    for(const s of sides){
      const facet=[pt(0,y(u)-.255,.108),pt(s*b(u),y(u),.033),
        pt(s*b(v),y(v)-.042,.033),pt(0,y(v)-.297,.108)]
      const base=tint(core,s<0?.126:.062),light=tint(core,s<0?.58:.334)
      face(s<0?facet.reverse():facet,[base,dark,light,base],phase,1)
      const strip=[pt(s*b(u)*.68,y(u),.068),pt(s*b(u),y(u),.053),
        pt(s*b(v),y(v),.053),pt(s*b(v)*.68,y(v),.068)]
      face(s<0?strip.reverse():strip,[core,flash,core,tint(core,.56)],phase,1)
      // Each shingle has a bevel of its own. A line of leading runs back
      // into the spine, catching the passing chase light on only one edge.
      const lip=[pt(0,y(v)-.296,.112),pt(s*b(v),y(v)-.041,.061),
        pt(s*b(v),y(v)-.01,.064),pt(0,y(v)-.262,.131)]
      face(s<0?lip.reverse():lip,s<0?[dark,brass,ivory,straw]:[umber,brass,straw,umber],phase,1)
    }
    const v0=y(u)-.248
    face([pt(0,v0-.119,.117),pt(.048,v0,.12),pt(0,v0+.121,.117),pt(-.048,v0,.12)],
      [brass,ivory,straw,ivory],phase,1)
  }
  for(const s of sides){
    const x=s*(w-.132)
    const tip=[pt(0,h-1.52,.139),pt(x,h-.89,.036),pt(0,h-.229,.053)]
    face(s<0?tip.reverse():tip,[dark,core,flash],.055*j+.51,1)
    const gem=[pt(0,h-1.291,.157),pt(s*.213,h-.849,.164),pt(0,h-.398,.121)]
    const keel=pt(0,h-.86,.241)
    const low=[gem[0],gem[1],keel], high=[keel,gem[1],gem[2]]
    face(s<0?low.reverse():low,[brass,s<0?straw:umber,ivory],.055*j+.53,1)
    face(s<0?high.reverse():high,[ivory,s<0?flash:brass,straw],.055*j+.53,1)
    // Raised mechanical bezel around each cut topaz.
    d.chain(gem,.015,brass,'metal',5)
  }
  if(i%2===0)ctx.glow?.(...d.world(...pt(0,h-.833,.159)),core,4.226,.279,'plate')
}

// A pair of folded copper scrolls. The ends grow thicker as they leave
// the dial, so the red edges are still legible from the far kerb.
function ribbon(face){
  for(const s of sides)for(let i=0;i<5;i++){
    const r=4.532-i*.298,c=i===0||i===4?rose:straw
    const p=(a,w,z)=>[s*(r+w)*sin(a),11.718-(r+w)*cos(a),z]
    for(let n=0;n<16;n++){
      const a=.177+n*.067,b=a+.067
      const strip=(u,z,v,t,k,lit=false)=>{
        const pts=[p(a,u,z),p(a,v,t),p(b,v,t),p(b,u,z)]
        face(s<0?pts.reverse():pts,k,.121+n*.028+i*.054,lit?4:0)
      }
      strip(-.099,1.656,-.047,1.763,[0x331828,0x9d5541,0x9d5541,0x331828])
      strip(-.047,1.763,.047,1.763,c===rose?[rose,0xff4853,0xff4853,rose]:[straw,ivory,ivory,straw],true)
      strip(.047,1.763,.099,1.656,[0x935048,0x2d1729,0x2d1729,0x935048])
    }
  }
}

function compass(face) {
  const p=(a,r,z,u=0)=>[r*cos(a)-u*sin(a),centre+r*sin(a)+u*cos(a),z]
  for(let j=0;j<48;j++){
    const a=TAU*j/48,b=TAU*(j+1)/48
    const ring=(r,z,q,v,col)=>{
      const rim=[p(a,r,z),p(a,q,v),p(b,q,v),p(b,r,z)]
      face(q<r?rim.reverse():rim,col)
    }
    const shine=j%6===0
    ring(1.719,1.687,1.768,1.894,[umber,brass,brass,umber])
    ring(1.768,1.894,1.693,1.969,[brass,ivory,straw,umber])
    ring(1.693,1.969,1.568,1.978,shine?straw:wine)
    ring(1.568,1.978,1.509,2.004,[brass,straw,ivory,brass])
    ring(1.509,2.004,1.445,1.982,0x6c3028)
    ring(1.445,1.982,1.404,1.993,rose)
    face([p(a,0,1.942),p(a,1.445,1.982),p(b,1.445,1.982)],[0x8d2c2d,0x310d24,wine])
    const m=(a+b)*.5
    // Recessed index track inside the chased rim. Leave clearance
    // between the engraved marks and the moving brass vanes.
    const tick=j%4===0?1.245:1.327
    face([p(m,tick,2.018,-.012),p(m,1.39,2.018,-.024),
      p(m,1.39,2.018,.024),p(m,tick,2.018,.012)],[umber,straw,ivory,brass])
    face([p(m,1.569,1.991),p(m,1.633,1.991,-.058),p(m,1.693,1.991),p(m,1.633,1.991,.058)],
      [straw,ivory,straw,brass],m*2,2)
    if(j%3)continue
    const r=j%6===0?1.346:1.19
    face([p(a,.351,2.012),p(a,.689,2.012,-.131),p(a,r,2.012),p(a,.689,2.012,.131)],
      [brass,0x85323a,0xff8e50,umber])
  }
  for(let j=0;j<8;j++){
    const a=j*TAU/8,r=j%2?1.068:1.392
    const point=p(a,r,2.072),hub=p(a,.143,2.118),keel=p(a,.566,2.179)
    for(const s of sides){
      const edge=p(a,.519,2.084,.213*s)
      const lower=[hub,edge,keel],upper=[keel,edge,point]
      face(s>0?lower.reverse():lower,[brass,straw,ivory],a,3)
      face(s>0?upper.reverse():upper,s>0?[ivory,0x9b4028,0xf5913c]:[ivory,0xffe5ac,0xffbd68],a,3)
    }
    const q=(j+.5)*TAU/8
    face([p(q,.088,2.157),p(q,.363,2.157),p(q+TAU/8,.363,2.157),p(q+TAU/8,.088,2.157)],umber,a,3)
    face([p(q,0,2.305),p(q,.297,2.186),p(q+TAU/8,.297,2.186)],
      [0x49eee9,j%2?blue:0x10204f,j%2?0x16618b:blue],a,3)
    face([p(q,0,2.317),p(q,.115,2.287),p(q+TAU/8,.115,2.287)],ivory)
  }
}

export function firebirdGlass(ctx,d) {
  enamel(ctx,d)
  ctx.glow?.(...d.world(0,centre,2.305),0xfd5641,6.47,.341,'plate')
}
