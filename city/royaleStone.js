import * as THREE from 'three'
import { TAU, HALF, sin, cos } from './draft.js'
import { paint } from './lapidary.js'

// Mirror the five hanging pendants into polished terrazzo. Analytic
// footprints keep the oblique reflection stable in the walking camera.
// Top left and bottom right refer to coordinates in the box-office plan.
const marble=/* glsl */`
  varying vec3 point;
  varying vec2 plan;
  uniform sampler2D grain;
  float band(float a,float w,float aa){
    return 1.-smoothstep(w-aa,w+aa,abs(a));
  }
  float box(vec2 p,vec2 r){
    vec2 q=abs(p)-r;
    return min(max(q.x,q.y),0.)+length(max(q,0.));
  }
  void main(){
    vec2 v=plan;
    vec2 q=vec2(abs(v.x),v.y);
    vec3 E=cameraPosition-point;
    vec2 ds=fwidth(q);
    float aa=max(.0005,.56*(ds.x+ds.y));
    vec3 grit=texture2D(grain,v*.469).rgb*vec3(53.,31.,21.);
    vec3 chips=texture2D(grain,v*1.717).rgb*vec3(53.,31.,21.);
    vec2 p=q-vec2(6.808,6.217);
    float desk=box(p,vec2(1.823,.601))-.406;
    float lobby=box(q-vec2(0.,7.39),vec2(10.36,4.048))-.693;
    vec2 uv=(v+vec2(0.,.163))*.953;
    vec2 joint=abs(fract(uv)-.5);
    float seam=band(.5-max(joint.x,joint.y),.003,aa);
    float age=sin(dot(floor(uv),vec2(38.634,27.944)));
    vec3 tile=vec3(.038,.025,.036)+vec3(.004,.003,.003)*age;
    float surround=band(lobby,.111,aa)+band(desk-.406,.157,aa);
    tile=mix(tile,vec3(.013,.021,.025),min(1.,surround));
    // Inlaid sun rays in front of the two wickets. No pattern beneath
    // the raised foot of the booth and no seams through the brass.
    float r=length(p);
    float a=atan(p.x,p.y);
    float arc=(1.-smoothstep(.986,1.01,abs(a)));
    float shell=band(r-2.542,.491,aa)*arc;
    float lobe=abs(fract(a*6.5+.5)-.5);
    float ivory=smoothstep(.15,.82,(r-2.21)-lobe*.717);
    tile=mix(tile,mix(vec3(.062,.017,.024),vec3(.209,.117,.059),ivory),shell);
    float brass=max(band(abs(lobby)-.113,.013,aa),band(abs(desk-.406)-.158,.011,aa));
    brass=max(brass,max(band(lobby,.007,aa),band(desk-.41,.015,aa)));
    brass=max(brass,max(band(abs(r-2.542)-.492,.009,aa)*arc,band(lobe,.021,aa*2.18)*shell));
    brass*=1.-smoothstep(.018,.081,aa);
    tile*=1.-.74*seam*(1.-smoothstep(.003,.052,aa));
    tile=mix(tile,vec3(.246,.113,.047),brass);
    float gloss=clamp(.52*grit.b+.371*chips.g,.36,1.87);
    tile*=clamp(.093+.517*grit.g+.296*chips.r,.62,1.77);
    // Translate the eye ray to the virtual fixture below the paving.
    vec2 hit=v+E.xz*(3.971/max(.1,E.y))+.048*(grit.rg-1.);
    float idx=clamp(floor(hit.x/4.337+.5),-2.,2.);
    vec2 glint=hit-vec2(idx*4.337,7.404);
    glint.y*=.62;
    float h=length(glint);
    float lobeWidth=idx==0.?.641:.384;
    float pool=1.-smoothstep(.0,2.23,h);
    float crown=band(h,lobeWidth,.19+aa);
    vec3 color=tile+gloss*(.92-.671*seam)*vec3(.216,.102,.045)*(.316*pool+.603*crown);
    float post=length(q-vec2(6.297,2.693));
    float dark=min(desk,min(post-.244,min(11.718-q.x,min(v.y-2.288,13.033-v.y))));
    color*=.26+.74*smoothstep(-.056,.553,dark);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`

export function terrazzo(d){
  if(!d.materials.slate)return
  d.materials.terrazzo=new THREE.ShaderMaterial({
    uniforms:{grain:{value:d.materials.slate.map}},
    vertexShader:`
      varying vec2 plan;
      varying vec3 point;
      void main(){
        point=position;
        plan=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,fragmentShader:marble,toneMapped:false
  })
  const corners=[[-11.708,12.58],[11.708,12.58],[11.708,2.291],[-11.708,2.291]]
  d.face(corners.map(([x,z])=>[x,.013,z]),0xffffff,'terrazzo',corners)
}

const gilt=0xcf9256, bronze=0x814336, onyx=0x160e21, pearl=0xffcd87
function shell(d){
  d.rod([0,.291,-.059],[0,.291,.068],.076,bronze,'metal',10,.046,true)
  const n=15
  for(let i=0;i<n;i++){
    const a=(i/n-.5)*2.457,b=((i+1)/n-.5)*2.457
    const ray=(t,r,z)=>[sin(t)*r,.267+.316*r*cos(t),z]
    const p=ray(a,.394,.066),q=ray(b,.394,.066)
    const ridge=ray((a+b)*.5,.366,.093)
    paint(d,[ray(a,.069,.044),p,ridge],[bronze,0x834437,gilt])
    paint(d,[ridge,q,ray(b,.069,.044)],[pearl,0x532031,0x291328])
    d.rod(p,q,.008,gilt,'metal',4)
    if(i%5===2)d.rod(ridge,ray((a+b)*.5,.366,-.054),.019,bronze,'metal',5)
  }
  d.ball(0,.291,.074,.052,.052,.041,gilt,'metal',10)
}

export function canopyTrim(d){
  for(const side of [-1,1]){
    // Side windows and their enamel spandrels turn around the chamfer.
    d.block(side*2.199,.21,6.217,.053,.663,.881,onyx,'metal',.022)
    d.at(side*2.215,0,6.217,side*HALF,()=>{
      d.panel(0,.201,.013,.871,.654,onyx,'metal')
      d.panel(0,.227,.018,.823,.608,0x611a2d,'marble')
      for(const y of [.211,.839])d.block(0,y,.023,.877,.019,.021,gilt,'metal')
      d.at(0,.086,0,0,()=>shell(d))
      d.at(0,2.768,.026,0,()=>shell(d))
    })
    d.at(side*1.977,0,6.943,side*HALF*.5,()=>{
      for(let i=-2;i<=2;i++){
        const x=i*.086,h=.729-.066*Math.abs(i)
        d.block(x,.534-h/2,.036,.061,h,.065,i%2?bronze:onyx,'metal',.012)
        d.panel(x,.566-h/2,.07,.012,h-.064,gilt,'metal')
      }
    })
    for(let i=0;i<3;i++){
      const y=2.854+i*.172
      d.block(side*1.816,y,7.123,.159,.083,.147,onyx,'metal',.034)
      d.block(side*1.816,y+.036,7.128,.177,.021,.163,gilt,'metal',.034)
    }
    for(const z of [5.747,6.658]){
      const x=side*2.028
      d.column(x,1.11,z,.041,1.665,bronze,'metal',.042,8)
      for(const y of [1.122,1.211,2.565,2.691])d.column(x,y,z,.056,.057,gilt,'metal',.05,8)
    }
    if(side===1)for(let i=0;i<14;i++){
      const t=i*TAU/14
      d.rod([.291*cos(t),.552+.291*sin(t),7.177],[.37*cos(t),.552+.37*sin(t),7.192],.007,gilt,'metal',4)
    }
  }
}

// A pair of cast, fluted wings over the outer playbill windows. The
// original red clerestory remains visible through the open feathers.
export function sunrise(d){
  d.block(0,3.337,13.075,2.792,.077,.149,onyx,'metal',.032)
  d.block(0,3.398,13.094,2.703,.021,.131,gilt,'metal',.031)
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=s*(1.067+.061*j),y=3.624+j*.151,z=13.064+j*.011
      const root=[s*.059,3.432+j*.026,z]
      const end=[x,y,z]
      const point=[x+.051*s,y+.155,z+.012]
      const spine=[x-.074*s,y+.04,z+.091]
      paint(d,[root,end,spine],[0x431427,0x8c4938,0x773626])
      paint(d,[point,root,spine],[0xffc171,0x341434,0xd57e45])
      paint(d,[end,point,spine],[0x884935,0x54262a,0xe99e62])
      d.rod(root,spine,.013,bronze,'metal',5)
      d.rod(spine,point,.012,gilt,'metal',5)
      d.rod([s*.085,3.446+j*.041,z+.021],point,.009,gilt,'metal',4)
    }
    const chain=[]
    for(let i=0;i<=14;i++){
      const a=HALF*i/14
      chain.push([s*1.283*sin(a),3.454+1.183*cos(a),13.082])
    }
    d.chain(chain,.024,bronze,'metal',6)
    d.block(s*1.296,3.411,13.042,.068,1.271,.123,bronze,'metal',.021)
    d.block(s*1.294,3.419,13.11,.017,1.262,.036,gilt,'metal')
  }
  for(let i=-3;i<=3;i++){
    const x=.114*i,y=4.579-.086*Math.abs(i)
    d.rod([0,3.679,13.172],[x,y,13.151],.049,i%2?bronze:gilt,'metal',5,.012,true)
  }
  const disc=(radius,z,c,k)=>d.rod([0,3.743,z],[0,3.743,z+.039],radius,c,k,24,radius*.974,true)
  disc(.321,13.146,bronze,'metal')
  disc(.29,13.18,gilt,'metal')
  disc(.263,13.207,0x391426,'metal')
  for(let i=0;i<16;i++){
    const p=k=>[sin(TAU*k/16)*(k%2?.083:.264),3.743+cos(TAU*k/16)*(k%2?.083:.264),13.255]
    paint(d,[[0,3.743,13.302],p(i),p(i+1)],[pearl,i%2?gilt:bronze,i%2?pearl:bronze])
  }
  d.ball(0,3.743,13.297,.051,.051,.048,pearl,'shade',10)
}
