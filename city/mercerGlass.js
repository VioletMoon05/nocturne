import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { workshop, overglaze } from './royaleWorkshop.js'

// Fired enamel for the wet street canopy and for the toy theatre. One
// finish is shared by the toy, the ceiling lights and the cut brasswork.
// Each special face carries its own phase in uv.x and a bank in uv.y.
// Regular drafted solids only use the lower, ordinary texture range.
export function leaded(ctx,clock){
  return new THREE.ShaderMaterial({
    name:'Mercer • sea glass and repoussé',vertexColors:true,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{clock,...workshop(ctx)},
    vertexShader:`
      uniform float clock;
      varying vec3 enamel,world,N;
      varying float unlit;
      varying vec2 wear;
      void main(){
        vec3 p=position;
        float phase=uv.x,k=uv.y-80.;
        float intensity=1.;
        // A pair of thin blue foreground waves on separate eccentrics.
        if(k>1.5&&k<2.5) {
          p.y+=.035*sin(phase+clock*2.2)+.025*cos(phase*.47-clock*1.44);
          intensity=.92+.14*cos(phase+.7*clock);
        }else if(k>2.5&&k<3.5) {
          // The little linen pennants on the bow and the printing-plate
          // cloud of smoke both move in the miniature's coordinate frame.
          p.y+=phase*.33*sin(phase+clock*5.);
          p.z+=phase*.51*cos(phase*2.4+clock*4.);
        }else if(k>3.5&&k<4.5){
          p.y+=.092*phase*sin(phase*.6+1.7*clock);
        }else if(k>4.5&&k<5.5){
          // Travelling caustic, seen in the real puddles below the canopy.
          float a=cos(phase-1.19*clock);
          intensity=.73+.38*pow(max(a,0.),3.)+.17*sin(.53*phase+.97*clock);
        }else if(k>5.5&&k<6.5){
          intensity=.45+.72*pow(max(0.,cos(phase-clock*2.83)),4.);
        }
        enamel=color*intensity;
        unlit=step(1.21,max(color.r,max(color.g,color.b)));
        world=(modelMatrix*vec4(p,1.)).xyz;
        N=normalize(mat3(modelMatrix)*normal);
        // Rest coordinates keep the finish attached through travel and
        // rocking. The miniature has 1/30 scale, the canopy is full size.
        vec3 laid=position*length(modelMatrix[0].xyz);
        wear=vec2(laid.x+.297*laid.z,laid.y-.627*laid.z);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      ${HAZE_GLSL}
      ${overglaze}
      varying vec3 enamel,world,N;
      varying float unlit;
      varying vec2 wear;
      void main(){
        vec3 v=normalize(cameraPosition-world);
        vec3 n=normalize(N);
        float luster;
        vec3 patina=chasing(n,world,wear,.47+.44*unlit,luster);
        vec3 r=reflect(-v,n);
        float edge=pow(max(0.,1.-abs(dot(v,n))),3.);
        float lamps=pow(max(0.,cos(14.3*r.x+5.1*r.z)),4.+3.*luster);
        float rail=pow(max(0.,cos(7.41*r.y-.22*r.x)),6.+3.*luster);
        float a=clamp(.63+.54*n.y+.18*n.x,.33,1.14);
        vec3 metal=enamel*(a+.081+.21*edge+(.81*rail+.49*lamps)*luster);
        metal+=vec3(.28,.36,.49)*edge*(.094+.49*lamps)*luster;
        vec3 c=mix(metal*patina,enamel*mix(vec3(1.),patina,.374),unlit);
        gl_FragColor=vec4(haze(c,world,.53),1.);
        #include <colorspace_fragment>
      }`
  })
}

export function pane(d,points,color,bank,phase=0){
  d.face(points,color,'leaded',points.map((p,i)=>[typeof phase==='number'?phase:phase(p,i),80+bank]))
}