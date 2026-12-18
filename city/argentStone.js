import * as THREE from 'three'
import { HAZE_GLSL, ROAD_LIGHTS_GLSL } from '../render/ink.js'

// Polished black marble and pale veined diamonds. The walls and people are
// reflected from the same mirror as the street. Lamp circles extend beyond its
// frustum, so a broad out-of-focus lobe carries their light at grazing angles.
export function marbleFloor(ctx){
  const uniforms={...ctx.ink.lightUniforms,grain:{value:ctx.materials.slate.map},onyx:{value:ctx.materials.opal.map},
    wet:{value:0},reflection:{value:null},mirror:{value:new THREE.Matrix4()}}
  ctx.updates.push(()=>{
    const water=ctx.ink.roadWater?.uniforms
    if(water&&water.wet!==uniforms.wet){
      for(const name of ['wet','mirror','reflection'])uniforms[name]=water[name]
    }
  })
  return new THREE.ShaderMaterial({
    name:'Argent • waterjet marble',uniforms,toneMapped:false,
    vertexShader:`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      ${HAZE_GLSL}
      ${ROAD_LIGHTS_GLSL}
      uniform sampler2D grain,onyx,reflection;
      uniform mat4 mirror;
      uniform float wet;
      varying vec3 p;
      float cut(float d,float w,float aa){
        return (1.-smoothstep(w-aa,w+aa,abs(d)))*min(1.,w/aa);
      }
      void main(){
        vec2 q=p.xz-vec2(96.,-96.);
        vec3 eye=normalize(cameraPosition-p);
        vec2 dir=normalize(eye.xz+.0001),tangent=vec2(dir.y,-dir.x);
        vec2 grit=texture2D(grain,q*.51).rg*vec2(44.,31.);
        vec3 vein=texture2D(onyx,q*.187).rgb;
        float edge=min(min(q.x+12.12,11.81-q.x),min(q.y+6.39,12.34-q.y));
        float aa=clamp(.58*max(fwidth(q.x),fwidth(q.y)),.001,.14);
        vec2 turn=vec2(q.x-q.y,q.x+q.y)*.7071068;
        vec2 cell=abs(fract(turn*.7071068+.5)-.5);
        float seam=cut(.5-max(cell.x,cell.y),.005,aa);
        float diamond=1.-smoothstep(.136-aa,.136+aa,cell.x+cell.y);
        float alternating=step(1.,mod(floor(turn.x*.7071068+.5)+floor(turn.y*.7071068+.5),2.));
        vec3 colour=mix(vec3(.023,.037,.042),vec3(.072,.057,.051),alternating);
        float r=length(q);
        float a=atan(q.x,q.y);
        float petal=abs(fract(a*2.546479+.5)-.5);
        float sun=1.-smoothstep(.42-aa,.42+aa,petal+r*.12-.125);
        float gold=max(cut(edge-.49,.018,aa),cut(edge-.71,.036,aa));
        float aisle=abs(q.x);
        float west=abs(q.y);
        float border=(q.x<0.?min(west,aisle):aisle);
        float limit=smoothstep(3.42-aa,3.42+aa,r);
        gold=max(gold,cut(abs(border-1.99)-.064,.021,aa)*limit);
        gold=max(gold,cut(abs(r-3.32)-.131,.036,aa));
        gold=max(gold,cut(r-2.714,.052,aa));
        gold=max(gold,cut(r-1.103,.023,aa));
        gold=max(gold,cut(r-.986,.11,aa));
        gold=max(gold,cut(r-.724,.022,aa));
        colour=mix(colour,vec3(.126,.113,.07),diamond);
        colour=mix(colour,mix(vec3(.011,.021,.025),vec3(.25,.105,.033),sun),1.-smoothstep(2.63,2.69,r));
        colour=mix(colour,vec3(.058,.084,.082),smoothstep(2.77,2.81,r)*(1.-smoothstep(3.15,3.19,r)));
        colour=mix(colour,vec3(.012,.028,.044),1.-smoothstep(.82,.91,r));
        float veins=clamp(.54+vein.g*.71+vein.r*.42+.144*grit.x,.59,1.48);
        colour=mix(colour,vec3(.43,.244,.102),gold)*veins;
        float occlusion=max(1.-smoothstep(.08,1.44,edge),1.-smoothstep(1.39,2.32,length(q-vec2(5.5,6.6))));
        float speck=clamp(.11+.43*grit.x+.29*veins,.44,.92);
        colour*=.68+.32*smoothstep(.05,.44,abs(edge-.61));
        colour+=roadLight(p,dir,tangent,speck,veins)*.39;
        vec2 point=q-eye.xz*(6.12/max(.025,eye.y));
        vec2 centre=6.*round((point-vec2(0.,3.))/6.)+vec2(0.,3.);
        float disk=length(point-centre);
        float capture=(1.-smoothstep(6.7,10.,abs(centre.x)))*(1.-smoothstep(6.9,10.,abs(centre.y-3.)));
        colour+=vec3(.23,.121,.047)*capture*(1.-smoothstep(1.6,3.25,disk))*(.15+.31*speck);
        if(wet>.001){
          vec4 proj=mirror*vec4(p.x,-p.y,p.z,1.);
          vec2 uv=.5+proj.xy*(.5/max(proj.w,.001));
          uv+=(grit-.93)*.006;
          vec2 spread=vec2(.0009,.0025)*(.7+veins);
          vec3 refl=texture2D(reflection,uv).rgb*.46;
          refl+=.27*(texture2D(reflection,uv+spread).rgb+texture2D(reflection,uv-spread).rgb);
          vec2 limit=min(uv,1.-uv);
          float fall=smoothstep(0.,.061,min(limit.x,limit.y));
          float n=1.-eye.y;
          colour+=refl*fall*wet*(.214+.63*n*n)*speck;
        }
        colour*=(1.-.53*seam)*(1.-.794*occlusion);
        gl_FragColor=vec4(haze(colour,p,0.),1.);
        #include <colorspace_fragment>
      }`
  })
}
