import * as THREE from 'three'
import { LAMP_BANK_GLSL } from '../render/ink.js'
import { Draft, TAU, HALF, cos, sin, random } from './draft.js'
import { tools, print } from './argentPrint.js'
import { WALK } from './navigation.js'
import { markChips, avenueInlays } from './royaleTesserae.js'

// The glass tesserae run underneath the brass lines. Unlit in the day,
// the pale edge picks up light from a marquee or cab as it passes.
const brass='#dda76a',light='#f6e8ba',black='#101424',ivory='#fde0a0'
const mosaics=[
  ['BIJOU','#127b80','#0b414e',0],
  ['CARLTON','#9f2c30','#590f25',1],
  ['EMPRESS','#c76b2f','#832233',2],
  ['ARGENT','#316575','#051e2c',3],
  ['JADE','#278469','#133737',4],
  ['MORROW','#436198','#2b2049',5],
  ['THE PEN','#557997','#193451',6],
  ['FLEURS','#be5661','#631329',7],
]
const sides=[-1,1]

function inset(g,j){
  const [text,gem,shade,id]=mosaics[j]
  const {rect,poly,pen,ring,label}=tools(g)
  const r=random(1831+j)
  const sun=id===2,coin=id===3,pearl=id===0,clock=id===5
  const high=sun||clock||id===7
  rect(black,0,0,1024,512)
  const box=(s,c,y)=>{
    g.save();g.translate(512,256);g.scale(s,s)
    if(clock||pearl) {
      g.beginPath()
      g.ellipse(0,0,502,248,0,0,TAU)
      g.fillStyle=c;g.fill()
    }else{
      const cut=sun?136:high?91:54
      poly(c,-498,y+cut,-498,-y-cut,-498+cut,-240,498-cut,-240,498,-y-cut,498,y+cut,498-cut,240,-498+cut,240)
    }
    g.restore()
  }
  for(const [s,col]of [[1,gem],[.983,brass],[.97,shade],[.947,black],[.911,brass],[.892,gem],[.866,black]])box(s,col,240-(sun?272:high?182:108))
  g.save();g.translate(512,256)
  for(const t of sides){
    g.save();g.scale(t,1)
    for(let i=-6;i<=6;i++) {
      const reach=400-(pearl||clock?3.3*i*i:Math.abs(i)*6)
      if(id%2) {
        pen(i%3?gem:ivory,7,58,i*18,reach-45,i*27,reach,i*20)
      }else{
        poly(i%2?gem:shade,32,i*5,reach-21,(i-.41)*26,reach+20,i*26,reach-18,(i+.41)*26)
        if(i%3===0)ring(light,reach-11,i*26,7)
      }
    }
    g.restore()
  }
  if(pearl||sun||clock){
    ring(black,0,0,190);ring(gem,0,0,179,9);ring(light,0,0,164,3)
    for(let i=0;i<32;i++){
      const a=i*TAU/32
      const p=(t,b)=>[sin(t)*b,cos(t)*b]
      if(clock)pen(i%4?brass:ivory,i%4?5:8,...p(a,i%4?142:122),...p(a,154))
      else poly(i%2?brass:gem,...p(a,48),...p(a-.073,138),...p(a,153),...p(a+.073,138))
    }
    ring(black,0,0,86);ring(gem,0,0,72,5)
  }
  if(coin||id===4) {
    for(const t of sides){
      g.save();g.scale(1,t)
      for(let a=0;a<4;a++){
        const y=a*26
        pen(gem,13,-276,171-y,-114+y,171-y,0,78-y*.18,114-y,171-y,276,171-y)
      }
      g.restore()
    }
  }
  if(id===7||id===1||id===6){
    for(let i=0;i<12;i++) {
      g.rotate(TAU/12)
      poly(shade,-29,89,0,179,29,89,0,0)
      pen(gem,6,-29,89,0,179,29,89)
      ring(brass,0,190,6)
    }
  }
  // Hand-lettered insets in a separate black course.
  const w=coin?309:sun||id===1?330:clock?256:246
  poly(black,-w-56,0,-w,-72,w,-72,w+56,0,w,72,-w,72)
  for(const t of sides) {
    pen(brass,5,-w-46,0,-w+4,t*63,w-4,t*63,w+46,0)
    ring(brass,t*(w+7),0,8)
  }
  label(coin?light:ivory,93,0,6,text,w*1.87,13,id===4?'Arial':'Georgia, serif',600)
  if(!clock&&!sun&&!pearl){
    for(const t of sides){
      poly(brass,-29,t*162,0,t*140,29,t*162,0,t*192)
      poly(light,-12,t*162,0,t*149,12,t*162,0,t*182)
    }
  }
  g.restore()
  // Misaligned tile joints, mineral chips and the occasional repair.
  for(let iy=0;iy<27;iy++){
    const y=iy*19
    rect('#070912ac',0,y,1024,1.69)
    for(let ix=-1;ix<54;ix++){
      const x=ix*19+1.5*r()+(iy%2===0?2:0)
      rect('#0c121c96',x,y,1.71,19)
      const v=r()
      if(v<.008)rect(shade,x+.9,y+.6,18,17.8)
      else if(v<.16)rect('#12061254',x+1.5,y+1.5,17,17)
      else if(v<.27)rect('#ffeac818',x+1,y+1,17,17)
      if(v<.31)pen('#fff4e12c',1,x+1.6,y+17,x+1.6,y+2,x+16,y+2)
      if(v>.913)poly('#090b138a',x+18,y+19,x+8*r(),y+19,x+19,y+10*r())
    }
  }
}

function glaze(ctx){
  const work=print(2048,2048,g=>{
    for(let i=0;i<mosaics.length;i++){
      g.save()
      g.translate((i%2)*1024,Math.floor(i/2)*512)
      g.beginPath();g.rect(0,0,1024,512);g.clip()
      inset(g,i)
      g.restore()
    }
    markChips(g)
  })
  const road=ctx.ink.roadWater?.uniforms
  if(!road)return work
  const mat=new THREE.ShaderMaterial({
    name:'Thresholds • brass lines and enamel',
    uniforms:{...ctx.ink.lightUniforms,tile:{value:work.map},marks:road.marks,wet:road.wet,reflection:road.reflection,mirror:road.mirror},
    toneMapped:false,vertexColors:true,transparent:true,depthWrite:false,
    vertexShader:/* glsl */`
      uniform mat4 mirror;
      ${LAMP_BANK_GLSL}
      varying vec2 sheet;
      varying vec3 reflected,p,shine;
      varying vec4 tint;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        reflected=(mirror*vec4(p.x,-.74*p.y,p.z,1.)).xyw;
        vec3 view=cameraPosition-p;
        vec3 light=vec3(.303,.291,.349),ray=normalize(view);
        shine=vec3(0.);
        for(int i=0;i<nLit;i++){
          vec3 src=nLight[i].xyz-p;
          float d=max(.01,dot(src,src)),f=1.-d*nLight[i].w;
          if(f<=0.)continue;
          vec3 area=nPower[i]*f*f;
          light+=.315*area;
          vec3 h=normalize(ray+src*inversesqrt(d));
          shine+=area*smoothstep(.93,.999,h.y)*.7;
        }
        tint=vec4(color*min(light,vec3(.64,.615,.657)),1.-smoothstep(13.,22.,length(view)));
        sheet=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:/* glsl */`
      uniform sampler2D tile,marks,reflection;
      uniform float wet;
      varying vec2 sheet;
      varying vec3 reflected,p,shine;
      varying vec4 tint;
      void main(){
        vec3 stone=texture2D(tile,sheet).rgb;
        float level=dot(stone,vec3(.43,.42,.15));
        vec2 slope=vec2(dFdx(level),dFdy(level));
        vec2 grain=texture2D(marks,p.xz*.54).rb-.5;
        vec3 eye=normalize(cameraPosition-p);
        vec3 ink=stone*(tint.rgb*(.95+.17*grain.x+.28*grain.y)+shine*(.16+.22*level));
        ink+=stone*smoothstep(.37,.74,level)*vec3(.056,.045,.019);
        ink+=max(0.,slope.x+slope.y)*(.044+.1*shine);
        if(wet>.001&&reflected.z>.01){
          vec2 at=.5+.5*reflected.xy/reflected.z+(slope+grain*.16)*vec2(.009,.036);
          vec2 rim=min(at,1.-at);
          float coverage=wet*smoothstep(0.,.05,min(rim.x,rim.y));
          vec3 reflectedLight=texture2D(reflection,at).rgb;
          ink+=reflectedLight*coverage*(.143+.085*level+.4*pow(1.-abs(eye.y),1.6));
        }
        gl_FragColor=vec4(ink,tint.a);
        #include <colorspace_fragment>
      }`
  })
  work.dispose()
  return mat
}

export function buildThresholds(ctx){
  const d=new Draft({floor:glaze(ctx)},'Thresholds • inlaid emblems')
  const add=(id,x,z,a,b,w,h)=>{
    const u=(id%2)*.5,v=1-Math.floor(id/2)*.25
    d.at(x,WALK+.006,z,a,()=>{
      // Match the narrow border of grout to the profile of the inlay.
      const e=id===2?.268:id===7?.175:.104
      const profile=id===0||id===5?
          Array.from({length:36},(_,j)=>[.994*sin(TAU*j/36),.994*cos(TAU*j/36)]):
          [[-1+e,1],[1-e,1],[1,1-2*e],[1,-1+2*e],[1-e,-1],[-1+e,-1],[-1,-1+2*e],[-1,1-2*e]]
      const p=profile.map(([i,j])=>[i*w*.5,0,b+j*h*.5])
      const tex=profile.map(([i,j])=>[u+.25+.249*i,v-.125-.124*j])
      d.face(p,0xffffff,'floor',tex)
    })
  }
  add(0,13,144,HALF,1.29,3.217,1.592)
  add(1,35,144,-HALF,1.296,3.291,1.598)
  add(2,24,178.295,Math.PI,1.285,3.213,1.549)
  add(3,96,-83,0,1.431,3.48,1.654)
  add(3,83,-96,-HALF,1.431,3.48,1.654)
  add(4,48,-83,0,1.341,3.62,1.635)
  add(4,35,-96,-HALF,1.341,3.62,1.635)
  add(5,0,-83,0,1.47,3.693,1.738)
  add(6,0,131,Math.PI,1.46,3.321,1.626)
  add(7,48,131,Math.PI,1.46,3.476,1.696)
  avenueInlays(d,WALK+.006)
  const deck=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:deck})
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position
    deck.visible=y<22&&x>-25&&x<124&&(z>101||z< -56||(x>37&&x<105&&z> -6&&z<55))
  })
}
