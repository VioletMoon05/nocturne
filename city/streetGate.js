import {HALF, sin, cos} from './draft.js'
import {WALK} from './navigation.js'

const dark=0x101728,steel=0x2e3b51,plum=0x512738,cerise=0x8b3344
const brass=0xb17d50,bronze=0x714031,edge=0xf5bd7b,amber=0xffb264
const opal=0xa8ede0,ivory=0xffdfa6
const sides=[-1,1]

// Leaded hoods over the two lobby doors. The inner edge of the roof
// seats in the existing 2.097 m lunette. The opposite edge bows past
// the two corbels, leaving open air between the fanlight and its hood.
function hood(d,{face,line,panel,show,block,bounds,glow}) {
  const n=24
  const p=(i,r,z)=>[sin((2*i/n-1)*HALF)*r,cos((2*i/n-1)*HALF)*r,z]
  for(let bay=0;bay<4;bay++){
    // Keep a separate overhead clearance at the taller centre of the door.
    const close=bounds()
    for(let i=bay*6;i<(bay+1)*6;i++){
      const station=(j,r,t)=>p(j,r,.277+t*(1.42+.661*sin(j*Math.PI/n)))
      const strip=(r,t,v,u,from=i,to=i+1)=>[
        station(from,r,t),station(to,r,t),station(to,v,u),station(from,v,u)]
      // The muntins follow the slope of the glazing. Wide dark panes
      // alternate with narrow, translucent-looking ribbed amber lights.
      const beam=i%3===0
      const foot=2.175,brow=2.073
      panel(beam?38:13,strip(foot,0,brow,.944),beam?.566:.653,beam?amber:0xc78c7c,!!(i%2))
      const a=station(i,foot,.011),b=station(i,brow,.945)
      line(a,b,beam?.053:.032,beam?brass:steel)
      face(strip(2.045,.936,2.044,1.01),plum)
      face(strip(2.044,1.01,2.116,1.045),edge)
      face(strip(2.116,1.045,2.337,1.045),steel)
      panel(30,strip(2.122,1.05,2.327,1.05),.888)
      face(strip(2.337,1.045,2.372,1.022),brass)
      face(strip(2.372,1.022,2.339,.916),dark)
      face(strip(2.339,.916,2.073,.929),bronze)
      panel(-1,strip(2.063,1.037,2.094,1.05),1.745,ivory)
      // Individual porcelain keys wrap the face and pick out the ribs.
      if(beam&&i){
        const t=i===n/2
        face(strip(t?1.868:1.963,1.049,2.393,1.068,i-.189,i+.189),bronze)
        face(strip(t?1.891:1.98,1.056,2.351,1.079,i-.072,i+.072),edge)
      }
    }
    close()
  }
  for(const s of sides){
    const close=bounds()
    const x=s*2.26
    const foot=[x,-.553,.404]
    const top=[x,.089,1.924]
    panel(24,[foot,[x,-.553,1.911],top,[x,.089,.404]],.877)
    line(foot,top,.052,brass)
    line([x,-.563,.364],[x,.108,.364],.084,steel)
    block(x,-.055,1.141,.252,.137,1.773,steel)
    block(x,.026,1.169,.135,.068,1.774,brass)
    show(21,x,-.082,2.034,.289,.195,1.153)
    glow(x,-.063,1.924,amber,1.896,.139)
    close()
  }
}

// A folded brass fan rises from the head of the glass lift, on the street
// side of its running gear. The centre remains open above the shell.
function shell({face,panel,line,show,block,glow}){
  const n=19
  function tip(i,w,reach,z){
    const angle=(i*2/n-1)*1.42
    return [w*sin(angle),5.119+reach*cos(angle),z]
  }
  for(let j=0;j<n;j++){
    const m=j+.5
    const h=.36*(1-Math.abs(2*m/n-1)),long=j%2===1
    const r=long?2.03:1.875,y=long?1.862+h:1.439+h
    const root=tip(m,.404,.472,17.608)
    const l=tip(j,r,y,17.173),p=tip(m,r+.059,y+.146,17.408),u=tip(j+1,r,y,17.173)
    face([root,u,p],long?plum:bronze)
    face([root,p,l],long?brass:cerise)
    face([root,l,u],dark)
    face([u,l,p],steel)
    const bar=(k,w,t,z)=>tip(m+k,w,t,z)
    const shard=(a,b,c,f)=>[
      bar(-a,b,c,f),bar(a,b,c,f),bar(.049,r,y,17.456),bar(-.049,r,y,17.456)]
    panel(-1,shard(.055,.609,.633,17.668),long?1.346:.632,long?ivory:amber)
    panel(-1,[
      bar(-.04,r-.112,y-.18,17.461),bar(.181,r-.066,y-.039,17.449),
      bar(.04,r+.052,y+.136,17.426),bar(-.181,r-.066,y-.039,17.449)],
      long?1.978:1.069,long?opal:amber)
  }

  // The central gem is a faceted cabochon. The rising band at its foot
  // returns into the canopy on both sides, behind the bright lower arris.
  const jewel=(i,w,h,z)=>[w*sin(Math.PI*i/6),5.348+h*cos(Math.PI*i/6),z]
  for(let j=0;j<12;j++){
    const rim=(w,h,z,u,v,k)=>[
      jewel(j,w,h,z),jewel(j+1,w,h,z),jewel(j+1,u,v,k),jewel(j,u,v,k)]
    face(rim(.443,.431,17.725,.526,.538,17.486),j%2?bronze:brass)
    face(rim(.336,.348,17.777,.443,.431,17.725),j%2?brass:edge)
    face(rim(.269,.319,17.807,.336,.348,17.777),dark)
    panel(-1,rim(.118,.196,17.862,.269,.319,17.807),1.021+.576*cos(j*.524),j%2?opal:ivory)
  }
  const star=(k,w,h,z)=>[sin(k*HALF)*w,5.348+cos(k*HALF)*h,z]
  panel(-1,[0,3,2,1].map(i=>star(i,.176,.234,17.874)),2.831,ivory)
  glow(0,5.372,17.912,opal,2.443,.218)
  // The reverse of the street sign passes the glass car on every ride.
  // Set the copper escutcheons flush against its inner face. The lowest
  // one stays above the folding doors even with the carriage at rest.
  for(const y of [3.643,4.39]){
    show(29,0,y,16.987,3.843,.091,.786)
    show(-1,0,y+.037,16.979,3.764,.013,.713,amber)
  }
  for(const s of sides){
    show(21,s*.843,3.765,16.986,1.432,.617,.79)
    show(29,s*1.757,3.764,16.986,.221,.612,.886)
    show(-1,s*1.757,3.852,16.978,.023,.446,1.1,opal)
  }
  block(0,4.88,17.469,5.461,.199,.683,steel)
  for(const s of sides){
    const x=s*2.016
    block(s*1.417,5.062,17.416,2.169,.201,.541,plum)
    for(let j=0;j<3;j++){
      const y=4.934+j*.103,v=s*(2.637-j*.158)
      line([s*.353,y,17.833-j*.023],[v,y,17.833-j*.023],.037,j===2?edge:brass)
      line([v,y,17.833-j*.023],[v,y,17.165],.037,brass)
    }
    block(x,5.19,17.314,.281,1.403,.291,dark)
    show(29,x,5.203,17.478,.233,1.357,.86)
    show(-1,x,5.478,17.498,.044,1.289,1.494,opal)
  }
}

function guide({block,line,panel,show,face,bounds},s) {
  // Bronze guide rails, fluted caps and bowed cross-ties. The pairs of
  // rails line up with the metalwork at every real floor of the shaft.
  const x=s*2.102
  const rail=bounds()
  for(let j=0;j<3;j++){
    const y=7.203+j*3.663
    const z=17.097
    block(x,y-1.369,z,.319,3.674,.287,dark)
    show(29,x,y-1.351,z+.158,.295,3.625,.921)
    const a=[x,y-.103,z+.198]
    const b=[x,y+1.267,z+.241]
    const c=[x+s*.179,y+.231,z+.184]
    const e=[x-s*.179,y+.231,z+.184]
    face([a,c,b,e],brass)
    show(-1,x,y-.031,z+.269,.056,.881,1.267,opal)
    block(x,y-.093,z+.076,.417,.156,.334,brass)
    line([x,y+.076,z+.187],[s*2.499,y+1.643,13.644],.082,steel)
  }
  for(let j=0;j<3;j++){
    const u=x+s*(j-1)*.182
    const y=4.94,h=12.785-j*1.764
    block(u,y,17.033,.086,h,.131,j===0?bronze:steel)
    show(-1,u,y+.308,17.133,.031,h-.412,.924,j===1?opal:amber)
  }
  rail()
  // Separate bounds keep the passenger's view inside the cage clear.
  const ties=bounds()
  for(let j=0;j<3;j++){
    const y=7.203+j*3.663
    const key=[x,y+.048,17.214]
    line(key,[s*1.071,y+.317,17.155],.042,brass)
    line([s*1.071,y+.317,17.155],[0,y+.777,17.105],.047,bronze)
    panel(24,[[x,y-.027,17.143],[s*.529,y-.027,17.143],
      [s*.529,y+.614,17.143],[x,y+.614,17.143]],.756,0xe5ac92,s===1)
  }
  ties()
}

// Two tall windows over the east door share one Juliet balcony. The
// folded sides of the inside shutters meet the existing stone surrounds.
function opalBay({face,line,panel,block,show,glow}){
  const low=7.574,high=10.905,z=13.677
  for(const s of sides){
    const x=s*1.023
    show(s<0?33:0,x,low,z,1.566,high-low,s<0?1.704:1.441,0xffd5af)
    if(s<0){
      block(x,8.387,13.916,1.577,.126,.441,plum)
      show(34,x,8.478,14.105,1.394,1.227,1.227)
    }else{
      show(5,x,7.92,13.966,1.527,2.394,.644)
    }
    for(const k of sides){
      const u=x+k*.846
      block(u,low,13.88,.156,high-low,.691,plum)
      line([u,low,14.221],[u,high,14.221],.042,brass)
    }
    show(7,x,low,14.153,1.569,high-low,1.121)
    show(25,x,low+.132,14.197,1.573,high-low-.118,1.048)
    block(x,high,13.899,2.031,.164,.878,steel)
    show(30,x,high+.012,14.35,2.022,.157,.878)
    glow(x,9.679,14.261,s<0?0xff6b57:amber,2.782,.193)
  }
  const n=8
  const rim=(i,y,l=0)=>{
    const a=(2*i/n-1)*HALF
    return [(2.212+l)*sin(a),y,13.657+(1.648+l)*cos(a)]
  }
  for(let i=0;i<n;i++){
    const strip=(y,l,h,k=l)=>[rim(i,y,l),rim(i+1,y,l),rim(i+1,h,k),rim(i,h,k)]
    const rail=(y,l,r,c)=>line(rim(i,y,l),rim(i+1,y,l),r,c)
    const soffit=7.236
    const base=i=>[rim(i,soffit,-.183)[0],soffit,13.331]
    face([base(i),base(i+1),rim(i+1,soffit,-.183),rim(i,soffit,-.183)],dark)
    face(strip(soffit,-.183,low,.127),plum)
    panel(31,strip(soffit,-.15,low,.159),1.071)
    face(strip(low,.127,low+.106,.103),bronze)
    face([rim(i,low+.106,.103),rim(i+1,low+.106,.103),
      [rim(i+1,low,.103)[0],low+.106,13.463],[rim(i,low,.103)[0],low+.106,13.463]],plum)
    panel(-1,strip(low+.018,.133,low+.064,.124),1.153,opal)
    panel(9,strip(low+.099,.046,8.589,.039),1.183)
    rail(8.598,.039,.058,edge)
    line(rim(i,low,.046),rim(i,8.679,.046),.046,brass)
    line(base(i),rim(i,soffit,-.183),.063,steel)
    if(i%2){
      const p=base(i)
      line([p[0],6.744,13.491],rim(i,soffit,-.172),.069,bronze)
    }
  }
  line(rim(n,low,.046),rim(n,8.679,.046),.046,brass)
}

// Long outriggers keep the dance sign clear of the lift when seen
// obliquely from across the road. Cast feet seat on the left lunette.
function outriggers({line,panel,show,block}){
  block(0,7.067,2.441,7.821,.152,.404,steel)
  show(29,0,7.086,2.657,7.757,.108,.844)
  for(const s of sides){
    const x=s*2.778
    const base=[x,6.465,.359],head=[x,7.092,2.53]
    panel(24,[base,[x,6.465,2.49],head,[x,7.136,.359]],.957)
    line(base,head,.074,brass)
    line(base,[x,7.14,.359],.105,steel)
    line([x,7.082,.359],head,.095,bronze)
    block(x,7.186,2.282,.147,3.271,.123,steel)
  }
}

export function streetGate(d,tools) {
  const {bounds,show,block}=tools
  const close=bounds()
  shell(tools)
  for(const s of sides){
    // Moulded rim around the lift hood. Keep the existing sign face.
    block(s*2.471,3.579,17.445,.112,.821,.116,brass)
    show(21,s*2.257,3.809,17.475,.332,.332,.973)
    show(-1,s*2.441,3.644,17.509,.023,.697,1.21,amber)
  }
  show(-1,0,4.711,18.474,5.241,.037,1.618,ivory)
  close()
  for(const s of sides){
    guide(tools,s)
    d.at(s*5.52,WALK+3.624,13.061,0,()=>hood(d,tools))
  }
  const bay=bounds()
  d.at(5.52,0,0,0,()=>opalBay(tools))
  bay()
  const sign=bounds()
  d.at(-6.87,0,13,0,()=>outriggers(tools))
  sign()
}
