import { cos,sin,tint,TAU } from './draft.js'
import { enamel, glassDrop } from './opalGlass.js'
import { gold, bronze, brass, jade, night, pearl, sides } from './quayCraft.js'

const dark=0x251a26, bright=0xf8c884, patina=0x665344

// Mount the stems in the corners of the glazing. Each has an upper and
// lower edge, with a much paler cut to the side against the transmitted light.
function vine(d,p,high,violet) {
  const stem=t=>p(.394-.071*sin(t*6.1+.36),.844+1.88*t,-.006)
  const leaves=violet?0x7f4974:0x197571
  const tip=violet?0xdd9b9a:0x84d2ae
  d.chain(Array.from({length:12},(_,i)=>stem(i/11)),.008,bronze,'metal',4)
  for(let j=0;j<7;j++){
    const t=(j+.59)/8
    const o=stem(t)
    const h=.968+j*.276+.036*cos(j*.78)
    const w=.146+.103*cos(j*.93)
    const end=p(w,h+.091)
    const u=(.394-.071*sin(t*6.1+.36)+w)*.5,v=(.844+1.88*t+h+.091)*.5
    const a=p(u-.018,v-.053),b=p(u+.018,v+.053),r=p(u,v,.019)
    enamel(d,[o,a,r],[night,leaves,brass])
    enamel(d,[a,end,r],[leaves,tip,brass])
    enamel(d,[o,r,b],[night,brass,jade])
    enamel(d,[r,end,b],[brass,leaves,jade])
    if(j%3===(violet?1:2)) {
      const x=.337-.089*cos(t*6.1)
      const c=(v,u,w=0)=>p(x+v,h+u,w)
      for(let k=0;k<5;k++){
        const a=TAU*k/5
        const s=(z,u)=>c(sin(a+z)*u,cos(a+z)*u+.047,.018)
        enamel(d,[c(0,.047,.028),s(-.542,.054),s(0,.092),s(.533,.054)],[bright,leaves,high,leaves])
      }
      d.rod(c(0,.047,.021),c(0,.047,.04),.027,gold,'metal',6,.012,true)
    }
  }
}

// The reading rooms carry a book or a pen between gold corner rules.
function leaf(d,p,id,c){
  for(let k=0;k<3;k++){
    const x=.462-k*.043
    for(const h of [1.031,2.522]){
      const u=h+(h>2?-.034:.034)*k
      d.rod(p(x,u),p(.286,u),.006,gold,'metal',4)
    }
    d.rod(p(x,1.022),p(x,2.523),.007,k===1?dark:bronze,'metal',4)
  }
  if(id==='paper') {
    const q=(j,t)=>p(.361+.143*t*cos(j*TAU/22),1.738+.239*sin(j*TAU/22),.004)
    for(let i=6;i<16;i++)enamel(d,[q(i,1),q(i+1,1),q(i+1,.18),q(i,.18)],[night,c,brass,gold])
    glassDrop(d,...p(.417,1.663,.01),.083,.167,c,night)
  }else if(id==='pen'){
    const q=(x,y,z)=>p(.35+x,1.732+y,z)
    enamel(d,[q(0,.368),q(-.128,-.022),q(0,-.163,.021)],[c,dark,bright])
    enamel(d,[q(0,.368),q(.128,-.022),q(0,-.163,.021)],[brass,bright,night])
    d.rod(q(0,-.015,.019),q(0,.245,.019),.008,dark,'metal',4)
    d.rod(q(0,-.016,.021),q(0,-.016,.031),.024,dark,'metal',8,.024,true)
  }else{
    for(const s of sides){
      const g=(u,y)=>p(.333+u*s,1.73+y)
      enamel(d,[g(.007,-.134),g(.139,-.103),g(.139,.134),g(.007,.085)],[bronze,gold,patina,pearl])
      for(let i=0;i<4;i++)d.rod(g(.018,.038-i*.033),g(.125,.071-i*.033),.006,night,'metal',4)
    }
  }
}

function firework(d,p,c) {
  const q=(a,r,z)=>p(.327+r*cos(a),1.87+r*1.581*sin(a),z)
  for(let j=0;j<12;j++){
    const a=j*TAU/12,f=j%2?.103:.193
    enamel(d,[q(a,.011,.027),q(a-.356,.053),q(a,f),q(a+.356,.053)],[pearl,night,c,brass])
  }
  for(const x of [.374,.409,.443]){
    const o=(y,h)=>p(x,y+h+3.783*(.403-x))
    d.rod(o(1.02,0),o(1.02,.447),.006,gold,'metal',4)
    d.rod(o(2.362,0),p(x,2.748),.006,bronze,'metal',4)
  }
}

function scroll(d,p,c,record) {
  const cx=record?.356:.335
  const at=(a,r)=>p(cx+.142*r*cos(a),1.724+.246*r*sin(a))
  const end=record?TAU:3.838
  const start=record?0:-1.448
  const strokes=record?3:2
  for(let i=0;i<strokes;i++){
    const u=1-i*.258
    d.chain(Array.from({length:14},(_,k)=>at(start+k*(end-start)/13,u)),.007,i===0?bronze:gold,'metal',4)
  }
  if(record){
    d.rod(p(cx,1.724),p(cx,1.724,.021),.047,gold,'metal',9,.043,true)
    d.chain([p(.158,1.609,.032),p(.251,1.593,.032),p(.321,1.698,.032)],.012,dark,'metal',4)
    d.rod(p(.168,1.613,.04),p(.168,1.613,.054),.018,bright,'metal',6,.02,true)
    return
  }
  // Two copper rails sweep up into a shell at the Savoy.
  for(let i=0;i<3;i++){
    const x=.461-.047*i
    d.rod(p(x,.966),p(x,1.642-i*.057),.008,brass,'metal',4)
    d.rod(p(x,1.827+i*.061),p(x,2.676),.01,bronze,'metal',5)
  }
  for(let i=-3;i<=3;i++){
    const t=i*.244
    const base=p(.332,2.33,.011)
    const tip=(u,r)=>p(.334+sin(u)*r,2.33+cos(u)*r*1.633,.011)
    const r=.205-.014*Math.abs(i)
    enamel(d,[base,tip(t-.117,r*.81),tip(t,r),tip(t+.117,r*.81)],[bronze,night,c,dark])
  }
  glassDrop(d,...p(cx,1.734,.016),.086,.173,c,night)
}

// Darkened backplates, raised pin heads and cast handles mounted just
// ahead of the stock door. Keep the original left-hand mail slot clear.
function handle(d,s,arc,c) {
  const x=.182*s
  const p=t=>[x+s*arc*.044*sin(Math.PI*t),1.234+t*.527,-.064+.029*sin(Math.PI*t)]
  for(const k of [0,1]){
    const u=p(k)
    d.rod([x,u[1],-.163],u,.037,bronze,'metal',8,.026,true)
    d.rod(u,[x,u[1],-.037],.038,gold,'metal',8,.024,true)
    const y=u[1]+(k===1?.073:-.073)
    d.rod([x,y,-.122],[x,y,-.101],.022,brass,'metal',7,.016,true)
    d.rod([x+.009*s,y-.005,-.1],[x-.009*s,y+.005,-.1],.002,dark,'metal',4)
  }
  const chain=Array.from({length:11},(_,i)=>p(i/10))
  d.chain(chain,.023,tint(brass,1.249),'metal',7)
  for(const j of [1,2,8,9]){
    d.rod(p(j*.1-.013),p(j*.1+.013),.027,j%2===0?patina:c,'metal',7)
  }
}

export function grille(d,id,s,r,c){
  const x=.498*r*s
  const p=(u,h,k=0)=>[x+s*u,h,-.191+k]
  if(id==='fleurs'||id==='violetta')vine(d,p,c,id==='violetta')
  else if(id==='pen'||id==='paper'||id==='verne')leaf(d,p,id,c)
  else if(id==='etoile')firework(d,p,c)
  else scroll(d,p,c,id==='records')
  handle(d,s,id==='savoy'?1:id==='etoile'?-1:0,c)
}
