import { TAU, sin, cos, random, tint } from './draft.js'
import { glint, honey } from './tidework.js'
import { hawser, span } from './quayCordage.js'
import { principalPier } from './channel.js'

const zinc=0x927760,oil=0x204047,coal=0x161d27,steel=0x383e4b
const gold=0xc98e52,hot=0xf4c478,copper=0x8b4e34,wood=0x8f5d45,cord=0xc2996c
const signs=[-1,1],posts=[.627,3.66,6.46,14.679]
const {x:x0,z,w,d:width,top}=principalPier
const start=x0-w*.5
const lights=signs.map(s=>[s<0?3.66:8.02,s*(width*.5-.143)])

// Navigation and illumination are registered in the same order as the
// original timber pier, before the lining and ironwork are stamped out.
export function launchFittings(ctx,d){
  d.at(start,0,z,0,()=>{
    for(const s of signs)for(const x of posts){
      const v=s*(width*.5-.135)
      ctx.nav.wall(start+x,0,z+v,.261,x<8?.733:.392,.28,true)
    }
    for(const [x,v] of lights){
      glint(ctx,d,x,top+2.69*.973,v,0xffca74,1.299,3.12,.53)
      ctx.lights.push({x:x+start,y:2.674,z:z+v,color:honey,radius:6.492,strength:.842})
      ctx.nav.wall(start+x,0,z+v,.364,2.94,.364,true)
    }
  })
}

function lantern(d){
  // Three tiers of dark enamel, a vintage friction collar and a captive
  // fluted tulip lens. Radius at pedestrian height stays inside the socket.
  const rows=[[.105,.176],[.166,.176,coal],[.184,.173,gold],[.229,.162,copper],[.491,.127,oil],
    [.509,.132,gold],[.56,.113,copper],[.574,.103,coal],[.611,.082,oil],[.63,.076,hot],
    [.741,.056,copper],[2.118,.048,oil],[2.134,.058,gold],[2.19,.069,copper],
    [2.224,.068,oil],[2.296,.053,steel],[2.372,.072,copper],[2.41,.098,gold],
    [2.462,.104,oil],[2.493,.147,steel],[2.511,.184,gold],[2.548,.176,copper],[2.563,.129,coal],
    [2.584,.132,hot],[2.902,.198,coal],[2.921,.212,copper],[2.943,.222,gold],[2.97,.226,oil],
    [2.987,.23,copper],[3.047,.127,oil],[3.061,.132,gold],[3.092,.083,coal],
    [3.127,.041,gold],[3.177,.026,oil],[3.239,.005,hot]]
  for(let i=1;i<rows.length;i++){
    const [a,r]=rows[i-1],[b,t,c]=rows[i]
    if(a===2.584)continue
    d.column(0,a,0,r,b-a,c,c===oil||c===coal?'enamel':'brass',t,12,TAU/24,false)
  }
  d.disc(0,2.573,0,.128,.128,hot,'brass',12)
  d.disc(0,2.907,0,.198,.198,copper,'brass',12)
  for(let i=0;i<8;i++){
    d.at(0,0,0,i*TAU/8,()=>{
      d.rod([0,.239,.155],[0,.477,.126],.009,i%2?copper:zinc,'brass',5,.007)
      d.rod([0,.702,.058],[0,2.119,.048],.005,i%2?steel:copper,'iron',5,.003)
      d.rod([0,2.981,.214],[0,3.049,.129],.008,gold,'brass',5)
      const edge=(side,t,delta=0)=>{
        const r=.133+.065*t+delta,a=Math.PI/8
        return [side*r*sin(a),2.576+t*.334,r*cos(a)]
      }
      d.face([edge(-1,0),edge(1,0),edge(1,1),edge(-1,1)],0xffffff,'globe',[[0,0],[1,0],[1,1],[0,1]])
      d.rod(edge(1,0,.008),edge(1,1,.011),.008,steel,'iron',6,.012)
      d.rod(edge(1,0,.016),edge(1,1,.022),.003,hot,'brass',5,.004)
      for(const s of signs){
        d.rod(edge(s,.02,.006),edge(0,.24,.006),.0045,copper,'brass',5)
        d.rod(edge(s,.994,.008),edge(0,.791,.008),.005,oil,'iron',5)
      }
      d.rod(edge(0,.793,.014),edge(0,.979,.014),.006,i%2?copper:gold,'brass',5)
      d.rod(edge(0,.916,.008),edge(0,.916,.023),.012,oil,'enamel',7,.008,true)
      if(i%2===0){
        d.rod([0,2.159,.067],[0,2.491,.17],.012,gold,'brass',5)
        d.rod([0,2.377,.069],[0,2.428,.15],.009,copper,'brass',5)
        d.button(0,2.428,.146,.018,gold)
      }
    })
  }
}

function fairlead(d,x,v){
  const h=x<8?.733:.392
  d.column(x,-1.56,v,.132,1.56+h-.052,wood,'oak',.117,12)
  d.column(x,.121,v,.143,.047,steel,'iron',.143,12)
  for(const [a,b,r,c] of [[h-.134,.081,.124,oil],[h-.062,.019,.13,gold],[h-.045,.039,.133,steel],
    [h-.009,.017,.146,zinc],[h+.007,.018,.144,copper]])d.column(x,a,v,r,b,c,c===oil?'enamel':'brass',r-.003,12)
  d.disc(x,h+.026,v,.103,.103,0x281c24,'oak',12)
  for(let i=0;i<8;i++){
    const t=i*TAU/8
    d.rod([x+.116*sin(t),h-.098,v+.116*cos(t)],[x+.132*sin(t),h-.098,v+.132*cos(t)],.01,gold,'brass',6,.008,true)
  }
  if(x<8)hawser(d,span(32,t=>{
    const a=t*TAU*2.67
    return [x+.144*sin(a),.362+.169*t,v+.144*cos(a)]
  }),.029,cord,8)
}

function signBracket(d){
  // Embossed fins on the existing enamel. Keep both the lit legends
  // and the navigation dimensions of the two original stanchions.
  for(const s of signs){
    const x=s*1.123
    for(const [h,r,k,t,c] of [[.14,.151,.041,.15,steel],[.173,.149,.022,.149,gold],
      [.402,.139,.048,.133,oil],[.449,.136,.017,.136,gold],[.463,.135,.061,.085,copper],
      [1.31,.093,.074,.099,oil],[1.379,.114,.036,.114,gold],[2.347,.128,.052,.111,oil],[2.383,.112,.024,.11,gold]])
      d.column(x,h,0,r,k,c,c===oil?'enamel':'brass',t,12)
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      d.rod([x+.087*sin(a),.482,.087*cos(a)],[x+.08*sin(a),1.333,.08*cos(a)],.006,j%2?oil:gold,'brass',5)
    }
    for(const u of signs){
      const segment=span(11,t=>[x-s*.541*t,1.011+.396*Math.pow(t,.51),.034*u])
      hawser(d,segment,.018,steel,6,'iron')
      for(let i=1;i<5;i++){
        const p=segment[i*2]
        d.rod(p,[p[0],1.404,p[2]],.008,gold,'brass',5)
      }
    }
  }
  for(const u of [0,Math.PI])d.at(0,0,0,u,()=>{
    d.block(0,1.385,.087,2.496,.029,.069,copper,'brass',.011)
    d.block(0,1.414,.088,2.439,.012,.041,hot,'brass')
    d.block(0,2.355,.128,2.624,.015,.043,hot,'brass')
    for(const s of signs){
      const x=s*1.115
      d.block(x,1.421,.094,.03,.855,.037,copper,'brass')
      d.block(x,1.626,.114,.061,.337,.034,oil,'enamel')
      for(let j=0;j<3;j++)d.button(x,1.686+j*.109,.132,.017,gold)
      for(const y of [1.501,2.184]){
        d.ridge([x,y-.068,.114],[x-.056*s,y,.118],.01,gold)
        d.ridge([x-.056*s,y,.118],[x,y+.068,.114],.01,hot)
      }
    }
    // A low, paired wave cut into the cap with a dark oval centre.
    for(const s of signs){
      for(let j=0;j<3;j++){
        const p=[s*.06,2.374+.057*j,.043],q=[s*(.719-.172*j),2.374,.024]
        d.face([p,q,[s*.098,2.423+.057*j,.031]],j===2?gold:oil,j===2?'brass':'enamel')
        d.ridge([s*.068,2.424+.057*j,.047],q,.008,gold)
      }
    }
    d.rod([0,2.484,.017],[0,2.484,.062],.15,oil,'enamel',16,.136,true)
    d.bezel(0,2.484,.063,.134,.012,gold,'brass',18)
    for(let j=0;j<8;j++){
      const a=j*TAU/8,t=(j%2?.064:.117),m=[sin(a)*t,2.484+cos(a)*t,.072]
      for(const s of signs){
        const k=a+s*TAU/16
        d.face([[0,2.484,.094],m,[.031*sin(k),2.484+.031*cos(k),.073]],s>0?hot:copper,'brass')
      }
    }
  })
}

export function launchWorks(d){
  const rng=random(6128),n=Math.ceil(w/.24)
  d.at(start,0,z,0,()=>{
    d.block(w*.5,-.394,0,w-.072,.406,width-.066,0x30252d,'iron')
    for(let i=0;i<n;i++){
      const u=(i+.5)*w/n,a=w/n-.007,body=tint(0x755043,.679+.564*rng())
      d.block(u,.009,0,a,top-.009,width-.024,body,'oak',.011)
      for(const v of [-1.794,1.794]){
        d.disc(u,.1215,v,.018,.018,steel,'iron',7)
        d.disc(u,.122,v,.009,.009,zinc,'brass',6)
      }
      for(let j=0;j<2;j++)d.block(u+(rng()*.033+.039)*signs[j],.1206,rng()*2-1,.006,.001,.629+rng()*.634,tint(body,.604),'oak')
    }
    for(const s of signs){
      const v=s*(width*.5-.135)
      d.block(w*.5,-.342,s*2.018,w-.024,.353,.152,wood,'oak')
      for(const y of [-.259,-.021])d.block(w*.5,y,s*2.081,w-.01,.046,.044,oil,'iron')
      d.block(w*.5,.033,s*2.035,w-.032,.094,.122,steel,'iron')
      d.block(w*.5,.124,s*2.036,w-.019,.012,.116,zinc,'brass')
      d.block(w*.5,.121,s*1.651,w-.145,.005,.027,gold,'brass')
      for(const x of posts){
        if(s<0&&x===3.66)continue
        fairlead(d,x,v)
      }
      for(let j=0;j<11;j++){
        const x=.357+j*1.418
        d.block(x,-.752,s*2.024,.153,.824,.141,wood,'oak',.019)
        for(const h of [-.234,.004]){
          d.rod([x,h,s*2.082],[x,h,s*2.108],.029,copper,'brass',6,.027,true)
        }
      }
      // The middle of the landing remains completely open to the Vesper.
      for(let j=0;j<2;j++){
        const a=posts[j],b=posts[j+1]
        hawser(d,span(20,t=>[a+(b-a)*t,.511-.21*sin(Math.PI*t),v]),.029,cord,9)
      }
    }
    for(const [x,v] of lights)d.at(x,0,v,0,()=>lantern(d))
    d.at(1.774,0,1.802,0,()=>signBracket(d))
  })
}