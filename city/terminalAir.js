import * as THREE from 'three'
import {random} from './draft.js'
import {CENTRAL as C} from './terminalPlan.js'

import {prismLight} from './prismLight.js'

function shafts(group,clock) {
  prismLight(group,clock,[C.x,0,C.z],[0,7,-2,37],'Central • dusty rays',ray=>{
    for(const z of [-8.69,-13.63,-18.57,-23.51]){
      ray([-9.936,6.428,z],[3.6,.142,z-3.946],[1.936,1.612,2.489,2.146],[.052,.114,.214,0])
      ray([9.906,6.708,z],[-.416,.761,z-2.358],[1.904,1.264,2.271,1.841],[.037,.081,.154,0])
    }
    for(const x of [-5,0,5])
      ray([x,9.127,-30.707],[x-3.94,1.324,-17.13],[1.941,2.25,2.411,2.916],[.185,.094,.052,0])
    ray([C.track,4.018,-11.659],[C.track-1.49,2.33,1.118],[.289,.289,2.196,2.196],[.242,.147,.064,1])
    // The street advertisement's headlamp cuts through the rain. The two
    // narrow pools at the entrance and the gallery light share the same
    // volume draw as the station interior.
    ray([15.289,11.193,4.596],[4.022,1.724,22.811],[.413,.412,4.175,3.464],[.231,.178,.097,1])
    for(const j of [-1,1])
      ray([4.413*j,4.028,1.932],[5.344*j,.256,3.22],[.141,.139,1.775,1.896],[.149,.078,.031,1])
    ray([-19.213,12.311,1.381],[-12.281,4.989,11.615],[1.384,1.429,2.218,2.443],[.041,.076,.108,0])
    ray([9.589,10.168,26.196],[-.817,1.271,21.52],[1.663,1.274,2.477,2.071],[.139,.058,.026,0])
  })
}

function boiler(group,clock) {
  const data=[],rand=random(10291)
  const texture=new THREE.DataTexture(Uint8Array.from({length:128*128},()=>Math.floor(256*rand())),128,128,THREE.RedFormat)
  texture.minFilter=THREE.LinearMipmapLinearFilter
  texture.magFilter=THREE.LinearFilter
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping
  texture.generateMipmaps=true
  texture.needsUpdate=true
  for(const [type,count] of [[0,18],[-1,12],[1,12]]){
    for(let i=0;i<count;i++)data.push(type,(i+.041)/count,rand()-.5,rand()-.5)
  }
  const g=new THREE.InstancedBufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  g.setIndex([0,1,2,0,2,3])
  g.setAttribute('puff',new THREE.InstancedBufferAttribute(new Float32Array(data),4))
  g.instanceCount=data.length/4
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,5,0),11)
  const material=new THREE.ShaderMaterial({
    depthWrite:false,transparent:true,toneMapped:false,uniforms:{noiseMap:{value:texture},time:clock},
    vertexShader:`
      uniform float time;
      attribute vec4 puff;
      varying vec2 coord,field;
      varying vec4 hue;
      void main(){
        bool low=puff.x!=0.;
        float age=fract(puff.y+time*(low?.464:.187));
        float cycle=sin(time*2.37-age*4.78+puff.w*.4);
        vec3 center;
        vec2 scale;
        float a=smoothstep(0.,.082,age)*(1.-smoothstep(.181,1.,age));
        if(low) {
          center=vec3(puff.x*(1.392+age*(2.278+puff.z)+.32*age*cycle),
                      .684+.975*age*age+.086*age*cycle,
                      -.362+age*(.831+puff.w*2.31));
          scale=vec2(.126+.899*age,.124+.754*age);
          float jet=sin(time*.976+puff.x*.916-age*1.47);
          a*=.293*(.34+.66*smoothstep(-.659,.22,jet));
          hue=vec4(mix(vec3(.391,.282,.191),vec3(.162,.28,.419),age),a);
        }else{
          center=vec3(age*(.721*cycle+1.02*puff.z)-age*age*2.476,
                      4.964+6.831*age+.321*age*cycle,
                      -1.176+age*(.458*cycle+.946*puff.w)-3.177*age*age);
          scale=vec2(.356,.369)+age*(vec2(2.263,1.952)+puff.zw*.723);
          a*=.451+.068*cycle;
          hue=vec4(mix(vec3(.169,.2,.256),vec3(.158,.223,.364),age),a);
        }
        vec4 eye=modelViewMatrix*vec4(center,1.);
        hue.a*=smoothstep(.3,1.697,-eye.z);
        eye.xy+=position.xy*scale;
        gl_Position=projectionMatrix*eye;
        coord=position.xy;
        field=(center.xy+position.xy*scale)*.029+vec2(.006,-.029)*time+.05*puff.zw;
      }`,
    fragmentShader:`
      varying vec2 coord,field;
      varying vec4 hue;
      uniform sampler2D noiseMap;
      void main(){
        float edge=1.-dot(coord,coord);
        if(edge<=.0)discard;
        float a=texture2D(noiseMap,field*.416).r;
        float b=texture2D(noiseMap,field+vec2(a,-a)*.0071).r;
        float c=texture2D(noiseMap,field*2.47+b*.021).r;
        float v=.51*a+.332*b+.158*c;
        float alpha=smoothstep(.271,.792,v+.299*edge-.078)*smoothstep(.0,.74,edge);
        gl_FragColor=vec4(hue.rgb*(.387+.943*v),hue.a*alpha);
        #include <colorspace_fragment>
      }`
  })
  const steam=new THREE.Mesh(g,material)
  steam.position.set(C.x+C.track,0,C.z-12.52)
  steam.name='The Comet • stack and cylinder drains'
  steam.renderOrder=8
  group.add(steam)
}

export function terminalAir(ctx,group) {
  const clock={value:0}
  shafts(group,clock)
  boiler(group,clock)
  ctx.updates.push((dt,t)=>{clock.value=t})
}
