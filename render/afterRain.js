import * as THREE from 'three'
import { apronGLSL } from '../city/aprons.js'
import { LAMP_BANK_GLSL } from './ink.js'

// One clock for the last portion of a free fall and the travelling ring
// on the surface below it. A cell is a place in the city, independent of
// the walker's direction and the resolution of the reflection pass.
export const FALL=/* glsl */ `
  float rainPhase(float seed,float sec) {
    return seed*11.03+sec*(.179+.196*seed);
  }
  vec2 rainCentre(float seed,float count) {
    return fract(vec2(seed,seed*13.81)+count*vec2(.427,.319))*.54+.23;
  }
`

export function afterRain(ctx,clock,seedFn) {
  if(typeof document==='undefined'||!document.createElementNS)return
  const sites=new THREE.InstancedBufferGeometry()
  sites.setAttribute('position',new THREE.Float32BufferAttribute([
    -1,-1,0,1,-1,0,-1,1,0,1,1,0
  ],3))
  // Projected +X is the left normal of the falling axis.
  sites.setIndex([0,2,1,2,3,1])
  const spots=[]
  // The larger glass beads arrive first, the finer spray breaks off just
  // behind in another part of the same metre of pavement.
  for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){
    if(x*x+y*y>256)continue
    spots.push(x,y,0)
    if(x*x+y*y<203)spots.push(x,y,1)
    if(x*x+y*y<83)spots.push(x,y,2)
  }
  sites.setAttribute('offset',new THREE.InstancedBufferAttribute(new Float32Array(spots),3))
  sites.instanceCount=spots.length/3
  let active=false
  const mask=new THREE.TextureLoader().load(new URL('./shelter.webp',import.meta.url).href,()=>{active=true})
  mask.name='Awnings and shafts of light'
  mask.colorSpace=THREE.NoColorSpace
  mask.flipY=false
  mask.magFilter=mask.minFilter=THREE.LinearFilter
  mask.generateMipmaps=false
  const material=new THREE.ShaderMaterial({
    uniforms:{nLight:ctx.ink.lightUniforms.nLight,nPower:ctx.ink.lightUniforms.nPower,
      nLit:ctx.ink.lightUniforms.nLit,
      canopy:{value:mask},curbLines:ctx.ink.roadWater.uniforms.curbLines,clock},
    vertexShader:/* glsl */`
      attribute vec3 offset;
      uniform sampler2D canopy;
      uniform float clock;
      ${LAMP_BANK_GLSL}
      varying vec2 lens;
      varying vec3 glint;
      ${seedFn}
      ${FALL}
      ${apronGLSL}
      void main() {
        gl_Position=vec4(2.,2.,2.,1.);
        glint=vec3(0.);
        lens=position.xy;
        vec2 tile=floor(cameraPosition.xz*.802)+offset.xy;
        float spray=offset.z;
        float seed=hash(tile+vec2(31.,-71.)*spray);
        float phase=rainPhase(seed,clock);
        float next=floor(phase)+1.;
        float dt=(next-phase)/(.179+.196*seed);
        // A drop already falling at nearly its terminal speed. Integrate
        // backwards from the impact through a sheared breeze.
        float velocity=5.11+.92*seed-.77*spray;
        if(dt>1.82)return;
        vec2 hit=(tile+rainCentre(seed,next))/.802;
        float extent=max(abs(hit.x),abs(hit.y));
        if(extent>174.76)return;
        vec2 line=abs(mod(hit+24.,48.)-24.);
        float curb=apronEdge(hit,line);
        float bottom=curb>.0?.12:.0;
        float y=dt*velocity-.083*dt*dt;
        float twist=.427*sin(.875*clock+hit.x*.16+hit.y*.13)+.103*sin(.61*clock+.215*hit.y);
        vec2 breeze=vec2(.622+twist+.134*seed,.231-.317*twist)*(.889+.159*dt);
        vec2 h=hit-breeze*dt;
        vec3 point=vec3(h.x,y+bottom,h.y);
        vec3 view=(viewMatrix*vec4(point,1.)).xyz;
        float distanceTo=-view.z;
        if(distanceTo<.472||distanceTo>19.1)return;
        vec3 air=textureLod(canopy,hit/384.+.5,.0).rgb;
        float gap=textureLod(canopy,h/384.+.5,.0).r;
        float open=smoothstep(.623,.976,min(air.r,gap));
        if(open<.001)return;
        float clear=open*smoothstep(.59,1.85,distanceTo)*(1.-smoothstep(11.,19.1,distanceTo));
        clear*=smoothstep(.019,.11,y)*(1.-smoothstep(6.531,8.32,y));
        float light=air.g*(.43+.57*exp2(-.51*abs(y-3.41)));
        vec3 neon=mix(vec3(.099,.167,.29),vec3(.395,.17,.063),air.b);
        vec3 power=neon*light;
        for(int i=0;i<nLit;i++){
          vec3 delta=nLight[i].xyz-point;
          float dd=dot(delta,delta);
          float a=max(.0,1.-nLight[i].w*dd*1.27);
          float spot=1.-smoothstep(.63,1.74,length(delta.xz));
          power+=nPower[i]*a*a*(.079+.283*spot)/(1.+.256*dd);
        }
        vec3 dir=mat3(viewMatrix)*vec3(breeze.x,-velocity,breeze.y);
        vec2 motion=dir.xy+dir.z*view.xy/distanceTo;
        float speed=max(.001,length(motion));
        vec2 axis=motion/speed,side=vec2(-axis.y,axis.x);
        float e=1.+.169*spray;
        // Blur along the projected flight only. At grazing angles it
        // becomes a speck, with no screen-space streak over the lens.
        float radius=min(.013,.0031+.000871*distanceTo);
        float len=radius+.00761*speed*(1.193-.267*seed)/e;
        view.xy+=position.x*side*radius+position.y*axis*len;
        gl_Position=projectionMatrix*vec4(view,1.);
        vec3 blue=vec3(.026,.039,.069);
        float droplet=.495+.59*fract(seed*487.14);
        glint=(blue+min(vec3(.312),power*.974))*(clear*droplet*1.119/e);
      }
    `,
    fragmentShader:/* glsl */`
      varying vec2 lens;
      varying vec3 glint;
      void main(){
        float q=1.-smoothstep(.041,.996,abs(lens.x));
        float tail=1.-smoothstep(.417,1.,abs(lens.y));
        float bead=1.-smoothstep(.026,.311,abs(lens.y-.487));
        gl_FragColor=vec4(glint*q*tail*(.602+.589*bead),1.);
      }
    `,
    blending:THREE.AdditiveBlending,depthTest:true,depthWrite:false,
    transparent:true,toneMapped:false
  })
  const drops=new THREE.Mesh(sites,material)
  drops.name='Star Avenue • last drops'
  drops.visible=false
  drops.frustumCulled=false
  drops.renderOrder=5
  ctx.scene.add(drops)
  ctx.ink.roadWater.hide(drops)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    drops.visible=active&&p.y<11.2&&p.x<186.5&&p.y>-.24
  })
  return mask
}
