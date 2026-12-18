import {cos,sin,TAU} from './draft.js'
import {paint} from './lapidary.js'

const ink=0x081229, deep=0x101925,steel=0x203549,honey=0xefad63,velvet=0x721824
const pool=0x184855, jade=0x91d3bd, azure=0x3f8bac
const brass=0xa75f39, coffee=0x572e27, gilt=0xe3954d, light=0xffdda4
const sides=[-1,1]

// The two windows look toward dawn and dusk. The original illustrations
// fill hand-cut panes; the arch, tracery and two layers of came are solid.
function lightBox(d,s) {
  const left=1.921,right=5.761,w=right-left
  const low=.887,top=u=>2.39+1.122*u
  const pt=(x,y,z)=>[s*(left+w*x),y,z]
  const O=[.627,2.126]
  const tex=(u,h)=>[(2+u*1020+(s<0?0:1024))/2048,1-(702-(h-low)*267)/2048]
  const list=[[0,low],[1,low],[1,top(1)],[0,top(0)]]
  // The only flat layer sits inside the solid window frame.
  d.face(list.map(([u,v])=>pt(u,v,-.176)),0xfffaed,'ascent',list.map(([u,v])=>tex(u,v)))
  d.face(list.map(([u,v])=>pt(u,v,-.125)),0xbcd1e1,'crystal')
  const c=(a,r,z)=>pt(O[0]+r*sin(a)/w,O[1]+r*cos(a),z)
  const arc=(a,b,r,z,t,color,kind,n=24)=>{
    const curve=Array.from({length:n+1},(_,i)=>c(a+(b-a)*i/n,r,z))
    d.chain(curve,t,color,kind,5)
  }
  for(let i=0;i<32;i++){
    const a=i*TAU/32
    const x=sin(a)/w,y=cos(a)
    const far=Math.min(Math.abs((x>0?1-O[0]:O[0])/(x||.0001)),
      y<0?(low-O[1])/y:7,y>1.122*x?(top(O[0])-O[1])/(y-1.122*x):7)
    if(far<.481)continue
    const z=i%2?-.097:-.061
    d.rod(c(a,.485,z),c(a,far,z),i%4===0?.018:.008,i%2?brass:deep,'brass',5)
    if(i%4===0)d.ball(...c(a,.723,-.043),.037,.037,.024,gilt,'inlay',6)
  }
  arc(0,TAU,.492,-.035,.034,brass,'brass',40)
  arc(0,TAU,.541,-.028,.012,honey,'inlay',36)
  arc(0,TAU,.736,-.024,.021,coffee,'brass',40)
  arc(-3.896,1.7,.8,-.023,.013,gilt,'brass')
  // The bottom well is a dark blue fan of glass around a turned rosette.
  for(let j=0;j<13;j++){
    const a=TAU*(j-6)/32
    const tip=da=>pt(.24+.216*sin(a+da),low+.698*cos(a+da),.028)
    paint(d,[pt(.24,low,.111),tip(-.081),tip(.081)],
      [deep,j%2?brass:pool,j%2?jade:azure],'inlay')
    d.rod(pt(.24,low,.119),tip(0),.014,brass,'brass',5,.007)
  }
  for(const [r,z,color]of [[.237,.124,coffee],[.167,.153,gilt],[.098,.178,light]])
    d.ball(...pt(.24,low,z),r,r,.063,color,color===light?'shade':'brass',11)
  // Layered horizontal ledges catch genuine wet reflections, with a
  // slotted dark vent in the low plinth below the city.
  for(const [h,y,z,b,c,m] of [
    [.12,.185,-.309,.893,ink,'marble'],[.302,.409,-.379,.877,steel,'shell'],
    [.701,.071,-.314,1.01,brass,'brass'],[.778,.029,-.299,1.1,honey,'inlay'],
    [.81,.091,-.291,1.02,deep,'walnut'],[.895,.032,-.313,.973,gilt,'brass']])
    d.block(3.79*s,h,z,3.952+h*.021,y,b,c,m,.026)
  for(let j=0;j<7;j++){
    const x=s*(2.233+.517*j)
    d.block(x,.345,.054,.482,.294,.047,coffee,'brass',.021)
    d.block(x,.361,.079,.451,.261,.018,ink,'shell',.007)
    for(let k=-3;k<=3;k++)d.rod([x-.023+.056*k,.367,.095],[x+.028+.056*k,.616,.104],.013,k%2?brass:steel,'brass',5)
    d.panel(x,.648,.077,.487,.014,gilt,'inlay')
  }
  // Polished stanchions tie the ledge to the raked head; side returns
  // are capped so they stay dimensional in a grazing view.
  for(let j=0;j<=4;j++){
    const u=(j+.032)/4.064,x=s*(left+w*u),h=top(u)
    if(j!==2)d.rod([x,.92,-.158],[x,h,-.158],.029,steel,'brass',5)
    if(j>0&&j<4)continue
    d.block(x,.13,-.251,.242,h-.044,.872,steel,'shell',.054)
    for(const k of sides)d.block(x+.067*k,.331,.186,.037,h-.344,.037,brass,'brass')
    for(const y of [.258,.747,h-.17,h-.074])d.block(x,y,-.23,.271,.054,.929,gilt,'brass',.021)
  }
  for(const [h,z,r,c,m] of [[-.091,-.031,.022,light,'inlay'],[0,-.142,.11,steel,'shell'],[.121,.061,.055,gilt,'brass'],[.181,.024,.037,brass,'brass']])
    d.rod(pt(0,top(0)+h,z),pt(1,top(1)+h,z),r,c,m,8)
  // Alternating, recessed black and ribbed red enamel above the lights.
  for(let i=0;i<15;i++){
    const t=(i+.5)/15,h=top(t)+.064,x=s*(left+w*t)
    d.block(x,h,-.399,.254,4.456-h,.644,i%2?deep:velvet,'shell',.028)
    d.block(x,h+.071,-.083,.075,4.364-h,.112,brass,'brass',.023)
    const l=4.349-h-.12*Math.abs(1-(i%4)*.5)
    d.rod([x,4.401-l,-.015],[x,4.401,.005],.019,i%3?gilt:jade,'inlay',6,.038)
  }
}

// Laminated bent oak over cast ribs, with scalloped enamel spandrels.
// Keep the path and all hand contact positions in the boarding animation.
function portico(d,s) {
  const x=s*1.737
  for(const [w,h,z,t,depth,c,m]of [
    [.496,.119,-1.18,.632,2.86,steel,'marble'],[.53,.165,-1.163,.071,2.922,brass,'brass'],
    [.522,.272,-1.162,.029,2.851,gilt,'inlay'],[.511,.725,-1.187,.074,2.894,coffee,'walnut'],
    [.567,.812,-1.147,.097,2.986,brass,'brass'],[.488,2.729,-1.172,.42,2.77,pool,'shell'],
    [.522,2.712,-1.14,.069,2.885,coffee,'walnut'],[.466,2.823,-1.117,.036,2.92,gilt,'brass'],
    [.521,3.071,-1.18,.245,2.759,steel,'shell']])
      d.block(x,h,z,w,t,depth,c,m,.034)
  for(const z of [.089,-1.187,-2.447]){
    const p=(xoff,y,zoff)=>[x+xoff,y,z+zoff]
    const a=z===.089
    d.block(x,.187,z,.398,3.256,.331,ink,'marble',.087)
    for(const k of sides){
      const q=x+k*.182
      d.column(q,.946,z,.069,1.682,brass,'brass',.062,8)
      for(const y of [1.107,2.49])d.column(q,y,z,.077,.041,gilt,'inlay',.077,8)
    }
    for(const [y,r,w,c]of [[.937,.338,.214,coffee],[1.032,.31,.086,brass],[2.488,.29,.119,brass],[2.622,.332,.088,gilt]]){
      d.column(x,y,z,r*.875,w,c,'brass',r,8,TAU/16)
    }
    // Fluted milk glass. A dark central wick, ferrules and turned ends.
    const dir=a?1:-1
    for(let i=-3;i<=3;i++){
      const u=i*.039,q=z+dir*(.221+.073*cos(i*.414)),h=1.178+.045*Math.abs(i)
      d.rod([x+u,h,q],[x+u,2.472-.018*Math.abs(i),q],.022,i%2?0xe4944e:light,'shade',8,.017)
    }
    for(const k of sides){
      d.chain([p(0,1.026,.297*dir),p(.157*k,1.579,.311*dir),p(.16*k,2.284,.275*dir),p(0,2.568,.289*dir)],.027,brass,'brass')
      d.rod(p(.11*k,2.224,.341*dir),p(0,2.379,.351*dir),.012,coffee,'brass')
    }
    d.ball(x,1.392,z+.33*dir,.066,.081,.035,pool,'inlay',8)
  }
  // Two grille panels look through the return into the side displays.
  for(const a of [-1.826,-.549]){
    const p=(u,h)=>[x,h,a+u]
    d.rod(p(0,.922),p(0,2.722),.031,gilt,'brass')
    for(const t of sides){
      d.chain([p(0,1.016),p(.442*t,1.577),p(0,2.024),p(.397*t,2.417),p(0,2.697)],.024,brass,'brass')
      d.chain([p(.479*t,.912),p(.389*t,1.271),p(.346*t,1.553),p(.409*t,1.805),p(.501*t,2.262)],.017,coffee,'brass')
    }
    d.ball(...p(0,1.57),.028,.143,.143,pool,'shell',9)
    d.ball(...p(0,1.57),.064,.077,.079,jade,'inlay',9)
  }
}

function cornice(d) {
  // A bowed letter board between the two cast curves. The UV path
  // follows the mahogany rather than separate facets of a sign box.
  const n=26
  const curve=(u,h,z=0)=>[5.134*(u-.5),h+.083*cos((u-.5)*Math.PI),.817-.327*(2*u-1)**2+z]
  const profile=[
    [3.396,-.588,ink],[3.396,.002,coffee],[3.454,.046,brass],[3.491,.032,gilt,'inlay'],[3.529,.028,ink],
    [3.559,-.028,steel],[4.353,-.028,steel],[4.381,.019,gilt,'inlay'],[4.425,.033,brass],
    [4.472,.081,ink],[4.521,.035,brass],[4.527,-.839,ink]
  ]
  for(let j=0;j<n;j++){
    const a=j/n,b=(j+1)/n
    for(let k=0;k<profile.length-1;k++){
      const [y,z,c,m]=profile[k],[y1,z1]=profile[k+1]
      const p=[curve(a,y,z),curve(b,y,z),curve(b,y1,z1),curve(a,y1,z1)]
      if(k===5){
        const s=u=>.002+.996*u
        d.face(p,0xfffaf0,'ascent',[[s(a),.47],[s(b),.47],[s(b),.655],[s(a),.655]])
      } else d.face(p,c,m||'brass')
    }
    const p=curve((a+b)/2,3.384,-.066)
    d.column(...p,.048,.049,coffee,'brass',.056,8)
    d.ball(p[0],p[1]-.003,p[2],.039,.044,.042,j%4?light:honey,'shade',8)
  }
  for(const s of sides){
    const q=(a,y,z)=>[s*a,y,z]
    const x=2.524*s
    d.block(x,3.37,.309,.173,1.133,.607,coffee,'walnut',.062)
    for(let i=0;i<4;i++) {
      const t=2.53+.154*i,base=3.376+i*.139,z=.558-i*.06
      d.block(t*s,base,z,.151,4.448-i*.009-base,.216,i%2?pool:steel,'shell',.045)
      d.rod(q(t,base+.066,z+.127),q(t,4.416,z+.127),.015,gilt,'inlay',6,.032,true)
    }
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      const p=k=>q(2.552+.23*cos(a+k),3.968+.26*sin(a+k),.71)
      paint(d,[q(2.552,3.968,.868),p(0),p(TAU/8)],[j%2?jade:gilt,brass,steel],'inlay')
    }
    d.bezel(x+s*.028,3.968,.725,.229,.024,gilt,'brass',18)
    d.ball(s*2.552,3.968,.864,.057,.057,.037,light,'shade',8)
  }
}

// Raised voussoirs on the shallow barrel over the entrance. Jewel
// lights repeat under the arch and reflect on the damp timber sill.
function arch(d) {
  const n=26
  const f=(t,z=0,h=.0)=>{const u=t*2-1;return [u*1.59,2.493+.842*Math.sqrt(Math.max(.001,1-u*u))+h,z]}
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    for(let t=0;t<4;t++){
      const z= .354-.635*t
      d.face([f(a,z),f(b,z),f(b,z-.624),f(a,z-.624)],(i+t)%2?0x704139:0x51252b,'walnut')
    }
    for(const [z,h,r,c,m]of [[.562,.074,.102,ink,'shell'],[.661,.079,.027,brass,'brass'],[.562,-.014,.037,honey,'inlay'],
      [-.267,-.018,.054,steel,'brass'],[-.911,-.019,.047,brass,'brass'],[-1.561,-.019,.051,coffee,'brass'],[-2.169,-.031,.075,gilt,'brass']])
      d.rod(f(a,z,h),f(b,z,h),r,c,m,8)
    for(const z of [.458,-2.186]){
      const top=[f(b,z,.044),[f(b)[0],3.443,z],[f(a)[0],3.443,z],f(a,z,.044)]
      paint(d,top,[ink,i%2?brass:pool,coffee,ink],'inlay')
    }
    if(i%2===0){
      d.rod(f(a,.434,-.013),f(a,-2.15,-.013),.039,brass,'brass',5)
      for(const z of [.19,-.567,-1.229,-1.88]){
        const p=f(a,z,-.036)
        d.ball(...p,.042,.046,.058,i%4?honey:light,'shade',6)
      }
    }
  }
  d.column(0,3.152,-.89,.34,.12,ink,'marble',.42,16)
  d.column(0,3.132,-.89,.358,.04,brass,'brass',.387,16)
  d.ball(0,3.16,-.89,.302,.162,.292,0xf9cb91,'shade',14)
  d.column(0,2.987,-.89,.066,.056,gilt,'brass',.096,10)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    d.chain([[.391*cos(a),3.18,-.89+.391*sin(a)],[.266*cos(a),3.072,-.89+.266*sin(a)],[.064*cos(a),3.003,-.89+.064*sin(a)]],.012,coffee,'brass')
  }
}

export function nightAscent(d) {
  for(const s of sides){
    lightBox(d,s)
    portico(d,s)
  }
  d.block(0,3.433,-.85,6.169,1.021,2.402,velvet,'walnut',.093)
  cornice(d)
  arch(d)
}
