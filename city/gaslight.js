import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { alphabet } from '../render/transoms.js'

const uprights=['HOTEL','JUNE','MIDNIGHT','ATLAS','ARCADIA','VINCENT','VESPERS','MONARCH','STARDUST','MARLOWE','FLORIST','HERALD']
const facias=[
  ['DANCING','OPAL ROOM'], ['HOT JAZZ','NIGHTLY'],['THE ORCHID','TONIGHT'],['COLD SODA','OPEN LATE'],
  ['ARCADIA','BOOKS'],['ATLAS','HI FI'],['LATE SHOW','TEN CENTS'],['MONARCH','MUSIC'],
  ['LAST TRAIN','THE LARK'],['PARCELS','BY AIR'],['VESPERS','CRUISES'],['CRYSTAL','PALACE'],
  ['LONG PLAY','RECORDS'],['CAFÉ JUNE','SUPPER'],['STARDUST','RADIO'],['AFTER DARK','MIDNIGHT']
]

// A single atlas of hand-bent glass profiles. Red stores the tube core,
// blue is diffuse light spilling onto the iron behind it, green the
// independent circuit of opal beads and amber filaments. Alpha reserves
// a shallow relief for stamped metal. The whole plate renders opaque.
function signSheets(){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const can=document.createElement('canvas')
  can.width=can.height=2048
  const g=can.getContext('2d')
  const glyphs=Object.fromEntries(Object.entries(alphabet).map(([k,v])=>[k,new Path2D(v)]))
  g.fillStyle='black';g.fillRect(0,0,2048,2048)
  g.lineCap=g.lineJoin='round'
  g.globalCompositeOperation='lighter'
  function stroke(path,amber=false,k=1){
    const h=amber?[['#000f00',8.4],['#001f00',5.3],['#002a00',3.1],['#00b400',1.45]]:
      [['#000009',11.23],['#000018',6.11],['#00002c',3.92],['#160049',2.49],['#b00052',1.83],['#750012',.87]]
    for(const [c,w]of h){g.lineWidth=w*k;g.strokeStyle=c;g.stroke(path)}
  }
  function rule(x,y,u,v,r=1,on=true){
    const p=new Path2D()
    p.moveTo(x,y);p.lineTo(u,v)
    stroke(p,on,r)
  }
  function bead(x,y,r){
    for(const [m,c]of [[2.9,'#001000'],[1.8,'#002900'],[1,'#00bb00'],[.52,'#006600']]) {
      g.beginPath();g.fillStyle=c
      g.arc(x,y,r*m,0,Math.PI*2);g.fill()
    }
  }
  function letter(ch,x,y,w,h,hot=false){
    if(!glyphs[ch])return
    g.save()
    g.translate(x,y);g.scale(w/18,h/29);g.translate(-9,-14.5)
    stroke(glyphs[ch],hot,ch==='I'?.88:1)
    // A narrow return follows the lower edge of the bent glass.
    g.globalCompositeOperation='destination-out'
    g.translate(.273,.874)
    g.strokeStyle='rgba(0,0,0,.237)'
    g.lineWidth=1.456
    g.stroke(glyphs[ch])
    g.restore()
  }
  // Cut all the sockets on one bus in a single operation. Drawing
  // these profiles here keeps both bulb rows and the folded corners
  // in the normal mip chain when the sign recedes down the street.
  function backplate(upright){
    const studs=new Path2D(),lips=new Path2D(),rolled=new Path2D(),hinges=new Path2D()
    for(const s of [-1,1]){
      const row=upright?39:31
      for(let i=0;i<row;i++){
        const x=upright?84+s*73:29+i*(454/30)
        const y=upright?37+i*(994/38):122+s*103
        const r=upright?5.715:5.899
        studs.moveTo(x+r,y)
        studs.arc(x,y,r,0,2*Math.PI)
        lips.moveTo(x-r,y)
        lips.arc(x,y,r,Math.PI,Math.PI*1.761)
      }
      if(upright){
        const x=84+s*66
        rolled.moveTo(84,10);rolled.lineTo(x,46)
        rolled.lineTo(x,1018);rolled.lineTo(84,1053)
        for(let i=0;i<9;i++){
          const y=95+i*109
          const a=84+s*55
          hinges.moveTo(x,y-5);hinges.lineTo(a,y-5)
          hinges.lineTo(a,y+5);hinges.lineTo(x,y+5)
        }
      }else{
        const y=122+s*93
        rolled.moveTo(256,y);rolled.lineTo(475,y)
        rolled.lineTo(499,y-s*14);rolled.lineTo(499,122)
        rolled.moveTo(256,y);rolled.lineTo(37,y)
        rolled.lineTo(13,y-s*14);rolled.lineTo(13,122)
        for(let i=0;i<6;i++){
          const x=66+i*76
          hinges.moveTo(x-5,y);hinges.lineTo(x-5,y-s*7)
          hinges.lineTo(x+5,y-s*7);hinges.lineTo(x+5,y)
        }
      }
    }
    // Reuse one die of each shape over the whole sheet.
    const die=[[studs,2.476,.384],[lips,1.546,.627],[rolled,4.746,.19],
      [rolled,1.761,.572],[hinges,2.186,.278]]
    return ()=>{
      g.save()
      g.globalCompositeOperation='destination-out'
      g.strokeStyle='black'
      for(const [path,width,power] of die){
        g.lineWidth=width;g.globalAlpha=power
        g.stroke(path)
      }
      g.restore()
    }
  }
  const blade=backplate(true),board=backplate(false)
  function line(name,y,box,w,h,gold){
    const word=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    const step=Math.min((box+6)/word.length,w*1.4)
    for(let i=0;i<word.length;i++)
      letter(word[i],256+(i-(word.length-1)*.5)*step,y,Math.min(w,.787*step),h,gold)
  }
  for(const [i,word] of uprights.entries()){
    g.save();g.translate(i*168,0)
    const space=867/word.length
    const height=Math.min(171,space*.829)
    for(let j=0;j<word.length;j++)
      letter(word[j],84,530+(j-(word.length-1)*.5)*space,91,height)
    for(const s of [-1,1]){
      for(let j=0;j<39;j++)bead(84+s*73,37+j*(994/38),2.5)
      rule(84+s*60,59,84+s*60,1002,1.23,false)
      for(let j=0;j<3;j++){
        const x=84+s*(55-11*j)
        rule(x,63+j*4,84,25+13*j,1.91)
        rule(x,997-j*4,84,1035-13*j,1.91)
      }
    }
    blade()
    g.restore()
  }
  for(const [i,[main,second]] of facias.entries()){
    g.save()
    g.translate(i%4*512,1072+244*(i>>2))
    line(main,93,451,74,96,false)
    line(second,181,289,36,44,true)
    for(const s of [-1,1]){
      rule(256+s*220,181,256+s*163,181,1.39,false)
      rule(256+s*206,191,256+s*169,191,.92,false)
      rule(256+s*206,171,256+s*169,171,.92,false)
      for(let j=0;j<31;j++)bead(29+j*(454/30),122+s*103,2.87)
      rule(256+s*237,41,256+s*237,201,1.66)
    }
    board()
    g.restore()
  }
  const atlas=new THREE.CanvasTexture(can)
  atlas.name='Nocturne • hand-bent neon tube circuits'
  atlas.anisotropy=4
  return atlas
}

export function signPanel(d,index,x,y,z,width,height,dye,standing=false) {
  const a=standing?168*index:(index%4)*512
  const b=standing?0:1072+(index>>2)*244
  const w=standing?168:512,h=standing?1072:244
  const u=(a+1)/2048,v=1-(b+h-1)/2048,r=(a+w-1)/2048,t=1-(b+1)/2048
  d.panel(x,y,z,width,height,dye,'tube',[[u,v],[r,v],[r,t],[u,t]])
}

export function illuminated(clock) {
  return new THREE.ShaderMaterial({
    name:'Vitreous enamel and moving light',
    userData:{signAtlas:{uprights,facias}},
    vertexColors:true,toneMapped:false,
    uniforms:{strokes:{value:signSheets()},hours:clock},
    vertexShader:/* glsl */`
      attribute vec4 fuseA,fuseB;
      varying vec4 faultA,faultB;
      varying vec2 v;
      varying vec3 pigment;
      varying vec3 world;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        pigment=color;
        faultA=fuseA;
        faultB=fuseB;
        v=uv*vec2(1.,-1.)+vec2(0.,1.);
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D strokes;
      uniform float hours;
      varying vec4 faultA,faultB;
      varying vec2 v;
      varying vec3 pigment;
      varying vec3 world;
      ${HAZE_GLSL}
      // The enamel remains behind the glass when a gas discharge fails.
      // Broken letters have individual circuits on the common backing.
      float outage(vec4 fuse,vec2 q,bool blade){
        if(fuse.z<0.)return fuse.w;
        vec2 d=abs(fuse.xy-q);
        vec2 edge=blade?vec2(.332,fuse.z):vec2(fuse.z,fuse.y<.58?.229:.141);
        vec2 mask=1.-smoothstep(edge-vec2(.013),edge+vec2(.012),d);
        return fuse.w*mask.x*mask.y;
      }
      void main(){
        vec4 tube=texture2D(strokes,vec2(v.x,1.-v.y));
        vec2 px=v*2048.;
        bool vertical=px.y<1072.;
        vec2 q=vertical ? vec2(mod(px.x,168.),px.y)/vec2(168.,1072.) :
          fract((px-vec2(0.,1072.))/vec2(512.,244.));
        float seed=dot(pigment,vec3(18.16,11.13,23.91));
        float pulse=sin(hours*1.892+seed);
        float core=pow(max(tube.r,.0),.788);
        float wall=pow(max(tube.b,.0),.782);
        float lamp=pow(max(tube.g,.0),.87);
        float drift=.89+.11*pulse-.061*sin(hours*6.310+seed);
        float hot=vertical?.863+.774*sin(q.y*33.-hours*5.2+seed):
                           .828+.692*cos(q.x*41.+hours*7.4);
        float border=vertical?smoothstep(.354,.407,abs(q.x-.5)):
                               smoothstep(.331,.418,abs(q.y-.5));
        vec3 rail=vec3(1.12,.592,.203)*lamp*(.66+border*hot*.987);
        float grain=fract(sin(dot(floor(px*.5),vec2(11.33,62.419)))*12345.1);
        vec3 enamel=mix(vec3(.0039,.0045,.011),pigment*.026,.54+.26*q.y+.069*grain);
        vec3 brass=mix(vec3(.164,.085,.042),pigment*.195,.23);
        enamel+=brass*(1.-tube.a)*(.92+.26*grain+.38*border*hot);
        vec3 gas=pigment*(wall*.981+core*.348);
        gas+=mix(pigment,vec3(.984,.869,.727),.518)*core*1.847;
        float fault=max(outage(faultA,q,vertical),outage(faultB,q,vertical));
        vec3 col=enamel+(gas*drift+rail)*(1.-fault);
        col+=vec3(.057,.048,.043)*fault*(core+lamp*.58);
        float flare=clamp(core+wall*.45+lamp*.74,0.,1.)*(1.-fault);
        gl_FragColor=vec4(haze(col,world,flare),1.);
        #include <colorspace_fragment>
      }
    `
  })
}
