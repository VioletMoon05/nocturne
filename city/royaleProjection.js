import * as THREE from 'three'
import { random } from './draft.js'

export function projectionLight() {
  const cone=new THREE.BufferGeometry()
  const vertices=[],uvs=[]
  const corners=[[44.33,.7575,59.318],[51.67,.7575,59.318],[51.67,6.2625,59.318],[44.33,6.2625,59.318]]
  for (let i=0;i<4;i++) {
    vertices.push(48,5.313,47.036,...corners[i],...corners[(i+1)%4])
    uvs.push(.5,0,0,1,1,1)
  }
  // Suspended dust belongs to the beam in room space. Its triangular
  // flecks scatter most when seen from the side or toward the projector.
  // Looking at the picture, only a faint film of dust remains.
  const rand=random(95106)
  const still=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!still)for(let i=0;i<282;i++){
    const f=.073+.849*rand()**1.4
    const p=[48+f*(rand()-.5)*6.266,5.313+f*(-1.804+(rand()-.5)*4.718),47.036+f*12.282]
    vertices.push(...p,...p,...p)
    uvs.push(-1,2,3,2,-1,6)
  }
  cone.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  cone.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2))
  const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{opacity:{value:0},time:{value:0}},forceSinglePass:true,
    vertexShader:`
      uniform float time;
      varying vec2 beamUV;
      varying float depth;
      varying float fleck;
      void main(){
        vec3 p=position;
        vec2 corner=uv-vec2(0.,3.);
        float size=0.;
        fleck=-1.;
        beamUV=uv;
        if(uv.y>1.5){
          float q=(p.z-47.036)/12.282;
          float phase=dot(p,vec3(6.451,28.118,2.741));
          float shift=time*(.274+.063*cos(phase))+phase;
          size=.007+.011*fract(phase);
          p.x+=.302*q*sin(shift);
          p.y+=.29*q*cos(shift*.736);
          p.z+=.128*q*sin(shift*.803);
          vec3 toEye=normalize(cameraPosition-p);
          float view=smoothstep(-1.,.77,toEye.z);
          fleck=(.021+.962*view)*(.41+.329*sin(2.*shift));
          beamUV=corner;
        }
        vec4 eye=modelViewMatrix*vec4(p,1.);
        eye.xy+=size*corner;
        depth=-eye.z;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float opacity;
      uniform float time;
      varying vec2 beamUV;
      varying float depth;
      varying float fleck;
      void main(){
        float distanceFade=smoothstep(.24,1.36,depth);
        if(fleck>=0.){
          float light=1.-smoothstep(.0,1.,dot(beamUV,beamUV));
          gl_FragColor=vec4(.85,.78,.71,opacity*5.38*distanceFade*light*fleck);
          return;
        }
        float strength=1.-smoothstep(.0,.94,beamUV.y);
        float side=abs(beamUV.x-.5)*2./max(.001,beamUV.y);
        float edge=1.-smoothstep(.53,.997,side);
        float powder=.81+.11*sin(side*43.+.11)+.05*sin(side*89.);
        float ripple=.955+.045*sin(side*15.+time*.51-3.*beamUV.y);
        gl_FragColor=vec4(.44,.43,.57,opacity*strength*strength*edge*powder*distanceFade*ripple);
      }`
  })
  return new THREE.Mesh(cone,material)
}
