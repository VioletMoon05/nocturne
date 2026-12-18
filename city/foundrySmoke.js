import * as THREE from 'three'
import { random } from './draft.js'

// Soft eddies advect through each puff. Both the little steam leaks and
// the long coal plumes use the same seamless, single-channel density.
function eddies() {
  const n=128,rand=random(127739),data=new Float32Array(n*n)
  for(let step=4,weight=.507;step<=n;step*=2,weight*=.565){
    const cells=Float32Array.from({length:step*step},rand)
    const at=(x,y)=>cells[(x%step)+(y%step)*step]
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const a=i*step/n,b=j*step/n,x=a|0,y=b|0
      const u=a-x,v=b-y
      const p=at(x,y)*(1-u)+at(x+1,y)*u
      const q=at(x,y+1)*(1-u)+at(x+1,y+1)*u
      data[i+j*n]+=(p+(q-p)*v)*weight
    }
  }
  const map=new THREE.DataTexture(Uint8Array.from(data,x=>Math.min(255,220*x)),n,n,THREE.RedFormat)
  map.name='South Foundry • steam'
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.magFilter=THREE.LinearFilter
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.generateMipmaps=map.needsUpdate=true
  return map
}

const pipes=[
  [-7.72,33.76,1.713,.991,true,11,4.46],
  [11.239,11.14,13.337,.683,true,10,3.79],
  [13.123,12.66,11.184,.724,true,10,3.29],
  [12.691,2.74,12.691,.268,true,9,2.69]
]

export function smoke(ctx,clock,x,z,stacks,jets=pipes,parent=ctx.scene,label='South Foundry',blast=null,backlit=false) {
  const rand=random(57241)
  const p=[],uv=[],phase=[],index=[]
  function plume(u,h,v,size,steam,count,period){
    const offset=rand()
    for(let j=0;j<count;j++){
      const k=p.length/3,t=offset+j/count,turn=rand()
      for(const [s,r] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        p.push(x+u,h,z+v)
        uv.push(s,r)
        phase.push(t,size,turn,steam?-period:period)
      }
      index.push(k,k+1,k+2,k,k+2,k+3)
    }
  }
  for(const [a,b,top,r] of stacks)plume(a,top-.12,b,r,false,17,12.62)
  for(const jet of jets)plume(...jet)
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setAttribute('plume',new THREE.Float32BufferAttribute(phase,4))
  g.setIndex(index)
  // Displacement happens in the shader. Include the full updraft and
  // crosswind, from the street valve to the last curl over the tall flue.
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x+5,76,z),91)
  const m=new THREE.ShaderMaterial({
    name:'Foundry • slow steam and updraught',
    uniforms:{clock,mist:{value:eddies()},blast:blast||{value:-1}},
    defines:blast?{SHIP_WHISTLE:1}:backlit?{SHIP_STACKS:1}:{},
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:/* glsl */ `
      attribute vec4 plume;
      uniform float clock;
      uniform float blast;
      varying vec2 disc;
      varying vec2 turn;
      varying vec4 shade;
      void main() {
        bool steam=plume.w<0.;
        float age=fract(plume.x+clock/abs(plume.w));
        #ifdef SHIP_WHISTLE
          age=clamp((blast-2.47*fract(plume.x))/abs(plume.w),0.,1.);
        #endif
        float r=plume.y;
        float seed=plume.z;
        float spin=clock*(seed-.5)*(steam?.81:.22)+23.14*seed;
        vec3 v=position;
        vec3 drift=vec3(.624,.0,-.198)*age*age;
        float twist=seed*7.651+age*4.261;
        vec3 swirl=vec3(sin(twist),.0,cos(twist))*(.039+.31*age);
        if(steam){
          v+=r*vec3(age*1.13,age*4.436,age*.571);
          v+=r*(.35*drift+swirl);
        }else{
          v+=r*vec3(age*.83,age*11.311,.0);
          #ifdef SHIP_STACKS
            // Seen broadside from the quay, the wind carries the three
            // streams aft, clear of the forward signal pennant.
            drift.z-=age*(.219+.387*age+.048*sin(clock*.55+seed*4.61));
          #endif
          v+=r*(drift*11.+swirl*2.114);
        }
        #ifdef SHIP_WHISTLE
          v.z-=age*1.2;
        #endif
        vec4 mv=viewMatrix*vec4(v,1.);
        float width=r*(steam?.367+1.44*age:.711+2.976*age)*(.79+.437*seed);
        mv.xy+=uv*width*vec2(1.18,1.);
        disc=uv;
        turn=vec2(cos(spin),sin(spin));
        float fade=smoothstep(.0,.092,age)*(1.-smoothstep(.19,1.,age));
        fade*=smoothstep(.431,steam?1.723:7.15,-mv.z);
        fade*=1.-smoothstep(158.,244.,length(cameraPosition-v));
        vec3 hue=steam?mix(vec3(.599,.327,.201),vec3(.148,.192,.315),age):
          mix(vec3(.057,.037,.058),vec3(.124,.116,.193),age);
        #ifdef SHIP_WHISTLE
          hue=mix(vec3(1.32,.922,.601),vec3(.321,.426,.594),age);
          fade*=1.74;
        #endif
        #ifdef SHIP_STACKS
          if(!steam){
            // Silver on the windward edge, a reflected amber seam just
            // clear of the black lip, then a much cooler dispersed cloud.
            float top=smoothstep(.071,.83,age);
            float edge=smoothstep(-.71,.94,uv.y-.47*uv.x+.381*(seed-.5));
            float core=(1.-smoothstep(.042,.387,age));
            hue=mix(vec3(.022,.02,.034),vec3(.131,.169,.239),top);
            hue+=edge*vec3(.13,.154,.231)*(.57+.36*seed);
            hue+=vec3(.147,.049,.011)*core*edge;
            fade*=.98+.217*seed;
          }else{
            hue+=vec3(.026,.042,.083);
            fade*=1.31;
          }
        #endif
        shade=vec4(hue*(.82+.423*seed),fade*(steam?.211:.413));
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader:/* glsl */ `
      uniform sampler2D mist;
      uniform float clock;
      varying vec2 disc;
      varying vec2 turn;
      varying vec4 shade;
      void main() {
        vec2 p=mat2(turn.x,turn.y,-turn.y,turn.x)*disc;
        float a=texture2D(mist,p*.41+vec2(.032*clock,-.109)).r;
        float b=texture2D(mist,p*1.12-vec2(.003,.067*clock)).r;
        float f=a+.51*b-.715;
        float alpha=1.-smoothstep(.0,.913,dot(p,p)-f*.32);
        gl_FragColor=vec4(shade.rgb*(1.+f*.96),shade.a*alpha*clamp(.813+f*1.868,.0,1.));
        #include <colorspace_fragment>
      }
    `
  })
  const mesh=new THREE.Mesh(g,m)
  mesh.name=label+' • smoke'
  parent.add(mesh)
  ctx.reflectionLimits.push({mesh})
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    mesh.visible=(!blast||(blast.value>=0&&blast.value<7))&&(eye.x-x)**2+(eye.z-z)**2<268**2
  })
  return m.uniforms.mist
}
