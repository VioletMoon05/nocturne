import { AdditiveBlending, CylinderGeometry, Mesh, ShaderMaterial } from 'three'
import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { print } from './quarterEngraving.js'
import { pair, coal, iron, verdigris, brass, gold, bronze, ivory, warm, port, jade, star, relief, strut, roundel } from './opalLine.js'

// The lantern sweeps a narrow beam over the warehouse roof. A hollow
// cone viewed from below gets a soft core and transparent edges. No
// texture or screen copy, just the 28 facets and depth from the city.
function fresnel(ctx,d){
  const geo=new CylinderGeometry(.438,5.493,58,28,1,true)
  geo.translate(0,-29,0)
  geo.rotateX(-Math.PI*.5)
  const material=new ShaderMaterial({
    blending:AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 v;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        v=vec2(uv.y,dot(normalMatrix*normal,normalize(-p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      void main(){
        float w=max(0.,v.y);
        float depth=clamp(v.x,0.,1.);
        float aperture=w*w*(.42+.58*pow(w,7.));
        gl_FragColor=vec4(1.,.54,.218,.23*aperture*depth*depth);
      }`
  })
  const light=new Mesh(geo,material)
  light.position.set(...d.world(0,32.737,0))
  light.name='East Quay • rotating lantern'
  light.rotation.order='YXZ'
  light.rotation.x=.037
  ctx.scene.add(light)
  const {x,z}=light.position
  ctx.reflectionLimits.push({mesh:light,x,z,range:54})
  ctx.updates.push((_,t)=>{
    const eye=ctx.camera.position
    light.visible=(eye.x-x)**2+(eye.z-z)**2<179*179&&eye.y<78
    light.rotation.y=t*.449-6.28
  })
}

function cage(d,y,r,h){
  const p=(j,a)=>[r*cos(TAU*j/32),y+a,r*sin(TAU*j/32)]
  for(let j=0;j<32;j++){
    strut(d,p(j,0),p(j,h),.047,iron)
    for(const a of [.364*h,h])strut(d,p(j,a),p(j+1,a),a===h?.049:.029,a===h?brass:bronze)
    if(j%4===0)d.ball(...p(j,h),.091,.122,.091,gold,'lamp',5)
  }
}

export function beacon(ctx,d){
  d.at(0,0,-4.118,0,()=>{
    // Weighted caisson and flared gallery seat on the old depot roof.
    const layers=[
      [14.378,2.224,4.774,4.356,iron,'marble'],
      [16.602,.357,4.581,4.538,brass,'metal'],
      [16.959,.423,4.316,4.182,port,'marble'],
      [17.382,1.412,3.952,3.818,0x525777,'marble'],
      [18.794,.264,3.91,3.873,brass,'metal'],
      [19.058,2.248,3.721,3.448,0xa03432,'shade'],
      [21.306,2.779,3.448,3.11,0xc5baa7,'marble'],
      [24.085,2.591,3.11,2.796,0xbd4235,'shade'],
      [26.676,2.368,2.796,2.509,0xd6ceb4,'marble'],
      [29.044,.43,2.544,3.057,0x232c48,'marble'],
      [29.474,.31,3.057,3.622,bronze,'metal'],
      [29.784,.212,3.622,3.644,gold,'shade'],
      [29.996,.146,3.644,3.581,verdigris,'metal'],
      [30.142,1.013,2.487,2.429,iron,'marble'],
      [31.155,.192,2.611,2.586,brass,'metal'],
      [31.347,2.732,2.271,2.271,0x428291,'glass'],
      [34.079,.211,2.553,2.621,brass,'metal'],
      [34.29,.165,2.703,2.704,gold,'shade'],
      [34.455,.288,2.882,2.884,iron,'metal'],
      [34.743,1.253,2.802,1.118,verdigris,'metal'],
      [35.996,.286,1.116,.938,brass,'metal'],
      [36.282,1.176,.938,.218,verdigris,'metal']
    ]
    // Close the exposed undersides of the iron skirts and the lips
    // around the lantern room. Never span the actual glass cylinder.
    let rim=0
    for(const pack of layers){
      const [y,h,r,t,c,k]=pack
      d.column(0,y,0,r,h,c,k,t,24,0,false)
      if(rim!==r){
        const rad=Math.max(rim,r)
        const edge=Array.from({length:24},(_,i)=>[rad*cos(i*TAU/24),y,rad*sin(i*TAU/24)])
        d.face(rim>r?edge.reverse():edge,iron,'metal')
      }
      rim=t
    }
    cage(d,30.144,3.433,1.148)
    cage(d,16.961,4.398,.761)
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      d.at(0,0,0,a,()=>{
        strut(d,[0,29.095,2.533],[0,19.067,3.775],.044,brass)
        strut(d,[0,28.032,2.641],[0,29.913,3.558],.109,iron)
        strut(d,[0,31.312,2.283],[0,34.154,2.283],.119,bronze)
        strut(d,[0,34.728,2.822],[0,36.081,1.137],.065,brass)
        if(j%3===0){
          for(const [y,z] of [[20.186,3.613],[25.354,2.97]]){
            d.at(0,y,z,Math.PI/12,()=>roundel(d,0,0,.068,.361,ivory))
          }
        }
        d.block(0,17.672,3.934,.961,.816,.073,coal,'metal')
        d.panel(0,17.754,3.985,.799,.65,j%5?gold:jade,'shade')
        d.block(0,17.693,4.018,.054,.811,.038,bronze,'metal')
      })
    }
    d.column(0,31.337,0,1.097,2.749,tint(warm,2.236),'lamp',1.097,16)
    d.ball(0,32.707,0,1.683,1.281,1.683,tint(ivory,2.8),'lamp',16)
    for(let j=0;j<8;j++)d.ring(0,31.556+j*.322,0,1.744,.032,warm,'shade',16)
    d.ball(0,37.562,0,.307,.326,.307,gold,'shade',9)
    d.column(0,37.566,0,.093,2.467,brass,'metal',.042,6)
    for(const x of pair)strut(d,[0,39.004,0],[x*1.304,39.004,0],.057)
    d.ball(0,40.068,0,.149,.211,.149,tint(0xff5434,2.318),'lamp',6)
    ctx.glow(...d.world(0,40.068,0),0xff3c21,2.128,.32,'plate')
    for(let j=0;j<4;j++){
      const a=j*TAU/4
      ctx.glow(...d.world(2.162*sin(a),32.743,2.162*cos(a)),warm,8.035,.265,'plate')
    }
    relief(ctx,d,0,11.347,0,9.036,8.177,9.036)
    relief(ctx,d,0,19.524,0,7.388,14.861,7.388,.911)
    relief(ctx,d,0,34.385,0,5.764,3.203,5.764,.825)
    relief(ctx,d,0,37.588,0,.267,2.691,.264)
    ctx.nav.air(...d.world(0,38.937,0),.137,.149,2.611)
    fresnel(ctx,d)
  })
}

// A riveted gantry with two chains of brass links and separate capstans
// framing the trellis of the original freight hall. The paired north and
// east sheds have different cargo and signs.
export function depot(ctx,d,harbor=false){
  const lacquer=harbor?0x276673:0x792137
  for(let i=0;i<2;i++){
    const y=6.607+i*2.206
    d.block(0,y,.522,21.837,.201,.561,iron,'metal',.071)
    d.block(0,y+.076,.822,21.711,.061,.057,brass,'metal')
    for(let j=-18;j<=18;j++){
      const x=j*.568
      d.ball(x,y+.114,.879,.046,.063,.042,harbor?jade:warm,'lamp',5)
    }
  }
  let prev
  for(let j=-20;j<=20;j++){
    const a=j*Math.PI/40,b=[8.636*sin(a),1.698+4.974*cos(a),.792],c=[8.319*sin(a),1.698+4.649*cos(a),.61]
    if(prev){
      paint(d,[prev.b,b,c,prev.c],[iron,lacquer,harbor?jade:warm,brass])
      strut(d,b,prev.b,.057,bronze)
    }
    if(j%2===0)d.ball(...c,.057,.054,.071,gold,'lamp',6)
    prev={b,c}
  }
  for(const s of pair){
    const x=9.641*s
    for(let j=0;j<3;j++){
      d.block(x+(j-1)*.58,.721,.446,.073,5.169,.078,brass,'metal')
      for(let i=0;i<5;i++)d.ball(x+(j-1)*.58,1.49+i*.971,.519,.049,.044,.037,gold,'metal',5)
    }
    d.block(x,.318,.535,2.228,1.244,.359,iron,'marble',.105)
    print(d,harbor?'stream':'braid',x,.516,.732,1.939,.873,0xb7936a)
    d.block(x,harbor?6.784:6.753,.499,2.178,2.054,.764,lacquer,'marble',.087)
    star(d,x,7.769,.927,.89,harbor,6)
    for(let j=0;j<3;j++)d.block(x,9.062+j*.22,.37,2.539-j*.394,.126,.514,j===0?gold:brass,'metal',.048)
    d.block(x,9.596,.26,.754,.352,.72,iron,'metal')
    d.column(x,9.929,.29,.251,1.267,harbor?jade:gold,'diffuser',.22,10)
    d.column(x,11.106,.29,.347,.429,brass,'metal',.063,10)
    lamp(ctx,...d.world(x,10.561,.578),harbor?jade:gold,4.329,.255,0)
    const p=6.621*s
    for(let j=-1;j<=1;j++){
      d.block(p+j*.539,4.472,.562,.335,1.996,.188,bronze,'metal')
      d.block(p+j*.539,4.627,.677,.248,1.711,.083,harbor?jade:warm,'shade')
    }
    strut(d,[p-.861,4.299,.692],[p+.861,4.299,.692],.079)
    d.block(p,.271,.296,2.278,.189,.423,bronze,'metal')
    for(let j=-1;j<=1;j++){
      const u=p+.659*j
      d.column(u,.398,.349,.271,1.164,lacquer,'metal',.271,10)
      for(const y of [.511,1.211,1.473])d.column(u,y,.349,.291,.094,brass,'metal',.291,10)
      for(let k=0;k<4;k++)d.block(u+(k-1.5)*.117,.77,.634,.054,.2,.022,gold,'shade')
    }
  }
  if(harbor){
    d.block(0,9.359,-.136,11.281,4.926,.741,iron,'marble',.123)
    print(d,'beacon',0,9.606,.269,10.783,4.482)
    for(let j=-2;j<=2;j++){
      strut(d,[j*2.291,14.281,.063],[j*2.291,14.537,1.086],.051)
      d.block(j*2.291,14.497,1.109,.672,.166,.326,iron,'metal')
      d.block(j*2.291,14.443,1.087,.549,.079,.222,warm,'shade')
    }
    relief(ctx,d,0,9.331,0,11.308,5.177,.875)
  }else{
    d.block(0,6.899,.396,10.882,1.641,.211,iron,'marble',.061)
    print(d,'lifting',0,7.059,.521,10.514,1.231)
    d.block(0,14.287,-3.036,10.592,.276,6.312,iron,'marble',.163)
    d.block(0,14.567,-3.061,10.284,.183,6.237,brass,'metal',.091)
  }
}
