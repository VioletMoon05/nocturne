import { TAU, sin, cos, tint, rectangle } from './draft.js'
import { plate } from './shopGlass.js'
import { spot } from './pigment.js'

const pair=[-1,1]
const ink=0x1b1226,wood=0x743527,mahogany=0x451f28,brass=0xb26738
const gold=0xffc779,coral=0xa22b34,cream=0xffe5bc,pine=0x135455

export function worktop(d,x,y,w,h,c=wood){
  // The cabinet stands flush on the display sill. Its ends are already
  // closed by that sill and the underside of its projecting worktop.
  d.solid(x,y,-.018,rectangle(w,.377,.021),h,c,'metal',1,false)
  const band=w>.944?'rail':'vent'
  d.print('walnut',x,y+.008,.173,w-.046,h-.015,0xe69c6f)
  d.print(band,x,y+h*.229,.179,w*.624,h*.582,0xcb9b73)
  for(const s of pair){
    const u=x+s*(w*.5-.049)
    d.panel(u,y,.179,.041,h,mahogany)
    d.panel(u,y+.009,.182,.01,h-.009,gold)
  }
  d.block(x,y+h,-.009,w+.049,.049,.424,mahogany,'metal',.017)
  d.panel(x,y+h+.006,.209,w+.023,.016,brass)
  d.panel(x,y+h+.038,.21,w,.006,gold)
  return y+h+.049
}

function note(d,x,y,z,w,h,c) {
  d.block(x,y,z,w,h,.244,c)
  d.print('leaf',x,y+.009,z+.124,w-.025,h-.018,cream)
}

export function sheets(d,x,y,z=0){
  for(const k of [0,1,2]){
    const u=x+.017*sin(k*4)
    d.block(u,y+k*.018,z,.339,.018,.232,k===1?brass:cream)
  }
  const w=y+.058
  d.face([[x-.158,w,z+.105],[x+.171,w,z+.102],[x+.19,w,z-.108],[x-.137,w,z-.11]],0xf8dac8,'stock',plate('letter'))
}

function lectern(d,x,y,w,score){
  const h=w*.754,z=.127
  d.block(x,y,-.018,w+.055,.079,.332,mahogany,'metal',.024)
  for(const s of pair) {
    // The leaves bow away from the binding, inside a proud leather
    // cover. A separate little lip catches the lower edge of each page.
    const p=(t,j,a=0)=>{
      const bend=.055*t+.042*sin(Math.sqrt(t)*3.137)+a
      return [x+s*(.002+.489*w*t),y+.104+h*j+.419*bend,z-j*.311+bend]
    }
    const [[lo,b],[hi],[,t]]=plate(score?'score':s<0?'chapter':'lore')
    const uv=(i,j)=>[lo+(hi-lo)*(s===1?i:1-i),b+j*(t-b)*(score&&s>0?.78:1)]
    d.face([p(0,-.015,-.049),p(1.029,-.015,-.049),p(1.029,1.021,-.049),p(0,1.021,-.049)],pine)
    const steps=[0,.048,.145,.321,.594,.845,1]
    for(let i=0;i<steps.length-1;i++){
      const a=steps[i],b=steps[i+1]
      const hue=tint(0xfff5da,[.548,.803,1.032,1.127,1.089,.97][i]*(s>0?.89:1))
      d.face([p(a,0),p(b,0),p(b,1),p(a,1)],hue,'stock',[uv(a,0),uv(b,0),uv(b,1),uv(a,1)])
      d.face([p(a,0,-.042),p(b,0,-.042),p(b,0),p(a,0)],cream,'stock',plate('leaf'))
      d.face([p(a,1,-.042),p(b,1,-.042),p(b,1),p(a,1)],gold)
    }
    d.face([p(1,0),p(1,0,-.042),p(1,1,-.042),p(1,1)],0xe5b889)
    d.rod(p(.561,.923,-.052),[x+s*w*.293,y+.078,-.115],.012,brass,'metal',4)
  }
  d.block(x,y+.079,.218,w+.036,.031,.033,brass,'metal')
  d.panel(x,y+.102,.236,w+.031,.006,gold)
  if(!score){
    const tie=[[x-.01,y+.11,.141],[x-.044,y+.12,.247],[x-.068,y-.115,.244]]
    for(let i=0;i<2;i++){
      const p=(j,t)=>[tie[j][0]+t*.015,tie[j][1],tie[j][2]]
      d.face([p(i,-1),p(i,1),p(i+1,1),p(i+1,-1)],coral)
    }
    const [u,v,a]=tie[2]
    d.face([[u-.015,v,a],[u+.015,v,a],[u,v-.021,a]],gold)
  }
}

// An enamel library shade rolls down over the warm diffuser. Keep the
// hinge pins and pull chain off-centre, free of the frosted panel.
export function readingLamp(d,x,y,c=pine){
  spot(d,x,y+.001,0,.293,.194,tint(0xffb470,1.163),false,16,'stock',mahogany)
  d.column(x,y,.014,.128,.043,brass,'metal',.096,12)
  d.column(x,y+.043,.014,.07,.033,gold,'metal',.039,10)
  d.rod([x,y+.057,.014],[x,y+.474,-.127],.017,brass,'metal',6)
  const v=y+.53
  for(const s of pair) {
    const u=x+s*.207
    d.chain([[x,v-.071,-.123],[u,v-.05,-.124],[u,v+.018,-.008]],.012,gold,'metal',5)
    d.rod([u-s*.032,v,-.007],[u+s*.013,v,-.007],.024,brass,'metal',7,.017,true)
  }
  const p=(s,k,r=.123)=>[x+s*.189,v-.024+sin(k*TAU/16)*r,.016+cos(k*TAU/16)*r]
  for(let k=0;k<8;k++){
    const light=k===0?2.056:k===2?2.55:.941+.383*sin(k*.41)
    d.face([p(-1,k),p(1,k),p(1,k+1),p(-1,k+1)],tint(c,light))
    for(const s of pair)d.face([p(s,k),p(s,k+1),p(s,k,0)],tint(c,.75))
  }
  const hot=tint(cream,3.881)
  d.block(x,v-.031,.014,.371,.025,.226,hot,'metal',.011)
  d.panel(x,v-.021,.147,.379,.013,gold)
  d.panel(x,v-.036,.139,.353,.014,hot)
  d.rod([x-.137,v-.022,.12],[x-.137,v-.194,.12],.003,gold,'metal',4)
  d.column(x-.137,v-.213,.12,.01,.025,brass,'metal',.006,5)
}

function bookingWindow(d){
  const h=worktop(d,0,0,1.882,.483)
  const x=-.311,r=.537,v=h+.715
  const p=(a,r)=>[x+sin(a)*r,v+cos(a)*r,-.08]
  for(const side of pair){
    const u=x+side*r
    d.block(u,h-.005,-.08,.053,v-h+.005,.087,wood,'metal')
    d.panel(u,h+.038,-.031,.019,v-h-.032,gold)
  }
  for(let i=-9;i<9;i++) {
    const a=i*TAU/36,b=(i+1)*TAU/36
    d.face([p(a,r-.027),p(b,r-.027),p(b,r+.019),p(a,r+.019)],brass,'metal')
    d.rod(p(a,r-.038),p(b,r-.038),.008,gold,'metal',4)
    if(i%2===0)d.rod([x,v,-.081],p(a,r-.038),.011,brass,'metal',4)
  }
  d.block(x,v-.021,-.082,r*2,.039,.053,brass,'metal')
  for(let i=-6;i<=6;i++){
    const u=x+i*.079
    const drop=Math.abs(i)<=2?.207+Math.sqrt(.208**2-(u-x)**2):0
    d.rod([u,h+drop,-.066],[u,v,-.069],.009,gold,'metal',4)
  }
  const hoop=[]
  for(let i=0;i<=10;i++)hoop.push([x-.208*cos(i*TAU/20),h+.207+.208*sin(i*TAU/20),-.065])
  d.chain([[x-.208,h,-.065],...hoop,[x+.208,h,-.065]],.018,gold,'metal',6)
  d.block(x,h,.068,.522,.04,.234,brass,'metal',.022)
  d.panel(x,h+.044,.158,.421,.007,gold)
  d.block(x+.041,h+.041,.109,.138,.01,.117,cream)
  d.column(x,h+.741,-.067,.09,.029,brass,'metal',.08,10)
  d.block(.571,h+.079,-.096,.526,1.071,.087,wood,'metal',.031)
  d.print('sailings',.571,h+.109,-.049,.481,1.005)
  for(const side of pair)d.block(.571+side*.217,h,-.092,.027,.119,.052,brass)
  d.column(.309,h,.09,.095,.032,ink,'metal',.096,9)
  d.column(.309,h+.032,.09,.076,.049,gold,'metal',.038,9)
  d.column(.309,h+.081,.09,.016,.039,brass,'metal',.03,7)
  for(let j=0;j<5;j++)d.block(.636+j*.004,h+.037*j,.069,.291,.032,.169,j===2?coral:cream)
  d.block(.622,h+.185,.07,.041,.008,.17,coral)
}

// A steamship in a wooden cradle. The keel curves up at both ends. Port
// and starboard rails converge at a higher bow under two raked masts.
function liner(d){
  const h=worktop(d,0,0,1.853,.184,mahogany)
  for(const s of pair){
    d.block(s*.402,h,0,.203,.132,.281,brass,'metal',.021)
    d.panel(s*.402,h+.019,.143,.131,.043,gold)
  }
  const shell=[[-.9,.033,.046],[-.781,.115,.014],[-.492,.148,0],[.498,.148,0],[.734,.116,.033],[.934,.009,.098]]
  for(const side of pair){
    for(let i=1;i<shell.length;i++){
      const p=(j,y,w=1)=>{
        const [x,z,k]=shell[j];return [x*(.911+y*.271),h+.108+y+k,side*z*w]
      }
      for(const [a,b,l,r,c] of [[0,.077,.72,.894,coral],[.077,.236,.894,1,ink],[.236,.257,1,1,gold]])
        d.face([p(i,a,l),p(i-1,a,l),p(i-1,b,r),p(i,b,r)],c,'metal')
      d.face([p(i-1,.257,0),p(i-1,.257),p(i,.257),p(i,.257,0)],wood)
    }
  }
  for(let j=-8;j<9;j++)d.panel(j*.062,h+.264,.149,.021,.019,cream)
  for(let j=0;j<3;j++) {
    const u=-.051+j*.048,a=h+.361+j*.079,w=1.343-.226*j,z=.129-j*.016
    d.block(u,a,0,w,.082,2*z,cream,'metal',.027)
    d.panel(u,a+.016,z+.003,w-.067,.039,ink)
    const count=17-3*j
    for(let i=1;i<count;i++)d.panel(u+w*(i/count-.5),a+.014,z+.005,.013,.042,cream)
    d.block(u,a+.073,0,w+.016,.013,2*z+.028,brass,'metal')
  }
  for(const x of [-.281,.035,.351]){
    const p=y=>[x-.169*y,h+.593+y,0]
    d.rod(p(0),p(.189),.071,coral,'metal',8)
    d.rod(p(.131),p(.144),.073,gold,'metal',8)
    d.rod(p(.189),p(.267),.072,ink,'metal',8,.07,true)
  }
  const spars=[]
  for(const s of pair){
    const x=s*.61,top=[x-.027,h+.995,0]
    d.rod([x,h+.419,0],top,.012,brass,'metal',5,.006)
    d.rod([x-.073,top[1]-.113,0],[x+.058,top[1]-.113,0],.007,wood,'metal',4)
    d.rod(top,[s*.87,h+.432,0],.003,brass,'metal',3)
    spars.push(top)
  }
  d.chain([spars[0],[0,h+.92,0],spars[1]],.003,brass,'metal',3)
  d.face([spars[1],[.431,h+.98,0],[.444,h+.892,0],[.582,h+.912,0]],coral)
}

export function clerk(d,subject){
  if(subject==='liner')return liner(d)
  if(subject==='tickets')return bookingWindow(d)
  const score=subject==='score',map=subject==='chart',paper=subject==='paper'
  const h=worktop(d,0,0,score?1.415:1.764,score?.586:.418,map?pine:wood)
  if(map){
    d.block(.287,h,-.151,1.052,1.013,.096,mahogany,'metal',.021)
    d.print('chart',.287,h+.034,-.099,.985,.942)
    readingLamp(d,-.521,h,coral)
    sheets(d,.277,h,.071)
  }else if(paper){
    // Today's paper on a maple easel. Late editions remain strapped in
    // uneven packets, with rolled dispatches in the rack at the far side.
    const x=-.277,y=h+.127
    d.block(x,h,-.031,.694,.127,.318,pine,'metal',.031)
    const p=(a,b,z=0)=>[x+a+.043*b,y+.714*b,.151-.317*b+z]
    d.face([p(-.317,0),p(.317,0),p(.317,1),p(-.317,1)],cream,'stock',plate('news'))
    d.block(x,y,.159,.687,.041,.046,brass,'metal')
    d.rod([x,h,-.166],p(0,.686,-.012),.015,brass,'metal',5)
    for(let j=0;j<5;j++) {
      const u=.433+.021*cos(j*4.161)
      note(d,u,h+.056*j,.011,.462,.054,j===3?wood:cream)
    }
    d.block(.517,h,.013,.031,.29,.284,pine)
    for(let j=0;j<3;j++){
      const x=.291+j*.133,z=.072-.131*(j%2)
      const p=t=>[x+.117*t,h+.281+.578*t+.096*(j%2)*t,z-.028*t]
      d.rod(p(0),p(1),.062,j===1?0xeab273:cream,'metal',8,.058,true)
      d.rod(p(.397),p(.487),.064,coral,'metal',8)
      d.rod(p(.933),p(.964),.06,wood,'metal',8)
    }
    d.block(.499,h+.275,-.004,.504,.139,.301,mahogany)
    d.panel(.499,h+.386,.149,.498,.021,brass)
  }else{
    lectern(d,score?-.193:.142,h,score?.831:.884,score)
    if(score){
      note(d,.439,h,-.01,.322,.081,coral)
      note(d,.446,h+.081,-.048,.331,.076,pine)
      d.rod([.398,h+.157,.069],[.48,h+.738,-.049],.009,gold,'metal',5)
      d.column(.481,h+.736,-.049,.019,.037,wood,'metal',.009,6)
    }else{
      readingLamp(d,-.587,h)
      for(let i=0;i<4;i++)note(d,.739+.015*sin(i*14),h+i*.087,-.011,.171,.085,i%2?mahogany:coral)
      // An ink bottle, gold nib and a length of old sealing ribbon.
      d.column(.741,h+.344,-.023,.069,.091,ink,'metal',.065,8)
      d.column(.741,h+.435,-.023,.064,.033,gold,'metal',.032,8)
      d.column(.741,h+.468,-.023,.028,.02,mahogany,'metal',.029,8)
      d.rod([.741,h+.481,-.023],[.829,h+.834,-.049],.013,coral,'metal',6,.016,true)
      d.rod([.741,h+.481,-.023],[.757,h+.545,-.029],.016,gold,'metal',7)
    }
  }
}
