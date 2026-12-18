import * as THREE from 'three'

// Two independent streams of coal smoke rise from Aurelia. Alongside the
// stern the last of the steam blows a little way out over the river.
export function createHarborSmoke(scene,clouds,clock) {
  const geometry=new THREE.InstancedBufferGeometry()
  const p=new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)
  geometry.setAttribute('position',p)
  geometry.setIndex([0,1,2,0,2,3])
  const data=[]
  for(const [type,count] of [[0,20],[1,20],[2,12]]) {
    for(let i=0;i<count;i++) {
      const u=(i+.311*type)/count
      data.push(type,u,Math.sin(i*331.61+13.81*type),Math.cos(i*375.28+3.71*type))
    }
  }
  geometry.setAttribute('parcel',new THREE.InstancedBufferAttribute(new Float32Array(data),4))
  geometry.instanceCount=data.length/4
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(229.6,13.9,-119.23),34)
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{time:clock,clouds:{value:clouds}},
    vertexShader:/* glsl */ `
      uniform float time;
      attribute vec4 parcel;
      varying vec2 uvAir;
      varying vec2 uvField;
      varying vec4 vapor;
      varying float cool;
      void main(){
        float kind=parcel.x;
        float age=fract(parcel.y+time*(kind>1.5?.119:.0613));
        vec3 base=vec3(221.60,12.875,mix(-134.051,-125.888,kind));
        if(kind>1.5)base=vec3(226.731,.028,-103.341);
        float d=distance(cameraPosition,base);
        float strength=1.-smoothstep(135.,210.,d);
        if(d>210.||cameraPosition.y>49.) {
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        vec3 center=base;
        vec2 scale;
        cool=kind>1.5?1.:0.;
        float spin=age*11.27-time*.32-kind*2.41;
        if(kind>1.5) {
          center+=vec3(age*15.7,.546*age+.216*sin(spin),age*4.09);
          center+=vec3(.712*parcel.z,.153*parcel.w,1.76*parcel.w);
          scale=vec2(2.41+5.12*age,.516+.807*age);
          strength*=smoothstep(3.1,8.27,d)*(1.-smoothstep(65.,112.,d));
          strength*=smoothstep(.0,.136,age)*(1.-smoothstep(.179,1.,age));
          vapor=vec4(.254,.276,.366,.17*strength);
        } else {
          float ascent=17.4*age/(1.+.96*age);
          float stream=age*age;
          center+=vec3(4.91*stream,ascent,19.13*stream);
          center+=vec3(sin(spin)*1.14+.96*parcel.z,.496*cos(spin*1.31),
                       cos(spin)*.66+.82*parcel.w)*age;
          scale=vec2(.847+.19*parcel.z,1.16+.141*parcel.w)*(1.15+5.24*age);
          strength*=smoothstep(.0,.069,age)*(1.-smoothstep(.264,1.,age));
          strength*=1.-smoothstep(14.,48.,cameraPosition.y);
          vec3 back=mix(vec3(.032,.029,.056),vec3(.114,.091,.143),age);
          float warm=exp2(-4.8*age)*(.49+.16*sin(time*1.59-2.7*age));
          back+=warm*vec3(.172,.086,.016);
          vapor=vec4(back,.298*strength);
        }
        vec4 eye=viewMatrix*vec4(center,1.);
        eye.xy+=position.xy*scale;
        gl_Position=projectionMatrix*eye;
        uvAir=position.xy;
        uvField=.047*(center.zy+position.xy*scale)+vec2(-.064,-.035)*time;
        uvField+=vec2(.012*parcel.z,.019*parcel.w);
      }
    `,
    fragmentShader:/* glsl */ `
      uniform sampler2D clouds;
      varying vec2 uvAir;
      varying vec2 uvField;
      varying vec4 vapor;
      varying float cool;
      void main(){
        float broad=texture2D(clouds,uvField).r;
        float curl=texture2D(clouds,uvField*1.613+.31*broad).r;
        float edge=texture2D(clouds,uvField*3.116+.43*curl).r;
        float gas=.54*broad+.326*curl+.134*edge;
        float distanceToEdge=1.-dot(uvAir,uvAir);
        float veil=smoothstep(.0,.271,distanceToEdge);
        float density=smoothstep(.342,.69,gas+.193*distanceToEdge-.136);
        float flame=smoothstep(.46,.81,gas+.182*uvAir.y);
        vec3 tint=vapor.rgb+vec3(.086,.071,.091)*flame*(1.-cool);
        gl_FragColor=vec4(tint,density*vapor.a*veil*smoothstep(.0,.83,distanceToEdge));
      }
    `
  })
  const stream=new THREE.Mesh(geometry,material)
  stream.name='Aurelia • twin stream'
  stream.userData.river=true
  stream.renderOrder=8
  scene.add(stream)
  return stream
}
