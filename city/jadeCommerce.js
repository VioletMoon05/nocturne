import { HALF, TAU, sin, cos } from './draft.js'
import { patch } from './pigment.js'
import { wheel, hoop } from './movement.js'
import { blue, brass, claret, gold, honey, ice, ink, ivory, jade, rose, signs, teal } from './jadeEaves.js'
import { WALK } from './navigation.js'

// A chased lion knocker on the narrow pier where the two shops meet.
// The projecting nose and the curled mane fit behind both column bases.
function guardian(d){
  d.block(0,.103,-.051,1.126,4.972,.289,ink,'metal',.054)
  for(const y of [.111,.493,3.239,4.693]){
    d.block(0,y,.061,1.176,.079,.211,brass,'metal',.023)
    d.panel(0,y+.046,.175,1.04,.019,honey,'shade')
  }
  for(const s of signs){
    d.block(s*.462,.574,.088,.067,2.66,.091,brass,'metal',.012)
    d.rod([s*.392,.684,.133],[s*.392,1.512,.133],.019,teal,'metal',5)
    d.chain([[s*.396,.849,.135],[s*.174,.658,.135],[s*.112,1.311,.135],
      [s*.38,1.193,.135],[s*.173,1.004,.135]],.015,brass,'metal',4)
    for(let j=0;j<3;j++){
      const x=s*(j+1)*.147
      d.block(x,3.436+j*.144,.074,.065,1.129-.291*j,.108,j%2?jade:brass,'metal')
      d.panel(x,3.471+j*.147,.14,.021,1.034-.289*j,j%2?honey:ice,'shade')
    }
  }
  d.at(0,2.427,.113,0,()=>{
    wheel(d,0,0,.039,.509,.128,claret,'metal',20)
    for(let j=0;j<18;j++){
      const a=TAU*j/18
      const p=(r,t,z)=>[r*cos(a+t),r*sin(a+t),z]
      d.chain([p(.299,.062,.087),p(.459,.122,.055),p(.463,.249,.06),
        p(.412,.313,.09),p(.386,.219,.103)],.028,j%3?brass:gold,'metal',5)
      d.ball(...p(.417,.206,.097),.035,.035,.033,j%3?jade:ivory,'shade',6)
    }
    d.ball(0,.031,.071,.321,.316,.116,brass,'metal',14)
    for(const s of signs){
      d.ball(.121*s,.133,.152,.118,.091,.067,blue,'metal',9)
      d.ball(.132*s,.135,.213,.063,.044,.014,ice,'shade',10)
      d.ball(.139*s,.135,.223,.021,.031,.012,ink,'metal',6)
      const point=(x,y,z)=>[s*x,y,z]
      d.rod(point(.029,.126,.182),point(.192,.23,.194),.042,gold,'metal',6,.029)
      d.rod(point(.192,.23,.194),point(.329,.239,.113),.031,brass,'metal',6,.012)
      d.ball(.083*s,-.102,.142,.13,.101,.084,gold,'metal',10)
      d.ball(.064*s,-.048,.219,.036,.02,.013,ink,'metal',7)
      d.rod(point(.129,-.132,.182),point(.106,-.233,.19),.034,ivory,'shade',6,.003)
      d.rod(point(.022,.107,.144),point(.066,-.024,.189),.045,brass,'metal',6,.061)
    }
    d.ring(0,-.222,.18,.048,.017,brass,'metal',9)
    const p=t=>[.193*cos(t),-.381+.193*sin(t),.181]
    for(let j=0;j<18;j++)d.rod(p(TAU*j/18),p(TAU*(j+1)/18),.027,gold,'metal',6)
    hoop(d,0,-.38,.196,.181,.009,honey,'shade',20)
  })
}

export function shopCorner(d){
  d.at(35.467,WALK,-83.467,-HALF/2,()=>guardian(d))
  d.at(33.21,4.15,-81.21,-HALF/2,()=>{
    d.block(0,-.235,-.18,4.987,.113,.638,claret,'metal',.053)
    d.block(0,-.261,-.184,4.939,.032,.682,brass,'metal',.037)
    d.rod([-2.41,-.219,.153],[2.41,-.219,.153],.019,honey,'shade',6)
    for(let j=-6;j<=6;j++){
      const x=j*.274
      d.block(x,-.286,-.187,.201,.038,.496,teal,'metal',.051)
      d.ball(x,-.298,-.183,.053,.033,.058,j%2?ivory:rose,'shade',7)
      d.block(x+.113,-.284,-.187,.024,.027,.646,brass,'metal')
    }
    for(const s of signs){
      for(const y of [1.873,6.297]){
        const p=(x,z)=>[s*x,y,z]
        d.rod(p(2.478,-.247),p(.571,-3.371),.092,teal,'metal',6)
        d.chain([p(2.458,-.28),p(2.073,-1.266),p(1.404,-1.512),p(1.13,-2.496),p(.551,-3.418)],.046,gold,'metal',5)
      }
    }
  })
}

function windowArch(d,x,w,accent){
  const y=2.728,z=.261
  for(const s of signs){
    const point=(u,v,t)=>[x+s*(w-u),y-v,z+t]
    const p=point(.067,.048,.035)
    d.rod(p,point(.733,.031,.015),.034,brass,'metal',6,.018)
    d.rod(p,point(.062,.656,.026),.031,brass,'metal',6,.014)
    for(let i=0;i<5;i++){
      const a=HALF*i/5,b=HALF*(i+1)/5
      const u=point(.058+.561*cos(a),.054+.561*sin(a),.015)
      const v=point(.058+.561*cos(b),.054+.561*sin(b),.015)
      patch(d,[p,u,v],[i%2?gold:accent,teal,i%2?brass:blue],'shade')
      d.rod(u,v,.012,honey,'metal',5)
      d.rod(p,u,.013,gold,'metal',4,.008)
    }
    d.ball(...p,.064,.062,.041,accent,'shade',7)
    const x0=x+s*(w-.164)
    d.block(x0,.277,.184,.179,.183,.09,claret,'metal',.021)
    d.panel(x0,.33,.234,.127,.028,honey,'shade')
    d.rod([x0,.633,.187],[x0,.829,.29],.018,brass,'metal',5)
  }
  d.block(x,.55,.221,w*2-.026,.064,.173,brass,'metal',.022)
  d.panel(x,.572,.318,w*2-.293,.014,accent,'shade')
}

export function jewelCases(d,south){
  const accent=south?ice:honey
  for(const s of signs){
    for(const u of [5.694,9.898])windowArch(d,s*u,1.893,accent)
    for(const u of [3.589,7.789,11.858]){
      const x=s*u,z=u===3.589?.506:.451
      d.at(x,1.749,z,0,()=>{
        d.block(0,-.363,-.045,.223,.708,.142,teal,'metal',.062)
        wheel(d,0,0,.074,.163,.102,brass,'metal',10)
        wheel(d,0,0,.088,.129,.03,claret,'metal',10)
        for(let k=0;k<8;k++){
          const t=TAU*k/8
          const point=(v,r)=>[r*cos(t),r*sin(t),v]
          d.rod(point(.122,.031),point(.104,.119),.017,k%2?gold:accent,'shade',5,.008)
        }
        d.ball(0,0,.115,.047,.047,.028,honey,'shade',7)
        for(const j of signs)d.rod([0,j*.147,.054],[0,j*.38,.038],.021,gold,'metal',6,.012)
      })
    }
  }
}
