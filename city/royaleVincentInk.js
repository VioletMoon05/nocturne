import * as THREE from 'three'
import { random, TAU } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { workshop, overglaze } from './royaleWorkshop.js'

// Vincent's grooming advertisements were printed as a pair. The colour
// separations of the left-hand portrait recur on the hair tonic label.
function tradeCards(){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const paper=document.createElement('canvas')
  paper.width=1024;paper.height=1216
  const g=paper.getContext('2d'),rnd=random(156954)
  const blue='#0e1728',prussian='#123341',jade='#34837e',mint='#96c1a8',cream='#ffebb7'
  const rose='#9b2529',red='#d0452d',gold='#e7a658',skin='#d78f58'
  const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const draw=(c,path,w=0)=>{
    const p=new Path2D(path)
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
    else{g.fillStyle=c;g.fill(p)}
  }
  const circle=(c,x,y,r,w=0)=>{
    g.beginPath();g.arc(x,y,r,0,TAU)
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  const type=(text,x,y,w,h,c,font='bold 96px Georgia')=>{
    g.save()
    g.font=font
    const m=g.measureText(text)
    g.translate(x-w*.5,y)
    g.scale(w/m.width,h/(m.actualBoundingBoxAscent||64))
    g.fillStyle=c;g.fillText(text,0,0);g.restore()
  }
  box(blue,0,0,1024,paper.height)
  for(let j=0;j<2;j++){
    const a=j*512
    box(cream,a+6,6,500,628)
    box(j?prussian:rose,a+15,15,482,610)
    circle(j?jade:red,a+252,239,208)
    circle(gold,a+252,239,204,3)
    for(let i=0;i<9;i++)box(j?mint:gold,a+64+i*12,112+i*43,379-i*24,2)
  }
  // The well-coiffed customer, in vermilion, ivory and midnight.
  draw(skin,'M140 427L161 314L170 130L305 90L360 152L354 207L386 260L358 264L344 321Q331 352 281 338L265 425Z')
  draw(cream,'M177 256Q240 212 221 126L317 116L357 153L352 206L386 258L356 255L337 279L308 272L279 285L274 233L229 196L230 278L211 265L191 223L173 240Z')
  draw(blue,'M107 97Q167 46 245 71Q350 35 382 94Q400 145 343 155Q329 117 268 143L214 197L202 230Q176 199 158 228Q144 252 185 285L161 306Q111 263 120 192Q122 126 107 97Z')
  for(let i=0;i<5;i++){
    g.save();g.translate(i*9,i*9)
    draw(jade,'M141 117Q204 82 268 94Q330 98 346 87',3);g.restore()
  }
  draw(prussian,'M287 199Q324 186 347 202L335 206L309 201Z')
  draw(blue,'M311 212L344 214L331 222Z')
  draw(blue,'M259 269Q294 284 314 269Q345 262 359 281L374 280Q364 297 348 286Q322 277 309 287Q266 301 259 269Z')
  draw(rose,'M315 297L352 294L335 302Z')
  draw(blue,'M45 479L108 373L152 342L260 396L335 367L409 472Z')
  draw(cream,'M114 361L152 329L299 387L316 367L328 391L282 443L193 412Z')
  draw(prussian,'M269 392L226 369L230 421L275 405L307 425L302 371Z')
  box(blue,16,453,480,169)
  type('VINCENT',256,535,424,68,cream)
  type('T H E   N I G H T   B A R B E R',256,584,336,22,gold,'bold 96px Arial')
  for(const s of [46,461])box(rose,s,560,6,29)
  // A fluted, stoppered bottle among the leaves of a bay tree.
  g.save();g.translate(512,0)
  for(const s of [-1,1]){
    g.save();g.translate(253,441);g.scale(s,1)
    draw(gold,'M82 0Q201 -137 119 -279',6)
    for(let i=0;i<5;i++){
      g.save();g.translate(126+Math.sin(i*.7)*21,-i*52-36)
      draw(mint,'M0 0Q5 -61 65 -85Q62 -32 0 0Z')
      draw(blue,'M0 0L55 -74',2)
      g.restore()
    }
    g.restore()
  }
  draw(gold,'M138 441V212Q144 174 207 165V109H303V166Q374 184 370 213V441Z')
  draw(blue,'M148 434V217Q151 185 217 173V116H294V174Q363 188 361 217V434Z')
  box(rose,191,74,131,64);box(gold,182,89,148,26)
  box(cream,150,252,210,141)
  type('BAY RUM',255,331,194,29,rose)
  type('V I N C E N T',255,366,149,17,prussian,'bold 96px Arial')
  circle(red,255,270,32);circle(cream,255,270,22,3)
  draw(cream,'M238 267L259 253L252 268L271 264L249 286L256 271Z')
  box(cream,160,201,6,222);box(cream,220,87,11,51)
  box(blue,15,454,480,169)
  type('BAY RUM',256,536,425,66,cream)
  type('S H A V I N G    L O T I O N',256,585,329,19,gold,'bold 96px Arial')
  g.restore()
  const legends=['H O T   T O W E L S','F I N E   T O N I C S','W H I T E   R O S E','P O M A D E','B A R B E R','O P E N   L A T E']
  legends.forEach((t,i)=>{
    const x=(i%2)*512,y=640+128*(i>>1)
    box(gold,x+6,y+6,500,116)
    box(i%2?prussian:rose,x+9,y+9,494,110)
    box(blue,x+17,y+17,478,94)
    type(t,x+256,y+86,i>3?353:412,44,cream)
    for(const a of [x+30,x+482])circle(gold,a,y+64,5)
  })
  // Narrow paper labels for the six different preparations. Preserve a
  // broad band of ink so the glass bottles read through the glazing.
  const tonics=['TONIC','BAY RUM','POMADE','ROSE','LILAC','CITRUS']
  tonics.forEach((name,i)=>{
    g.save()
    g.translate(2+170*i,1024)
    const col=[prussian,rose,blue][i%3]
    box(gold,2,2,166,188)
    box(cream,5,6,160,180)
    box(col,12,13,146,168)
    draw(gold,'M20 20H150V172H20Z',2)
    circle(cream,85,60,29)
    circle(col,85,60,24)
    type('V',85,74,31,29,gold)
    type(name,85,124,113,24,cream)
    type('N º   '+(i+1),85,153,47,13,gold)
    g.restore()
  })
  for(let i=0;i<19104;i++)box(i%2?'#24102024':'#fff8bd25',1024*rnd(),paper.height*rnd(),.44+rnd()*1.62,.37+rnd()*.766)
  const map=new THREE.CanvasTexture(paper)
  map.name='Vincent • press proofs and window legends'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  map.userData.streetPrint=true
  return map
}

export function barberInk(ctx){
  const clock={value:0}
  if(typeof matchMedia==='undefined'||!matchMedia('(prefers-reduced-motion: reduce)').matches)
    ctx.updates.push((dt,t)=>{clock.value=t%1000})
  return new THREE.ShaderMaterial({
    name:'Vincent • revolving enamel and gilt letters',toneMapped:false,vertexColors:true,
    uniforms:{clock,press:{value:tradeCards()},...workshop(ctx)},
    vertexShader:`
      varying vec3 world, N, col;
      varying vec2 card;
      void main(){
        world=position;
        col=color;
        N=normal;
        card=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      ${HAZE_GLSL}
      ${overglaze}
      uniform sampler2D press;
      uniform float clock;
      varying vec3 world,N,col;
      varying vec2 card;
      void main(){
        vec3 c=texture2D(press,card).rgb*col;
        vec3 v=normalize(cameraPosition-world);
        vec3 n=normalize(N);
        float luster;
        vec3 patina=chasing(n,world,vec2(world.x-.57*world.z,world.y)*1.46,.76,luster);
        vec3 ray=reflect(-v,n);
        if(card.y>1.5){
          float a=card.x-(card.y-2.)*3.5-.41*clock;
          float f=cos(6.2831853*a);
          float edge=clamp(.103+fwidth(f)*.5,.103,.81);
          vec3 stripe=f>0.?vec3(1.81,.071,.049):vec3(.043,.278,.543);
          c=mix(vec3(1.73,1.386,.86),stripe,smoothstep(.69-edge,.69+edge,abs(f)));
          float s=sin(card.x*6.2831853);
          float l=pow(max(0.,cos(card.x*12.56637-.85)),17.);
          c*=mix(vec3(1.),patina,.615)*(.669+.211*s);
          c+=vec3(.411,.46,.558)*l*luster;
          c+=vec3(.571,.513,.399)*pow(max(0.,cos(ray.x*4.33+ray.y*1.736)),11.)*luster;
        }else{
          float sheen=pow(max(0.,cos(3.614*ray.x+ray.y)),16.);
          c*=mix(vec3(1.),patina,.266);
          c+=vec3(.044,.041,.061)*sheen*luster;
        }
        gl_FragColor=vec4(haze(c,world,.74),1.);
        #include <colorspace_fragment>
      }`
  })
}

export function card(d,id,x,y,z,w,h,col=0xffffff){
  const a=id<2?id*512:(id%2)*512,b=id<2?0:640+128*((id-2)>>1)
  const l=(a+3)/1024,r=(a+509)/1024,top=1-(b+3)/1216,bot=1-(b+(id<2?637:125))/1216
  d.panel(x,y,z,w,h,col,'barberInk',[[l,bot],[r,bot],[r,top],[l,top]])
}