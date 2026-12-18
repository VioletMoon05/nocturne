import { TAU, sin, cos, tint } from './draft.js'

// The shop sells the same record the trio plays upstairs. Its original
// display survives along the return to the Heron: a flared morning-glory
// horn over an illuminated keyboard and the name of the single.
const black=0x0a1123, navy=0x0c2038, blue=0x235483, ice=0x83cef5
const brass=0xce8544, dark=0x643226, honey=0xffb360, cream=0xffedc5
const red=0xff5748, wine=0x68182b
const metal='metal',glass='gilt',sides=[-1,1]

function brassHorn(d,face){
  // A twelve-petal pressed cone. The inner and outer faces share a
  // creased rim and lip. Vary the rake of the sheets around that rim.
  const o=[1.42,8.947,1.583]
  const v=[-.596,.267,.757],u=[.786,0,.618],w=[.165,.964,-.21]
  const project=(x,y,z)=>o.map((c,j)=>c+u[j]*x+w[j]*y+v[j]*z)
  const n=36
  const point=(i,r,z)=>{
    const a=TAU*i/n
    const petal=i%3?.984:.948
    return project(r*petal*cos(a),r*petal*sin(a),z+(i%3?.037:-.037)*r)
  }
  const section=[
    [.16,-1.093,black,black],[.233,-.742,dark,navy],[.41,-.454,honey,brass],
    [.727,-.216,brass,dark],[1.041,-.077,honey,red],[1.237,0,cream,honey]
  ]
  const rim=[]
  for(let i=0;i<n;i++){
    const petal=i%3
    const p=(j,k=i)=>point(k,section[j][0],section[j][1])
    const q=(j,k=i)=>point(k,section[j][0],section[j][1]-.062)
    const a=.601+.35*sin(i*.219+1.6)+(petal===1?.318:.03)
    for(let j=0;j<section.length-1;j++){
      const c=tint(section[j][2],a),e=tint(section[j+1][3],a*(petal===2?.71:1))
      face([p(j),p(j+1),p(j+1,i+1),p(j,i+1)],[c,e,e,c])
      d.face([q(j,i+1),q(j+1,i+1),q(j+1),q(j)],petal?brass:dark,glass)
      if(petal===0&&j>0)d.rod(p(j),p(j+1),.012,brass,glass,5)
    }
    d.face([q(5),q(5,i+1),p(5,i+1),p(5)],brass,glass)
    rim.push(p(5))
    if(petal===0){
      d.ball(...p(5),.058,.058,.058,brass,glass,7)
      d.rod(q(4),q(5),.019,honey,metal,5)
    }

  }
  d.chain([...rim,rim[0]],.036,honey,glass,7)
  d.rod(project(0,0,-1.207),project(0,0,-1.083),.177,black,glass,12,.172,true)
  d.rod(project(0,0,-1.082),project(0,0,-1.037),.091,honey,glass,12,.07,true)
  const p=project(0,0,-1.167)
  const tube=[p,[2.39,8.484,.741],[2.481,8.175,.779],[2.398,7.924,.808],[2.191,7.772,.812],[1.724,7.766,.813]]
  d.chain(tube,.132,brass,glass,10)
  for(let j=1;j<5;j++)d.ball(...tube[j],.139,.142,.137,dark,glass,8)
  // Lacquer plinth, revolving platter and the visible tone arm.
  d.block(1.568,7.157,.792,2.518,.312,.689,dark,metal,.097)
  d.block(1.568,7.214,.801,2.592,.071,.749,brass,glass,.092)
  for(const y of [7.458,7.536])d.block(1.568,y,.86,2.331,.059,.641,black,metal,.087)
  d.block(1.568,7.491,.878,2.271,.033,.622,honey,glass,.073)
  d.rod([1.712,7.767,.812],[1.076,7.616,.976],.039,honey,glass,7)
  d.rod([1.056,7.612,.916],[1.056,7.612,1.07],.09,wine,glass,9,.071,true)
}

function keyboard(d,face){
  const n=28,pitch=.216
  d.block(0,6.494,.668,6.448,.693,.384,black,metal,.06)
  d.block(0,6.418,.652,6.632,.108,.511,brass,metal,.068)
  for(let j=0;j<n;j++){
    const x=pitch*(j-(n-1)/2)
    const key=(w,h,z,s=1)=>[[x-w,h,z],[x+w,h,z],[x+w,h+s*.534,z-.065],[x-w,h+s*.534,z-.065]]
    face(key(.096,6.565,.959),[honey,cream,tint(ice,.568),tint(cream,.44)],j-13.5,4)
    if(j%7!==2&&j%7!==6){
      const u=x+.108
      d.block(u,6.783,.941,.114,.364,.123,black,metal,.012)
      d.panel(u,6.791,1.018,.111,.035,brass,glass)
    }
  }
  d.block(0,7.141,.78,6.192,.076,.47,brass,metal,.027)
  for(const s of sides){
    d.block(3.164*s,6.473,.826,.196,.722,.394,dark,metal,.039)
    for(let i=0;i<4;i++)d.block(3.164*s,6.533+i*.169,1.029,.159,.047,.074,honey,glass,.017)
  }
}

// Six bends of a single glass tube, drawn by hand for the little-left
// signboard. The pale gas sits in front of its copper return and clips.
function script(d,face,names){
  const p=(x,y,z=.883)=>[-2.953+x,7.971+y+.058*x,z]
  const line=[]
  const start=(x,y)=>line.push(p(x,y))
  function arc(x1,y1,x2,y2,x3,y3,n=7){
    const a=line.at(-1),b=p(x1,y1),c=p(x2,y2),e=p(x3,y3)
    for(let j=1;j<=n;j++){
      const t=j/n,q=1-t
      line.push(a.map((v,k)=>v*q**3+3*b[k]*q*q*t+3*c[k]*q*t*t+e[k]*t**3))
    }
  }
  start(.02,.752)
  arc(-.052,1.027,.322,1.463,.436,1.256)
  arc(.533,1.129,.244,.298,.331,.011)
  arc(.74,.623,.831,1.176,1.022,1.417)
  arc(1.114,1.523,1.097,1.267,.997,1.121)
  arc(.834,.893,.626,.442,.673,.273)
  arc(.832,.173,1.284,.616,1.035,.628)
  arc(.829,.657,.666,-.174,1.111,.071)
  arc(1.327,.188,1.883,1.335,1.639,1.3)
  arc(1.393,1.248,1.141,-.343,1.613,.111)
  arc(1.84,.306,1.83,.722,1.731,.576)
  arc(1.639,.448,1.636,-.511,2.045,.403)
  arc(2.191,.749,1.92,.665,2.023,.492)
  arc(2.167,.288,2.384,.764,2.458,.558)
  arc(2.49,.461,2.309,.243,2.203,.283)
  arc(2.112,.203,2.211,-.257,2.641,.241)
  arc(2.913,.584,3.039,1.213,2.951,1.138)
  arc(2.859,1.041,2.389,-.634,3.089,.249)
  // Roll the second stroke out of the glass at each crossing. Sweeping
  // one pair of mitred edges along the bend leaves no coplanar laps.
  for(const k of [45,60,72,84,115]){
    for(let j=k-5;j<=Math.min(line.length-1,k+5);j++){
      line[j][2]+=.068*(1+cos((j-k)*TAU/12))
    }
  }
  for(const c of [line,[p(2.597,.683,1.048),p(3.183,.756,1.048)]]){
    d.chain(c.map(([x,y,z])=>[x,y,z-.054]),.051,wine,metal,5)
    const tangent=(a,b)=>{
      const x=b[0]-a[0],y=b[1]-a[1],f=1/Math.hypot(x,y)
      return [y*f,-x*f]
    }
    const edge=c.map(([x,y,z],i)=>{
      const [u,v]=tangent(c[Math.max(i-1,0)],c[Math.max(i,1)])
      const [a,b]=tangent(c[Math.min(i,c.length-2)],c[Math.min(i+1,c.length-1)])
      const r=.032/Math.max(.53,1+u*a+v*b)
      return [[x+r*(u+a),y+r*(v+b),z],[x-r*(u+a),y-r*(v+b),z]]
    })
    for(let j=0;j<c.length-1;j++){
      face([edge[j][0],edge[j+1][0],edge[j+1][1],edge[j][1]],[red,red,cream,cream].map(v=>tint(v,1.39)))
    }
    // The curved returns disappear into brass sockets above the enamel.
    for(const [x,y,z] of [c[0],c.at(-1)])d.rod([x,y,z-.148],[x,y,z+.009],.044,brass,metal,7,.034,true)
  }
  d.at(-1.384,0,0,0,()=>names(d,'HOUR',7.411,.842,1.877,.354,.019,cream))
  for(const s of sides)for(let j=0;j<3;j++){
    const end=.478-.073*Math.abs(j-1),x=s*(1.048+.5*end)
    d.block(x-1.384,7.489+j*.091,.84,end,.034,.053,honey,glass,.011)
  }
}

export function overture(d,face,names){
  d.at(-6.174,0,.324,0,()=>{
    for(const s of sides){
      for(const h of [6.513,8.107,9.234]){
        const x=2.614*s
        d.block(x,h,.063,.193,.159,1.14,dark,metal)
        d.rod([x,h+.36,-.297],[x,h,.441],.038,brass,metal,6)
      }
      d.block(s*3.221,7.091,.544,.088,2.786,.243,brass,metal,.028)
      d.block(s*3.282,7.291,.561,.058,2.316,.161,dark,metal,.021)
    }
    d.block(0,6.47,.502,6.434,3.432,.241,navy,metal,.143)
    d.block(0,7.164,.638,6.261,2.663,.167,blue,metal,.101)
    d.block(0,7.202,.721,6.164,2.521,.102,black,metal,.065)
    for(let i=0;i<4;i++){
      const w=6.44-.427*i,y=9.843+.137*i
      d.block(0,y,.516,w,.119,.298,i%2?dark:brass,metal,.032)
      if(i===1)d.panel(0,y+.027,.69,w-.19,.039,ice,'lamp')
    }
    for(let j=-5;j<=5;j++){
      const x=.48*j,off=.16*Math.abs(j)
      const p=(u,y)=>[x+u,y-off,.715]
      face([p(0,10.268),p(.216,10.15),p(0,10.726),p(-.216,10.15)],[ice,blue,navy,navy])
    }
    keyboard(d,face)
    brassHorn(d,face)
    script(d,face,names)
  })
}