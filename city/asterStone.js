import * as THREE from 'three'
import { HAZE_GLSL, ROAD_LIGHTS_GLSL } from '../render/ink.js'
import { apronDrop } from './aprons.js'
import { apron, entrances, left, right } from './asterPlan.js'

// A single street mirror serves both floors. The cartway is a bed of
// vitrified setts laid around a sixteen-point brass compass. In the other
// room the short boards of the parquet run diagonally under the stage.
export function courtStone(ctx){
  const uniforms={...ctx.ink.lightUniforms,grain:{value:ctx.materials.slate.map},
    wet:{value:0},reflection:{value:null},mirror:{value:new THREE.Matrix4()}}
  ctx.updates.push(()=>{
    const water=ctx.ink.roadWater?.uniforms
    if(water&&water.wet!==uniforms.wet){
      for(const id of ['wet','mirror','reflection'])uniforms[id]=water[id]
    }
  })
  return new THREE.ShaderMaterial({
    name:'Aster Court • enamel, brass and oak',uniforms,toneMapped:false,
    vertexShader:`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      ${HAZE_GLSL}
      ${ROAD_LIGHTS_GLSL}
      varying vec3 p;
      uniform sampler2D grain;
      uniform sampler2D reflection;
      uniform mat4 mirror;
      uniform float wet;
      float ink(float d,float width,float aa){
        return (1.-smoothstep(width-aa,width+aa,abs(d)))*min(1.,width/aa);
      }
      void main(){
        bool drive=p.z>24.;
        vec2 q=p.xz-(drive?vec2(-1.34,53.12):vec2(-1.24,-4.333));
        vec3 view=normalize(cameraPosition-p);
        vec2 ray=normalize(view.xz+.00001);
        vec3 chips=texture2D(grain,p.xz*.233).rgb*vec3(54.,37.,22.);
        vec2 sand=texture2D(grain,p.xz*.817).rg*vec2(55.,39.);
        float k=clamp(.32+.264*chips.r+.191*chips.b+.24*sand.y,.57,1.47);
        vec2 m=p.xz+.008*(sand-1.);
        vec2 rows=drive?m:vec2(m.x+m.y,m.y-m.x)*.7071;
        rows/=drive?vec2(.428,.234):vec2(.167,.673);
        vec2 soft=fwidth(rows)*.5;
        rows.x+=.5*mod(floor(rows.y),2.);
        vec2 seam=smoothstep(.46-soft,.5+soft,abs(fract(rows)-.5));
        float wear=1.-smoothstep(.03,.41,max(soft.x,soft.y));
        float line=max(seam.x,seam.y)*wear;
        vec3 salt=fract(floor(rows).xyx*vec3(.107,.118,.094));
        salt+=dot(salt,salt.yxz+31.379);
        float chip=fract((salt.x+salt.y)*salt.z);
        float r=length(q),aa=max(.001,.51*fwidth(r));
        vec3 colour=drive?vec3(.028,.025,.042):vec3(.102,.039,.028);
        float gold=0.,set=0.,occlusion=0.;
        if(drive){
          bool south=p.z-61.>=abs(p.x)-13.;
          float entry=south?p.z-61.:abs(p.x)-13.;
          float across=south?p.x+2.:p.z-(p.x<0.?51.1:52.86);
          float lane=abs(across),edge=lane-3.08+.057*max(entry,0.);
          float gap=smoothstep(-5.91,-3.49,entry);
          gold=max(ink(edge,.044,aa),ink(edge-.137,.021,aa))*gap;
          // Each inlaid arrow follows the city's right-hand traffic.
          float side=south||p.x<0.?across:-across;
          float arrow=abs(side-1.32);
          float tip=ink(entry+1.45-1.62*arrow,.107,aa)*(1.-smoothstep(.49,.56,arrow));
          float tail=ink(arrow,.084,aa)*ink(entry-.51,1.81,aa);
          gold=max(gold,max(tip,tail)*clamp(.37+.64*k-.471*chip,.42,1.));
          float spoke=atan(q.y,q.x+.00001)*2.546479;
          float cell=abs(fract(spoke+.5)-.5);
          float t=cell*.392699;
          float reach=cos(t)*r;
          float flank=sin(t)*r;
          float tipR=3.066+.277*mod(floor(spoke+.5),2.);
          float petal=flank+.223*(reach-tipR);
          float rim=abs(r-3.46);
          float centre=ink(r-.515,.062,aa);
          float compass=max(ink(petal,.023,aa),ink(rim-.106,.025,aa));
          float central=1.-smoothstep(3.302,3.338,r);
          set=central*(1.-smoothstep(-.02,.02,petal));
          colour=mix(colour,vec3(.016,.068,.079),central);
          colour+=set*mix(vec3(.074,.033,.013),vec3(.246,.112,.042),step(.5,fract(spoke)));
          gold=max(gold,max(centre,max(ink(r-1.487,.018,aa),compass)));
          float wall=min(abs(q.x)<6.72?p.z-49.04:p.z-46.99,
            max(57.13-p.z,2.44-p.x));
          occlusion=(1.-smoothstep(.0,.66,wall))*(1.-gap);
          colour+=vec3(.073,.032,.016)/(1.+.193*r*r);
        }else{
          float edge=min(min(p.x+9.85,7.29-p.x),min(p.z+10.1,1.38-p.z));
          gold=max(ink(abs(r-2.81)-.071,.019,aa),ink(edge-.31,.024,aa));
          occlusion=1.-smoothstep(2.01,2.55,r);
          colour*=.57+.39*chip;
          colour+=vec3(.15,.056,.017)/(1.+5.*abs(r-2.217));
        }
        colour=mix(colour,vec3(.376,.204,.082),gold);
        colour*=k*(.684+.41*chip)*(1.-.64*line)*(1.-.813*occlusion);
        float sheen=clamp(.321+.401*sand.x+.159*k-(drive?0.:.283),.18,.89);
        colour+=roadLight(p,ray,vec2(ray.y,-ray.x),sheen,k)*(.879-.31*line);
        if(wet>.001){
          vec4 proj=mirror*vec4(p.x,-p.y,p.z,1.);
          vec2 uv=.5+proj.xy*(.5/max(proj.w,.001));
          uv+=(vec2(sand.r, chips.g)-1.)*(1.-sheen)*.032;
          vec2 offset=vec2(.0008,.0031)*(1.+line);
          vec3 light=texture2D(reflection,uv).rgb*.52;
          light+=.24*(texture2D(reflection,uv+offset).rgb+texture2D(reflection,uv-offset).rgb);
          vec2 clip=min(uv,1.-uv);
          float fade=smoothstep(0.,.051,min(clip.x,clip.y));
          float fresnel=1.-view.y;
          colour+=light*fade*wet*(.127+.84*fresnel*fresnel)*sheen*(1.-.57*line)*(1.-.878*occlusion);
        }
        gl_FragColor=vec4(haze(colour,p,0.),1.);
        #include <colorspace_fragment>
      }`
  })
}

function rectangle(d,x,z,u,v){
  d.face([[x,apron,z],[x,apron,v],[u,apron,v],[u,apron,z]],0xffffff,'mosaic')
}
export function paving(d){
  rectangle(d,-13,46.89,13,61)
  for(const {x,z,a,reach} of entrances){
    d.at(x,0,z,a,()=>{
      // Follow the existing gradient right to the lowered kerb. The
      // opposite end of the fan meets the level woodblock on the walk.
      const row=t=>[-1,1].map(side=>{
        const u=side*(3.43-.111*t)
        const [X,,Z]=d.world(u,0,t)
        return [u,apron-.001*t-apronDrop(X,Z),t]
      })
      let prev=row(0)
      for(const t of [reach-.09*(reach+13),reach-.127]){
        const next=row(t)
        d.face([prev[0],next[0],next[1],prev[1]],0xffffff,'mosaic')
        prev=next
      }
    })
  }
}
export function parquet(d){
  rectangle(d,left,-10.1,right,1.38)
  rectangle(d,-13,-10.1,left,-6.3)
  rectangle(d,-3.05,-13,1.05,-10.1)
}
