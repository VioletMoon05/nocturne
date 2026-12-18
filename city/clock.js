import * as THREE from 'three'
import { gardenView } from './sight.js'
import { Draft, BLACK, BRONZE, BRASS, LIGHT, HALF, TAU, sin, cos } from './draft.js'
import { fluted, lamp, rose, fan } from './ornament.js'
import { balustrade } from './parapet.js'
import { ROOF } from './navigation.js'
import { label } from './finishes.js'
import { wheel, hoop, movement } from './movement.js'
import { buildGallery } from './gallery.js'

const bronze=0x805042, gold=0xc58b5b, navy=0x1b274b, eclipse=0x070b18
const roman=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']

// The polished marble sees a rough image of the clock, projected through
// each point on the floor. No offscreen pass or secondary camera is needed.
function polish(ctx) {
  const pigment=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false,
    uniforms:{beat:{value:0}},
    vertexShader:`
      varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      varying vec3 p;
      uniform float beat;
      float stripe(float d,float radius){return 1.-smoothstep(radius,radius*1.94,abs(d));}
      void main(){
        vec3 dir=p-cameraPosition;
        if(dir.z<=.02) discard;
        float t=(53.30-p.z)/dir.z;
        float drift=sin(p.z*41.+p.x*2.52)*.22+sin(p.z*12.57-p.x*.61)*.48;
        vec2 d=vec2(48.-p.x-dir.x*t,p.y-dir.y*t-102.5);
        d+=drift*vec2(.32,1.13);
        float r=length(d);
        float dial=stripe(r-3.79,.71)*.99+stripe(r-4.91,.091)+.121*stripe(r,2.77);
        vec2 hand=vec2(sin(beat),cos(beat));
        dial*=1.-.62*stripe(dot(hand,vec2(-d.y,d.x)),.097)*step(0.,dot(hand,d));
        float lamps=stripe(abs(d.x)-5.69,.326)*stripe(d.y+1.76,3.46);
        float seams=abs(fract(p.x*.51+p.z*.052)-.5);
        float intensity=.061*(1.+drift*.63+seams*.26)*(dial+lamps*.78);
        gl_FragColor=vec4(vec3(1.,.488,.19)*intensity,1.);
        #include <colorspace_fragment>
      }
    `
  })
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(22.7,16.4),pigment)
  mesh.position.set(48,ROOF+.042,43.981)
  mesh.rotation.x=-HALF
  mesh.name='Royale • reflected enamel'
  ctx.scene.add(mesh)
  ctx.updates.push((dt,time)=>{
    const p=ctx.camera.position
    mesh.visible=p.y>94 && p.z<54 && p.z>9 && Math.abs(p.x-48)<28
    if(mesh.visible) pigment.uniforms.beat.value=ctx.clock.tick*TAU/60
  })
}

function numeral(d,n) {
  const a=n*TAU/12
  const name=roman[n], width=name.length===4?.28:.333
  const point=(u,v,z=.126)=>[sin(a)*(3.58+v)+cos(a)*u,cos(a)*(3.58+v)-sin(a)*u,z]
  const stroke=(x,y,u,v,w=.055)=>d.rod(point(x,y),point(u,v),w,eclipse,'metal',5,w,true)
  for(let i=0;i<name.length;i++) {
    const x=(i-(name.length-1)*.5)*width
    if(name[i]==='I') {
      stroke(x,-.353,x,.353,.059)
      for(const s of [-1,1]) stroke(x-.113,s*.353,x+.113,s*.353,.028)
    } else {
      const w=.405*width
      if(name[i]==='V') {
        stroke(x-w,.36,x,-.371)
        stroke(x+w,.36,x,-.371,.037)
      } else {
        stroke(x-w,.362,x+w,-.362)
        stroke(x+w,.362,x-w,-.362,.034)
      }
      for(const s of [-1,1]) stroke(x+s*w-.074,.351,x+s*w+.074,.351,.027)
    }
  }
}

function dial(ctx,d) {
  d.at(0,6.5,0,0,()=>{
    wheel(d,0,0,-.431,4.95,1.297,0x202b4b,'metal',96)
    wheel(d,0,0,-.378,4.783,.103,0x6c4140,'metal',96)
    hoop(d,0,0,-.354,2.913,2.879,0x291425,'shade',72)
    for(let i=0;i<24;i++) {
      const a=i*TAU/24
      const polar=(r,b,z)=>[r*cos(b),r*sin(b),z]
      d.face([polar(.51,a,-.351),polar(2.789,a-.119,-.351),polar(2.789,a+.119,-.351)],
        i%2?0x5a2b29:0x3e202b,'shade')
    }
    for(const [radius,width,z,c,finish] of [
      [4.98,.246,-.052,navy,'metal'],[4.933,.054,-.032,gold,'metal'],
      [4.815,.23,.007,bronze,'metal'],[4.78,.037,.043,0xf6bf6d,'lamp'],
      [4.705,.119,.036,eclipse,'metal'],[4.579,1.77,.042,0xffce80,'shade'],
      [4.289,1.313,.046,0xffdf9d,'shade'],[4.081,.042,.054,0x442534,'metal'],
      [3.086,.021,.061,bronze,'metal'],[3.007,.111,.071,0x492c33,'metal'],
      [2.943,.046,.083,gold,'metal'],[2.833,.111,.067,navy,'metal'],
      [2.755,.025,.083,0xf3a359,'lamp']
    ]) hoop(d,0,0,z,radius,width,c,finish,120)
    // Both edges of the milk glass have real depth viewed from the wings.
    for(const r of [2.732,4.981]) {
      const v=(i,z)=>[r*cos(i*TAU/96),r*sin(i*TAU/96),z]
      for(let i=0;i<96;i++) {
        const f=[v(i,-.438),v(i+1,-.438),v(i+1,.067),v(i,.067)]
        d.face(r>4?f:f.reverse(),bronze,'metal')
      }
    }
    for(let i=0;i<60;i++) {
      const a=i*TAU/60,major=i%5===0
      const pt=(r,z=.113)=>[r*sin(a),r*cos(a),z]
      d.rod(pt(major?4.097:4.213),pt(4.51),major?.064:.031,eclipse,'metal',4)
      if(major) {
        numeral(d,i/5)
        const [x,y]=pt(4.669)
        wheel(d,x,y,.111,.072,.081,gold,'metal',10)
        wheel(d,x,y,.121,.041,.011,LIGHT,'lamp',10)
        const v=pt(2.89,.138)
        wheel(d,v[0],v[1],.141,.067,.061,0xffc173,'lamp',8)
      }
    }
    for(const i of [0,1,2,3,4,5,6,7,8]) {
      const a=(i-4)*.221
      const base=[4.982*sin(a),4.982*cos(a),-.632]
      const r=5.051+1.143*(1-Math.abs(i-4)/5)
      const tip=[r*sin(a),r*cos(a),-.632]
      d.rod(base,tip,.166,BRONZE,'metal',5,.031)
      d.ball(...tip,.049,.068,.042,0xffbf70,'lamp',7)
    }
    wheel(d,0,0,.549,.217,.696,0x111326,'metal',28)
    wheel(d,0,0,.566,.163,.042,gold,'metal',28)
    d.ball(0,0,.561,.124,.124,.071,0xffb256,'lamp',14)
    lamp(ctx,...d.world(0,0,.677),0xff932f,1.73,.274,0)
    lamp(ctx,...d.world(0,-2.891,.894),0xffa861,6.921,.151,7.721,1.221)
  })
}

function pedestal(ctx,d) {
  d.block(0,0,-.874,18.42,.188,4.91,0x0b122a,'marble',.433)
  d.block(0,.19,-.874,18.119,.094,4.581,bronze,'metal',.291)
  d.block(0,.283,-.874,17.952,.091,4.426,navy,'marble',.284)
  d.block(0,.37,-1.296,8.817,5.973,1.574,0x182b49,'marble',.289)
  d.block(0,.37,-.563,3.466,2.354,.069,0x120f21,'metal')
  for(let j=-12;j<=12;j++) {
    const x=.109*j
    d.block(x,.38,-.513,.035,2.071,.031,j%5===0?0xb25f40:0x553335,'metal')
  }
  for(const s of [-1,1]) {
    d.block(1.542*s,.376,.028,.16,1.302,1.174,0x342537,'metal',.043)
    d.block(1.544*s,.369,.614,.046,1.263,.028,0xffbe63,'lamp')
    for(let i=0;i<7;i++) {
      const u=1.607+i*.429
      const x=s*(u+.2145), top=6.402-Math.sqrt(24.82-u*u)
      d.block(x,.373,-.351,.429,top-.373,1.714,navy,'marble',.027)
      d.block(x,top-.047,-.023,.427,.057,1.172,bronze,'metal',.02)
      d.block(x,.548,.511,.168,top-.641,.187,bronze,'metal',.039)
      d.block(x,.673,.605,.034,top-.819,.014,0xffad5f,'lamp')
    }
    for(let i=0;i<3;i++) {
      const x=s*(5.638+1.235*i),h=9.314-1.786*i
      d.block(x,.373,-1.173,1.726,h,2.454,0x152141,'marble',.147)
      fluted(d,x,.373,.439,h,.476,0x243761,14)
      d.block(x,h+.37,-.459,1.514,.205,2.811,bronze,'metal',.181)
      d.block(x,h+.572,-.459,1.227,.191,2.476,0x223252,'marble',.237)
      d.block(x,h+.759,-.461,.944,.681,1.894,0x1a2547,'stone',.167)
      d.block(x,h+1.439,-.461,.986,.066,1.933,gold,'metal',.169)
      d.block(x,.841,.897,.109,h-1.063,.048,0xffcb73,'lamp')
      d.column(x,h+1.509,-.448,.139,.951,BRONZE,'metal',.033,8)
      d.ball(x,h+2.413,-.448,.075,.094,.075,LIGHT,'lamp',8)
      lamp(ctx,...d.world(x,h+2.423,-.453),0xff9541,1.48,.359,0)
      if(i===0) lamp(ctx,...d.world(x,3.174,1.168),0xffa261,4.842,.352,5.297,1.326)
    }
    fluted(d,s*5.209,.379,-2.305,6.206,.421,navy,14)
    d.block(s*5.209,6.569,-2.305,1.493,.144,1.514,bronze,'metal',.118)
    d.ball(s*5.209,6.994,-2.305,.381,.381,.381,0xffb663,'lamp',14)
    d.block(s*4.771,.387,-2.02,.236,6.201,.649,navy,'marble',.057)
  }
  d.block(0,.387,.37,2.841,1.617,.021,0x67464a,'glass')
  d.block(0,.37,.788,2.97,.067,.879,BRONZE,'metal',.047)
  d.at(0,0,-2.186,Math.PI,()=>{
    d.block(0,.389,0,8.901,4.899,.413,0x0c1b34,'marble',.116)
    d.block(0,2.709,.202,8.713,.079,.067,gold,'metal')
    for(const s of [-1,1]) d.block(s*4.137,.414,.208,.121,4.737,.166,BRONZE,'metal')
    for(let i=-9;i<=9;i++) d.block(i*.41,.492,.219,.122,2.027,.073,0x2d3a62,'metal')
    label(d,5,0,2.787,.223,6.762,1.585,0xffb568)
    fan(d,0,5.302,.113,3.92,HALF,1,gold)
  })
  ctx.nav.wall(48,ROOF,54.171,18.337,6.613,4.881)
  ctx.nav.wall(48,ROOF+6,54.171,14.948,5.941,4.462)
}

function terrace(ctx,d) {
  d.block(48,-.907,48,26.132,.553,26.132,0x161c37,'stone',.624)
  d.block(48,-.38,48,26.386,.083,26.386,0x324571,'metal',.688)
  d.block(48,-.31,48,26.076,.31,26.076,0x29395d,'marble',.628)
  balustrade(d,41.724,0,35.343,12.624,true)
  balustrade(d,56.001,0,35.343,9.174,true)
  balustrade(d,48,0,60.657,25.176,true)
  for(const s of [-1,1]){
    d.at(48+s*12.634,0,48,HALF,()=>balustrade(d,0,0,0,25.264,true))
    for(const v of [11.85,11.966]) {
      d.block(48,.001,48+s*v,23.961,.009,.044,bronze,'metal')
      d.block(48+s*v,.001,48,.044,.009,23.961,bronze,'metal')
    }
    for(const w of [-1,1]) {
      const x=48+s*11.638,z=48+w*11.691
      fluted(d,x,0,z,2.71,.211,navy,12)
      d.column(x,2.71,z,.289,.072,gold,'metal',.306,8)
      d.ball(x,3.031,z,.259,.316,.259,LIGHT,'lamp',12)
      d.column(x,3.281,z,.209,.179,BRONZE,'metal',.028,8)
      lamp(ctx,x,ROOF+3.097,z,0xffb25b,2.617,.449,5.773,1.347)
      ctx.nav.wall(x,ROOF,z,.633,3.473,.633,true)
    }
  }
  for(let j=-4;j<=4;j++){
    d.block(48+j*2.35,.003,48,.017,.004,23.643,0x141d39,'metal')
    d.block(48,.003,48+j*2.35,23.643,.004,.017,0x141d39,'metal')
  }
  d.disc(48,.009,44.851,4.534,4.534,0x152343,'marble',64)
  rose(d,48,.013,44.851,4.213,1.018,24,0x724843)
  d.disc(48,.017,44.851,.941,.941,navy,'marble',52)
  for(let i=0;i<60;i++) d.at(48,.013,44.851,i*TAU/60,()=>{
    d.block(0,0,3.876,i%5?.037:.073,.011,i%5?.122:.328,i%5?BRONZE:BRASS,'metal')
    if(i%5===0)d.block(0,0,2.874,.031,.013,1.661,gold,'metal')
  })
  for(const s of [-1,1]){
    for(const u of [5.638,6.873,8.108]){
      const x=48+s*u
      d.face([[x-.586,.014,52.061],[x+.586,.014,52.061],[x+1.48,.014,46.714],[x+1.011,.014,46.714]],BLACK,'shadow')
    }
    d.face([[48,.015,55.314],[48+s*7.731,.015,55.314],[48+s*6.67-2.12,.015,60.362],
      [45.878,.015,60.362]],BLACK,'shadow')
  }
}

export function buildClock(ctx) {
  buildGallery(ctx)
  const d=new Draft(ctx.materials,'The Royale • midnight clock')
  d.at(0,ROOF,0,0,()=>{
    terrace(ctx,d)
    d.at(48,0,53.3,Math.PI,()=>{
      pedestal(ctx,d)
      dial(ctx,d)
    })
  })
  gardenView(ctx,d)
  movement(ctx)
  polish(ctx)
}
