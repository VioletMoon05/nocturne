import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { smoke } from './foundrySmoke.js'
import { liner } from './linerPlan.js'
import { waterLevel } from './river.js'

const bellows=new URL('../assets/northStar.mp3',import.meta.url).href
const {smoothstep}=THREE.MathUtils

// The luff of each pennant stays on the same wire as the bulbs. The
// trailing corners and the two large pennants above the cross-trees take
// the wind across the deck. The full rig costs one draw.
export function bunting(d,clock){
  const p=[],hanging=[],uv=[],col=[],index=[]
  const colour=new THREE.Color()
  function sheet(a,b,delta,paint,style=0){
    const n=style?10:3,rows=style?5:1
    const first=p.length/3
    colour.set(paint)
    for(let i=0;i<=n;i++)for(let j=0;j<=rows;j++){
      const u=i/n,v=j/rows
      const cut=(v-.5)*(style?1:1-u)+.5
      for(let k=0;k<3;k++)p.push(a[k]+(b[k]-a[k])*cut+delta[k]*u)
      col.push(colour.r,colour.g,colour.b)
      hanging.push(style,first*.253)
      uv.push(u,v)
      if(i&&j){
        const l=first+i*(rows+1)+j
        index.push(l-rows-2,l-1,l,l,l-rows-1,l-rows-2)
      }
    }
  }
  function flag(a,b,tone){
    sheet(d.world(...a),d.world(...b),[-.931,-1.456,-.579],tone)
  }
  function ensign(x,h,w,style){
    sheet(d.world(x,h-.316,0),d.world(x,h-2.166,0),[w*.46,-.171,-w],style===1?0x1b5d71:0xe53332,style)
  }
  function finish(root){
    const geom=new THREE.BufferGeometry()
    geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geom.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    geom.setAttribute('signal',new THREE.Float32BufferAttribute(hanging,2))
    geom.setIndex(index)
    geom.computeBoundingSphere()
    geom.boundingSphere.radius+=2
    const material=new THREE.ShaderMaterial({
      name:'North Star • dress flags',
      side:THREE.DoubleSide,vertexColors:true,toneMapped:false,
      uniforms:{clock},
      vertexShader:/* glsl */`
        ${HAZE_GLSL}
        attribute vec2 signal;
        uniform float clock;
        varying vec3 cloth,linen;
        varying vec2 flag;
        varying float pattern;
        void main(){
          float u=uv.x;
          vec3 p=position;
          float beat=clock*3.41+signal.y;
          float f=beat-6.5*u+uv.y*.97;
          float ripple=(.36*sin(f)+.173*sin(beat*1.83-11.7*u+uv.y*.826));
          float gust=sin(1.114*clock+p.z*.048);
          p.x+=u*(ripple+gust*.47);
          p.y+=u*(.303*ripple+.172*gust);
          p.z+=u*(.162*ripple+.127*gust);
          float value=1.075+.283*cos(f)+.151*ripple;
          cloth=haze(color*value,p,.2);
          linen=haze(vec3(1.71,1.14,.551)*value,p,.4);
          pattern=signal.x;
          flag=uv;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }
      `,
      fragmentShader:/* glsl */`
        varying vec3 cloth,linen;
        varying vec2 flag;
        varying float pattern;
        void main(){
          vec2 d=abs(flag-vec2(.31,.5));
          float gilt=0.;
          if(pattern>.5){
            if(flag.x>.591 && abs(flag.y-.5)<.683*(flag.x-.591))discard;
            gilt=1.-smoothstep(1.,1.083,d.x*6.+d.y*2.73);
            gilt=max(gilt,smoothstep(.371,.411,d.y));
          }
          gl_FragColor=vec4(mix(cloth,linen,gilt),1.);
          #include <colorspace_fragment>
        }
      `
    })
    const mesh=new THREE.Mesh(geom,material)
    mesh.name='North Star • flags on the stays'
    root.add(mesh)
  }
  return {flag,ensign,finish}
}

// A rank of steam chimes lit at the foot of the foremost funnel.
export const pipe=[27.679,25.686,2.573]
export function steamSignal(ctx,clock,group,lamps) {
  const [u,h,v]=pipe,x=liner.x-v,z=liner.z+u,y=waterLevel+h
  const age={value:100}
  smoke(ctx,clock,x,z,[],[[0,y,0,2.079,true,27,3.724]],group,'North Star • whistle',age)
  const shine=ctx.glow(x,y-.31,z,0xffb074,5.05,0)
  let requested=false,clip=null,call=null,last=-83,stood=0
  function sound(bus,distance){
    const audio=bus.context,source=audio.createBufferSource()
    const level=audio.createGain(),side=audio.createStereoPanner()
    const strip={source,level,side}
    level.gain.value=0
    source.buffer=clip
    source.playbackRate.value=.973
    source.connect(level)
    level.connect(side)
    side.connect(bus)
    source.onended=()=>{
      source.disconnect();level.disconnect();side.disconnect()
      if(call===strip)call=null
    }
    source.start(audio.currentTime+distance/343)
    call=strip
  }
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position
    const dx=x-p.x,dz=z-p.z,dy=y-p.y
    const distance=Math.hypot(dx,dz,dy)
    const hearing=ctx.sound?.state==='playing'
    const bus=ctx.sound?.effectsBus
    const audible=hearing&&bus?.context?.state==='running'
    const near=p.x>198&&p.y<22&&distance<147&&Math.abs(p.z-liner.z)<84
    if(near&&audible&&!requested){
      requested=true
      fetch(bellows).then(r=>r.ok?r.arrayBuffer():null)
        .then(bytes=>bytes&&bus.context.state!=='closed'?bus.context.decodeAudioData(bytes):null)
        .then(buffer=>{clip=buffer}).catch(()=>{})
    }
    stood=near?stood+dt:0
    if(stood>2.74&&t-last>49.761){
      last=t
      if(audible&&clip)sound(bus,distance)
    }
    age.value=t-last
    const beam=smoothstep(age.value,0,.192)*(1-smoothstep(age.value,1.991,3.441))
    if(shine)shine.opacity=group.visible?.464*beam:0
    for(const {bulb,glow,offset} of lamps){
      const wink=Math.pow(Math.max(0,Math.cos(t*1.492+offset)),15)
      if(bulb)bulb.power=group.visible?.428+.71*wink:0
      if(glow)glow.opacity=group.visible?.308+.56*wink:0
    }
    if(!call)return
    const {level,side}=call,now=level.context.currentTime
    const d=ctx.camera.matrixWorld.elements
    const pan=.789*(dx*d[0]+dz*d[2])/distance
    const reach=1-smoothstep(distance,129,179)
    const gain=audible?.133*reach*(.71+.51/(1+distance/71)):0
    level.gain.setTargetAtTime(gain,now,.039)
    side.pan.setTargetAtTime(pan,now,.073)
    if(!audible||distance>185){
      call.source.stop(now+.193)
      call=null
    }
  })
  return age
}
