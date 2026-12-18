import * as THREE from 'three'
import { HAZE_GLSL } from '../render/ink.js'
import { random } from './draft.js'

// All enamel, posters, kitchen tiles and curtained lights occupy a single
// sheet. The poster on the door also appears folded in the handcart.
const cells={
  ruby:[0,0,512,224], lane:[512,0,512,142], freight:[512,142,512,82],
  singer:[0,224,256,384], keys:[256,224,256,384], velvet:[512,224,256,384],
  jazz:[768,224,128,384], menu:[896,224,128,384],
  glass:[0,608,156,416], shutters:[156,608,100,416],
  loft:[256,608,130,416], panes:[386,608,126,416]
}
const labels=[
  ['stage','STAGE DOOR'],['yard','BRINDLE & CO.'],['cart','FINE LAGER'],['dock','LOADING  03'],
  ['entrance','THE RUBY'],['stencil','KEEP DRY'],['cafe','NIGHT KITCHEN'],['wash','WASH HOUSE'],
  ['caution','FREIGHT LIFT'],['record','RECORDS'],['ice','COLD STORAGE'],['back','COME ON IN']
]
labels.forEach(([id],i)=>{cells[id]=[512+256*(i%2),608+68*(i>>1),256,68]})

export function print(d,id,x,y,z,w,h,color=0xffffff) {
  const [u,v,a,b]=cells[id]
  const left=(u+1)/1024,right=(u+a-1)/1024,bottom=1-(v+b-1)/1024,top=1-(v+1)/1024
  d.panel(x,y,z,w,h,color,'print',[[left,bottom],[right,bottom],[right,top],[left,top]])
}

function sheet(){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d'),r=random(444)
  const black='#100f20',ivory='#ffdc9c',gold='#e19858',rose='#e13940',wine='#8f1327'
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const path=(c,s,w=0)=>{
    const p=new Path2D(s)
    if(w>0){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
    else {g.fillStyle=c;g.fill(p)}
  }
  const disc=(c,x,y,a,b,t=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fill()
  }
  const text=(word,x,y,size,c,width,style='bold',face='Georgia')=>{
    g.font=style+' '+size+'px '+face
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
    g.fillText(word,x,y,width)
  }
  const rule=(c,x,y,w,h,l=2)=>{g.lineWidth=l;g.strokeStyle=c;g.strokeRect(x,y,w,h)}
  const shine=(x,y,r,c,edge)=>{
    const gradient=g.createRadialGradient(x,y,0,x,y,r)
    gradient.addColorStop(0,c);gradient.addColorStop(1,edge)
    return gradient
  }
  const at=(id,bg,draw)=>{
    const [x,y,w,h]=cells[id]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    rect(bg,0,0,w,h);draw(w,h)
    g.restore()
  }
  g.lineCap=g.lineJoin='round'
  at('ruby','#1d0a16',()=>{
    rect(shine(250,98,231,'#7e0d21','#230b1f'),0,0,512,224)
    const hand='M55 164 C95 122 144 21 123 58 L77 159 M55 97 C75 52 166 28 163 65 C161 95 124 103 99 105 C163 84 105 198 193 175 M187 90 C171 115 153 155 176 151 C198 149 230 85 220 92 C180 175 224 148 252 102 C303 23 273 21 249 106 C228 167 289 153 300 113 C309 83 280 89 268 117 C280 99 299 122 323 93 C291 169 325 163 367 92 C348 143 332 207 300 188 C284 170 385 155 415 93'
    const diamond='M380 57 L403 33 L446 33 L466 57 L415 106 Z M380 57 L466 57 M403 33 L405 57 L415 106 L440 57 L446 33 M405 57 L423 33 L440 57'
    for(const [shape,size] of [[hand,1],[diamond,.55]]){
      for(const [edge,c] of [[32,'#720917'],[22,'#a91021'],[14,'#ef1833'],[8,'#ff4752'],[4,'#fff0c1']])path(c,shape,size*edge)
    }
    text('T H E',47,40,16,'#ffddb5',66)
    text('L A T E   S E T',420,180,16,'#ffdc86',141)
    path(gold,'M21 124 L44 124 M21 113 L36 113 M470 124 L491 124 M479 113 L491 113',3)
  })
  at('lane',black,()=>{
    rule(gold,7,7,498,128,3);rule('#7c4752',13,13,486,116,2)
    text('B R I N D L E',256,61,59,ivory,382)
    text('L   A   N   E',256,105,23,gold,210)
    for(const k of [-1,1]){
      for(let j=0;j<3;j++){
        const w=72-j*19
        rect(gold,256+k*138-w*.5,96+j*7,w,3)
      }
      disc('#ffe286',256+k*205,64,4,4)
    }
  })
  at('freight','#1f2934',()=>{
    rule('#ce7c48',6,5,500,72,2)
    text('B R I N D L E   •   D E L I V E R I E S',256,44,28,'#ffdfa0',471,'bold','Arial')
  })
  at('singer',wine,()=>{
    rect(shine(119,154,240,'#fd5932','#660f24'),0,0,256,384)
    for(let i=0;i<13;i++)path('#ffc469','M132 163 L'+(i*29-48)+' 0 h12 Z')
    disc('#ffcb77',120,162,99,112)
    // The sleeve and feather are a single freehand silhouette.
    path(black,'M8 347 Q42 218 101 186 Q87 174 69 166 C43 153 54 116 79 121 C57 112 86 67 118 79 Q159 71 171 117 Q148 104 127 128 L126 148 L135 163 Q148 170 148 215 L212 290 L244 305 L248 356 Z')
    path('#e65636','M108 135 Q128 120 154 112 L155 139 L166 154 L158 155 L157 163 L160 169 Q159 179 143 176 L142 191 L117 168 L119 145 Q101 157 108 135 Z')
    path(black,'M129 138 L151 133 L146 141 Z M147 161 L161 161 L154 165 Z')
    path(rose,'M62 137 Q94 113 165 106 L167 114 Q92 128 67 146 Z')
    path('#f4973d','M82 132 C40 88 51 50 77 36 Q57 75 83 86 Q76 56 100 37 Q108 78 82 132')
    disc(ivory,114,148,4,6);disc(ivory,112,161,3,6)
    path(rose,'M104 183 Q157 209 170 243 Q146 211 92 222 Z')
    path(ivory,'M89 184 Q74 229 160 250 Q124 246 85 215 Z',3)
    rect(black,186,152,5,135)
    disc(black,188,156,16,22)
    for(let i=0;i<6;i++)rect(gold,178,143+5*i,20,2)
    text('THE RUBY',128,25,24,black,226)
    rect(black,6,278,244,100)
    text('Lena Bell',128,306,49,ivory,223,'italic')
    text('T H E   L A T E   S E T',128,345,17,rose,212)
    text('SAT • 11.45      /      25¢',128,365,11,ivory,194)
    rule(gold,5,5,246,374)
  })
  at('keys',black,()=>{
    rect('#145968',5,4,246,374)
    g.save();g.translate(128,180);g.rotate(-.47)
    for(let j=-5;j<6;j++){
      rect(ivory,j*34,8,31,102)
      if(j%3)rect(black,j*34-10,8,16,62)
    }
    g.restore()
    disc(black,101,124,87,87)
    for(let i=0;i<7;i++) {
      g.strokeStyle='#594145';g.lineWidth=1.25;g.beginPath();g.arc(101,124,40+6*i,0,Math.PI*2);g.stroke()
    }
    disc(rose,101,124,32,32);disc(gold,101,124,6,6)
    text('78',101,109,13,ivory,38)
    text('Brindle',154,210,57,rose,187,'italic bold')
    text('RECORDS',128,318,40,ivory,219)
    text('L I V E   A T   T H E   R U B Y',128,355,13,ivory,211)
    rule(ivory,8,9,240,365)
  })
  at('velvet','#48091c',()=>{
    rect(shine(136,150,259,'#ffaf61','#83081b'),0,0,256,384)
    for(let i=0;i<14;i++){
      const x=i*20-10,l=i<7?-1:1
      const p='M'+x+' 0 q'+l*8+' 138 '+l*82+' 231 q'+(-l*38)+' 59 '+(-l*40)+' 154 h-23 q6 -85 '+40*l+' -154 q'+(-l*70)+' -79 '+(-l*82)+' -231 Z'
      path(i%2?'#4e0c1a':'#931830',p);path('#cd212e',p,3)
    }
    for(let i=0;i<10;i++) {
      const x=i*27
      disc('#450b1a',x,26,25,46);disc(gold,x,71,3,9)
    }
    path('#ffbb7d','M0 214 L54 210 M202 210 L256 214',6)
    const foot=g.createLinearGradient(0,253,0,384)
    foot.addColorStop(0,'#8a202200');foot.addColorStop(1,'#360b22')
    rect(foot,0,254,256,130)
    for(let j=0;j<735;j++)rect(j%2?'#36091427':'#ffd0a21f',r()*256,r()*380,.7+r()*.9,2+r()*35)
  })
  at('jazz','#320f22',()=>{
    rule('#e78f4c',5,4,118,376,2)
    for(let i=0;i<4;i++) {
      const l='JAZZ'[i]
      g.font='76px Georgia';g.textAlign='center';g.textBaseline='middle'
      for(const [w,c] of [[13,'#981a2b'],[7,'#ff212c'],[3,'#ffe69f']]){
        g.lineWidth=w;g.strokeStyle=c;g.strokeText(l,64,64+i*86)
      }
    }
  })
  at('menu','#16323a',()=>{
    rule(ivory,5,5,118,374)
    for(const [i,line] of ['Late','Supper','—  •  —','Rarebit','15¢','Chowder','10¢','Tea','5¢','—  •  —','till 2'].entries())
      text(line,64,31+i*32,i<2?33:23,i%2?gold:ivory,103,'italic')
  })
  for(const [i,id] of ['glass','loft','panes','shutters'].entries())at(id,black,w=>{
    const base=['#ffcd7a','#c39263','#d69866','#efaa6d'][i]
    const edge=['#9c4725','#302432','#533e41','#473045'][i]
    rect(shine(w*.47,119,234,base,edge),0,0,w,416)
    if(i===1){
      for(let j=0;j<8;j++)rect('#311c24',0,16+j*14,w,4)
      for(let j=0;j<3;j++){
        const c=j===1?'#3f2631':'#5e3837'
        const x=12+j*41
        rect(c,x,278,34,118);disc(c,x+10,276,19,17)
        rect(c,x,246,9,41)
      }
    }else if(i===2){
      for(let j=0;j<16;j++)path('#321e2f4e','M'+(j*20-250)+' 0 l270 416 M'+(j*20)+' 0 l-270 416',1)
      for(let j=0;j<3;j++)rect('#edc0855f',j*43,20+95*j,33,65)
      path('#341821','M15 0 L15 121 M18 0 L18 81',2)
    }else if(i===3){
      rect('#593338',63,0,2,127)
      path('#482131','M58 97 L70 97 L79 127 L49 127 Z')
      disc('#ffdd7d',64,135,7,11)
      for(let j=0;j<12;j++)rect('#44172877',0,j*16,w,6)
      rect('#512634',0,184,w,9)
      rect('#723236',8,185,1,87)
      disc('#632436',8,270,2,4)
    }else {
      for(let j=0;j<2;j++){
        const y=238+122*j
        rect('#39212c',0,y,w,9)
        for(let k=0;k<6;k++) {
          const x=k*26+13,h=r()*46+37
          const c=k%3?'#74412f':'#4c2534'
          rect(c,x-8,y-h,16,h)
          disc(c,x,y-h,8,9)
          rect(c,x-3,y-h-22,6,22)
          rect('#be8251',x-7,y-h*.76,14,19)
        }
      }
    }
    for(let j=0;j<930;j++){
      rect(j%3?'#1409241b':'#fff5c519',r()*w,r()*416,1+r()*.964,r()*56)
    }
    const bars=i===2?6:i===3?2:4
    for(let k=1;k<bars;k++)rect(black,k*w/bars-1,0,2,416)
    for(let k=1;k<6;k++)rect(black,0,k*69-2,w,4)
  })
  for(const [i,[id,word]] of labels.entries())at(id,[black,'#71402a','#204137','#591832'][i%4],()=>{
    rule(gold,4,4,248,60,2)
    text(word,128,37,31,ivory,218,'bold',i%2?'Georgia':'Arial')
    for(const x of [10,246])disc('#c99467',x,32,2.1,2.1)
  })
  for(let i=0;i<29537;i++){
    const x=r()*1024,y=r()*1024
    rect(i%2?'#ffdda71b':'#12091630',x,y,r()*2+.4,.4+r()*2)
  }
  const atlas=new THREE.CanvasTexture(canvas)
  atlas.colorSpace=THREE.SRGBColorSpace
  atlas.anisotropy=4
  atlas.name='Brindle Lane • gilt, glass and letterpress'
  return atlas
}

export function yardInks(ctx){
  const print=ctx.ink(0xffffff,{map:sheet(),vertexColors:true,emissive:.67})
  const surface=ctx.materials.slate.map
  const metal=ctx.ink(0xffffff,{map:surface,vertexColors:true,lit:.712,rim:.267,metal:.375,
    scan:ctx.materials.metal?.userData?.veins,profile:[1.03,.91,.301,1.76]})
  // Use the fine scratches in the blue slate as a neutral wear map for
  // the metal. Compensate for the mean linear value in each colour plane.
  if(surface)metal.color.setRGB(49.1,33.4,19.78)
  // The local bake stays on the brick as the camera turns past streetlamps.
  // Broken joints pick up the light of the galley and the two loading bays.
  const brick=new THREE.ShaderMaterial({
    name:'Brindle Lane • clinker courses',vertexColors:true,toneMapped:false,
    uniforms:{grain:{value:surface},relief:{value:ctx.materials.stone?.userData?.veins||surface}},
    vertexShader:`
      varying vec3 p,colour,n;
      void main(){
        p=position;n=normal;colour=color;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      ${HAZE_GLSL}
      uniform sampler2D grain;
      uniform sampler2D relief;
      varying vec3 p,colour,n;
      float tile(vec2 uv){
        vec3 v=fract(vec3(uv.xyx)*vec3(.1721,.1287,.1711));
        v+=dot(v,v.yzx+18.39);
        return fract((v.x+v.z)*v.y);
      }
      float wash(vec3 v,float width) {
        float e=max(0.,1.-dot(v,v)/(width*width));
        return e*e;
      }
      void main(){
        vec3 q=p+vec3(0.,-.12,48.);
        vec2 a=vec2(q.z*n.x-q.x*n.z,q.y);
        float dust=texture2D(grain,a*.198).b*24.;
        float chip=texture2D(grain,a*.543).g*42.;
        float soot=texture2D(grain,a*vec2(.329,.093)).b*24.;
        vec2 u=a/vec2(.34,.151);
        vec2 fw=fwidth(u);
        u+=.045*vec2(soot-1.,chip-1.);
        u.x+=mod(floor(u.y),2.)*.5;
        float r=tile(floor(u));
        vec2 edge=abs(fract(u)-.5);
        vec2 joint=smoothstep(vec2(.466,.427)-fw*.39,vec2(.491,.483)+fw*.44,edge);
        float close=1.-smoothstep(.026,.414,max(fw.x,fw.y));
        float lip=max(joint.x,joint.y);
        float upper=smoothstep(.885,.934,fract(u.y))*(1.-lip);
        vec3 paint=colour*(.46+r*.756)*(.16+.369*dust+.271*soot+.233*chip);
        paint=mix(paint,vec3(.020,.021,.039)*(.89+.12*chip),lip*close);
        paint+=vec3(.019,.015,.016)*upper*close;
        float height=smoothstep(.16,1.,q.y)*(1.-smoothstep(5.1,6.57,q.y));
        float side=smoothstep(6.4,12.78,abs(q.z));
        vec3 light=vec3(.214,.247,.481)+side*vec3(.141,.191,.325);
        light+=vec3(2.84,.136,.067)*wash(q-vec3(-6.75,2.62,-.6),4.83);
        light+=vec3(1.68,.646,.216)*wash(q-vec3(6.4,2.7,.3),4.91);
        light+=vec3(2.86,1.285,.597)*wash(q-vec3(.5,3.16,9.7),5.194);
        light+=vec3(1.592,1.313,1.762)*wash(q-vec3(-3.35,3.3,-9.),5.042);
        light+=vec3(1.862,.407,.087)*wash(q-vec3(1.83,2.7,-5.42),3.196);
        light+=vec3(.378,.525,1.18)*wash(q-vec3(-1.,5.4,1.173),6.);
        light+=vec3(.82,.494,.313)*wash(q-vec3(-4.37,2.6,5.8),3.441);
        // Leaks under the steam grilles and the red return of the blade.
        vec2 gate=q.z>0.?vec2(q.x-.5,q.z):vec2(-q.x-3.35,-q.z);
        // Reflected colour from the vault, brass pilaster tubes and two
        // poster hoods. The shaped pool falls away below the artwork.
        float cove=wash(vec3(abs(gate.x)-2.34,(q.y-2.987)*.689,
                        abs(gate.y-9.6185)-2.903),1.697);
        float board=wash(vec3(abs(gate.x)-2.29,(q.y-2.463)*.766,
                         gate.y-(gate.x<0.?11.4565:10.2345)),1.811);
        light+=cove*(q.z>0.?vec3(4.625,.914,.214):vec3(.649,2.514,4.513));
        light+=board*vec3(3.425,1.641,.573);
        float bay=gate.x<0.?11.446:10.321;
        float furnace=wash(vec3((gate.y-bay)*.73,q.y-.516,abs(gate.x)-2.55),1.156);
        float garland=wash(q-vec3(-2.604,4.622,13.),2.814);
        light+=vec3(2.674,.63,.069)*furnace+vec3(2.971,.093,.022)*garland;
        float leak=clamp(soot*.67+chip*.37-.86,0.,1.);
        paint*=light*(.236+.802*height)*(1.-.293*leak);
        // Scanned plaster grain over fired clay. The wet line follows the
        // coursing and rises through gaps in the mortar under each downpipe.
        vec4 clay=texture2D(relief,a*.433);
        vec2 tangent=(clay.rg-.502)*.91;
        tangent+=sign(fract(u)-.5)*smoothstep(vec2(.404,.348),vec2(.48,.46),edge)
                 *(.49*close*(1.-lip));
        vec3 reliefN=normalize(n+vec3(-n.z*tangent.x,tangent.y,n.x*tangent.x));
        float streak=texture2D(grain,a*vec2(1.92,.074)).g*39.;
        float damp=1.-smoothstep(.16,1.05,q.y-.49*soot-.14*streak-.12*lip);
        damp=max(damp,.77*smoothstep(.94,1.34,streak));
        vec3 viewDir=normalize(cameraPosition-p);
        float rim=1.-clamp(dot(reliefN,viewDir),0.,1.);
        paint*=clamp(1.+(clay.b-.5)*1.38,.58,1.51)*(1.-.24*damp);
        vec3 beam=reflect(-viewDir,reliefN);
        vec3 source=q.z>6.24?vec3(.5,3.6,10.):
          q.z< -6.24?vec3(-3.35,3.6,-9.):vec3(sign(q.x)*4.75,3.71,-.6);
        float gleam=max(dot(beam,normalize(source-q)),.0);
        float wax=pow(gleam,18.+38.*(1.-clay.a));
        paint+=light*(.04+.136*damp)*wax*(1.-.89*lip*close);
        paint+=vec3(.025,.039,.074)*rim*rim*(.52+.81*damp);
        gl_FragColor=vec4(haze(paint,p,0.),1.);
        #include <colorspace_fragment>
      }`
  })
  // A translucent course leaves the existing planar street reflection
  // visible through the chipped edges and the areas that still hold rain.
  const flag=new THREE.ShaderMaterial({
    name:'Brindle Lane • spalled slate',transparent:true,depthWrite:false,
    toneMapped:false,uniforms:{grain:{value:surface}},
    vertexShader:`
      varying vec2 paving;
      void main(){
        paving=position.xz+vec2(0.,48.);
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 paving;
      uniform sampler2D grain;
      float roll(vec2 q){
        vec3 r=fract(vec3(q.xyx)*vec3(.2388,.1288,.4431));
        r+=dot(r,r.yxz+13.37);
        return fract((r.z+r.x)*r.y);
      }
      float pool(float x,float z,vec2 spread){
        vec2 a=(paving-vec2(x,z))*spread;
        return 1./(1.+dot(a,a));
      }
      // A row of eleven narrow cast shadows widens along each light shaft.
      // The same irregular slate which roughens the wet sheen breaks the edges.
      float grille(float u,float v,float width,float reach,float rough) {
        float t=clamp(v/reach,0.,1.);
        float s=(u-.193*v+rough*(.012+.018*t))/(width*(1.+.57*t));
        float f=s*11.+.5;
        float blur=clamp(.037+.111*t+fwidth(f)*.48,.029,.22);
        float bars=smoothstep(.153-blur,.262+blur,abs(fract(f)-.5));
        float shade=(1.-smoothstep(.415,.511,abs(s)))*smoothstep(-.022,.041,v);
        return shade*(.119+.881*bars)*(1.-t)*(1.-.509*t);
      }
      // The wet reflection buffer omits most of the ceiling when the street
      // camera is inside the entrance. Intersect the reflected view vector
      // with the three rib planes and measure distance from their elliptical
      // soffits. Widen the caustic with roughness and projected footprint.
      float rib(vec3 ray,vec2 gate,float z,float radius,float rough){
        float dist=(z-gate.y)*sign(ray.z)/max(abs(ray.z),.0001);
        vec2 p=vec2(gate.x,0.)+ray.xy*dist-vec2(0.,3.138);
        vec2 n=p/vec2(radius-.159,1.344);
        float arc=length(n)-1.;
        float width=.021+.013*max(0.,dist)+rough;
        float crown=1./(1.+arc*arc/(width*width));
        float pick=smoothstep(.06,.34,n.y)*(1.-smoothstep(11.,20.,dist));
        return (dist>0.?pick:0.)*crown*crown;
      }
      vec3 sheen(vec2 gate,float radius,vec2 grain,float rough){
        float s=sign(paving.y);
        vec3 view=vec3((paving.x-cameraPosition.x)*s,cameraPosition.y-.128,
                      (paving.y-48.-cameraPosition.z)*s);
        vec3 r=normalize(view);
        r.xy+=grain*vec2(.049,.118);
        float bands=rib(r,gate,6.7755,radius,rough)+rib(r,gate,9.7455,radius,rough)+rib(r,gate,12.4605,radius,rough);
        vec3 color=s>0.?vec3(.939,.174,.028):vec3(.195,.439,.717);
        float lamp=clamp(dot(normalize(vec3(-gate.x,3.789,10.1995-gate.y)),normalize(r)),0.,1.);
        float base=pow(lamp,58.);
        return color*bands+vec3(1.,.526,.177)*base*(.376+base*base);
      }
      void main(){
        vec2 p=paving;
        float stone=texture2D(grain,p*.216).r*64.;
        float chips=texture2D(grain,p*.652).b*24.;
        float dust=texture2D(grain,p*vec2(.716,.317)).g*42.;
        float puddle=smoothstep(.93,1.283,stone*.718+dust*.274);
        vec2 meters=p*vec2(1.168,1.876);
        vec2 soft=clamp(fwidth(meters),vec2(.001),vec2(.38));
        float fine=1.-smoothstep(.127,.48,soft.y);
        meters+=.058*(vec2(chips,stone)-1.);
        meters.x+=.5*mod(floor(meters.y),2.);
        vec2 q=fract(meters);
        float r=roll(floor(meters));
        vec2 d=abs(q-.5);
        vec2 m=smoothstep(vec2(.479,.469)-soft*.48,vec2(.491,.488)+soft*.42,d);
        float fracture=abs(q.x-.19-.497*r+.052*sin(q.y*8.+r*71.)+.234*(stone-1.)+.15*q.y);
        float split=smoothstep(.68,.93,r)*(1.-smoothstep(.003,.013+soft.x,fracture));
        float edge=max(max(m.x,m.y),split)*fine;
        float lip=smoothstep(.921,.953+soft.y,q.y)*(1.-edge)*fine;
        float warm=pool(.58,9.8,vec2(.57,.413))+pool(-3.424,-8.89,vec2(.571,.391));
        float red=pool(-5.623,-.613,vec2(.41,.368));
        float blue=pool(-1.236,1.8,vec2(.34,.48));
        float cold=pool(1.846,-4.883,vec2(.532,.67));
        float food=pool(6.73,.4,vec2(.651,.641));
        vec3 light=warm*vec3(.112,.057,.018)+red*vec3(.128,.0091,.0132);
        light+=blue*vec3(.0097,.027,.063)+cold*vec3(.042,.024,.017)+food*vec3(.094,.044,.011);
        vec3 body=vec3(.009,.010,.017)+light;
        body*=clamp(.25+.34*stone+.212*dust+.23*chips,.53,1.54);
        body*=.64+r*.527;
        body*=1.-.792*edge;
        body+=vec3(.013,.012,.018)*lip;
        vec2 gate=p.y>0.?vec2(p.x-.5,p.y):vec2(-p.x-3.35,-p.y);
        float rGate=p.y>0.?2.657:2.441;
        float rough=stone-.91;
        float amber=pool(1.417,.932,vec2(.681,.789));
        float crown=1.-smoothstep(2.63,3.37,abs(gate.x));
        float zone=smoothstep(5.513,7.017,gate.y)*crown;
        float frame=pool(1.417,3.256,vec2(.42,.33));
        vec3 spill=p.y>0.?vec3(.214,.041,.012):vec3(.019,.091,.146);
        float wall=1.-smoothstep(.12,1.557,rGate-abs(gate.x));
        float door=1.-smoothstep(.213,1.726,abs(gate.y-12.457));
        body+=amber*vec3(.174,.068,.019)+frame*vec3(.008,.025,.06);
        body+=zone*(wall*.667+.268*door)*spill;
        vec2 tilt=vec2(stone-dust,chips-1.)+vec2(r-.5,.2-r*.4)*.689;
        vec3 glint=sheen(gate,rGate,tilt,.117*(1.-puddle));
        body+=glint*zone*(.159+.627*puddle)*(1.-.585*edge);
        body+=vec3(.079,.034,.012)*lip*(warm+.612*amber);
        float shafts=grille(gate.y-11.446,gate.x+rGate-.281,1.234,2.413,rough);
        shafts+=grille(gate.y-10.321,rGate-gate.x-.281,1.234,2.413,rough);
        shafts+=.926*grille(abs(p.x-1.68)-.766,p.y+5.853,1.246,2.396,rough);
        shafts+=.78*grille(p.x-1.417,p.y-.34,1.834,1.961,rough);
        body+=vec3(.763,.28,.033)*shafts*(1.-.72*edge)*(.537+.357*dust);
        body*=1.-.36*smoothstep(5.284,6.2,abs(p.y))*(1.-smoothstep(6.237,7.3,abs(p.y)));
        float damp=clamp(.663+.247*edge-.237*puddle-.072*r,.261,.969);
        gl_FragColor=vec4(body,damp);
        #include <colorspace_fragment>
      }`
  })
  return {...ctx.materials,print,brick,metal,flag}
}

// One moving plume per physical grate and a smaller one over the urn.
// Form the billows in eye space so a turn around a vent never exposes
// an edge. Phase is derived from the city clock and survives a pause.
export function steam(ctx,root,grates){
  const geometry=new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  geometry.setIndex([0,1,2,0,2,3])
  const taps=[],tones=[],rand=random(704)
  for(const [i,[x,z]] of [...grates,[6.73,-1.153]].entries()){
    const tea=i===grates.length
    for(let k=0;k<10;k++){
      taps.push(x,tea?2.052:.183,z-48,k*.1+rand()*.022)
      const tint=tea?[.347,.168,.089]:i===0?[.354,.147,.122]:[.221,.191,.216]
      tones.push(...tint,(tea?.291:.984)*(.82+.321*rand()))
    }
  }
  geometry.setAttribute('tap',new THREE.InstancedBufferAttribute(new Float32Array(taps),4))
  geometry.setAttribute('tint',new THREE.InstancedBufferAttribute(new Float32Array(tones),4))
  geometry.instanceCount=taps.length/4
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.73,-48),13.185)
  const time={value:0}
  const paint=new THREE.ShaderMaterial({
    name:'Warm air from the laundry',transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,toneMapped:false,
    uniforms:{time,surface:{value:ctx.materials.slate.map}},
    vertexShader:`
      attribute vec4 tap,tint;
      uniform float time;
      varying vec2 uvw,seed;
      varying vec4 glow;
      void main(){
        float age=fract(time*(.213+abs(tap.x)*.014)+tap.w);
        float travel=tint.w*age;
        vec3 p=tap.xyz;
        float air=1.963*age+time*.563+4.823*tap.w;
        p.x+=travel*(.583+.381*sin(air*2.483));
        p.z+=travel*.264*cos(air*3.41);
        p.y+=1.946*travel;
        float dist=distance(cameraPosition,p);
        float alpha=smoothstep(0.,.134,age)*(1.-smoothstep(.37,1.,age));
        alpha*=smoothstep(.134,1.11,dist)*(1.-smoothstep(16.,27.,dist));
        glow=vec4(tint.rgb,alpha*(.106+.037*sin(1.31*time+tap.x)));
        uvw=position.xy;
        seed=vec2(tap.x*.424+time*.019,tap.w-.177*age);
        vec4 view=viewMatrix*vec4(p,1.);
        view.xy+=position.xy*vec2(.771,.821)*(.392+age*.891)*tint.w;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 uvw,seed;
      varying vec4 glow;
      uniform sampler2D surface;
      void main(){
        float edge=max(0.,1.-dot(uvw,uvw));
        float cloud=texture2D(surface,seed+.117*uvw).b;
        float roll=texture2D(surface,seed*.619+uvw*.233+cloud*.639).g;
        float fog=smoothstep(.163,.711,cloud*6.38+roll*6.77);
        gl_FragColor=vec4(glow.rgb,glow.w*edge*edge*fog);
        #include <colorspace_fragment>
      }`
  })
  const vapour=new THREE.Mesh(geometry,paint)
  vapour.name='Brindle Lane • laundry steam'
  root.add(vapour)
  ctx.reflectionLimits.push({mesh:vapour})
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position
    vapour.visible=p.y<8&&Math.abs(p.x)<11&&Math.abs(p.z+48)<26
    if(vapour.visible)time.value=t
  })
}
