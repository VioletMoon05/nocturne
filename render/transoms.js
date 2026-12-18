import * as THREE from 'three'
import { Draft, HALF } from '../city/draft.js'
import { names } from '../city/finishes.js'
import { HAZE_GLSL } from './ink.js'
import { signPosition } from './lightboxes.js'

// A narrow, single-line glass alphabet with dropped crossbars and cut finials.
// Winding the face with one continuous stroke leaves the corners round.
export const alphabet={
  A:'M1 28 L9 1 L17 28 M4 19 L14 19',
  B:'M2 28 L2 2 L9 2 C18 2 18 13 9 13 L4 13 M9 13 C20 13 19 28 9 28 L2 28',
  C:'M16 8 C16 -1 2 -1 2 9 L2 21 C2 31 16 31 16 21',
  D:'M2 28 L2 2 L8 2 Q16 2 16 11 L16 19 Q16 28 8 28 Z',
  E:'M16 2 L2 2 L2 28 L16 28 M2 17 L12 17',
  F:'M16 2 L2 2 L2 28 M3 17 L12 17',
  G:'M16 8 C16 -1 2 -1 2 9 L2 21 C2 31 16 31 16 21 L16 16 L10 16',
  H:'M2 2 L2 28 M16 2 L16 28 M2 17 L16 17',
  I:'M6 2 L12 2 M9 2 L9 28 M6 28 L12 28',
  J:'M4 2 L15 2 L15 21 C15 31 2 31 2 21',
  K:'M2 2 L2 28 M16 2 L2 19 M7 14 L17 28',
  L:'M2 2 L2 28 L16 28',
  M:'M1 28 L1 2 L9 19 L17 2 L17 28',
  N:'M2 28 L2 2 L16 28 L16 2',
  O:'M2 9 C2 -1 16 -1 16 9 L16 21 C16 31 2 31 2 21 Z',
  P:'M2 28 L2 2 L9 2 C19 2 19 17 9 17 L3 17',
  Q:'M2 9 C2 -1 16 -1 16 9 L16 21 C16 31 2 31 2 21 Z M10 23 L18 30',
  R:'M2 28 L2 2 L9 2 C19 2 19 16 9 16 L3 16 M8 16 L17 28',
  S:'M16 8 C16 -2 2 0 2 7 C2 16 16 13 16 21 C16 31 2 30 2 22',
  T:'M1 2 L17 2 M9 2 L9 28',
  U:'M2 2 L2 21 C2 31 16 31 16 21 L16 2',
  V:'M1 2 L9 29 L17 2',
  W:'M1 2 L4 28 L9 11 L14 28 L17 2',
  X:'M2 2 L16 28 M2 28 L16 2',
  Y:'M1 2 L9 16 L17 2 M9 17 L9 28',
  Z:'M2 2 L16 2 L2 28 L16 28',
}
const words=[9,10,13,16,17,19,21,22,23,24,25,26,27,28,29,30]
const hues=[0xffca73,0xf38388,0x8db6e8,0xffd494,0xd34861,0xeea976,0xd0ddfe]

function glassLetters() {
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const c=document.createElement('canvas')
  const W=128,H=512
  c.width=W*4;c.height=H*4
  const g=c.getContext('2d')
  g.fillStyle='#000';g.fillRect(0,0,c.width,c.height)
  g.lineCap=g.lineJoin='round'
  g.globalCompositeOperation='lighter'
  const glyphs=Object.fromEntries(Object.entries(alphabet).map(([k,v])=>[k,new Path2D(v)]))
  for(let id=0;id<words.length;id++){
    g.save()
    g.translate(W*(id%4),H*(id>>2))
    const name=names[words[id]].normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    const ascender=59,descender=44
    const n=name.replace(/ /g,'').length
    const h=(H-ascender-descender)/(n+(name.length-n)*.348)
    let y=ascender+h*.5
    for(const letter of name) {
      if(letter===' '){y+=h*.348;continue}
      g.save()
      g.translate(W*.5,y)
      const size=Math.min(2.15,h*.026)
      g.scale(size*1.344,size)
      g.translate(-9,-15)
      for(const [color,width] of [['#000011',7.92],['#000016',4.713],['#000023',2.63],['#b00026',1.477],['#690029',.81]]) {
        g.strokeStyle=color;g.lineWidth=width
        g.stroke(glyphs[letter])
      }
      g.restore()
      y+=h
    }
    // The surrounds, fan and descending wings are brass, separate from
    // the colour of the tube. The small pearls on the rails are animated.
    g.strokeStyle='#007800';g.lineWidth=1.36
    const line=(x,y,a,b)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
    for(const s of [-1,1]){
      const x=64+s*49,k=64+s*41
      line(x,26,x,484)
      line(k,37,k,475)
      line(k,37,64,22)
      line(k,475,64,490)
      line(x,26,64,10)
      line(x,484,64,501)
      for(let i=0;i<4;i++){
        const a=i/3
        line(64+s*(4.36+i*4.41),51-i*.969,64+s*(1+i*8.361),27+a*11.4)
      }
    }
    g.restore()
  }
  const map=new THREE.CanvasTexture(c)
  map.name='The shopkeepers’ glass alphabet'
  map.anisotropy=4
  return map
}

function litFaces(clock){
  return new THREE.ShaderMaterial({
    vertexColors:true,toneMapped:false,
    uniforms:{lettering:{value:glassLetters()},showTime:clock},
    vertexShader:/* glsl */`
      varying vec2 panel;
      varying vec3 dye;
      varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        panel=uv;dye=color;
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D lettering;
      uniform float showTime;
      varying vec2 panel;
      varying vec3 dye;
      varying vec3 world;
      ${HAZE_GLSL}
      void main(){
        vec3 paint=texture2D(lettering,panel).rgb;
        vec2 p=fract(panel*4.);
        float x=abs(p.x-.5);
        float r=length(world-cameraPosition);
        float repeatID=dot(dye,vec3(.179,.381,.51));
        float phase=repeatID*21.372;
        float duty=fract(showTime*.082+phase);
        float chase=mod(floor(showTime*5.3+phase),9.);
        float stepNo=floor(p.y*31.);
        float beads=abs(fract(p.y*31.)-.5);
        float spot=length(vec2(128.*(x-.438),16.516*beads));
        float dashes=(1.-smoothstep(1.1,2.831,spot))*smoothstep(.07,.11,p.y)*(1.-smoothstep(.89,.93,p.y));
        float crest=1.-smoothstep(.0,3.811,abs(mod(stepNo+chase,9.)-4.5));
        float glow=1.-smoothstep(9.,23.,r);
        float gleam=.971+.029*sin(3.781*showTime+phase)-.112*smoothstep(.991,1.,duty);
        vec3 amber=vec3(1.,.648,.298);
        vec3 enamel=mix(vec3(.0048,.0054,.015),dye*.019,.41+.38*p.y);
        enamel+=amber*(paint.g*.368+.461*glow*dashes*(.31+.69*crest));
        vec3 neon=paint.r*mix(dye,vec3(1.,.903,.82),.327)*1.41;
        neon+=paint.b*dye*.582;
        float flare=clamp(paint.r+paint.b*.29+paint.g*.17,.0,1.);
        vec3 signColor=enamel+neon*gleam;
        gl_FragColor=vec4(haze(signColor,world,flare),1.);
        #include <colorspace_fragment>
      }
    `
  })
}

export function createMarquees(ctx) {
  const clock={value:0}
  const attachments=[]
  const draft=new Draft({...ctx.materials,letters:litFaces(clock)},'Broadway • glass and enamel sign cases')
  const brass=0xa67a4b,dark=0x191729,lapis=0x263454
  function place(i,j,side,word) {
    const horizontal=signPosition(i,j,side),id=words.indexOf(word)
    if(horizontal===null||id<0)return
    const pick=(97*i+71*j+31*side+1674)%hues.length
    const color=hues[pick],height=3.57+(id%3)*.137
    const y=9.223-height,w=.937
    const u=(id%4)/4,v=(3-(id>>2))/4
    const uv=[[u,v],[u+.25,v],[u+.25,v+.25],[u,v+.25]]
    const d=draft
    const address=i+','+j+','+side
    const extra=ctx.bladeProjections?.get(address)??0
    const trace=ctx.bladeTraces?.get(address),before=trace?.mark(d)
    d.at(i*48,0,j*48,HALF*side,()=>d.at(horizontal,0,14.548+extra,0,()=>{
      if(extra){
        const [x,,z]=d.world(0,0,-.041)
        ctx.nav.air(x,y-.247,z,side%2?1.214:.287,height+.533,side%2?.287:1.214)
      }
      d.block(0,y,0,.17,height,w+.038,dark,'metal',.03)
      for(const pos of [-1,1]) {
        d.at(.087*pos,0,0,HALF*pos,()=>{
          d.panel(0,y,.0,w,height,color,'letters',uv)
          for(const s of [-1,1])
            d.block(s*.48,y,0,.022,height,.022,brass,'metal')
        })
      }
      for(const top of [true,false]){
        const s=top?1:-1,h=top?y+height:y
        d.block(0,h+(top?0:-.064),0,.222,.064,1.056,lapis,'metal',.044)
        d.block(0,h+(top?.064:-.085),0,.217,.021,.941,brass,'metal')
        d.block(0,h+(top?.087:-.173),0,.17,.085,.679,dark,'metal')
        d.block(0,h+(top?.171:-.23),0,.121,.058,.374,brass,'metal')
      }
      for(const h of [6.287,8.746]){
        d.block(0,h-.059,-1.081-extra*.5,.081,.118,1.24+extra,dark,'metal')
        d.block(0,h-.039,-1.017-extra*.5,.082,.023,1.122+extra,brass,'metal')
        d.rod([0,h,-.496],[0,h+.337,-1.541],.041,dark,'metal',5)
        d.rod([0,h-.288,-.466],[0,h-.047,-.929],.022,brass,'metal',5)
        if(extra)d.rod([0,h+.337,-1.541],[0,h+.013,-2.441],.036,brass,'metal',5)
      }
      ctx.glow?.(...d.world(0,y+.336,0),color,2.26,.103,'plate')
      ctx.glow?.(...d.world(0,y+height-.471,0),color,2.21,.082,'plate')
    }))
    if(trace)attachments.push({trace,before,after:trace.mark(d)})
  }
  function finish(){
    const group=draft.finish(ctx.scene)
    for(const {trace,before,after} of attachments)trace.link(group,before,after)
    // At 512 px the glass lettering still reads on the wet road. The
    // copper casing and its inch-wide stays contribute no visible glint.
    for(const mesh of group.children)if(mesh.name.endsWith(' • metal'))ctx.reflectionLimits.push({mesh})
    ctx.updates.push((dt,time)=>{
      clock.value=time
      group.visible=ctx.camera.position.y<51.
    })
  }
  return {place,finish}
}
