import * as THREE from 'three'
import { portPlate } from '../render/portPlate.js'
import { TAU, sin, cos, random, tint } from './draft.js'
import { iron, bronze, brass, pearl, honey } from './tidework.js'

const ivory='#ffdf9f',bottle='#18343a',coral='#cd5635',black='#100f1c',mustard='#de984e'
const wood=0x512331,crown=0xe49648,mahogany=0x682739,green=0x174454,coal=0x111426
const sides=[-1,1]
const names=[
  'CUSTOMS','MARINE CLOCKS','NORTH STAR','LUGGAGE',
  'RIVER LINE','NAVIGATION','SAILINGS','BAGGAGE'
]

// The names, schedules, compass cards and display cases all fit in one
// sheet. Reuse the actual lithographs from the pocket guide on the quay.
export function officeStock(ctx) {
  if(typeof document==='undefined')return ctx.materials.lamp
  const c=document.createElement('canvas')
  c.width=1536;c.height=1024
  const g=c.getContext('2d'),rand=random(21419)
  function tile(x,y,draw){
    g.save();g.translate(x,y)
    g.beginPath();g.rect(0,0,512,512);g.clip()
    draw();g.restore()
  }
  const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  function font(word,x,y,sz,color=ivory,roman=false,w=488){
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=color
    g.font=(roman?'bold ':'600 ')+sz+(roman?'px Georgia':'px Trebuchet MS')
    g.fillText(word,x,y,w)
  }
  const circle=(x,y,r,color)=>{
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill()
  }
  for(const [x,id] of [[0,'quay'],[512,'southpoint']])tile(x,0,()=>{
    g.scale(512/490,512/515)
    portPlate(g,id)
  })
  tile(1024,0,()=>{
    box(0,0,512,512,bottle)
    g.strokeStyle=mustard;g.lineWidth=4;g.strokeRect(12,12,488,488)
    font('RIVER  LINE',256,62,52,ivory,true)
    box(37,105,438,47,coral)
    font('E V E N I N G   S A I L I N G S',256,131,23,ivory)
    for(let i=0;i<5;i++){
      const y=193+i*52
      box(38,y-28,436,3,'#88613d')
      font(['08.40','09.15','10.00','10.30','11.45'][i],102,y,31,ivory,true)
      font(['North Quay','Blackwater','South Point','Aurelia','North Star'][i],314,y,29)
      circle(181,y-1,6,i%3?mustard:coral)
    }
    box(49,430,415,3,mustard)
    font('P I E R   •   1',256,468,23)
  })
  tile(0,512,()=>{
    box(0,0,512,512,black)
    for(const [r,color] of [[252,'#855239'],[242,mustard],[234,black],[228,ivory],[218,'#f9c889'],[179,ivory],[144,'#c78240'],[140,'#ffe9bc']])circle(256,256,r,color)
    for(let i=0;i<60;i++){
      g.save();g.translate(256,256);g.rotate(i*TAU/60)
      if(i%5===0){
        g.fillStyle=black
        g.fill(new Path2D('M0 -218L-8 -181H8Z'))
      }else box(-1.76,-218,3.52,18,black)
      g.restore()
    }
    for(let i=1;i<=12;i++)font(String(i),256+sin(i*TAU/12)*159,256-159*cos(i*TAU/12),31,black,true)
    font('RIVERGATE',256,209,21,bottle,true)
    font('CHRONOMETER',256,318,14,coral,true)
    circle(256,256,12,black)
  })
  tile(512,512,()=>{
    const f=g.createLinearGradient(0,0,0,512)
    f.addColorStop(0,'#2d181b');f.addColorStop(.12,'#ad5527')
    f.addColorStop(.31,'#3e181a');f.addColorStop(.79,'#2c1924');f.addColorStop(1,'#150c1a')
    box(0,0,512,512,f)
    for(let k=0;k<26;k++)box(k*21,0,3,512,'#ffb55824')
    for(const y of [124,240,372,489]){
      for(let i=0,x=7;x<498;i++){
        const w=8+rand()*58,h=14+rand()*57
        box(x,y-h,w,h,['#29141e','#59302b','#743127','#261c2c','#162128'][i%5])
        box(x+3,y-h+4,3,h-8,'#ff963436')
        if(rand()>.14)box(x+w*.26,y-h*.73,w*.48,h*.5,'#eca96272')
        if(rand()>.52)box(x+1,y-h-3,w-3,4,'#e9a972')
        x+=w+5
      }
      box(0,y,512,16,black)
      box(0,y,512,3,'#c88a53')
    }
  })
  tile(1024,512,()=>{
    for(let j=0;j<names.length;j++){
      const y=j*64
      box(0,y,512,64,j%2?bottle:'#231321')
      font(names[j],256,y+34,48,ivory,j%3!==1,452)
      for(const x of [15,497])circle(x,y+32,4,mustard)
    }
  })
  // Speckle the yellowed stock with faint pinpricks and wood grain.
  g.globalAlpha=.125
  for(let j=0;j<12427;j++)box(rand()*c.width,rand()*c.height,.7+rand()*2,1.1,rand()<.42?ivory:black)
  const paper=new THREE.CanvasTexture(c)
  paper.name='Rivergate • booking circulars'
  paper.colorSpace=THREE.SRGBColorSpace
  paper.anisotropy=4
  return ctx.ink(0xffffff,{map:paper,vertexColors:true,emissive:.541,lit:.46})
}

function print(d,which,x,y,z,w,h,color=0xffffff){
  const u=(which%3)/3,v=.5*(1-(which/3|0))
  const start=which>=5?(which-5):0
  const a=which>=5?.668:u+.003,b=a+.327
  const c=which>=5?(7-start)/16+.002:v+.004
  const e=c+(which>=5?.0585:.492)
  d.panel(x,y,z,w,h,color,'brokers',[[a,c],[b,c],[b,e],[a,e]])
}

// A measured elevation of the opposite bank. Project the high windows
// and liner separately from the closer promenade lamps, so their rates
// of travel across the glass change with the observer's distance.
export function quayGlass(ctx){
  if(typeof document==='undefined')return ctx.materials.glass
  const c=document.createElement('canvas')
  c.width=1536;c.height=256
  const g=c.getContext('2d'),rng=random(1198)
  g.translate(768,254);g.scale(4.8,-4.8)
  const box=(z,y,w,h,color)=>{g.fillStyle=color;g.fillRect(z,y,w,h)}
  box(-160,-1,320,55,'#15172e')
  for(let i=0;i<43;i++){
    const base=-160+i*7.71
    const top=9+rng()*47
    box(base,0,7.62,top,i%2?'#352543':'#22243d')
    for(let y=1;y<top-2;y+=2.9)for(let z=base+.39;z<base+6.6;z+=1.89){
      if(rng()>.52)box(z,y,.969,1.76,rng()>.57?'#ca9674':'#ffe6a8')
    }
  }
  box(-48,-1,137,9.5,'#121427')
  for(let i=0;i<3;i++){
    for(let z=-43;z<83;z+=2.1)if(rng()>.16)box(z,1.91+i*2.43,.871,.817,'#ffdeb6')
    const w=109-i*10
    box(21-w*.5,8.5+i*2.86,w,2.832,'#594351')
    for(let z=21-w*.5;z<21+w*.5;z+=1.833)if(rng()>.23)box(z,8.81+i*2.86,1.457,1.862,'#ffdb8b')
    const x=-1+i*21.6
    box(x-3.4,17,6.8,13.53,'#701c23')
    box(x-3.4,26.1,6.8,1.62,'#dd7331')
    box(x-3.4,28.9,6.8,1.62,'#141624')
  }
  const reflection=new THREE.CanvasTexture(c)
  reflection.colorSpace=THREE.SRGBColorSpace
  reflection.anisotropy=2
  return new THREE.ShaderMaterial({
    name:'Rivergate • promenade glazing',
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{shore:{value:reflection},grain:{value:ctx.materials.marble.userData.veins||reflection}},
    vertexShader:/* glsl */`
      varying vec3 pos;
      varying float walk;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pos=p.xyz;
        walk=normal.y;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D shore;
      uniform sampler2D grain;
      varying vec3 pos;
      varying float walk;
      void main(){
        vec3 e=cameraPosition-pos;
        float dist=length(e);
        if(dist>32.)discard;
        if(walk>.5){
          // The quay lies beyond the street mirror. Project the local
          // carriage lamps and shop cornices across the marble's scan.
          vec4 slab=texture2D(grain,pos.xz*.593);
          vec2 slope=slab.rg-.502;
          vec2 ray=e.xz/max(.174,e.y)+slope*(2.371+dist*.96);
          vec2 p=pos.xz-ray*3.614;
          vec2 lamp=vec2(p.x-211.619,mod(p.y-31.,13.5)-6.75);
          float light=(1.-smoothstep(130.,151.,abs(p.y)))/(1.+dot(lamp,lamp)*.88);
          vec2 office=pos.xz-ray*2.91;
          float on=1.-smoothstep(.153,.973,abs(office.x-205.683));
          float lower=on*(.311+.163*cos(office.y*1.629));
          float wet=clamp(1.442-slab.a,.15,.937);
          float power=(light+lower)*wet*(1.-smoothstep(10.,19.,dist));
          gl_FragColor=vec4(.774,.283,.104,power*.49);
          #include <colorspace_fragment>
          return;
        }
        vec2 view=-e.zy/max(.251,e.x);
        vec2 farPoint=pos.zy+view*(304.-pos.x);
        vec2 st=vec2(.5,.008)+farPoint*vec2(.003125,.01875);
        vec3 back=texture2D(shore,clamp(st,0.,1.)).rgb;
        float mask=smoothstep(.0,.026,st.y)*(1.-smoothstep(.45,.5,abs(st.x-.5)));
        vec2 lamp=pos.zy+view*(211.62-pos.x);
        vec2 lens=vec2(mod(lamp.x-31.,13.5)-6.75,lamp.y-3.747);
        float focus=dot(lens,lens);
        float glint=.46/(1.+focus*6.)+1./(1.+focus*66.);
        glint*=1.-smoothstep(133.,149.,abs(lamp.x));
        vec3 glass=vec3(.023,.059,.097)+.613*back*mask+vec3(1.,.574,.281)*glint;
        float grazing=pow(1.-clamp(e.x/dist,0.,1.),3.);
        float opacity=(.107+.284*grazing)*(1.-smoothstep(14.,31.,dist));
        gl_FragColor=vec4(glass,opacity);
        #include <colorspace_fragment>
      }
    `
  })
}

const dial=Array.from({length:24},(_,i)=>[cos(i*TAU/24),sin(i*TAU/24)])
const dialUV=dial.map(([u,v])=>[(1+.973*u)/6,(1+.973*v)/4])
function chronometer(d,x,y,z,r,offset) {
  d.rod([x,y,z-.098],[x,y,z],r*1.17,bronze,'metal',24,r*1.07,true)
  d.rod([x,y,z],[x,y,z+.027],r*1.067,brass,'metal',24,r*1.042,true)
  d.face(dial.map(([u,v])=>[x+u*r,y+v*r,z+.033]),0xffffff,'brokers',dialUV)
  // All port clocks show the same minute, the clocks in the navigation
  // displays are set to the time in the different ports of call.
  for(const [a,l] of [[49*TAU/60,.77],[(8+offset+49/60)*TAU/12,.473]]){
    const u=sin(a),v=cos(a),k=.049*r
    d.face([[x-v*k,y+u*k,z+.046],[x+u*l*r,y+v*l*r,z+.046],[x+v*k,y-u*k,z+.046],[x-u*.128*r,y-v*.128*r,z+.046]],coal,'shade')
  }
  d.rod([x,y,z+.027],[x,y,z+.066],.054*r,coal,'metal',7,.043*r,true)
}

function notice(d,x,y,z,w,id) {
  d.block(x,y,z,w+.075,w+.083,.043,brass,'metal')
  d.block(x,y+.017,z+.021,w+.044,w+.048,.034,wood,'metal')
  print(d,id,x,y+.041,z+.042,w,w)
}

function casework(d,x,y,w,h,c) {
  d.block(x,y,.224,w,h,.263,c,'velvet',.031)
  d.panel(x,y+h*.67,.36,w,.027,brass,'metal')
  d.block(x,y+h*.5,.367,.194,.051,.035,bronze,'metal',.013)
  d.panel(x,y+h*.477,.391,.114,.062,0x352329,'metal')
  for(const s of sides){
    d.panel(x+s*w*.317,y,.361,.044,h,0xb87653,'metal')
    for(const a of [0,h-.065])d.panel(x+s*(w*.5-.057),y+a,.371,.088,.066,brass,'metal')
  }
}

function shipModel(d,w){
  const y=1.674,z=.237
  // The model above the ticket counter has the liner's three banded
  // funnels, raked bows and a ventilator beneath each of its boat decks.
  d.block(0,y-.224,z,w*.931,.054,.287,bronze,'metal')
  for(const s of sides){
    d.block(s*w*.221,y-.178,z,.079,.193,.087,brass,'metal')
    d.face([[0,y,z+.093],[.409*w*s,y,z+.093],[.474*w*s,y+.364,z+.093],[0,y+.372,z+.093]],coal,'shade')
    d.face([[0,y,z+.098],[.408*w*s,y,z+.098],[.436*w*s,y+.118,z+.098],[0,y+.117,z+.098]],0xbe4329,'shade')
    for(let i=1;i<13;i++)d.panel(w*s*i*.034,y+.251,z+.105,.028,.031,pearl,'lamp')
    const x=w*s*.343
    d.rod([x,y+.326,z],[x,y+1.104,z],.021,brass,'metal',4)
    d.rod([x,y+1.067,z],[s*w*.462,y+.364,z],.009,brass,'metal',4)
  }
  for(let j=0;j<3;j++){
    const length=w*(.756-j*.081)
    d.block(0,y+.371+j*.098,z,length,.071,.161,0xffc779,'metal')
    d.panel(0,y+.442+j*.098,z+.068,length*.987,.027,honey,'lamp')
    const x=w*(j-1)*.153
    d.rod([x,y+.618,z],[x-.053,y+.982,z],.087,0xcb412c,'metal',8)
    d.rod([x-.053,y+.982,z],[x-.061,y+1.064,z],.092,coal,'metal',8,.092,true)
    d.rod([x-.041,y+.89,z],[x-.051,y+.921,z],.091,brass,'metal',8)
  }
}

function trades(d,w,index,house) {
  const width=w*.887
  const kind=house%4
  const position=(index-house%3+4)%4
  if(index===((house%3)+1)%4){
    const plate=house%8
    d.block(0,.347,.197,width,.998,.345,kind%2?green:mahogany,'metal')
    for(const s of sides) {
      const x=s*width*.239
      d.block(x,.439,.366,width*.429,.791,.096,bronze,'metal',.031)
      d.panel(x,.497,.418,width*.392,.671,coal,'shade')
      d.panel(x,.56,.425,width*.364,.561,wood,'metal')
      d.block(s*width*.268,1.339,.214,width*.039,1.801,.241,bronze,'metal')
      for(const k of [-1,1])d.panel(s*width*.268+k*.043,1.401,.348,.018,1.681,brass,'metal')
      d.rod([s*.162,1.115,.501],[s*.162,1.689,.501],.024,crown,'metal',7)
      for(const y of [1.115,1.674])d.rod([s*.162,y,.361],[s*.162,y,.519],.038,crown,'metal',6)
    }
    d.block(0,.312,.465,width,.104,.248,0x9c735a,'metal')
    d.block(0,.37,.432,.084,2.771,.073,iron,'metal')
    for(const x of [-width*.369,.369*width]) {
      for(let j=0;j<5;j++)d.panel(x,1.542+j*.288,.344,.501,.024,0x55343a,'shade')
    }
    d.block(0,2.018,.489,1.583,.276,.056,copperBrown,'metal')
    print(d,plate+5,0,2.045,.532,1.514,.222,tint(pearl,1.792))
    for(const s of sides)d.rod([.371*s,2.306,.497],[s*.152,2.906,.407],.011,brass,'metal',4)
  } else if(kind===0){
    if(position===0) {
      for(const j of [-1,0,1])notice(d,j*.901,1.871,.227,.764,(j+index+4)%3)
    } else if(position===2){
      for(const j of [-1,1])notice(d,j*.717,1.831,.227,.945,j<0?1:2)
    } else {
      chronometer(d,0,2.378,.315,.461,house)
      for(const x of [-.994,.994])for(let k=0;k<7;k++)d.panel(x,1.92+k*.122,.236,.612,.046,brass,'metal')
    }
    for(let j=-4;j<=4;j++) {
      const x=j*.291
      d.rod([x,1.12,.416],[x,1.793,.416],.017,copperBrown,'metal',5)
    }
    d.block(0,1.753,.41,width,.097,.108,brass,'metal')
    d.block(0,1.069,.347,width,.147,.464,wood,'metal')
    d.panel(0,1.108,.584,width,.037,crown,'metal')
    d.panel(0,.434,.231,width,.644,wood,'metal')
  } else {
    d.block(0,.422,.221,width,.764,.267,kind===1?green:wood,'metal')
    for(let j=-1;j<=1;j++) {
      const x=j*width/3
      d.panel(x,.543,.369,width*.298,.537,0x2c1824,'shade')
      d.panel(x,.569,.376,width*.267,.461,0x783e39,'metal')
      d.block(x,.928,.393,.159,.043,.063,brass,'metal')
    }
    d.block(0,1.118,.293,width,.101,.363,copperBrown,'metal')
    d.panel(0,1.194,.482,width,.017,goldLeaf,'lamp')
    if(kind===1&&position===3) {
      helm(d,0,2.073,.268,.617)
      for(const x of [-1.019,1.019])chronometer(d,x,2.092,.327,.26,index*7)
    }else if(kind===1) {
      chronometer(d,0,2.211,.322,.569,index*9+house)
      for(const side of sides){
        const x=side*width*.342
        chronometer(d,x,1.721,.313,.269,index*5+side)
        chronometer(d,x,2.567,.321,.286,house+side)
        d.block(x,1.333,.221,.754,.079,.367,wood,'metal')
        d.block(x,2.209,.217,.796,.065,.367,wood,'metal')
      }
    } else if(kind===2){
      if(position===0)shipModel(d,width)
      else if(position===3){
        helm(d,-.586,2.084,.262,.626)
        notice(d,.782,1.536,.224,1.026,1)
      }else for(const s of sides)notice(d,width*.252*s,1.419,.229,1.263,s<0?2:house===10?0:1)
    } else {
      const colors=[0x773b31,0x2a5757,0x975535,0x652336]
      for(let j=-1;j<=1;j++){
        const p=width*.328*j,y=1.231
        casework(d,p,y,.791,.432,colors[(j+index+4)%4])
        if((j+index)%2)casework(d,p+.084,y+.438,.604,.339,colors[(j+index+5)%4])
      }
      const v=house%2?1:-1
      casework(d,.762*v,2.264,1.11,.521,colors[index])
      casework(d,-.472*v,2.266,.914,.399,colors[(index+2)%4])
      d.block(0,2.171,.239,width,.097,.371,wood,'metal')
      d.panel(0,2.203,.429,width,.037,brass,'metal')
    }
  }
}

const copperBrown=0x8b5040,goldLeaf=0xdda76d

export function offices(d,u,w,j,parcel) {
  d.at(u,0,0,0,()=>{
    const warm=(j+parcel)%3!==1
    const tinting=warm?0xffc588:0xa1cddb
    print(d,4,0,.371,.043,w,2.897,tint(tinting,warm?.793:.576))
    d.panel(0,3.115,.069,w,1.582,tint(tinting,warm?.614:.414),'lamp')
    for(let i=0;i<=10;i++){
      const a=i*Math.PI/10
      const x=cos(a)*w*.494,y=3.139+sin(a)*1.466
      d.rod([0,3.143,.238],[x,y,.238],.029,iron,'metal',4)
      if(i%2===1)d.rod([x*.371,3.143+(y-3.143)*.371,.222],[x*.969,3.143+(y-3.143)*.969,.222],.044,copperBrown,'metal',4)
      if(i===10)break
      const k=a+Math.PI/10
      const end=[w*.494*cos(k),3.139+1.466*sin(k)]
      d.face([[0,3.143,.104],[x,y,.104],[...end,.104]],tint(tinting,i%2?.377:.621),'lamp')
      d.rod([x*.558,3.14+.814*sin(a),.243],[end[0]*.558,3.14+.814*sin(k),.243],.027,brass,'metal',4)
    }
    for(const s of sides) {
      const x=w*.461*s
      d.block(x,.414,.293,.132,2.713,.298,copperBrown,'metal')
      d.panel(x,.543,.447,.058,2.459,brass,'metal')
      d.block(x,1.189,.334,.171,.151,.269,brass,'metal')
    }
    trades(d,w,j,parcel)
    d.panel(0,1.236,.431,w*.846,1.689,0xffffff,'quayGlass')
    d.block(0,3.074,.327,w,.13,.272,copperBrown,'metal')
    d.panel(0,3.178,.469,w,.027,brass,'metal')
    d.block(0,2.926,.326,w*.918,.156,.304,wood,'metal')
    d.block(0,2.913,.292,w*.8,.036,.114,tint(tinting,1.226),'lamp')
    if((j+parcel)%3===0){
      for(let i=-3;i<=3;i++)d.block(.324*i,2.927,.489,.088,.076,.041,tint(pearl,1.294),'lamp')
    }
  })
}

export function fascia(d,width,house){
  const n=house%8,w=width*.564
  d.block(0,4.641,.447,w,1.066,.184,coal,'metal',.072)
  print(d,5+n,0,4.771,.559,w-.173,.819,tint(pearl,1.848))
  for(const s of sides){
    d.block(0,5.159+s*.466,.547,w+.149,.076,.096,brass,'metal')
    const x=s*(w*.5+.166)
    for(let i=-1;i<=1;i++){
      d.block(x+s*width*.071,5.07+i*.213,.449,width*(.144-.027*Math.abs(i)),.085,.087,i?brass:honey,i?'metal':'lamp')
    }
  }
}

// The clock on the dry side of the launch house uses a timber ship's
// wheel for its bezel. Octagonal brass ferrules at the ends of the spokes
// catch the light above the west-facing handrail.
export function helm(d,x,y,z,r) {
  chronometer(d,x,y,z+.065,r*.676,0)
  for(let i=0;i<24;i++){
    const a=i*TAU/24,b=a+TAU/24
    const pin=(t,l,v)=>[x+sin(t)*r*l,y+cos(t)*r*l,z+v]
    d.rod(pin(a,1,.077),pin(b,1,.077),r*.071,0x7a342b,'metal',7)
    d.rod(pin(a,1,.144),pin(b,1,.144),r*.023,crown,'metal',4)
    if(i%3)continue
    d.rod(pin(a,.72,.033),pin(a,1.204,.033),r*.058,0xb46439,'metal',7,r*.042)
    d.rod(pin(a,1.033,.033),pin(a,1.109,.033),r*.092,brass,'metal',7,r*.069)
    d.rod(pin(a,1.156,.033),pin(a,1.249,.033),r*.065,brass,'metal',7,r*.063,true)
  }
}

export function launchRegistry(d) {
  for(let j=-3;j<=3;j++){
    const x=j*4.31
    d.block(x,.781,.069,4.112,4.546,.142,j%2?green:coal,'metal',.062)
    for(const side of sides) {
      d.block(x+side*2.051,.574,.148,.196,5.084,.29,copperBrown,'metal',.034)
      d.block(x+side*1.947,.841,.181,.066,4.466,.093,brass,'metal')
      d.block(x+side*1.806,1.137,.233,.068,3.977,.144,copperBrown,'metal')
      d.block(x+side*1.742,1.534,.267,.063,3.311,.064,crown,'metal')
    }
    if(j===0) {
      helm(d,x,3.217,.288,1.217)
      for(const y of [1.547,4.849])d.block(x,y,.181,3.437,.083,.111,brass,'metal')
    } else if(Math.abs(j)===2) {
      print(d,4,x,1.419,.157,3.499,3.567,tint(0x94d6e9,.632))
      for(const side of sides){
        const u=x+side*.833
        d.block(u,1.414,.214,1.597,.657,.091,green,'metal')
        d.block(u,2.065,.234,1.571,.118,.142,bronze,'metal')
        d.rod([u,2.202,.287],[u,4.379,.287],.031,brass,'metal',5)
        for(const t of [2.227,2.771,3.286,3.801,4.316]){
          d.block(u,t,.329,1.558,.059,.054,iron,'metal')
          d.panel(u,t+.067,.354,1.507,.141,tint(0xffad53,t>3.26?.84:.29),'lamp')
        }
        d.block(u+side*.741,1.251,.221,.121,3.912,.128,brass,'metal')
      }
      d.block(x,1.169,.384,.112,3.932,.117,copperBrown,'metal')
    } else {
      const kind=Math.abs(j)===1?(j>0?0:1):2
      notice(d,x,1.837,.185,2.588,kind)
      print(d,kind===0?7:kind===1?9:11,x,1.417,.224,2.425,.32,pearl)
      for(const side of sides){
        d.rod([x+.996*side,4.421,.189],[x+.414*side,4.963,.141],.022,brass,'metal',4)
        d.rod([x+1.355*side,4.666,.246],[x+1.355*side,4.666,.499],.052,copperBrown,'metal',5)
      }
      d.rod([x-1.394,4.666,.498],[x+1.394,4.666,.498],.091,copperBrown,'metal',8)
      d.rod([x-1.242,4.577,.499],[x+1.242,4.577,.499],.045,pearl,'lamp',6)
    }
    for(const y of [.834,1.173,5.066]){
      d.block(x,y,.226,3.971,.124,.247,copperBrown,'metal')
      d.panel(x,y+.017,.358,3.937,.029,brass,'metal')
    }
    for(let i=-4;i<=4;i++)d.panel(x+i*.414,5.459,.251,.099,.101,j%2?0xffcf94:0xffad6c,'lamp')
  }
  for(const y of [.723,5.411])d.block(0,y,.214,30.996,.043,.181,brass,'metal')
  d.block(0,5.677,.261,31.159,.174,.328,copperBrown,'metal')
}
