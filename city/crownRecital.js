import { TAU, HALF, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { wheel } from './movement.js'
import { side, coal, brass, copper, gold, ivory, ice, jade, bend, cable, circuit, leaf } from './crownWire.js'

const red=0xff4632,quartet=0x822039,blue=0x497bad
const route=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))
const sweep=(n,a,b,c,d)=>route(n,t=>a.map((x,j)=>
  (1-t)**3*x+3*t*(1-t)**2*b[j]+3*t*t*(1-t)*c[j]+t**3*d[j]))

// The lines themselves curve; the note heads and stems attach at the
// local tangent of a staff rather than on an independent rectangular sign.
function music(d,x,y,z,w,accent,coda=false){
  const pitch=.376
  const wave=u=>coda?.58*cos(u*TAU+.17)+.147*cos(u*TAU*2-1.1):.653*sin(u*TAU-.22)+.161*cos(u*TAU*2+.91)
  const p=(u,step,k)=>[x+u*w,y+step*pitch+wave(u),z+k]
  for(let j=-2;j<=2;j++){
    const path=route(38,u=>p(u,j,0))
    bend(d,path,.064,coal,'metal',6)
    bend(d,path.map(([x,y,z])=>[x,y,z+.059]),.027,j===0?gold:0xc5785d,'diffuser',5)
  }
  for(let j=0;j<=4;j++){
    const u=j*.25
    const a=p(u,-2.693,-.144),b=p(u,2.496,-.144)
    d.rod(a,b,.057,brass,'metal',5)
    for(const v of [a,b]){
      d.rod(v,[v[0],v[1],-.11],.082,copper,'metal',6)
      d.ball(...v,.118,.118,.117,gold,'diffuser',6)
    }
  }
  // Three pairs of eighth notes at Shellac. Starlight answers from a
  // different line with a rising triplet and a final sustained note.
  const notes=coda?[[.117,-1,1],[.213,0,1],[.322,1,1],[.512,.5,-1],[.664,-1.5,1],[.746,-.5,1],[.924,1,-1]]
    :[[.182,1.5,-1],[.266,2,-1],[.438,-.5,1],[.529,-2,1],[.696,-1,1],[.782,0,1],[.91,1,-1]]
  for(const [i,[t,k,sign]] of notes.entries()){
    const a=p(t,k,.202),b=[a[0]+.269*sign,a[1]+.072*sign,a[2]]
    const stem=[b[0],b[1]+sign*1.183,b[2]]
    const note=route(14,u=>[a[0]+.341*cos(u*TAU),a[1]+.091*cos(u*TAU)+.239*sin(u*TAU),a[2]+.031])
    d.face(note.slice(0,-1),quartet,'enamel')
    d.rod(b,stem,.065,brass,'metal',6)
    if(i===0||i===(coda?1:2)||i===4){
      const [q,v]=notes[i+1]
      const end=p(q,v,.218)
      end[0]+=.269*sign;end[1]+=1.255*sign
      d.rod(stem,end,.073,brass,'metal',6)
      d.rod([stem[0],stem[1],stem[2]+.062],[end[0],end[1],end[2]+.062],.038,accent,'diffuser',5)
    }
    circuit(d,'jazz',i,()=>bend(d,note,.061,accent,'lamp',5))
  }
}

// Turned brass gramophone. A narrow gooseneck turns into the wide,
// scalloped mouth of the horn. Each petal has a separate light return.
function horn(d) {
  const path=[
    [-1.594,-1.437,.015,.163],[-1.926,-1.299,.024,.181],[-2.223,-.953,.027,.189],
    [-2.263,-.593,.032,.204],[-2.086,-.223,.046,.221],[-1.651,-.02,.074,.259],
    [-1.088,.035,.111,.361],[-.671,.11,.171,.537],[-.329,.183,.231,.805],
    [.067,.268,.279,1.274],[.319,.314,.318,1.613],[.563,.341,.387,1.918]
  ]
  const N=36,tip=path.length-1
  const vertex=(j,k,r=0)=>{
    const [x,y,z,w]=path[j]
    const a=path[Math.max(0,j-1)],b=path[Math.min(tip,j+1)]
    const u=b[0]-a[0],v=b[1]-a[1],h=Math.hypot(u,v)
    const t=TAU*k/N,turn=j<6?0:(j-5)*.126
    const lip=(k%3===1||k%3===2)&&(j===tip||j===tip-1)
    const radial=w+r+(lip?.097:0)
    const dx=-sin(t)*v/h*cos(turn)-cos(t)*sin(turn)
    const dy=sin(t)*u/h
    const dz=-sin(t)*v/h*sin(turn)+cos(t)*cos(turn)
    return [x+dx*radial+(lip?.128:0),y+dy*radial,z+dz*radial]
  }
  for(let j=1;j<=tip;j++){
    for(let k=0;k<N;k++){
      const a=vertex(j-1,k),b=vertex(j-1,k+1),p=vertex(j,k),q=vertex(j,k+1)
      const colour=k%3===0?0x8b472d:k%3===1?0xd88f4a:0xae6036
      patch(d,[a,b,q,p],[copper,colour,gold,colour],'metal')
      if(j>=7){
        const inside=[vertex(j-1,k,-.034),vertex(j,k,-.034),vertex(j,k+1,-.034),vertex(j-1,k+1,-.034)]
        const warm=i=>tint(k%3===0?0x754029:0xffb661,.075+.831*((i-6)/5)**2)
        patch(d,inside,[warm(j-1),warm(j),warm(j),warm(j-1)],'diffuser')
      }
      if(j===tip)d.rod(p,q,.066,gold,'diffuser',6)
      if(k%3===0)d.rod(a,p,.033,j<6?brass:ivory,j<6?'metal':'diffuser',6)
    }
  }
  // A lacquer cabinet, platter and angled pick-up arm sit on the
  // counter shelf. The horn is supported through the back.
  d.block(-.627,-2.119,-.108,3.469,.479,1.609,0x64202c,'enamel',.133)
  for(const y of [-2.159,-1.679]){
    d.block(-.627,y,-.116,3.572,.069,1.673,brass,'metal',.159)
    d.panel(-.627,y+.039,.726,3.22,.029,gold,'diffuser')
  }
  d.column(-.105,-1.61,-.036,.741,.079,coal,'metal',.749,22)
  d.column(-.105,-1.523,-.036,.262,.037,red,'diffuser',.273,14)
  d.column(-1.531,-1.648,0,.213,.303,brass,'metal',.172,9)
  d.chain([[-1.493,-1.466,.023],[-.913,-1.312,.238],[-.498,-1.476,.317]],.058,gold,'metal',6)
  d.chain([[.666,-1.969,.058],[1.262,-1.419,.187],[.963,-.691,.255]],.071,brass,'metal',6)
  for(const x of [-1.902,.411]){
    d.rod([x,-2.073,.464],[x,-2.945,-2.155],.076,brass,'metal',6)
    d.block(x,-2.23,-.792,.214,.146,2.646,copper,'metal',.019)
  }
}

export function shellac(d){
  music(d,-9.896,8.873,.889,14.314,0xff7771)
  // Long-playing jazz takes the form of a single blown-glass treble clef.
  const A=[-.427,-2.004,.496]
  const line=[A]
  for(const [p,q,t]of [
    [[-.66,-2.384,.494],[.616,-2.527,.482],[.051,-.777,.5]],
    [[-.248,.271,.453],[-.862,2.142,.482],[.151,2.638,.471]],
    [[1.431,1.067,.472],[-1.321,.573,.492],[-1.145,-.856,.494]],
    [[-.958,-2.169,.51],[1.334,-1.508,.559],[.951,-.503,.547]],
    [[.749,.371,.526],[-.643,-.028,.531],[-.384,-.797,.542]]
  ])line.push(...sweep(9,line.at(-1),p,q,t).slice(1))
  d.at(7.783,9.009,.724,0,()=>{
    wheel(d,0,0,.061,2.777,1.08,coal,'enamel',36)
    cable(d,0,0,.147,2.632,2.632,0,TAU,.063,gold,'diffuser',36)
    for(const s of side){
      d.rod([s*1.529,-2.682,-.437],[s*1.529,2.616,-.423],.127,brass,'metal',7)
      for(const t of side)d.rod([s*1.518,t*1.773,-.285],[s*1.518,t*1.773,-1.275],.119,copper,'metal',7)
    }
    bend(d,line.map(([x,y,z])=>[x,y,z-.092]),.137,copper,'metal',7)
    bend(d,line,.093,tint(red,1.581))
    d.ball(...A,.219,.252,.145,0xff836a,'diffuser',9)
  })
}

export function starlight(d){
  d.at(-4.514,8.797,2.097,0,()=>horn(d))
  music(d,-2.287,8.773,.934,12.309,0x8bdbfd,true)
  // The curved cabinet of the gramophone is anchored to the existing
  // canopy. Behind it a burst of starlight is legible in the horn's shadow.
  for(let i=0;i<28;i++){
    const a=i*TAU/28
    const h=3.189+.416*cos(a*4)
    const p=(r,l,z)=>[-4.955+r*sin(a)+l*cos(a),9.252+r*cos(a)-l*sin(a),z]
    const m=p(1.713,0,.532),b=p(h,0,.711)
    leaf(d,[m,p(2.229,-.243,.391),b],blue,'diffuser',[.36,.84,1.42])
    leaf(d,[m,b,p(2.229,.221,.388)],jade,'enamel')
    d.rod(m,b,.026,ice,'diffuser',5)
  }
  cable(d,-4.955,9.252,.432,2.278,2.278,0,TAU,.068,brass,'metal',36)
}

// The long curve is both a comet trail and a shortwave tuning dial.
// Small lamps run through the wavelength marks towards the crystal.
export function comet(d){
  const path=(t,r,z=0)=>[-10.902+t*16.338,6.732+1.792*t+2.374*sin(t*2.987)+r*(.492+.604*t),
    .661+1.289*t+.363*sin(6.275*t)+z]
  for(let j=-2;j<=2;j++){
    const p=u=>path(u,j*.581,j*.063)
    const sweep=route(28,t=>p((j+2)*.019+(1-(j+2)*.019)*t))
    const c=j%2===0?ice:j<0?gold:0x4f9ac2
    bend(d,sweep,.109,j%2===0?jade:coal,'enamel')
    bend(d,sweep.map(([x,y,z])=>[x,y+.027,z+.109]),.033,c)
    for(let i=0;i<26;i++){
      const u=.082+i*.033,p0=p(u),x=p0[0],y=p0[1],z=p0[2]
      if(!j){
        const arm=i%5===0?.47:i%2?.106:.17
        d.rod([x,y+.109,z+.022],[x,y+.114+arm,z+.069],.022,brass,'metal',5)
        circuit(d,'wave',i*.392,()=>d.ball(x,y,z+.159,.074,.074,.057,ivory,'lamp',5))
      }
      if(i%6===0)d.rod([x,y,z],[x,y,-.147],.068,copper,'metal',5)
    }
  }
  const glint=(x,y,z,r,n,phase)=>{
    const p=(j,k,h)=>[x+r*k*sin(j*TAU/n+phase),y+r*k*cos(j*TAU/n+phase),z+r*h]
    const a=p(0,0,.563)
    for(let j=0;j<n;j++){
      const t=p(j,j%2?.694:1,.041)
      const v=p(j+.5,.238,.09),u=p(j-.5,.238,.09)
      leaf(d,[t,a,v],j%2?0x498896:0xc17d39,'diffuser',[1.081,1.114,.389])
      leaf(d,[t,a,u],j%2?ice:ivory,'diffuser',[.913,1.447,.462])
      d.rod(t,a,r*.014,brass,'metal',6)
      if(r>1){
        const q=p(j,j%2?.694:1,-.01)
        for(const b of [u,v]){
          const k=[b[0],b[1],z-r*.01]
          d.face([t,b,k,q],brass,'metal')
        }
        d.rod(q,[q[0],q[1],-.122],.069,copper,'metal',6)
        circuit(d,'heat',j*.731,()=>d.ball(...t,.109,.106,.108,j%2?ice:ivory,'lamp',6))
      }
    }
  }
  const x=5.826,y=9.031,z=2.179
  for(const [k,c]of [[2.486,ivory],[2.911,brass],[3.322,ice],[3.73,brass]]){
    const a=1.091+(3.73-k)*.111
    cable(d,x,y,z-k*.342,k,k,-a,a,.126,0x173445,'enamel',28)
    cable(d,x,y,z-k*.342+.124,k,k,-a,a,.051,c,c===brass?'metal':'diffuser',28)
    for(const q of [0,a,-a]){
      const u=x+k*cos(q),v=y+k*sin(q)
      wheel(d,u,v,z-k*.342+.177,.142,z-k*.312+.267,brass,'metal',8)
      wheel(d,u,v,z-k*.342+.19,.084,.032,c,'diffuser',8)
    }
  }
  wheel(d,x,y,z-.023,2.226,.697,coal,'enamel',32)
  for(const [r,col]of [[1.294,jade],[1.513,ice],[2.037,gold]])
    cable(d,x,y,z+.013,r,r,0,TAU,.054,col,r===1.294?'enamel':'diffuser',36)
  glint(x,y,z+.039,3.334,8,.242)
  for(const [a,b,r]of [[-8.76,9.869,.924],[-5.621,7.368,.671],[-2.581,12.297,.584],[.512,8.177,.82],[1.478,12.4,.431]]){
    glint(a,b,1.981,r,8,a*.109)
    d.rod([a,b,2.167],[a,b,-.118],.079,copper,'metal',6)
  }
}

export function daybreak(d){
  // Coral light behind a half-lacquered horizon. A stepped skyline in
  // front of the rising disc doubles as the tuning condenser.
  const y=6.891,centre=-1.447
  for(let i=-11;i<12;i++){
    const a=HALF*i/12,r=(i%2?4.366:4.818)+1.948*Math.abs(sin(a))
    const p=(r,w,z)=>[centre+r*sin(a)+w*cos(a),y+r*cos(a)-w*sin(a),z]
    const v=p(r,0,.642)
    leaf(d,[p(2.088,-.101,.486),p(r-.317,-.321,.436),v,p(2.088,0,.617)],i%2?0xbd3f31:0xf4763c,'diffuser',[.51,1.13,1.36,.789])
    leaf(d,[p(2.088,0,.617),v,p(r-.317,.3,.413),p(2.088,.098,.486)],0x842531,'enamel')
    d.rod(p(2.081,0,.637),v,.029,gold,'diffuser',6)
  }
  const disc=route(24,t=>[centre+2.498*cos(Math.PI*t),y+2.498*sin(Math.PI*t),.761])
  d.face(disc,0x692338,'enamel')
  for(let j=1;j<disc.length;j++){
    const a=disc[j-1],b=disc[j]
    d.face([a,[a[0],a[1],-.074],[b[0],b[1],-.074],b],brass,'metal')
  }
  // Set the lower edge of the solar disc into the sill above the name.
  for(let j=0;j<11;j++){
    const h=j*.213,l=Math.sqrt(2.267**2-h*h),b=h+.142,q=Math.sqrt(Math.max(.04,2.267**2-b*b))
    leaf(d,[[centre-l,y+h,.779],[centre+l,y+h,.779],[centre+q,y+b,.779],[centre-q,y+b,.779]],j<5?red:j<8?0xf7953a:gold,'diffuser')
  }
  for(let j=-12;j<=13;j++){
    const x=centre+j*.481,h=.337+.662*(.5+.5*sin(j*1.982))**2
    const t=(j===2?1.014:j===5?.72:j===-6?.63:.11)+h
    d.block(x,y-.651,.843,.452,t,.554,0x15182f,'metal',.062)
    for(let a=0;a<t*2+.2;a++)d.panel(x,y-.557+.21*a,1.124,.118,.083,a%2?0xb64b2c:gold,'diffuser')
    if(t>1.374){
      d.rod([x,y-.667+t,.846],[x,y-.144+t,.846],.051,brass,'metal',6)
      d.ball(x,y-.144+t,.846,.074,.079,.074,red,'diffuser',6)
    }
  }
  for(let j=0;j<4;j++){
    const w=13.72-j*.615
    d.block(-.582,5.699+.146*j,.738,w,.146,.898,coal,'metal',.069)
    d.panel(-.582,5.766+.146*j,1.192,w-.147,.049,j===3?ivory:gold,'diffuser')
  }
}
