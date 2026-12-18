import * as THREE from 'three'
import { HALF, TAU, sin, cos, tint, rectangle } from './draft.js'
import { arch, glint, brass, pearl, dark, iron, copper, red, green, honey } from './tidework.js'
import { legend } from './passage.js'

const copperPlate=0x8f4638, steel=0x25273b, stone=0x584456
const gold=0xffaa51, sky=0x6becff, warm=0xffdbc2
const sides=[-1,1], top=33.36

function lozenge(d,x,y,z,w,h,c,kind='metal'){
  d.face([[x,y-h,z],[x+w,y,z],[x,y+h,z],[x-w,y,z]],c,kind)
}

function lantern(ctx,d) {
  // Stepped lantern and fluted crown. The paired lamps in each plane are
  // enclosed in a bronze birdcage rather than a solid illuminated pillar.
  for(const [y,w,h,c] of [[32.86,4.126,.326,iron],[33.178,3.894,.354,copper],
    [33.523,3.464,.569,steel],[34.09,3.167,.237,brass],[34.322,2.932,.296,iron]])
    d.block(0,y,0,w,h,w*.744,c,'metal',.327)
  d.column(0,34.6,0,1.022,2.313,tint(0xffce79,1.879),'lamp',.907,12)
  for(let i=0;i<8;i++) {
    const a=i*TAU/8
    d.rod([1.13*cos(a),34.61,1.13*sin(a)],[1.01*cos(a),36.948,1.01*sin(a)],.095,copper,'metal',5)
  }
  for(const [y,r,h,rt,c] of [[36.91,1.343,.248,1.237,brass],[37.148,1.236,.334,1.123,iron],
    [37.476,1.136,2.792,.247,copperPlate],[40.249,.279,.914,.089,brass]])
    d.column(0,y,0,r,h,c,'metal',rt,8)
  d.column(0,41.152,0,.108,.219,tint(red,1.917),'lamp',.098,8)
  glint(ctx,d,0,35.641,0,0xffae58,1.87,8.41,.791)
  glint(ctx,d,0,41.22,0,red,.823,2.891,.692)
}

function pier(ctx,d,side) {
  const signal=side<0?red:green
  d.block(0,5.812,0,5.06,1.339,3.497,stone,'stone',.487)
  d.block(0,6.983,0,5.377,.281,3.541,copper,'metal',.493)
  d.solid(0,7.252,0,rectangle(4.973,3.222,.618),4.665,steel,'metal',.862)
  d.block(0,11.886,0,4.62,.438,3.287,copperPlate,'metal',.459)
  d.block(0,12.312,0,4.349,.11,3.113,brass,'metal',.429)
  d.block(0,12.412,0,3.805,20.555,2.974,steel,'metal',.366)
  for(const s of sides){
    d.block(1.694*s,12.607,0,.619,18.071,2.614,copperPlate,'metal',.191)
    d.block(1.766*s,13.131,1.328,.226,16.31,.342,brass,'metal',.033)
    d.block(1.933*s,14.277,.069,.161,14.502,.573,iron,'metal')
    d.block(2.024*s,14.497,.067,.087,14.127,.136,gold,'lamp')
    d.block(1.569*s,26.611,.067,.748,3.41,2.868,0x553344,'metal',.206)
  }
  d.panel(0,13.073,1.491,2.819,18.889,dark,'metal')
  for(let i=-3;i<=3;i++){
    const x=i*.383,h=Math.abs(i)
    d.block(x,12.59+.743*h,1.542,.271,19.669-1.511*h,.149,copper,'metal',.052)
    d.panel(x,13.458+.924*h,1.623,.128,18.213-1.96*h,i===0?pearl:gold,'lamp')
    d.block(x,7.528,1.618,.174,3.895-.328*h,.179,brass,'metal')
  }
  d.block(0,28.911,0,4.136,.383,3.191,copperPlate,'metal',.321)
  d.block(0,29.286,0,4.301,.166,3.33,brass,'metal',.447)
  // The outer face resembles a cut-glass station clock. Its turquoise
  // centre remains distinct from the red and green marine signals below.
  d.rod([0,19.953,1.58],[0,19.953,2.127],1.882,iron,'metal',24,1.9,true)
  d.rod([0,19.953,2.122],[0,19.953,2.181],1.831,brass,'metal',24,1.823,true)
  d.rod([0,19.953,2.18],[0,19.953,2.221],1.681,dark,'metal',24,1.623,true)
  for(let j=0;j<16;j++){
    const a=TAU*j/16,b=a+.254
    const pt=(r,k)=>[r*cos(k),19.953+r*sin(k),2.238]
    d.face([pt(.721,a+.13),pt(1.539,a),pt(1.539,b)],j%2===0?0x49b7d9:sky,'lamp')
  }
  lozenge(d,0,19.953,2.249,.552,.981,sky,'lamp')
  lozenge(d,0,19.953,2.264,.287,.697,pearl,'lamp')
  for(const s of sides) {
    lozenge(d,0,19.953+4.981*s,1.676,1.019,2.682,brass)
    lozenge(d,0,19.953+4.981*s,1.69,.781,2.397,dark)
    lozenge(d,0,19.953+4.981*s,1.714,.426,1.861,0xffc967,'lamp')
    d.rod([.246*s,11.061,1.753],[1.784*s,10.023,1.776],.115,copper,'metal',4)
  }
  for(const [y,w,h,col] of [[2.857,2.011,1.426,steel],[2.999,1.781,1.045,copper],[3.128,1.472,.82,dark]])
    d.block(0,y,1.792,w,h,.226+y*.082,col,'metal',.071)
  d.panel(0,3.349,2.118,1.186,.389,tint(signal,2.6),'lamp')
  d.block(0,9.292,1.854,2.923,.218,.742,steel,'metal',.127)
  d.panel(0,9.349,2.251,2.641,.081,0xffbf75,'lamp')
  glint(ctx,d,0,3.514,2.175,signal,1.428,4.96,.842)
  glint(ctx,d,0,19.953,2.266,sky,1.641,6.218,.348)
  glint(ctx,d,0,26.214,1.837,gold,.764,5.112,.247)
  lantern(ctx,d)
}

function caisson(d,side) {
  // A battered stone apron, oak rubbing piles and the bridge keeper's
  // draught gauge. The entire assembly stays within the original footing.
  const z=y=>6.541-.218*(y-.165)
  for(const s of sides){
    const x=s*1.431
    d.rod([x,-.237,6.526],[x,4.79,z(4.79)+.169],.124,0x392832,'metal',8,.117)
    d.rod([x+.251*s,-.237,6.478],[x+.221*s,4.797,z(4.797)+.166],.138,0x684137,'metal',7,.121)
    for(const y of [.761,1.792,3.821,4.688]){
      const u=z(y)+.169
      d.block(x+.124*s,y,u,.597,.128,.277,iron,'metal',.074)
      d.panel(x+.123*s,y+.032,u+.151,.403,.03,brass,'metal')
    }
    const a=[s*.321,.585,z(.585)+.04]
    const b=[s*1.023,2.769,z(2.769)+.04]
    const c=[s*2.141,4.239,z(4.239)+.04]
    d.rod(a,b,.043,copper,'metal',5)
    d.rod(b,c,.042,brass,'metal',5)
    d.rod([s*2.646,.314,3.224],[s*2.319,5.327,3.199],.132,0x392832,'metal',6)
  }
  d.face([[-.175,.398,z(.398)+.061],[.175,.398,z(.398)+.061],
    [.175,2.684,z(2.684)+.061],[-.175,2.684,z(2.684)+.061]],0x9f8061,'metal')
  for(let i=0;i<13;i++){
    const y=.489+.167*i
    d.panel(-.064,y,z(y)+.076,i%3===0?.216:.117,.041,dark,'metal')
  }
  for(const y of [1.014,2.877,4.723]){
    d.rod([-2.413,y,z(y)+.045],[2.413,y,z(y)+.045],.055,0x714f43,'metal',5)
  }
  d.block(0,5.411,5.811,3.472,.518,.481,iron,'metal',.076)
  d.panel(0,5.453,6.059,3.186,.089,brass,'metal')
  for(let j=-3;j<=3;j++)d.panel(.449*j,5.631,6.069,.281,.124,j===0?(side<0?red:green):gold,'lamp')
}

function gate(ctx,d,x) {
  for(const s of sides)d.at(x,0,s*4.807,s===1?0:Math.PI,()=>pier(ctx,d,x*s))
  for(const s of sides)d.at(x,0,0,s===1?0:Math.PI,()=>caisson(d,x*s))
  d.at(x,0,0,HALF,()=>{
    // The arch springs well above the monitor roof of the running train.
    d.block(0,17.283,0,7.801,1.138,3.568,copperPlate,'metal',.324)
    d.block(0,18.409,0,7.482,.287,3.141,brass,'metal',.266)
    d.block(0,29.636,0,8.184,2.301,3.17,iron,'metal',.356)
    d.block(0,31.929,0,7.799,.369,3.156,brass,'metal',.21)
    for(const s of sides)d.at(0,0,0,s===1?0:Math.PI,()=>{
      arch(d,0,13.217,1.594,6.822,.242,3.56,4.081,1.594,copperPlate,brass,18)
      d.panel(0,29.936,1.615,6.07,1.72,0x091727,'metal')
      legend(d,'SOUTH POINT',0,30.144,1.671,5.953,1.286,tint(pearl,1.757))
      for(const sign of sides) {
        d.rod([3.328*sign,18.569,1.243],[-3.337*sign,29.827,1.243],.153,copper,'metal',5)
        d.rod([3.335*sign,18.594,1.461],[-3.343*sign,29.822,1.46],.059,brass,'metal',4)
      }
      for(let j=1;j<10;j++){
        const u=j/10*Math.PI
        d.panel(3.467*cos(u),13.61+3.547*sin(u),1.67,.151,.184,warm,'lamp')
      }
      glint(ctx,d,0,30.79,1.686,gold,.689)
    })
  })
}

function suspend(ctx,d) {
  // Parabolic main cables under a uniform deck load, continuing to the
  // ballast chambers on land. The lamps are clamped to the upper cable.
  for(const [from,to,n] of [[-81,-28,42],[-28,28,46],[28,81,42]]) {
    const height=x=>{
      const u=Math.abs(x)
      if(u<=28)return 15.191+(top-15.191)*(x/28)**2
      const t=(81-u)/53
      return 7.332+(top-7.332)*(.318*t+.682*t*t)
    }
    const point=i=>{
      const x=from+(to-from)*i/n
      return [x,height(x),4.193]
    }
    for(let i=0;i<n;i++){
      const a=point(i),b=point(i+1),[x,y,z]=a
      d.rod(a,b,.198,copperPlate,'metal',6)
      d.rod([x,y+.318,z+.152],[b[0],b[1]+.318,z+.152],.086,brass,'metal',5)
      if(Math.abs(Math.abs(x)-28)<2.369)continue
      d.column(x,y+.22,z+.177,.137,.307,tint(i%4===0?pearl:gold,2.607),'lamp',.132,6)
      if(i%2===0&&y>8.4) {
        d.rod([x,6.33,z],a,.067,0x66443d,'metal',5)
        d.block(x,6.113,z,.246,1.149,.311,iron,'metal')
        d.block(x,6.183,z+.043,.315,.183,.441,brass,'metal')
        d.block(x,y-.387,z,.393,.541,.47,copper,'metal')
      }
      if(i%8===2)glint(ctx,d,x,y+.354,z+.224,0xffbb6b,.767,2.893,.478)
    }
  }
  for(const s of sides) {
    d.block(s*80.442,5.933,4.181,4.997,2.799,1.971,iron,'metal',.278)
    d.block(s*80.442,8.714,4.181,5.141,.225,2.059,copper,'metal',.266)
  }
  for(let j=-18;j<=18;j++) {
    const x=3.727*j
    if(Math.abs(Math.abs(x)-28)<2.642)continue
    d.block(x,5.904,3.938,3.684,.108,.277,copper,'metal')
    d.panel(x,5.927,4.094,3.487,.076,tint(gold,1.212),'lamp')
    d.panel(x,6.497,3.843,.097,.279,brass,'metal')
    if(j%3===0)glint(ctx,d,x,5.96,4.111,honey,.774)
  }
}

function roofLights(ctx,root) {
  const shape=new THREE.CylinderGeometry(5.729,.611,82,16,1,true)
  shape.translate(0,41,0)
  const glass=new THREE.ShaderMaterial({
    name:'South Point • crossing beams',
    transparent:true,depthWrite:false,toneMapped:false,
    side:THREE.BackSide,blending:THREE.AdditiveBlending,
    vertexShader:/* glsl */`
      varying vec3 axis;
      varying vec3 ray;
      varying float d;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        ray=cameraPosition-world.xyz;
        axis=mat3(modelMatrix)*normal;
        d=uv.y;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:/* glsl */`
      varying vec3 axis;
      varying vec3 ray;
      varying float d;
      void main() {
        float face=abs(dot(normalize(ray),normalize(axis)));
        float veil=1.-smoothstep(84.,249.,length(ray));
        veil*=smoothstep(.0,.024,d)*(1.-smoothstep(.196,1.,d));
        float energy=veil*face*face/(1.+d*5.);
        gl_FragColor=vec4(.482,.629,.963,energy*.219);
        #include <colorspace_fragment>
      }
    `
  })
  for(const s of sides) {
    const lens=new THREE.Mesh(shape,glass)
    lens.name='South Point • crossing beam'
    lens.position.set(268+28*s,32.923,184)
    lens.rotation.order='YXZ'
    root.add(lens)
    ctx.updates.push((dt,t)=>{
      const eye=ctx.camera.position
      lens.visible=(eye.x-268)**2+(eye.z-184)**2<285**2
      lens.rotation.x=.667+.414*cos(t*.364+s*.283)
      lens.rotation.y=-s*HALF+.201*sin(t*.229)
    })
  }
}

export function southSpan(ctx,d,root) {
  // Deck, rail, rolling stock and caissons are part of crossings.js.
  for(const x of [-28,28]) {
    gate(ctx,d,x)
    ctx.nav.air(268+x,5.817,184,5.412,35.634,13.706)
    d.column(x,32.297,0,.986,.338,copper,'metal',.94,12)
    d.column(x,32.614,0,.971,.384,sky,'lamp',.752,12)
    glint(ctx,d,x,32.995,0,sky,1.465,6.946,.511)
  }
  for(const s of sides)d.at(0,0,0,s<0?Math.PI:0,()=>suspend(ctx,d))
  roofLights(ctx,root)
}
