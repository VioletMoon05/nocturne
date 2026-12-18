import * as THREE from 'three'
import { alphabet } from '../render/transoms.js'
import { HAZE_GLSL, ROAD_LIGHTS_GLSL } from '../render/ink.js'
import { random, TAU } from './draft.js'
import { petrography } from './pavingScans.js'

// One sheet for neon, letterpress, chalk, the stained-glass lunettes and
// the light behind the live well. All inscriptions are designed for this pier.
const tiles={
  market:[0,0,768,144],lantern:[768,0,768,144],
  oysters:[0,144,576,128],live:[576,144,448,128],smoke:[1024,144,512,128],
  direction:[0,272,640,112],ship:[640,272,416,112],brand:[1056,272,480,112],
  ice:[0,384,256,128],bass:[256,384,256,128],sole:[512,384,256,128],
  crabs:[768,384,256,128],tide:[1024,384,512,128],
  chalk:[0,512,384,512],glass:[384,512,576,512],well:[960,512,576,512]
}
export function print(d,id,x,y,z,w,h,c=0xffffff){
  const [u,v,a,b]=tiles[id]
  const left=(u+2)/1536,right=(u+a-2)/1536,lo=1-(v+b-2)/1024,hi=1-(v+2)/1024
  d.panel(x,y,z,w,h,c,'marketInk',[[left,lo],[right,lo],[right,hi],[left,hi]])
}

function plate(g){
  const ice='#76f5e4',rose='#ff4230',gold='#ffb757',cream='#ffe0a1'
  const r=random(39218)
  function box(name,bg,fn){
    const [x,y,w,h]=tiles[name]
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    g.fillStyle=bg;g.fillRect(0,0,w,h)
    fn(w,h)
    g.restore()
  }
  function line(col,w,path){
    g.lineWidth=w;g.strokeStyle=col;g.stroke(new Path2D(path))
  }
  function fill(col,path){
    g.fillStyle=col;g.fill(new Path2D(path))
  }
  function dot(x,y,s,col){
    g.fillStyle=col;g.beginPath();g.arc(x,y,s,0,TAU);g.fill()
  }
  function type(word,x,y,w,size,col,style='600',font='Georgia'){
    g.save()
    g.fillStyle=col;g.font=style+' '+size+'px '+font+',serif'
    g.textAlign='center';g.letterSpacing=.064*size+'px'
    g.translate(x,y);g.scale(w/g.measureText(word).width,1)
    g.fillText(word,0,0)
    g.restore()
  }
  g.lineJoin=g.lineCap='round'
  function tube(word,w,h,hue){
    const step=(w-52)/(word.length-(word.includes(' ')? .52:0))
    let x=26
    for(const c of word){
      if(c===' '){x+=step*.48;continue}
      g.save()
      g.translate(x+step*.5,h*.5);g.scale(step*.044,h*.023)
      g.translate(-9,-15)
      for(const [width,k] of [[15,'0d'],[10,'17'],[6,'37'],[4,'79'],[2.5,'ff']])
        line(hue+k,width,alphabet[c])
      line(hue===rose?'#ffcb98':'#fff9d9',1.13,alphabet[c])
      g.restore();x+=step
    }
  }
  for(const [id,word,col] of [['market','FISH MARKET',rose],['lantern','LANTERNFISH',ice],['oysters','OYSTER BAR',gold],['live','LIVE FISH',ice],['smoke','SMOKEHOUSE',rose]]){
    box(id,col===rose?'#2c101e':col===ice?'#0a2631':'#2f1821',(w,h)=>tube(word,w,h,col))
  }
  box('direction','#08252f',()=>{
    line(cream,3,'M13 9H627V103H13Z')
    fill(ice,'M28 56L104 18L88 42H156V70H88L104 94Z')
    type('FISH MARKET',395,80,420,64,cream)
  })
  box('ship','#172538',()=>type('MUREX',208,87,387,84,'#ffddb3'))
  box('brand','#956348',()=>{
    type('R. G.   •   37',240,64,317,61,'#351e29','900','Arial')
    type('F I S H   M E R C H A N T S',240,94,249,20,'#381e2b','700','Arial')
    line('#47272a',3,'M25 12H455V101H25Z')
  })
  for(const [id,label] of [['ice','ICE'],['bass','BASS   9¢'],['sole','SOLE  12¢'],['crabs','CRAB  15¢']]){
    box(id,id==='ice'?'#164460':'#ebca94',()=>{
      type(label,128,90,218,80,id==='ice'?ice:'#371b26','700')
    })
  }
  box('tide','#441528',()=>{
    type('THE PEARL',256,72,435,70,cream)
    type('OPEN UNTIL TWO',256,108,291,28,'#efa358','600','Arial')
  })
  box('chalk','#14242b',()=>{
    g.strokeStyle='#c08c56';g.lineWidth=4;g.strokeRect(15,15,354,482)
    type('The Pearl',192,78,283,58,cream,'italic')
    line('#ffbb87',1.8,'M46 98H338M46 103H338M46 395H338')
    type('FROM THE BAY',192,138,193,25,ice)
    const list=['Rock oysters','Crab bisque','Smoked sole','Stout','Hot coffee']
    list.forEach((item,i)=>{
      const y=189+i*45
      type(item,132,y,16*item.length,30,'#ead9bd','italic')
      type(['25¢','15¢','20¢','10¢','5¢'][i],305,y,60,29,cream)
    })
    type('Six to a plate',192,452,234,38,ice,'italic')
    for(let i=0;i<2700;i++){g.fillStyle='#10142a55';g.fillRect(r()*384,r()*512,3,1.6)}
  })
  box('glass','#4a1723',()=>{
    const glow=g.createRadialGradient(288,292,40,288,292,321)
    glow.addColorStop(0,'#ffc27e');glow.addColorStop(.51,'#e57439');glow.addColorStop(1,'#571d2b')
    g.fillStyle=glow;g.fillRect(0,0,576,512)
    for(let i=-9;i<=9;i++){
      const a=i*.169,u=288+502*Math.sin(a),v=473-502*Math.cos(a)
      line('#872d2c',4.3,'M288 473L'+u+' '+v)
    }
    for(const radius of [209,220,347,353]){
      g.beginPath();g.arc(288,473,radius,0,TAU);g.strokeStyle='#80242c';g.lineWidth=4;g.stroke()
    }
    for(let i=-4;i<=4;i++){
      g.save();g.translate(288,432);g.rotate(i*.233)
      const n=270-7*i*i
      fill(i%2?'#9e2c26':'#b9302c','M0 0L-26 -'+n+'Q0 -'+(n+64)+' 26 -'+n+'Z')
      line('#f79646',4,'M0 -31L0 -'+n)
      g.restore()
    }
    for(let i=-6;i<=6;i++)dot(288+43*i,101+i*i*4,7,'#ffe68c')
    dot(288,384,58,'#9f2a29');dot(288,384,49,'#ffca83');dot(270,363,15,'#ffeeac')
  })
  box('well','#12364a',()=>{
    const sea=g.createLinearGradient(0,0,30,512)
    sea.addColorStop(0,'#75e8c4');sea.addColorStop(.29,'#209397')
    sea.addColorStop(.69,'#16556e');sea.addColorStop(1,'#081932')
    g.fillStyle=sea;g.fillRect(0,0,576,512)
    for(let i=0;i<18;i++){
      const x=r()*919-100
      fill('#adffdf10','M'+x+' 0l'+(r()*74+8)+' 0l-261 512l-'+(37+77*r())+' 0Z')
    }
    for(let j=0;j<283;j++)dot(576*r(),512*r(),.45+1.17*r(),'#e2fff968')
    for(let j=0;j<43;j++){
      const x=576*r(),v=512-r()*124
      fill('#0b2845ac','M'+x+' 527 Q'+(x-49)+' '+v+' '+(x+24)+' '+(v-46)+' L'+(x+9)+' 526Z')
    }
  })
}

function brick(g){
  const r=random(64308)
  g.fillStyle='#241b29';g.fillRect(0,0,512,512)
  for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
    const x=j*64+(i%2)*32,y=i*32,t=Math.floor(42*r())
    g.fillStyle='rgb('+(94+t)+','+(50+t*.5)+','+(52+t*.42)+')'
    g.fillRect(x+1,y+1,62,30)
    g.fillStyle='#652f32';g.fillRect(x+2,y+28,60,2)
    g.fillStyle='#df97667e';g.fillRect(x+3,y+1.6,54+r()*6,1.9)
    g.fillStyle='#370e257e';g.fillRect(x+57,y+3,4,24)
    for(let n=0;n<44;n++){
      g.fillStyle=r()<.5?'#f9996523':'#110c2538'
      g.fillRect(x+r()*62,y+r()*28,1+r()*9,r()*3.5)
    }
  }
}

// Wet setts and salt blooms share the six moving street lights, with
// the projected pin of each lamp broken up by the joints in the paving.
function paving(ctx){
  const street=ctx.ink.roadWater?.uniforms
  return new THREE.ShaderMaterial({
    name:'Rivergate • granite at the fish landing',
    uniforms:{...ctx.ink.lightUniforms,
      flagStone:street?.flagStone??{value:null},scanWeight:street?.scanWeight??{value:new THREE.Vector2()},
      undertow:ctx.materials.quayIron?.uniforms?.undertow??{value:new THREE.Vector3()},
      aggregateMap:{value:ctx.materials.ashlar.userData.veins??null}},toneMapped:false,
    vertexShader:/* glsl */`
      varying vec3 world;
      void main(){
        world=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:/* glsl */`
      ${HAZE_GLSL}
      ${ROAD_LIGHTS_GLSL}
      ${petrography}
      uniform sampler2D aggregateMap;
      uniform vec3 undertow;
      varying vec3 world;
      float seed(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec2 p=world.xz;
        vec2 view=normalize((cameraPosition-world).xz+vec2(.0001));
        vec2 side=vec2(-view.y,view.x);
        vec2 tile=vec2(.497,.239),uv=p/tile;
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        uv.x+=.5*mod(floor(uv.y),2.);
        float stone=seed(floor(uv));
        vec4 slab=granite(uv,dx,dy,stone)*scanWeight.x;
        vec4 chip=texture2D(aggregateMap,p*.71);
        float marks=chip.b-.426;
        vec2 cell=fract(uv)-.5;
        vec2 joint=(.5-abs(cell))*tile;
        float space=min(joint.x,joint.y)+.005*marks;
        float aa=clamp(fwidth(p.x)+fwidth(p.y),.001,.039);
        float seam=1.-smoothstep(.001,.005+aa*.419,space);
        float bevel=1.-smoothstep(.003,.018+aa*.461,space);
        vec2 slope=slab.xy+(chip.rg-.501)*.23+sign(cell)*bevel*.08;
        vec4 low=texture2D(aggregateMap,p*.226);
        float bed=low.b-.352+.22*slab.a+.158*marks+.019*stone;
        float film=1.-smoothstep(-.057,.153,bed);
        float wet=clamp(.541+.359*film-.321*slab.b-.289*(chip.a-.62),.174,.991);
        float rough=clamp(.832+.138*stone+1.33*slab.a+.47*marks-.427*seam,.331,1.39);
        vec3 base=vec3(.019,.023,.04)*(.766+.384*stone);
        base+=vec3(.072,.056,.034)*max(0.,slab.a*1.3+marks*.863);
        base+=vec3(.036,.027,.019)*bevel*smoothstep(.11,.81,dot(sign(cell),vec2(-.7,.49)));
        base+=vec3(.043,.019,.014)*smoothstep(206.11,207.07,world.x)*(1.-smoothstep(207.1,208.35,world.x));
        float trim=abs(abs(world.x-208.78)-2.14);
        float rail=1.-smoothstep(.021,.046+fwidth(trim),trim);
        base=mix(base,vec3(.188,.083,.046),rail);
        vec3 glow=roadLight(world,view,side,wet,.848+.166*rough+dot(slope,side)*2.87);
        // Angle-dependent shafts of the physical lamps break at worn
        // arrises. Their trajectory stays fixed under a moving viewer.
        vec2 delta=p-vec2(211.619,24.25+13.5*floor((p.y-17.5)/13.5));
        vec3 eye=normalize(cameraPosition-world);
        vec3 ray=reflect(-eye,normalize(vec3(slope.x,1.,slope.y)));
        vec2 foot=delta-ray.xz*3.619/max(.16,ray.y);
        float glimmer=1./(1.+dot(foot,foot)*1.29);
        vec3 highlight=vec3(.574,.291,.083)*glimmer*(.213+wet*wet);
        vec2 ball=max(abs(delta)-vec2(.22,.24),vec2(0.));
        float footShadow=1.-.714*exp2(-dot(ball,ball)*28.);
        float railShadow=1.-.714*smoothstep(211.16,211.719,p.x);
        vec2 well=(world.xz-vec2(206.2,23.742))/vec2(3.23,1.651);
        vec2 gate=(world.xz-vec2(208.823,34.5))/vec2(2.93,2.66);
        base+=vec3(.001,.054,.061)*exp2(-dot(well,well));
        base+=vec3(.068,.006,.003)*exp2(-dot(gate,gate));
        base=(base+glow*wet*1.19+highlight)*rough*rough;
        base*=footShadow*railShadow;
        float reflected=wet*(.05+.95*pow(1.-max(0.,eye.y),2.));
        base+=vec3(.019,.035,.063)*reflected;
        // The market lies beyond the street mirror. Project the windows
        // and each string of roof bulbs into the same puddles as the lamps.
        vec2 reach=ray.xz/max(.076,ray.y);
        vec2 plate=p+reach*3.926;
        vec2 board=plate-vec2(208.826,34.5);
        float canvas=1.-smoothstep(1.98,3.122,abs(board.x));
        float red=canvas/(1.+13.1*board.y*board.y);
        vec2 bulb=plate-vec2(208.6,25.967);
        float crown=1.-smoothstep(2.3,3.081,abs(bulb.x));
        float pointLight=1./(1.+254.*pow(abs(fract(bulb.x*2.)-.5),2.)+42.*bulb.y*bulb.y);
        vec3 shaft=vec3(.927,.194,.115)*red+vec3(1.,.619,.271)*pointLight*crown;
        vec2 glass=p+reach*1.786-vec2(205.915,23.617);
        float shade=1./(1.+3.59*glass.x*glass.x+.223*glass.y*glass.y);
        shaft+=vec3(.065,.645,.623)*shade;
        base+=shaft*reflected*rough*rough*.678;
        if(undertow.z>.012){
          vec2 d=undertow.xy-p;
          float rise=undertow.z*undertow.z*(1.-smoothstep(31.,52.,length(d)));
          float heading=clamp(dot(normalize(d),ray.xz),0.,1.);
          base+=vec3(.046,.426,.327)*rise*(.023+.527*pow(heading,7.))*reflected;
        }
        gl_FragColor=vec4(haze(base,world,0.),1.);
        #include <colorspace_fragment>
      }
    `
  })
}

export function wharfEtch(ctx){
  const {materials:m}=ctx
  if(typeof document==='undefined'||typeof Path2D==='undefined'){
    m.marketInk=m.lamp;m.quayBrick=m.wetQuay=m.stone;return
  }
  function sheet(w,h,draw,repeat=false){
    const c=document.createElement('canvas')
    c.width=w;c.height=h;draw(c.getContext('2d'))
    const map=new THREE.CanvasTexture(c)
    map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace
    if(repeat)map.wrapS=map.wrapT=THREE.RepeatWrapping
    return map
  }
  m.marketInk=ctx.ink(0xffffff,{map:sheet(1536,1024,plate),vertexColors:true,emissive:.89})
  m.quayBrick=ctx.ink(0xffffff,{map:sheet(512,512,brick,true),vertexColors:true,lit:.852,rim:.104,metal:.094})
  m.wetQuay=paving(ctx)
}
