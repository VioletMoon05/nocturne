import * as THREE from 'three'
import { Draft, HALF, TAU, sin, cos, random, tint, rectangle } from './draft.js'
import { glint, dark, iron, brass, copper, red } from './tidework.js'
import { legend } from './passage.js'
import { lighthouse, canSail } from './channel.js'

const ivory=0xb8a6a0, trim=0x41334c, chrome=0xf0b37c
const lensY=21.312, range=124
// The two beams leave opposite faces of the lantern. Their projected
// thickness follows the sightline through each cone, fading into the basin.
function optics(ctx,root) {
  const {x,z}=lighthouse
  const lens=new THREE.Group()
  lens.position.set(x,lensY,z)
  lens.name='South Point • rotating dioptric lens'
  root.add(lens)
  const tube=new THREE.CylinderGeometry(.562,5.138,range,21,1,true)
  tube.translate(0,-range*.5,0)
  const glass=new THREE.ShaderMaterial({
    side:THREE.BackSide,transparent:true,depthWrite:false,toneMapped:false,
    blending:THREE.AdditiveBlending,
    vertexShader:/* glsl */`
      varying vec3 loc;
      varying vec3 axis;
      varying float extent;
      void main() {
        loc=(modelMatrix*vec4(position,1.)).xyz;
        axis=mat3(modelMatrix)*normal;
        extent=1.-uv.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);
      }
    `,
    fragmentShader:/* glsl */`
      varying vec3 loc;
      varying vec3 axis;
      varying float extent;
      void main() {
        vec3 delta=loc-cameraPosition;
        float view=length(delta);
        float depth=smoothstep(.008,.023,extent)*(1.-smoothstep(.46,1.,extent));
        depth*=1.-smoothstep(147.,311.,view);
        depth*=smoothstep(-.41,1.567,loc.y)*smoothstep(.1,1.8,view);
        float lens=clamp(abs(dot(normalize(delta),normalize(axis))),0.,1.);
        float energy=(.11+lens*lens)*(.63+.16*exp2(-4.5*extent))/(1.+extent*2.6);
        float ripples=.934+.067*cos(loc.x*.789+loc.y*.22+loc.z*.35);
        vec3 gold=mix(vec3(1.12,.631,.273),vec3(.614,.299,.161),extent);
        gl_FragColor=vec4(gold,depth*energy*ripples*.581);
        #include <colorspace_fragment>
      }
    `
  })
  for(const s of [1,-1]){
    const beam=new THREE.Mesh(tube,glass)
    beam.rotation.order='YXZ'
    beam.rotation.set(-HALF+.161,s<0?Math.PI:0,0)
    beam.frustumCulled=false
    lens.add(beam)
  }
  const light=ctx.water?.lamp?.(x,lensY,z,0xffcf6c,4.11)
  const halo=ctx.glow(x,lensY,z,0xffd272,8.791,.671)
  const flare=ctx.glow(x,lensY,z,0xffb34e,20.831,.074)
  const trail=[]
  for(const side of [-1,1])for(let i=0;i<3;i++) {
    const handle=ctx.water?.lamp?.(x,.051,z,0xffce72,0)
    if(handle)trail.push({handle,side,r:93+i*8})
  }
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position
    const dx=p.x-x,dz=p.z-z,k=Math.hypot(dx,dz)
    const a=t*(TAU/13.267)+1.418
    const sx=sin(a),sz=cos(a)
    const strength=Math.pow(Math.abs(dx*sx+dz*sz)/Math.max(k,.03),63)
    lens.rotation.y=a
    lens.visible=k<283&&p.y<77
    if(light)light.power=4.085+5.526*strength
    if(halo&&typeof halo==='object')halo.opacity=.69+.47*strength
    if(flare&&typeof flare==='object')flare.opacity=.071+.397*strength
    for(const o of trail) {
      const h=o.handle
      h.x=x+sx*o.side*o.r;h.z=z+sz*o.side*o.r
      h.power=lens.visible&&canSail(h.x,h.z,1.61)?.606+.61*strength:0
    }
  })
}

function reef(d) {
  const r=random(11821)
  const stone=[0x3b314a,0x2b2a47,0x453043,0x2f2d47,0x281d33]
  for(let i=0;i<42;i++){
    const a=i*TAU/42,f=4.216+1.621*r(),x=f*sin(a),z=f*cos(a)
    const w=1.061+2.962*r(),depth=1.379+1.914*r()
    const y=.481+1.671*r()
    const c=stone[Math.floor(r()*stone.length)]
    d.at(x,0,z,a,()=>{
      d.solid(0,-1.806,0,rectangle(w,depth,.474),y+1.806,c,'stone',.361+r()*.417)
      d.face([[-w*.35,y-.087,depth*.27],[w*.18,y+.05,depth*.29],[w*.071,y-.556,depth*.454]],0x756076,'metal')
    })
  }
  d.column(0,-.621,0,5.11,2.813,trim,'stone',4.679,16)
  d.column(0,2.176,0,4.829,.309,0x765263,'metal',4.859,16)
  for(let i=0;i<32;i++){
    const a=i*TAU/32,b=(i+1)*TAU/32
    const pt=(a,y)=>[4.611*sin(a),y,4.611*cos(a)]
    d.rod(pt(a,2.483),pt(a,3.477),.046,iron,'metal',5)
    d.rod(pt(a,3.472),pt(b,3.472),.049,brass,'metal',5)
    d.rod(pt(a,2.916),pt(b,2.916),.025,copper,'metal',4)
  }
}

function tower(ctx,d) {
  for(const [y,h,r,w,c] of [
    [2.463,.323,3.746,3.71,0x5a455b],[2.772,.364,3.472,3.331,0x765261],
    [3.119,1.892,3.337,3.246,0xa48580],[5.011,.266,3.355,3.294,chrome],
    [5.263,12.408,3.159,1.994,ivory],[17.652,.446,2.063,2.112,0x473345],
    [18.094,.684,2.092,3.052,trim],[18.77,.38,3.077,3.233,0x765360],
    [19.146,.113,3.247,3.239,chrome],[19.224,.361,2.242,2.201,copper],
    [19.578,.749,1.959,1.979,trim],[20.269,.162,2.168,2.161,brass],
    [20.424,1.752,1.878,1.891,tint(0xffd673,1.826)],
    [22.169,.123,2.27,2.161,brass],[22.28,.311,2.214,1.954,iron],
    [22.589,.91,1.974,.394,0x723a3a],[23.477,.39,.36,.113,brass],
    [23.797,.264,.123,.153,red]
  ])d.column(0,y,0,r,h,c,y===20.424||y===23.797?'lamp':y<17.65?'stone':'metal',w,24,Math.PI/24)
  const radius=y=>3.159-(y-5.263)*.0939
  for(const y of [6.527,10.081,13.521,16.912])d.column(0,y,0,radius(y)+.084,.128,tint(0xa77f70,.737),'metal',radius(y)+.089,24,Math.PI/24)
  for(let i=0;i<6;i++)d.at(0,0,0,i*Math.PI/3,()=>{
    for(let j=0;j<3;j++) {
      const y=7.415+j*3.685
      const r=radius(y)
      const glass=(w,v,h,col,k)=>{
        const z=r+v
        d.face([[-w,y,z],[w,y,z],[w,y+h,z-h*.095],[-w,y+h,z-h*.095]],col,k)
      }
      glass(.304,.027,1.231,dark,'metal')
      glass(.223,.038,1.113,i%2===1&&j===1?0xdb914e:0x2a2030,i%2===1&&j===1?'lamp':'metal')
      d.block(0,y-.074,r+.033,.743,.112,.163,0x70484a,'metal',.034)
      d.block(0,y+.816,r-.037,.509,.065,.103,dark,'metal')
    }
  })
  d.at(0,0,0,-1.782,()=>{
    d.block(0,2.518,3.313,1.56,2.34,.114,trim,'metal',.054)
    d.panel(0,2.561,3.376,1.264,2.132,0x282539,'metal')
    d.panel(0,3.738,3.411,.911,.717,0xffb65f,'lamp')
    d.block(0,3.703,3.434,.076,.838,.096,dark)
    d.block(0,4.162,3.434,1.078,.045,.096,dark)
    d.block(0,5.457,3.16,3.382,.877,.134,0x39293f,'metal')
    legend(d,'SOUTH POINT',0,5.569,3.232,3.083,.663,0xffcb73)
    glint(ctx,d,0,4.197,3.46,0xffaa53,1.252,2.98,.549)
  })
  for(let i=0;i<24;i++){
    const a=i*TAU/24,b=(i+1)*TAU/24
    const p=(t,y,r)=>[sin(t)*r,y,cos(t)*r]
    d.rod(p(a,19.225,3.042),p(a,20.268,3.042),.046,iron,'metal',5)
    d.rod(p(a,20.264,3.042),p(b,20.264,3.042),.051,copper,'metal',5)
    d.rod(p(a,19.688,3.042),p(b,19.688,3.042),.031,trim,'metal',4)
    if(i%2===0) {
      d.rod(p(a,20.308,1.928),p(a,22.241,1.931),.081,iron,'metal',6)
      d.rod(p(a,17.848,1.959),p(a,18.85,3.005),.088,0x896259,'metal',4)
      d.rod(p(a,22.464,2.137),p(a,23.549,.338),.047,chrome,'metal',5)
    }
    d.rod(p(a,21.77,1.939),p(b,21.77,1.939),.023,copper,'metal',4)
  }
}

export function southPoint(ctx,root) {
  const d=new Draft(ctx.materials,'South Point • pilot light')
  const {x,z}=lighthouse
  d.at(x,0,z,0,()=>{
    reef(d)
    tower(ctx,d)
  })
  const group=d.finish(root)
  optics(ctx,root)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.z>12&&p.x>146
  })
}
