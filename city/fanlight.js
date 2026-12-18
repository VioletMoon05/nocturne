import { HALF, sin, cos, tint } from './draft.js'

// Cross sections run continuously through corners, so even up against the
// glass the bars read as lead and rolled bronze, with a bevel on each lip.
export function mould(d,path,z,width,depth,base=0x281a20,light=0x886047) {
  const w=width*.5,h=depth*.5
  const section=[[-w,-h],[-w,h*.53],[-.58*w,h],[.58*w,h],[w,.53*h],[w,-h]]
  const palette=[base,tint(light,.39),base,tint(light,.23),base,base]
  let before
  for(let j=0;j<path.length;j++) {
    const [x,y]=path[j]
    const axis=(a,b)=>{
      const dx=b[0]-a[0],dy=b[1]-a[1]
      const k=1/Math.max(.00001,Math.hypot(dx,dy))
      return [-dy*k,dx*k]
    }
    const a=j?axis(path[j-1],path[j]):axis(path[j],path[j+1])
    const b=j+1===path.length?a:axis(path[j],path[j+1])
    const scale=1/Math.max(.52,1+a[0]*b[0]+a[1]*b[1])
    const ring=section.map(([t,v])=>[x+(a[0]+b[0])*t*scale,y+(a[1]+b[1])*t*scale,z+v])
    if(before) for(let i=0;i<6;i++) {
      const q=(i+1)%6
      d.face([before[i],ring[i],ring[q],before[q]],palette[i],i===1||i===3?'shade':'metal')
    }
    if(!j)d.face(ring,base,'metal')
    if(j===path.length-1)d.face(ring.slice().reverse(),base,'metal')
    before=ring
  }
}

const spring=2.099
const coal=0x100f18, walnut=0x2a191e, bronze=0x855336, gold=0xb78352
const point=(a,x,y)=>[x*sin(a),spring+y*cos(a)]
function arc(x,y,a=-HALF,b=HALF,count=Math.max(3,Math.ceil((b-a)*19))) {
  return Array.from({length:count+1},(_,i)=>point(a+(b-a)*i/count,x,y))
}

// Five major lights over the floor, and two returns below the springing.
function tracery(d) {
  const frame=(points,width=.063,z=.007,edge=bronze,body=walnut)=>mould(d,points,z,width,width*1.34,body,edge)
  const outer=(a)=>point(a,5.182,4.927)
  const inner=(a)=>point(a,2.159,2.201)
  frame(arc(4.733,4.581),.047)
  for(const s of [-1,1]) {
    frame(arc(3.592,3.463,s*.208,s*HALF,27),.058,-.015)
    frame(arc(2.797,2.738,s*.262,s*HALF,24),.066,.008)
    frame(arc(2.600,2.551,s*.257,s*HALF,24),.043,.003)
  }
  frame(arc(2.158,2.181),.155,.052,0x785035,coal)
  frame(arc(2.228,2.255),.032,.146,0x835033)
  frame([[0,4.31],[0,7.02]],.074,.021)
  for(const side of [-1,1]) {
    const line=(points,w=.061,z=.035,col=bronze)=>frame(points.map(([x,y])=>[x*side,y]),w,z,col)
    for(const [i,a] of [.116,.482,.769,1.12,1.344].entries()) {
      line([inner(a),outer(a)],i===1||i===3?.076:.051,.009+i*.002)
    }
    line([[0,6.60],[.453,6.128],[.395,5.795],[.797,5.602],[.435,4.22]],.057,.058)
    line([[0,6.41],[.441,5.951]],.037,.013)
    line([[.588,4.27],[.951,5.392],[.752,5.477]],.037,.045,0x6e4a34)
    line([[0,4.625],[.309,4.217]],.06,.052)
    line([[2.164,.14],[2.164,6.575]],.135,.074,0x885737)
    line([[3.621,.14],[3.621,2.129]],.063,.018)
    line([[4.697,.14],[4.697,2.116]],.053,.024)
    line([[2.159,spring],[5.202,spring]],.105,.041)
    line([[2.157,1.153],[5.185,1.153]],.065,.028)
    line([[2.160,.165],[2.16,2.104]],.038,.162,0x97603b)
    line([[2.132,2.104],[2.132,6.582]],.018,.155,0x9c7045)
  }
  for(const [rx,ry,w,z,h,c,rim] of [
    [5.179,4.925,.129,.014,.212,coal,0x72452e],
    [5.246,4.994,.035,.127,.027,bronze,gold],
    [5.374,5.121,.232,.039,.276,0x242032,0x543732],
    [5.484,5.231,.121,.153,.155,coal,0x856043],
    [5.560,5.306,.046,.203,.076,0x4f3024,0xa87145],
    [5.698,5.449,.218,.096,.205,0x120f19,0x452b25],
  ]) {
    const p=arc(rx,ry)
    mould(d,[[-rx,.047],...p,[rx,.047]],z,w,h,c,rim)
  }
  d.block(0,.002,.037,11.36,.103,.535,0x171420,'marble')
  d.block(0,.105,.064,11.38,.079,.543,walnut,'metal',.024)
  d.block(0,.183,.066,11.39,.016,.562,0x7c4834,'metal',.026)
  d.block(0,.016,.267,11.37,.019,.118,bronze,'metal')
}

function pier(ctx,d,x) {
  // Reeded shafts, bell-shaped flares and angular papyrus leaves.
  const main=0x272339
  d.at(x,0,.204,0,()=>{
    for(const [y,h,w,c] of [[0,.38,1.26,coal],[.38,.471,1.136,main],[.851,.103,1.19,walnut],[.954,.082,1.211,bronze],
      [1.036,.226,1.142,coal],[1.262,5.092,.971,main],[6.354,.055,1.036,bronze],[6.409,.079,1.142,coal],[6.488,.065,1.183,bronze],
      [6.553,.772,1.142,coal],[7.325,.084,1.351,bronze],[7.409,.172,1.445,walnut],[7.581,.077,1.50,bronze],[7.658,1.02,1.428,coal]]) {
      d.block(0,y,0,w,h,.706*w,c,c===main?'marble':'metal',.061*w)
    }
    for(let i=-2;i<=2;i++) {
      const u=i*.153
      d.block(u,1.376,.339,.103,4.868,.02,0x070815,'metal')
      d.block(u-.046,1.372,.371,.024,4.883,.058,0x392633,'metal',.006)
      d.block(u+.052,1.372,.357,.011,4.881,.047,0x6d4733,'metal')
      const a=u*1.982
      const tip=7.286-.37*Math.abs(a)
      const p=[[u*.749,6.587],[u*.916,6.935],[a,tip]]
      mould(d,p,.448,.034,.037,0x412a28,0x7f5237)
      for(const s of [-1,1]) {
        mould(d,[[u*.75,6.593],[u*.937+s*.134,7.039],[a,tip]],.423,.027,.034,walnut,bronze)
      }
    }
    for(const a of [-1,1]) {
      d.block(a*.449,1.298,.291,.043,5.036,.091,0x76503c,'metal')
      d.block(a*.412,1.298,.342,.023,5.044,.035,0x3b2b32,'metal')
    }
  })
  ctx.nav.wall(...d.world(x,0,.21),.996,8.61,1.452)
}

function spandrel(d,s) {
  const line=(p,w=.036)=>mould(d,p.map(([x,y])=>[s*x,y]),.191,w,.059,0x67432e,0x98613f)
  for(const off of [0,.164]) {
    const x=5.817+off,y=7.122+off
    const curve=[[x,3.72],[x,y-.56]]
    for(let i=0;i<=10;i++) curve.push([x-.51*sin(i*HALF/10),y-.56*cos(i*HALF/10)])
    const rx=5.87+off,ry=5.611+off
    const inner=arc(rx,ry,Math.acos((y-spring)/ry),Math.asin(x/rx))
    line([...curve,...inner,curve[0]],off?.032:.053)
  }
  for(const off of [0,.166]) {
    const x=7.346-off, y=7.146+off
    const curve=[[x,1.771],[x,y-.57]]
    for(let i=1;i<=10;i++) curve.push([x+.535*sin(i*HALF/10),y-.57*cos(i*HALF/10)])
    curve.push([10.539,y])
    line(curve,.039)
  }
  for(let i=-4;i<=4;i++) {
    const y=5.441-.491*Math.abs(i)
    const x=8.993+.431*i
    line([[8.993,1.644],[x-.184,y-.099],[x+.06,y],[x+.214,y-.034],[8.993,1.644]],.043)
    d.face([[s*8.993,1.674,.179],[s*(x-.184),y-.099,.179],[s*(x+.06),y,.179]],i%2?0x281c1d:0x332323,'shade')
  }
}

export function fanlight(ctx,d) {
  d.at(37.6,96,-48,HALF,()=>{
    // The spandrels are the wall itself, leaving a genuinely open view.
    // A thin, clear pane catches the silhouette of each radial bronze bar.
    const curve=arc(5.378,5.113,-HALF,HALF,72)
    for(let j=0;j<curve.length-1;j++) {
      const [x,y]=curve[j], [u,v]=curve[j+1]
      for(const z of [-.163,.147]) {
        const quad=[[x,y,z],[u,v,z],[u,8.68,z],[x,8.68,z]]
        d.face(z>0?quad:quad.reverse(),z>0?0x12111c:0x18233c,'stone')
      }
    }
    for(const s of [-1,1]) {
      const end=s===1?10.844:11.65
      d.block(s*(5.378+end)*.5,0,-.008,end-5.378,8.677,.31,0x11111a,'stone')
      spandrel(d,s)
      pier(ctx,d,6.433*s)
    }
    tracery(d)
  })
  ctx.nav.wall(37.593,96,-47.58,.461,8.717,22.528)
}
