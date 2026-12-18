import * as THREE from 'three'
import { Draft, TAU, cos, sin, random } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'

// Geometry, orange light on nearby metal and the ballistic sparks all follow
// a shared pour cycle. The X/Y pivot is the centre of the two trunnions.
const motion=/* glsl */`
  uniform float clock;
  const vec3 pivot=vec3(-46.45,3.754,97.49);
  float phase(float t){return .5+.5*sin(.617*t);}
  float pour(float t){return smoothstep(.186,.447,phase(t));}
  float swing(float t){return .055+1.038*smoothstep(.02,.732,phase(t));}
  mat2 hinge(float a){
    float c=cos(a),s=sin(a);
    return mat2(c,s,-s,c);
  }
  vec3 outlet(float t) {
    vec2 p=hinge(swing(t))*vec2(-1.47,.806);
    return pivot+vec3(p,0.);
  }
  vec3 stream(float t,float f){
    vec3 p=outlet(t);
    p.x-=.868*sqrt(f);
    p.y=mix(p.y,.92,f);
    return p;
  }
  // The free surface stays level. When inclined, its height follows the
  // lowest point on the lip. Only a narrow tongue runs down the spout.
  float bath(float t) {
    float a=swing(t);
    float lip=(hinge(a)*vec2(-1.127,.692)).y;
    return min(.571,lip+.061*pour(t));
  }
`

export function bedCoat(clock,plate,mist,castScan) {
  return new THREE.ShaderMaterial({
    name:'South Foundry • pouring floor',
    vertexColors:true,toneMapped:false,side:THREE.DoubleSide,
    uniforms:{clock,plate,mist,castScan:{value:castScan||mist.value}},
    vertexShader:/* glsl */`
      ${motion}
      attribute float heat;
      varying vec3 loc,norm,dye;
      varying vec2 pane,survey;
      flat out float family;
      void main(){
        vec3 p=position;
        norm=normal;
        family=heat;
        dye=color;
        pane=uv;
        survey=(abs(normal.y)>.64?position.xz:abs(normal.x)>.64?position.zy:position.xy)*.578;
        if(heat==4.||heat==5.||heat==12.){
          mat2 turn=hinge(swing(clock));
          p.xy=pivot.xy+turn*(p.xy-pivot.xy);
          norm.xy=turn*normal.xy;
        }else if(heat==11.){
          p.y=pivot.y+bath(clock);
        }else if(heat==6.){
          float fall=uv.y;
          float past=clock-.388*sqrt(fall);
          float radius=.195*pour(past)*(1.-.532*fall);
          radius*=1.+.115*sin(fall*24.-clock*19.)+.047*cos(fall*16.-clock*11.);
          if(radius<.006)radius=.0;
          p=stream(past,fall);
          p.xz+=vec2(cos(uv.x),sin(uv.x))*radius;
        }else if(heat==7.){
          float a=sign(p.x+48.)*clock*.916;
          mat2 turn=hinge(a);
          p.xy+=turn*uv-uv;
          norm.xy=turn*normal.xy;
        }
        loc=p;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */`
      ${motion}
      ${HAZE_GLSL}
      uniform sampler2D plate,mist,castScan;
      varying vec3 loc,norm,dye;
      varying vec2 pane,survey;
      flat in float family;
      float cloud(vec2 uv){return texture2D(mist,uv).r;}
      void main(){
        vec3 p=loc-vec3(-48.,0.,96.);
        vec3 n=normalize(norm);
        vec3 view=normalize(cameraPosition-loc);
        vec2 st=abs(n.y)>.64?p.xz:abs(n.x)>.64?p.zy:p.xy;
        // Use the same measured cast plate as the street. The sample travels
        // with each gear and the ladle, including its rotation about the axle.
        vec4 scan=texture2D(castScan,survey);
        vec3 a=cross(dFdy(loc),n),b=cross(n,dFdx(loc));
        vec2 du=dFdx(survey),dv=dFdy(survey);
        vec3 tangent=a*du.x+b*dv.x,binormal=a*du.y+b*dv.y;
        float inv=inversesqrt(max(1.e-22,max(dot(tangent,tangent),dot(binormal,binormal))));
        vec2 bump=(scan.rg-.502)*.917;
        if(family!=1.&&family!=9.)n=normalize(n+inv*(bump.x*tangent+bump.y*binormal));
        float edge=pow(1.-clamp(abs(dot(n,view)),0.,1.),3.);
        float grain=cloud(st*.213);
        float patina=cloud(st*1.47);
        float glow=0.;
        vec3 c=dye;
        float flame=1.+.057*sin(clock*11.72)+.056*cos(clock*6.08+grain*3.);
        float hot=pour(clock);
        vec3 ember=vec3(1.,.243,.041);
        vec3 core=vec3(3.29,1.619,.45);
        if(family==6.||family==5.||family==8.||family==10.||family==11.){
          if(family==11.){
            vec3 q=loc-pivot;
            q.xy=hinge(-swing(clock))*q.xy;
            if(q.y>.713||q.y< -1.153||length(q.xz)>.968+.202*q.y)discard;
          }
          if(family==5.&&hot<.09)discard;
          vec2 q=family==6.?vec2(pane.x*.191,pane.y*.743-clock*1.026):st*.49-vec2(clock*.194,.14*clock);
          float spot=cloud(q)*.743+.54*cloud(q*2.31+vec2(clock*.126,0.));
          float burn=smoothstep(.287,.809,spot);
          if(family==10.){
            float toe=1.-smoothstep(.08,1.58,length(p.xy-vec2(0.,1.413)));
            float flare=1.-smoothstep(1.36,3.497,p.y);
            c=dye*mix(vec3(.42,.031,.009),ember,clamp(burn*.684+toe*.23,0.,1.));
            c+=dye*core*burn*flare*.29;
          }else {
            c=mix(ember,core,burn)*flame;
            if(family==8.)c*=.537+.563*hot;
            if(family==6.)c*=1.491;
          }
          glow=1.;
        }else if(family==3.) {
          c=dye*(.82+.19*flame);
          glow=1.;
        } else {
          vec3 to=vec3(-.737,1.664,1.49)-p;
          float dist=max(.04,dot(to,to));
          float heat=(.416+.584*hot)*(7.411/(1.94+dist))*(.377+max(.0,dot(n,normalize(to))));
          vec3 rail=vec3(clamp(p.x,-11.,11.),5.372,9.241)-p;
          float light=1./(1.+dot(rail,rail)*.138);
          float fill=.336+.434*max(.0,dot(n,vec3(.21,.64,.67)));
          float gloss=pow(max(.0,dot(reflect(-view,n),normalize(to))),mix(28.,5.,scan.a));
          float stain=(.468+.504*grain+.488*patina)*clamp(1.+(scan.b-.416)*2.29,.442,2.157);
          if(family==1.){
            vec2 q=st*vec2(.207,.287);
            vec2 uv=(vec2(702.,470.)+fract(q)*320.)*(1./1024.);
            c*=textureGrad(plate,uv,dFdx(q)*.3125,dFdy(q)*.3125).rgb;
          } else if(family==2.){
            vec2 tile=p.xz*vec2(.956,1.621);
            tile.x+=floor(tile.y)*.5;
            vec2 joint=abs(fract(tile)-.5);
            float panel=1.-smoothstep(.467,.5,max(joint.x,joint.y));
            vec2 seam=smoothstep(vec2(.431),vec2(.484),joint);
            c*=.412+.584*panel;
            c+=vec3(.049,.038,.032)*panel*(seam.x+seam.y);
            float wet=pow(max(.0,dot(reflect(-view,n),normalize(to))),7.);
            c+=vec3(.436,.145,.048)*wet*grain;
          } else if(family==9.){
            vec2 uv=(vec2(703.,562.)+vec2(pane.x,1.-pane.y)*78.)*(1./1024.);
            c*=texture2D(plate,vec2(uv.x,1.-uv.y)).rgb;
          }
          vec3 lightColor=vec3(.411,.563,1.049)*fill+vec3(1.,.489,.14)*light;
          c*=stain*(lightColor+heat*vec3(2.677,.745,.232)*flame);
          c+=edge*vec3(.012,.026,.047)*stain;
          c+=heat*(edge*.046+gloss*.429+.03)*vec3(1.,.266,.071);
          c+=vec3(.121,.022,.003)*smoothstep(1.1,3.1,heat);
          if(family==12.){
            float lick=exp(-1.78*max(0.,p.y-(pivot.y+bath(clock))));
            c+=vec3(.961,.117,.021)*lick*(.475+.921*grain+.567*patina);
          }
        }
        gl_FragColor=vec4(haze(c,loc,glow),1.);
        #include <colorspace_fragment>
      }
    `
  })
}

const kinds={brick:1,slate:2,lamp:3,pot:4,slag:5,flow:6,wheel:7,trough:8,dial:9,hearth:10,bath:11,lining:12}

export class Casting extends Draft {
  constructor(material) {
    super({cast:material},'South Foundry • the casting floor')
    this.tags=[]
  }
  batch(kind) {
    this.skin=kinds[kind]||0
    return super.batch('cast')
  }
  vertex(...args) {
    super.vertex(...args)
    this.tags.push(this.skin)
  }
  finish(parent){
    const group=super.finish(parent)
    const geometry=group.children[0].geometry
    geometry.setAttribute('heat',new THREE.Uint8BufferAttribute(this.tags,1))
    // The shelf of the lip swings outside the unpitched body.
    geometry.boundingSphere.radius+=1.67
    return group
  }
}

export function ladle(d){
  const iron=0x4d3641,copper=0xcc723d,black=0x171426
  d.at(1.55,3.754,1.49,0,()=>{
    d.column(0,-1.156,0,.768,1.838,0x743838,'pot',1.138,24,0,false)
    for(const [h,r,c] of [[-1.164,.817,iron],[-.926,.867,copper],[-.271,1.017,iron],[.477,1.153,copper],[.633,1.211,black]])
      d.column(0,h,0,r,.113,c,'pot',r+.033,24,0,false)
    for(let j=0;j<16;j++){
      const a=j*TAU/16
      d.rod([.868*cos(a),-.863,.868*sin(a)],[1.122*cos(a),.572,1.122*sin(a)],.057,iron,'pot',5)
      d.ball(1.039*cos(a),-.249,1.039*sin(a),.054,.062,.054,copper,'pot',5)
    }
    d.disc(0,-1.145,0,.817,.817,iron,'pot',24)
    d.column(0,-1.139,0,.736,1.856,0x552b2b,'lining',1.107,24,0,false)
    d.column(0,.714,0,1.106,.032,0xd8845b,'pot',1.244,24,0,false)
    d.disc(0,0,0,1.737,1.737,0xffffff,'bath',24)
    d.face([[-1.543,.787,-.247],[-1.543,.787,.247],[-.958,.73,.382],[-.958,.73,-.382]],0x6c3031,'pot')
    d.face([[-1.543,.812,-.201],[-1.543,.812,.201],[-1.018,.737,.354],[-1.018,.737,-.354]],0xffffff,'slag')
    for(const s of [-1,1]){
      d.rod([0,0,.879*s],[0,0,1.887*s],.226,iron,'metal',16,.222,true)
      d.rod([0,0,1.213*s],[0,0,1.433*s],.463,copper,'pot',16,.463,true)
      d.rod([0,0,1.417*s],[0,0,1.515*s],.278,black,'pot',12,.277,true)
      d.rod([-.817,.797,.37*s],[-1.536,.864,.263*s],.062,copper,'pot',6)
      d.rod([0,.013,1.778*s],[0,2.27,1.778*s],.124,0x6e4642,'metal',6)
    }
    d.block(0,2.17,0,.445,.174,4.12,iron,'metal')
    // The stream is a tube. Arc coordinate and fall fraction, stored as UV,
    // reconstruct each ring at the time that parcel actually left the lip.
    for(let k=0;k<24;k++)for(let j=0;j<12;j++){
      const curve=[[j,k],[j+1,k],[j+1,k+1],[j,k+1]]
      d.face(curve.map(([u,v])=>[cos(u*TAU/12)*.17,-.437-v*.087,sin(u*TAU/12)*.17]),0xffffff,
        'flow',curve.map(([u,v])=>[u*TAU/12,v/24]))
    }
  })
}

export function filings(root,clock) {
  const rng=random(92117),p=[],uv=[],index=[]
  for(let i=0;i<263;i++) {
    const life=.328+.656*rng(),a=rng()*TAU,seed=rng()
    for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,1]]){
      p.push(a,life,seed)
      uv.push(u,v)
    }
    const k=i*4
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(-48.72,1.52,97.49),4.76)
  const material=new THREE.ShaderMaterial({
    name:'South Foundry • spray from the mould',
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
    side:THREE.DoubleSide,forceSinglePass:true,
    uniforms:{clock},
    vertexShader:/* glsl */`
      ${motion}
      varying float alpha;
      varying vec2 line;
      void main(){
        float lifespan=position.y;
        float seed=position.z;
        float f=fract(seed+clock/lifespan);
        float age=f*lifespan;
        float birth=clock-age-.388;
        vec3 p=stream(birth,1.);
        float a=position.x+.73*sin(birth*2.704);
        vec3 vel=vec3(cos(a)*(1.06+seed*3.86),.652+4.673*lifespan,sin(a)*1.751);
        float t=age-uv.y*.039;
        p+=vel*t;
        p.y-=6.619*t*t;
        vec4 eye=viewMatrix*vec4(p,1.);
        vec2 d=normalize((mat3(viewMatrix)*(vel-vec3(.0,13.238*t,.0))).xy+vec2(.0001));
        eye.xy+=uv.x*vec2(-d.y,d.x)*(.013+.014*seed);
        alpha=pour(birth)*(1.-smoothstep(.28,1.,f))*smoothstep(.641,.899,p.y);
        line=uv;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:/* glsl */`
      varying float alpha;
      varying vec2 line;
      void main(){
        float energy=alpha*(1.-line.x*line.x)*(1.-.88*line.y);
        gl_FragColor=vec4(2.91,.786,.109,energy);
        #include <colorspace_fragment>
      }
    `
  })
  const mesh=new THREE.Mesh(g,material)
  mesh.name='South Foundry • embers'
  root.add(mesh)
}
