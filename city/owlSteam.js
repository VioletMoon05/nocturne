import * as THREE from 'three'
import { random, TAU, sin, cos } from './draft.js'

// The first curl issues from the louvres over the Monroe gauge. The next
// curls follow the working joints, with a shower of fine stationary ash
// left behind as the watch goes out. Reuse the chimney density texture.
export function exhale(parent,uniforms) {
  const rand=random(13413)
  const p=[],uv=[],path=[],index=[]
  function particle(x,y,z,id,kind,seed) {
    const n=p.length/3,r=rand()
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(x,y,z)
      uv.push(u,v)
      path.push(id,kind,r,seed)
    }
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(let j=0;j<26;j++)particle(0,-.661,-.598,0,0,j/26)
  for(let i=0;i<22;i++){
    const a=TAU*i/22
    particle(cos(a)*1.33,sin(a)*1.358,-1,0,1,rand())
  }
  for(let i=0;i<18;i++){
    const s=i%2?-1:1,x=1+4.73*(i/18)
    particle(s*x,.241*x,-.73,(x>2?4:2)+(i%2),1,rand())
  }
  for(let j=0;j<137;j++){
    const s=j%2?-1:1,a=rand()
    const x=5.831*a,v=(a-.421)*3.024+2.721*(rand()-.5)
    particle(s*x,v,rand()-.517,x>2?4+j%2:x>1?2+j%2:0,2,rand())
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setAttribute('path',new THREE.Float32BufferAttribute(path,4))
  g.setIndex(index)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),12)
  const m=new THREE.ShaderMaterial({
    name:'The third shift • embers and hot vapour',
    uniforms,transparent:true,depthWrite:false,toneMapped:false,
    blending:THREE.AdditiveBlending,
    vertexShader:/* glsl */ `
      attribute vec4 path;
      uniform mat4 bones[6];
      uniform vec4 phase;
      varying vec2 disc;
      varying vec4 dye;
      varying vec2 turn;
      flat out float kind;
      void main(){
        float age=phase.x;
        float mode=path.y;
        float r=path.z;
        bool spark=mode>1.5;
        float t=fract(path.w+age*(.387+.071*r));
        float angle=path.w*6.28+r*14.823+age*(r-.5);
        turn=vec2(cos(angle),sin(angle));
        vec3 p=(modelMatrix*bones[int(path.x)]*vec4(position,1.)).xyz;
        float width,alpha;
        vec3 pigment;
        float fade=smoothstep(.0,.194,t)*(1.-smoothstep(.42,1.,t));
        float rise=smoothstep(1.41,3.367,age)-smoothstep(10.51,13.27,age);
        float ghost=smoothstep(2.32,4.31,age)-smoothstep(10.24,12.81,age);
        if(mode<.5){
          vec3 start=vec3(-35.284,2.721,108.782);
          p=mix(start,p,t);
          p.xz+=turn*t*.42+vec2(.11,.46)*sin(t*3.1416);
          float jet=smoothstep(1.41,2.184,age)-smoothstep(3.691,4.771,age);
          width=(.173+1.011*t)*(.917+.157*r);
          alpha=(rise*.131+jet*.361)*fade;
          pigment=mix(vec3(.763,.361,.173),vec3(.078,.647,.571),smoothstep(.04,.47,t));
        }else if(spark){
          p.y+=t*(1.397+2.714*phase.w);
          p.xz+=(.17+t*.791)*turn;
          width=.019+.032*r;
          float lit=1.-smoothstep(.36,.732,abs(phase.y-length(position.xy)*.112-.101));
          alpha=ghost*fade*(.39+lit*.712+.81*phase.w);
          pigment=r>.4?vec3(.098,1.488,1.297):vec3(1.911,.727,.145);
        }else{
          p.xz+=turn*(.54*t+.277);
          p.y+=1.21*t;
          width=(.782+t*.812)*(.89+.431*r);
          alpha=fade*ghost*.163;
          pigment=mix(vec3(.161,.226,.476),vec3(.071,.563,.496),r);
        }
        vec4 mv=viewMatrix*vec4(p,1.);
        alpha*=smoothstep(.767,3.38,-mv.z);
        mv.xy+=uv*width*(spark?vec2(.683,1.976):vec2(1.21,1.));
        dye=vec4(pigment,alpha);
        disc=uv;
        kind=mode;
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader:/* glsl */ `
      uniform sampler2D mist;
      uniform vec4 phase;
      varying vec2 disc;
      varying vec4 dye;
      varying vec2 turn;
      flat in float kind;
      void main(){
        float cover;
        if(kind<1.5){
          vec2 p=mat2(turn.x,turn.y,-turn.y,turn.x)*disc;
          float a=texture2D(mist,p*.346+vec2(.068*phase.x,.021)).r;
          float b=texture2D(mist,p*.918-vec2(.004,.086*phase.x)).r;
          float fog=a+.57*b-.747;
          cover=(1.-smoothstep(.0,.817,dot(p,p)-.331*fog))*clamp(.643+2.17*fog,.0,1.);
        }else{
          cover=1.-smoothstep(.04,.881,dot(disc,disc));
        }
        gl_FragColor=vec4(dye.rgb,dye.a*cover);
        #include <colorspace_fragment>
      }
    `
  })
  const mesh=new THREE.Mesh(g,m)
  mesh.name='South Foundry • vapour and embers'
  mesh.renderOrder=2
  parent.add(mesh)
  return mesh
}
