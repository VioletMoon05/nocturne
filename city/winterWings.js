import * as THREE from 'three'
import { TAU, sin, cos, random } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'

// One mesh for the two fans of sepals, two broad petals and the pouch.
// The crease travels from base to tip. At rest the heart remains legible
// from the opposite pavement even with the outer petals nearly closed.
function petals(){
  const p=[],uv=[],traits=[],index=[]
  const lobes=[
    [0,2.449,.619,-.333,0], [2.183,2.269,.593,-.361,0],[-2.126,2.347,.631,-.296,0],
    [1.181,2.578,.961,-.006,1],[-1.136,2.416,1.007,.077,1],
    [2.137,1.296,.303,.516,2],[-2.137,1.296,.303,.516,2],[Math.PI,1.786,.634,.417,3],
    [.742,.725,.247,.771,2],[-.742,.725,.247,.771,2]
  ]
  for(const [a,l,w,s,k] of lobes){
    const first=p.length/3
    for(let j=0;j<=18;j++)for(let i=0;i<=12;i++){
      const t=j/18,r=i/6-1
      const width=.011+sin(t*Math.PI)**(k===1?.615:.91)*(.513+.816*t)
      const wave=sin(t*Math.PI),flute=cos(9.1*r+2.78*t+a)
      const fringe=sin(5.61*r+3.24*t+a)*r*r
      p.push(w*r*width+.147*wave*sin(a),t*l+.131*fringe*wave,
        .337*r*r*wave+.078*flute*wave*r*r+.091*cos(a)*t*t)
      uv.push(r,t);traits.push(a,k,s,l)
      if(i&&j){
        const id=first+j*13+i
        index.push(id-14,id-13,id,id-14,id,id-1)
      }
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setAttribute('family',new THREE.Float32BufferAttribute(traits,4))
  g.setIndex(index)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),3.14)
  return g
}
export function flowers(root){
  const uniforms={clock:{value:0},opening:{value:0}}
  const material=new THREE.ShaderMaterial({
    name:'Vander • nacre and pollen',uniforms,toneMapped:false,side:THREE.DoubleSide,
    vertexShader:`
      uniform float clock,opening;
      attribute vec4 family;
      varying vec3 where;
      varying vec4 local;
      void main(){
        float a=family.x,t=uv.y;
        float start=smoothstep(.038,.96,opening+family.z*.11);
        float fold=family.z+(1.-start)*(.85+.21*t)+.294*t*t-.068*sin(t*6.28);
        fold+=.034*sin(2.13*clock+3.*t+4.1*a);
        if(family.y>2.5)fold+=.271*sin(5.32*t)+.181*t*t;
        vec3 u=position;
        u.x*=.787+.213*start;
        u.yz=mat2(cos(fold),sin(fold),-sin(fold),cos(fold))*u.yz;
        u.z+=family.y*.076+.052*sin(a*6.35+t);
        u.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*u.xy;
        local=vec4(uv,family.y,start);
        where=(modelMatrix*vec4(u,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(where,1.);
      }`,
    fragmentShader:HAZE_GLSL+`
      varying vec3 where;
      varying vec4 local;
      float hash(vec2 v){vec3 a=fract(vec3(v.xyx)*vec3(.171,.185,.121));a+=dot(a,a.yzx+7.38);return fract((a.y+a.z)*a.x);}
      void main(){
        float u=local.x,t=local.y,r=abs(u),s=local.w;
        float curl=u*(1.-.478*t)+.026*sin(t*6.+u*3.2);
        float spine=1.-smoothstep(0.,.037,r);
        float veins=pow(.5+.5*cos(49.*curl),12.);
        float rim=smoothstep(.869,.976,max(r,t));
        float freckle=hash(floor(vec2(u*36.,t*49.)));
        vec3 n=normalize(cross(dFdx(where),dFdy(where)));
        vec3 eye=normalize(cameraPosition-where);
        float light=abs(dot(n,normalize(vec3(.23,1.,.619))));
        float frost=pow(1.-abs(dot(n,eye)),2.);
        vec3 petal=mix(vec3(.009,.053,.141),vec3(.061,.654,.592),t*t);
        if(local.z>.5)petal=mix(vec3(.154,.016,.073),vec3(.896,.741,.482),smoothstep(.175,.876,t));
        if(local.z>1.5)petal=mix(vec3(1.212,.51,.076),vec3(.538,.027,.064),smoothstep(.087,.784,t));
        petal=mix(petal,vec3(1.01,.817,.534),.161*spine+.116*veins+.794*rim);
        vec2 spotsUV=vec2(u*6.4,t*12.372+1.374*r);
        float scatter=hash(floor(spotsUV));
        float spots=(1.-smoothstep(.031,.079+.241*scatter,length(fract(spotsUV)-.5)))*
          smoothstep(.139,.433,t)*(1.-smoothstep(.476,.761,t));
        petal=mix(petal,vec3(.131,.008,.024),spots*.927);
        petal*=.557+.481*light;
        petal*=.78+.17*freckle+.19*s;
        petal+=vec3(.201,.163,.096)*frost;
        petal+=vec3(1.69,1.123,.312)*exp(-8.369*t);
        gl_FragColor=vec4(haze(petal,where,.427),1.);
        #include <colorspace_fragment>
      }`
  })
  const g=petals(),front=new THREE.Mesh(g,material),rear=new THREE.Mesh(g,material)
  front.name='Vander • first flowering'
  rear.name='Vander • second flowering'
  front.position.set(.583,4.486,.732)
  rear.position.set(-1.136,6.247,-.517)
  rear.scale.setScalar(.714)
  root.add(front,rear)
  return(t,value)=>{
    uniforms.clock.value=t;uniforms.opening.value=value
    front.rotation.set(.092+.039*sin(t*.684),.281+.115*sin(t*.471),-.146+.089*sin(t*.913))
    rear.rotation.set(-.124,Math.PI+.519+.143*sin(t*.573),.263+.093*sin(t*.794))
  }
}

// Deep lapis tips and crescent markings match the enamel moth lantern.
// Instanced wings fold about a narrow thorax while the paths spiral up
// to the cupola. Both the release and the return follow the same plant.
export function moths(root){
  const rng=random(2681),p=[],c=[],indices=[]
  function polygon(points,color){
    const n=p.length/3,col=new THREE.Color(color)
    for(let i=0;i<points.length;i++){
      const [x,y,z]=points[i]
      p.push(x,y,z);c.push(col.r,col.g,col.b)
      if(i>1)indices.push(n,n+i-1,n+i)
    }
  }
  for(const side of [-1,1]){
    const patch=(shape,col,h=0)=>polygon(shape.map(([x,z])=>[side*x,h+.168*x*x,z]),col)
    patch([[0,-.161],[.441,-.575],[1,-.693],[.96,-.342],[.62,.041],[0,.137]],0xe7ac54)
    patch([[.12,-.127],[.53,-.446],[.903,-.592],[.782,-.217],[.541,-.053]],0xffefad,.039)
    patch([[0,0],[.604,-.014],[.737,.198],[.553,.453],[.238,.414],[.096,.256]],0x5ad9b8)
    patch([[.48,.324],[.534,.544],[.393,.833],[.14,1.102],[.314,.68]],0xe7ac54,.021)
    for(const [x,z,r]of [[.622,-.277,.123],[.458,.218,.091]]){
      const ring=[]
      for(let j=0;j<8;j++)ring.push([x+r*cos(j*TAU/8),z+r*sin(j*TAU/8)])
      patch(ring,0x152c48,.056)
      patch(ring.map(([u,v])=>[(u+x)*.5,(v+z)*.5]),0xffdf90,.073)
    }
  }
  polygon([[0,0,-.41],[-.069,.06,-.091],[0,0,.458],[.069,.06,-.091]],0xffdeb1)
  const g=new THREE.InstancedBufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
  g.setIndex(indices)
  g.instanceCount=41
  const seeds=Float32Array.from({length:g.instanceCount*4},rng)
  g.setAttribute('phase',new THREE.InstancedBufferAttribute(seeds,4))
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,7,0),11)
  const uniforms={clock:{value:0},opening:{value:0}}
  const mat=new THREE.ShaderMaterial({
    uniforms,name:'Vander • enamel wings',vertexColors:true,side:THREE.DoubleSide,toneMapped:false,
    vertexShader:`
      uniform float clock,opening;
      attribute vec4 phase;
      varying vec3 where,tone;
      void main(){
        float t=clock+phase.x*54.;
        float spin=t*(.431+.211*phase.w)+phase.y*89.;
        float u=.5+.5*sin(t*(.364+.132*phase.x));
        float r=1.496+phase.y*2.447+.487*sin(t*1.118);
        float y=1.532+phase.w*.979+u*.817+opening*(.34+u*u*(phase.x<.492?2.741:10.619));
        vec3 center=vec3(cos(spin)*r,y+.21*sin(t*2.063),sin(spin)*r);
        float flap=1.11*sin(t*(18.9+phase.z*8.51))+.258;
        vec3 q=position;
        q.xy=vec2(cos(flap)*q.x,.282*q.y+sin(flap)*abs(q.x));
        float roll=.619+.431*sin(t);
        q.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q.xy;
        q.xz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*q.xz;
        center+=q*(.113+.154*phase.z);
        tone=color*(.89+.51*opening);
        where=(modelMatrix*vec4(center,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(where,1.);
      }`,
    fragmentShader:HAZE_GLSL+`
      varying vec3 where,tone;
      void main(){
        gl_FragColor=vec4(haze(tone,where,.51),1.);
        #include <colorspace_fragment>
      }`
  })
  const flight=new THREE.Mesh(g,mat)
  flight.name='Vander • raising the moths'
  root.add(flight)
  return(t,v)=>{uniforms.clock.value=t;uniforms.opening.value=v}
}
