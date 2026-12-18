import * as THREE from 'three'
import { HALF, TAU, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { spot, patch } from './pigment.js'
import { print } from './quarterEngraving.js'
import { cabinet } from './jadeShops.js'
import { decorCourt } from './jadeMarket.js'
import { brass, claret, gold, honey, ice, ivory, jade, lantern, post, rose, signs, teal, blue } from './jadeEaves.js'

// The marquetry and pool share a single light source. Ripples are centred
// on each of eight returns beneath the sculpted brass lotus.
export function liquidFloor(surface,inlay){
  return new THREE.ShaderMaterial({
    name:'Jade Dragon • water in carved black granite',
    uniforms:{uTime:{value:0},grain:{value:surface},inlay:{value:inlay}},
    vertexShader:`
      varying vec2 loc;
      void main(){
        loc=position.xz-vec2(48.,-96.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec2 loc;
      uniform float uTime;
      uniform sampler2D grain;
      uniform sampler2D inlay;
      float beam(vec2 d){
        float x=dot(d,d);
        return 1./(1.+x*x);
      }
      vec3 row(vec2 p) {
        float index=clamp(floor((p.y-5.296)/1.531+.5),0.,4.);
        float line=beam(vec2((abs(p.x)-1.421)*4.8,(p.y-5.296-index*1.531)*3.1));
        vec3 silk=mix(vec3(1.,.61,.22),vec3(1.,.127,.038),mod(index,2.));
        return line*silk;
      }
      void main(){
        float r=length(loc);
        vec2 p=loc;float t=uTime;
        float angle=atan(p.y,p.x);
        float delta=mod(angle+.392699,.785398)-.392699;
        float d=length(r*vec2(cos(delta),sin(delta))-vec2(1.057,0.));
        vec3 stone=texture2D(grain,p*.34).rgb;
        vec4 vein=texture2D(inlay,p*.314);
        float cells=sin(dot(p,vec2(4.,9.))+t*1.13)+cos(7.*p.x-6.*p.y-t*.76);
        vec3 c;
        if(r<1.28){
          float w=sin(52.*d-t*8.1+cells*.92)*exp(-d*3.)+.18*cos(r*54.+t*5.);
          float s=cos(37.*r-1.3*cells+t*4.8+w*1.9);
          float bright=pow(max(0.,.54+.17*cells+.15*s),4.);
          c=vec3(.004,.068,.091)+vec3(.02,.291,.322)*bright;
          c+=vec3(.045,.48,.375)*smoothstep(.68,1.75,s+w)*(.4+bright);
          c+=vec3(.18,.65,.58)*(1.-smoothstep(0.,.124,d));
          c*=smoothstep(.15,.71,r);
        }else{
          vec2 q=fract(p*1.313)-.5;
          float joint=max(abs(q.x),abs(q.y));
          float soft=clamp(fwidth(joint),.001,.043);
          float tile=1.-smoothstep(.48-soft,.485+soft,joint);
          float seam=1.-smoothstep(.489-soft,.495+soft,joint)-tile;
          float curl=cos(7.2*r+3.*cells+sin(8.*angle)+t*1.74);
          vec2 eye=cameraPosition.xz-vec2(48.,-96.);
          vec2 ray=(p-eye)/max(.1,cameraPosition.y-.134);
          vec2 slip=(stone.rb-vec2(.055,.124))*.61+.297*(vein.rg-.502);
          // Specular footprints project onto the tiled floor at the
          // camera's actual reflected angle, interrupted by the grout.
          vec2 u=p+ray*3.34+slip*3.11;
          vec2 v=p+ray*4.21+slip*4.14;
          vec3 globes=row(u)+row(vec2(u.y,-u.x));
          float shade=beam(v*.78)+.37*beam(vec2(5.2*(length(v)-4.411),0.));
          vec3 sheen=vec3(1.,.569,.246)*shade+globes;
          float roll=clamp(length(ray)*.242,.1,1.);
          vec2 room=vec2(p.y>4.55?p.x:p.y,p.y>4.55?p.y:-p.x);
          float apron=smoothstep(4.6,5.7,room.y);
          float edge=apron*beam(vec2((abs(room.x)-2.43)*.8,0.));
          float pools=beam(vec2((mod(room.y+.41,3.85)-1.925)*.73,room.x*.36));
          c=stone*vec3(.731,.91,1.12)*tile*clamp(1.+1.487*(vein.b-.416),.492,1.917);
          c+=vec3(.079,.041,.018)*seam;
          c+=vec3(.029,.217,.229)*pow(.59+.19*curl+.115*cells,3.)*exp(-.57*(r-1.4));
          c+=vec3(.18,.096,.038)*exp(-.92*abs(r-4.83))*(.52+stone.r*8.)*pow(abs(cos(4.*angle)),16.);
          c+=sheen*(.174+.231*roll)*tile*(1.548-.858*vein.a);
          c+=vec3(.198,.054,.024)*(edge*.59+apron*pools*.96)*(.493+stone.r*5.6);
          c+=vec3(.043,.171,.12)*beam((p+1.97*ray+slip*1.5)*1.636)*tile;
          c*=.33+.67*smoothstep(1.33,1.75,r);
        }
        gl_FragColor=vec4(max(c,vec3(0.)),1.);
        #include <colorspace_fragment>
      }
    `
  })
}

export function galleryFountain(ctx,d){
  const tier=(r,h,y,c,b=r)=>d.column(0,y,0,r,h,c,'metal',b,24)
  tier(1.43,.14,.014,blue,1.37)
  tier(1.344,.055,.154,brass,1.355)
  tier(1.296,.156,.205,teal,1.338)
  // The top of the bowl is a true annulus, allowing the water to show.
  for(let i=0;i<32;i++){
    const a=i*TAU/32,b=(i+1)*TAU/32
    const point=(t,y,r)=>[r*cos(t),y,r*sin(t)]
    d.face([point(a,.361,1.33),point(a,.517,1.42),point(b,.517,1.42),point(b,.361,1.33)],i%2?teal:jade,'marble')
    d.face([point(a,.517,1.42),point(a,.517,1.24),point(b,.517,1.24),point(b,.517,1.42)],brass,'metal')
    d.face([point(a,.517,1.24),point(a,.356,1.198),point(b,.356,1.198),point(b,.517,1.24)],gold,'metal')
    if(i%2===0)d.ball(...point(a,.411,1.37),.045,.046,.045,honey,'shade',6)
  }
  d.ring(0,.518,0,1.398,.027,gold,'metal',32)
  d.ring(0,.518,0,1.267,.015,0x8ffad8,'shade',32)
  d.disc(0,.421,0,1.229,1.229,ivory,'water',48)
  tier(.548,.159,.38,brass,.347)
  tier(.337,.57,.529,teal,.219)
  tier(.264,.151,1.014,brass,.525)
  tier(.543,.068,1.161,jade,.546)
  tier(.471,.276,1.214,teal,.171)
  const base=[.278,.191,.122]
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    d.at(0,.961+j*.297,0,i*TAU/8+j*TAU/16,()=>{
      // The double-curved surface of each petal catches a different colour
      // along the keel from the reflection on the underside of the next.
      const p=(v,u)=>{
        const width=sin(Math.PI*v)*(.357-.068*j)+.013
        return [u*width,v*v*(.67+.087*j)+.122*v+u*u*width*.656,
          base[j]+(.712-.147*j)*sin(v*1.395)-u*u*.055]
      }
      for(let k=0;k<6;k++){
        const v=k/6,w=(k+1)/6
        for(const s of signs){
          const a=[p(v,0),p(v,s),p(w,s),p(w,0)]
          // One two-sided sheet, with light collecting along its folded
          // edges. Keep the gradient continuous across the six sections.
          const high=t=>tint(0x6df5c8,(.11+1.068*t*t)*(.629+.31*s+.112*j))
          const low=t=>tint(0x145758,.172+.896*t+.089*j)
          patch(d,a,[low(v),high(v),high(w),low(w)],'shade')
          d.rod(p(v,s),p(w,s),.013,gold,'metal',4)
        }
        d.rod(p(v,0),p(w,0),.014,honey,'shade',4)
      }
    })
  }
  tier(.145,1.029,1.342,brass,.099)
  d.ball(0,2.433,0,.479,.479,.479,tint(0xc8ffea,1.32),'diffuser',24)
  d.ball(0,2.434,0,.491,.491,.491,ice,'glass',22)
  d.ring(0,2.324,0,.486,.019,brass,'metal',32)
  for(let k=0;k<6;k++){
    const a=k*TAU/6
    d.rod([.13*cos(a),1.483,.13*sin(a)],[.486*cos(a),2.322,.486*sin(a)],.035,brass,'metal',6,.018)
    d.ball(.483*cos(a),2.336,.483*sin(a),.034,.038,.034,gold,'metal',7)
  }
  lamp(ctx,...d.world(0,2.457,0),ice,6.2,.38,6.39,1.744)
  lamp(ctx,...d.world(0,3.76,0),honey,5.61,.25,6.18,1.228)
  d.ring(0,.026,0,1.91,.011,brass,'metal',40)
  d.ring(0,.026,0,3.88,.013,brass,'metal',56)
  for(let k=0;k<16;k++){
    d.at(0,.027,0,TAU*k/16,()=>{
      d.face([[0,0,2],[-.151,0,2.49],[0,0,3.788],[.151,0,2.49]],k%2?teal:brass,'metal')
      d.face([[0,.003,2.12],[-.091,.003,2.49],[0,.003,3.412],[.091,.003,2.49]],blue,'metal')
    })
  }
}

// Small crown jets follow the same ballistic arc as the drops. Only the
// drops and caustics need updating, all pipes and ironwork remain batched.
export function fountainDrops(ctx,parent){
  const g=new THREE.BufferGeometry(),drops=8*11
  const values=new THREE.BufferAttribute(new Float32Array(drops*3),3)
  g.setAttribute('position',values)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.77)
  const points=new THREE.Points(g,new THREE.PointsMaterial({color:0xbbffe9,size:.024,opacity:.78,
    blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}))
  points.name='Jade Dragon • crown jets'
  points.position.set(48,.12,-96)
  parent.add(points)
  ctx.updates.push((dt,t)=>{
    if(!parent.visible)return
    for(let i=0;i<drops;i++){
      const u=(i*.090909+t*1.81)%1,angle=Math.floor(i/11)*TAU/8+.018*sin(i)
      const r=.319+.74*u
      values.setXYZ(i,r*cos(angle),1.137+.767*u-1.472*u*u,r*sin(angle))
    }
    values.needsUpdate=true
  })
}

const poolSpan=10.527
function walkway(ctx,d,west){
  const z=9.108
  d.block(0,4.412,z,6.632,.36,7.803,blue,'metal')
  // The marquetry strips end exactly at the pool. Double drawing the
  // water in the old 63.5 mm lap broke the grain under shallow views.
  const start=poolSpan*.5,end=13.016
  d.block(0,.009,(start+end)*.5,6.633,.005,end-start,blue,'water')
  for(const s of signs){
    d.block(3.372*s,2.964,z,.334,1.439,7.916,teal,'metal')
    d.block(3.552*s,0,z,.771,.647,7.915,blue,'marble')
    d.block(3.313*s,.529,z,.389,.155,7.819,brass,'metal')
    d.block(3.244*s,2.693,z,.209,.379,7.826,claret,'metal')
    d.block(3.094*s,3.982,z,.367,.194,7.859,brass,'metal')
    for(const x of [2.131,2.185,2.791])d.block(x*s,.016,z,.021,.003,7.861,brass,'metal')
    for(let j=0;j<2;j++){
      const type=(j+(s<0?2:0)+(west?1:2))%4
      d.at(3.206*s,.658,z+(j-.5)*3.86,-s*HALF,()=>{
        cabinet(d,3.622,type,west)
        print(d,'house'+type,0,2.476,.08,3.538,.669)
        spot(d,0,-.635,.707,1.33,.91,0x632908)
      })
    }
    for(const p of [5.497,9.123,12.741]){
      post(d,s*3.098,0,p,.109,4.032,true)
      d.block(s*3.335,.606,p,.687,2.933,.201,claret,'metal')
      lantern(ctx,d,s*2.692,2.978,p,.217,honey,false)
    }
  }
  for(let j=0;j<5;j++){
    const p=6.06+1.531*j
    d.block(0,4.139,p-.764,6.49,.278,.156,claret,'metal')
    d.block(0,4.151,p-.78,6.514,.059,.196,brass,'metal')
    for(const s of signs){
      d.rod([s*3.066,3.577,p-.76],[s*2.321,4.193,p-.76],.088,brass,'metal',4)
      d.rod([s*1.421,4.186,p-.764],[s*1.421,3.656,p-.764],.016,brass,'metal')
      lantern(ctx,d,s*1.421,3.349,p-.764,.282,j%2?rose:honey,j%2===1)
    }
    for(let i=-1;i<=1;i++){
      const x=i*2.075
      const lo=p-.684,hi=p+.685
      d.face([[x-1.005,4.371,lo],[x+1.005,4.371,lo],[x+1.005,4.371,hi],[x-1.005,4.371,hi]],
        i?0xff9444:0xffc673,'work',d.materials.uv.lattice)
    }
  }
  lamp(ctx,...d.world(0,3.674,z),honey,3.29,.08,6.89,1.82)
  for(const [x,u,c,radius,strength] of [[1.756,6.194,0xff955d,5.922,1.693],
    [-1.897,11.378,0xffb579,6.14,1.479],[1.167,13.432,0xffc28a,9.57,2.056]]){
    const [lx,ly,lz]=d.world(x,2.625,u)
    ctx.lights.push({x:lx,y:ly,z:lz,color:c,radius,strength})
  }
}

function dome(ctx,d){
  d.block(0,6.397,0,10.781,.311,10.781,blue,'metal')
  for(let i=0;i<16;i++){
    const a=TAU*i/16,b=TAU*(i+1)/16
    const pt=(u,r,y)=>[cos(u)*r,y,sin(u)*r]
    const bands=[[.22,6.163],[1.96,5.9],[3.381,5.292],[4.481,4.601]]
    for(let j=1;j<bands.length;j++){
      const high=bands[j-1],low=bands[j]
      const points=[pt(a,...high),pt(a,...low),pt(b,...low),pt(b,...high)]
      d.face(points,i%2?0xb76237:0xffab72,'work',d.materials.uv[j===1?'scales':'lattice'])
      d.rod(...points.slice(0,2),.052,brass,'metal',6)
      d.rod(...points.slice(1,3),.054,gold,'metal',5)
    }
    d.rod(pt(a,4.481,4.601),pt(a,5.48,4.396),.128,claret,'metal')
    if(i%2===1){
      d.rod(pt(a,3.381,5.292),pt(a,3.381,4.096),.021,brass,'metal')
      lantern(ctx,d,...pt(a,3.381,3.769),.321,rose,false)
    }
  }
  d.ring(0,4.416,0,4.447,.083,teal,'metal',32)
  d.ring(0,4.39,0,4.388,.026,honey,'lamp',32)
  d.column(0,4.792,0,.146,1.502,brass,'metal')
  for(let j=0;j<3;j++){
    const y=4.16+.348*j,r=.471+.328*j
    d.column(0,y,0,r,.257,ivory,'diffuser',r+.146,24)
    d.ring(0,y,0,r,.04,gold,'metal',24)
    d.ring(0,y+.254,0,r+.147,.047,brass,'metal',24)
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    d.rod([.42*cos(a),4.136,.42*sin(a)],[1.347*cos(a),5.28,1.347*sin(a)],.037,brass,'metal')
  }
  d.ball(0,4.105,0,.186,.234,.187,honey,'lamp')
}

export function court(ctx,d){
  d.block(0,.009,0,poolSpan,.005,poolSpan,blue,'water')
  for(const angle of [0,-HALF]){
    d.at(0,0,0,angle,()=>{
      walkway(ctx,d,angle!==0)
      for(const s of signs){
        d.block(s*4.267,0,5.431,2.064,6.527,.414,teal,'metal')
        d.at(s*4.277,0,5.208,Math.PI,()=>{
          print(d,'lattice',0,.408,.018,1.734,3.692,tint(0xffd5ad,.48))
          post(d,s*.842,0,.11,.163,4.474,true)
        })
      }
      d.block(0,4.219,5.434,6.697,2.259,.641,claret,'metal')
      d.block(0,4.085,5.119,6.371,.214,.184,brass,'metal')
    })
  }
  for(const angle of [0,-HALF]){
    d.at(0,0,0,angle,()=>{
      d.block(0,0,-5.493,10.812,6.611,.451,blue,'metal')
      d.block(0,.009,-5.071,10.47,.774,.424,teal,'marble')
      for(let i=-2;i<=2;i++){
        const x=i*2.037
        const [[l,b],[r],[,t]]=d.materials.lacquerUV.landscape
        const s=(r-l)*.1,a=l+s*(i+(angle===0?2:7))
        d.panel(x,.896,-5.243,2.032,3.566,tint(0xffffff,.824),'lacquer',[[a,b],[a+s,b],[a+s,t],[a,t]])
        d.block(x-.997,.532,-5.067,.103,4.04,.317,claret,'metal')
        d.block(x-.994,.859,-4.898,.016,3.571,.016,brass,'metal')
        if(i%2){
          d.rod([x,4.139,-4.547],[x,3.398,-4.547],.028,brass,'metal')
          lantern(ctx,d,x,2.934,-4.547,.433,honey,true,true)
        }
      }
      for(const h of [.711,.827,4.413,4.546])d.block(0,h,-4.997,10.42,.082,.427,brass,'metal')
      for(const s of signs)if(!angle||s===1)post(d,s*4.371,0,-4.341,.213,4.474)
    })
  }
  dome(ctx,d)
  galleryFountain(ctx,d)
  decorCourt(ctx,d)
}
