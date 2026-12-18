import { Draft, TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { hoop, wheel } from './movement.js'
import { print } from './quarterEngraving.js'
import { lamp } from './ornament.js'
import { pair, coal, iron, brass, gold, bronze, ivory, warm, ruby, jade, star, strut, relief, inAvenue } from './opalLine.js'

const scarlet=0xb32f31,cranberry=0x57182a,gunmetal=0x263350,cyan=0x67e7dc
const silver=0xcbdacd,pewter=0x6891ac,deeps=0x194269

function wings(d){
  const ribs=[0,.114,.209,.328,.434,.523,.616,.691,.772,.834,.876,.927,.962,.979,.994,1]
  const sections=[
    [-1.006,.017,pewter],[-.699,.13,deeps],[-.624,.142,ivory],[-.494,.162,scarlet],
    [.368,.211,pewter],[.509,.188,ivory],[.639,.171,ruby],[.912,.106,scarlet],[1,.011,gold]
  ]
  for(const s of pair){
    const p=(u,v,k,f=1)=>{
      const t=u<.839?1:Math.sqrt(Math.max(0,1-((u-.839)/.161)**2))
      return [9.663*s*u,.62+.603*u*u+f*k*t,1.924-u*.978+1.785*v*(1-.412*u)*t]
    }
    for(let j=1;j<ribs.length;j++){
      const u=ribs[j-1],v=ribs[j]
      for(let i=1;i<sections.length;i++){
        const [x,b]=sections[i-1],[y,c,col]=sections[i]
        for(const f of pair){
          const a=p(u,x,b,f),r=p(u,y,c,f),q=p(v,y,c,f),l=p(v,x,b,f)
          const t=j%2?.69:.8
          if(j===ribs.length-1)paint(d,[a,r,q],[tint(col,t),col,ivory])
          else paint(d,[a,r,q,l],[tint(col,t),tint(col,t*1.17),col,tint(col,.96)])
          if(j>2&&j<13)strut(d,a,r,.015,bronze)
        }
      }
      for(const k of [-1,1])strut(d,p(u,k,0),p(v,k,0),.042,k>0?brass:iron)
      if(j%2===0)d.ball(...p(v,.966,0),.05,.05,.066,gold,'lamp',5)
    }
    d.ball(...p(.991,.644,0),.171,.138,.141,s<0?0xf6453a:jade,'lamp',9)
    // Lift struts are set back just behind the pontoon stems.
    for(const v of [-1,1]){
      strut(d,[s*.719,-.59,.885+v*.877],p(.583,v*.539,.114,-1),.072,iron)
      strut(d,[s*1.524,-1.897,.668+v*1.43],p(.416,v*.619,.114,-1),.051,brass)
    }
    const rear=(u,v)=>[3.682*u*s,.326+.124*u,-4.523+v*(1-u*.667)-u*.774]
    paint(d,[rear(0,-1),rear(.859,-1),rear(.981,.234),rear(.454,1),rear(0,1)],[deeps,gunmetal,scarlet,silver,ivory])
    strut(d,rear(0,1),rear(.454,1),.037,brass)
    strut(d,rear(.454,1),rear(.981,.234),.037,brass)
    strut(d,rear(.981,.234),rear(.859,-1),.037,bronze)
    strut(d,rear(.672,-.191),[s*.19,-.159,-4.491],.032,iron)
  }
}

// Paint the band directly into the two skins of the rudder. The edges
// follow the same taper so there is no second sheet over the red paint.
function rudder(d){
  const rows=[
    [.301,-5.901,.463,-3.366],
    [.781,-5.894172,.781,-3.693028],
    [.982,-5.891313,.982,-3.899735],
    [2.199,-5.874,2.189,-5.141]
  ]
  const p=(s,j,i)=>[.042*s,rows[j][i*2],rows[j][i*2+1]]
  const colors=[[cranberry,ruby,ruby,brass],[pewter,ivory,ivory,pewter],[ruby,scarlet,ruby,brass]]
  for(let j=0;j<3;j++){
    for(const s of pair){
      paint(d,[p(s,j,0),p(s,j+1,0),p(s,j+1,1),p(s,j,1)],colors[j])
    }
    for(const k of [0,1]){
      const edge=j===1?pewter:cranberry
      paint(d,[p(-1,j,k),p(-1,j+1,k),p(1,j+1,k),p(1,j,k)],[edge,edge,edge,edge])
    }
  }
  paint(d,[p(-1,3,0),p(-1,3,1),p(1,3,1),p(1,3,0)],[scarlet,ruby,ruby,scarlet])
}

function aircraft(d){
  wings(d)
  rudder(d)
  // Cross sections are perpendicular to the keel. The trailing end
  // narrows into the rudder rather than terminating in a flat cap.
  const contours=[
    [-5.947,.049,.077,.419],[-5.084,.209,.31,.314],[-4.28,.283,.376,.294],
    [-2.467,.489,.584,.229],[-1.719,.679,.742,.136],[-.209,.841,.931,.064],
    [1.211,.91,.913,.027],[2.213,.904,.918,.013],[3.267,.798,.767,-.024],[3.52,.677,.699,.008]
  ]
  const hull=(i,j)=>{
    const [z,r,h,y]=contours[i]
    return [r*sin(TAU*j/24),y+h*cos(TAU*j/24),z]
  }
  for(let i=1;i<contours.length;i++)for(let j=0;j<24;j++){
    const a=hull(i-1,j),b=hull(i,j),c=hull(i,j+1),e=hull(i-1,j+1)
    const k=Math.min(j,23-j),t=i%2?.91:.754
    const glass=k>=2&&k<=4&&i>4&&i<8
    const col=glass?0x215779:k===6?scarlet:k<7?silver:k===7?gold:k>9?gunmetal:deeps
    paint(d,[a,b,c,e],[tint(col,t),glass?cyan:col,glass?gunmetal:tint(col,.641),tint(col,.497)])
    if(i>3&&i<9)strut(d,b,c,.018,bronze)
    if(k===6)strut(d,a,b,.026,gold)
    if(k===4&&i>4&&i<8){
      strut(d,a,b,.03,brass)
      strut(d,hull(i,23-j>j?2:22),c,.029,iron)
    }
  }
  for(const s of pair){
    const x=.042*s
    strut(d,[x,2.237,-5.168],[x,.493,-3.434],.061,brass)
    // Twin pontoons with stepped keels and grab rails.
    const profile=[[-3.843,.133,.266],[-3.162,.262,.274],[-1.521,.34,.313],[.639,.396,.438],
      [.687,.389,.491],[2.761,.377,.342],[3.947,.292,.176],[4.719,.014,-.151]]
    const station=([z,w,h],j)=>{
      const shape=[[-1,0],[-1,.313],[0,1],[1,.313],[1,0],[.72,-.34],[-.72,-.34]]
      const [u,v]=shape[j%7]
      return [s*1.534+w*u,-1.976-h*v+(z>3?.189*(z-3):0),z]
    }
    for(let j=1;j<profile.length;j++)for(let k=0;k<7;k++){
      const a=station(profile[j-1],k),b=station(profile[j],k),c=station(profile[j],k+1),e=station(profile[j-1],k+1)
      const col=k===0||k===3?scarlet:k===1||k===2?deeps:pewter
      paint(d,[a,b,c,e],[col,tint(col,1.33),k>3?ivory:col,tint(col,.612)])
      if(k===0||k===4)strut(d,a,b,.037,brass)
    }
    for(const v of pair){
      strut(d,[s*.491,-.604,.407+v*1.416],[s*1.55,-1.98,.56+v*1.508],.084,iron)
      strut(d,[s*.497,-.679,.412-v*1.21],[s*1.536,-1.964,.661+v*1.462],.023,brass)
    }
  }
  wheel(d,0,0,3.794,.823,.524,scarlet,'shade',24)
  hoop(d,0,0,3.803,.786,.071,ivory,'shade',24)
  wheel(d,0,0,3.821,.683,.131,coal,'metal',24)
  for(let j=0;j<9;j++){
    const p=(r,z)=>[sin(TAU*j/9)*r,cos(TAU*j/9)*r,z]
    strut(d,p(.17,3.84),p(.599,3.85),.124,bronze)
    strut(d,p(.21,3.969),p(.612,3.972),.039,brass)
    d.ball(...p(.561,3.981),.084,.077,.046,ivory,'shade',7)
  }
  wheel(d,0,0,4.208,.241,.411,brass,'metal',18)
  d.ball(0,0,4.19,.239,.246,.283,gold,'metal',13)
}

function screw(d){
  for(let i=0;i<3;i++){
    const p=(r,u,z=0)=>[r*cos(i*TAU/3)-u*sin(i*TAU/3),r*sin(i*TAU/3)+u*cos(i*TAU/3),z]
    let last
    for(const [r,w,o,c] of [[.092,.051,0,bronze],[.349,.128,.042,brass],[.707,.139,.084,iron],
      [1.334,.101,.108,iron],[1.509,.082,.132,gold],[1.674,.033,.154,scarlet],[1.715,.004,.159,ruby]]){
      const a=p(r,o-w,-.036),b=p(r,o+w,.037),mid=p(r,o,.049)
      if(last){
        paint(d,[last.a,a,mid,last.mid],[last.c,c,iron,iron])
        paint(d,[last.mid,mid,b,last.b],[tint(last.c,1.263),c,ivory,brass])
      }
      last={a,b,mid,c}
    }
  }
}

function mural(ctx,d){
  const p=(u,v,z)=>[u,13.104+v,z]
  for(let j=0;j<46;j++){
    const angle=i=>(i/46-.5)*4.437
    const a=angle(j),b=angle(j+1)
    const rim=(a,r,z)=>p(sin(a)*r,cos(a)*r,z)
    paint(d,[p(0,-2,.399),rim(a,7.474,.391),rim(b,7.474,.391)],
      [cranberry,j%2?0xed624a:0xbd4053,j%2?0xf69362:0xffc172])
    strut(d,rim(a,7.464,.411),rim(b,7.464,.411),.083,brass)
    if(j%2===1)strut(d,rim(a,7.354,.428),rim(a,7.716,.437),.044,gold)
    for(const r of [4.336,6.762]){
      const t=r<6?0xf27e4f:ivory
      paint(d,[rim(a,r,.435),rim(b,r,.435),rim(b,r-.117,.448),rim(a,r-.117,.448)],[t,t,gold,gold])
    }
  }
  // A low sun, seen through the open stand, carries the sea motif
  // from the window display over the roof and up to the plane.
  for(let j=0;j<24;j++){
    const rim=(i,r,z)=>[r*cos(i*Math.PI/24),10.381+r*sin(i*Math.PI/24),z]
    paint(d,[[0,10.381,.467],rim(j,2.677,.468),rim(j+1,2.677,.468)],
      [0xf18646,ivory,gold])
    paint(d,[rim(j,2.879,.457),rim(j+1,2.879,.457),rim(j+1,2.967,.458),rim(j,2.967,.458)],
      [gold,ivory,brass,gold])
  }
  for(let j=0;j<5;j++){
    const width=8.611-j*.737,y=9.163+j*.261
    d.block(0,y,.541,width,.179,.163,iron,'marble',.031)
    d.panel(0,y+.081,.632,width-.226,.047,j%2?cyan:gold,'shade')
    d.panel(0,y+.014,.636,(j%2?.27:.69)*width,.111,0xffb15b,'shade')
  }
  ctx.glow(...d.world(0,11.556,.664),warm,6.378,.163,'plate')
  for(const s of pair){
    for(let i=0;i<5;i++){
      const x=s*(7.277+i*.698)
      d.block(x,8.885,.233,.464,6.074-i*.691,.409,iron,'marble',.049)
      d.block(x,8.899,.49,.139,5.868-i*.703,.101,i%2?gold:jade,'shade')
    }
    // Two triangulated display brackets carry the seaplane.
    const foot=[s*1.672,14.384,6.191]
    strut(d,[s*4.76,8.938,.398],foot,.168,iron)
    strut(d,[s*1.536,9.065,.381],foot,.143,bronze)
    strut(d,[s*4.118,14.578,.417],foot,.094,brass)
    strut(d,foot,[s*.828,16.287,7.186],.136,brass)
    strut(d,[s*1.938,14.384,6.191],[0,14.386,6.191],.131,iron)
    lamp(ctx,...d.world(s*4.51,11.624,.634),warm,6.271,.11)
  }
  relief(ctx,d,0,9.027,.357,15.146,11.678,.87)
  relief(ctx,d,0,14.228,6.874,17.685,4.131,6.442)
  relief(ctx,d,-5.746,16.737,12.201,7.027,2.749,3.948)
}

export function aircraftHall(ctx,d){
  mural(ctx,d)
  const model=new Draft(d.materials,'Coastal Line • twin floats')
  aircraft(model)
  const airplane=model.finish(ctx.scene)
  const [x,y,z]=d.world(0,16.923,7.229),wallZ=d.oz
  airplane.position.set(x,y,z)
  airplane.rotation.set(-.123,.681,-.081,'YXZ')
  const blades=new Draft(d.materials,'Coastal Line • propeller')
  screw(blades)
  const prop=blades.finish(airplane)
  prop.position.z=4.064
  ctx.reflectionLimits.push({mesh:airplane,x,z,range:57})
  ctx.updates.push((_,time)=>{
    const p=ctx.camera.position
    airplane.visible=p.y<84&&((p.x-x)**2+(p.z-wallZ)**2<158**2||inAvenue(p,x,wallZ,'north'))
    prop.rotation.z=.147*time
  })
}

export function booking(ctx,d){
  d.block(0,6.765,.401,15.743,2.057,.417,iron,'marble',.082)
  print(d,'seam',0,6.824,.63,14.506,1.947)
  for(const s of pair){
    const x=8.242*s
    const r=6.192*s
    for(let i=0;i<4;i++)d.block(x,7.125+.344*i,.415,3.806-i*.481,.126,.301,i%2?gold:jade,'shade')
    star(d,x,7.834,.637,.871,true,6)
    for(const u of [2.058*s,r,10.292*s]){
      d.block(u,.003,.263,.418,6.639,.418,iron,'marble',.061)
      d.block(u,.136,.338,.531,.778,.461,bronze,'metal',.037)
      d.block(u,1.024,.473,.122,5.207,.088,brass,'metal')
      for(let j=0;j<4;j++)d.block(u,1.711+j*.731,.547,.237,.537,.093,j%2?gold:ivory,'shade')
    }
    for(const [u,id] of [[x,s>0?'voyage':'diver'],[4.117*s,s>0?'beacon':'ferry']]){
      d.block(u,.015,.294,3.667,.617,.57,iron,'marble',.086)
      print(d,'stream',u,.169,.593,3.412,.361,0xada77d)
      const bill=id==='ferry'||id==='beacon'
      d.block(u,bill?1.082:.718,.289,bill?2.891:1.99,bill?1.328:3.618,.291,brass,'metal',.064)
      print(d,id,u,bill?1.162:.789,.447,bill?2.704:1.889,bill?1.161:3.443)
    }
    for(const u of [2.898,6.143,8.921]){
      strut(d,[s*u,4.749,1.891],[s*u,6.598,.362],.051,brass)
      strut(d,[s*u,4.746,.317],[s*u,4.756,2.03],.061,bronze)
    }
    lamp(ctx,...d.world(s*3.251,3.99,1.451),warm,3.281,.193,8,2.106,'plate')
  }
  d.block(0,4.414,1.182,19.937,.281,1.948,iron,'marble',.239)
  for(const [n,y,c] of [[31,4.493,ivory],[24,4.725,brass]]){
    d.block(0,y,1.231,19.526,.069,2.047,c,'metal',.186)
    for(let j=0;j<n;j++)d.ball((j-(n-1)/2)*18.993/n,y-.04,2.218,.071,.076,.072,warm,'lamp',6)
  }
  for(let i=-8;i<=8;i++)d.block(i*1.113,4.375,1.289,.917,.061,1.426,i%2?0xe39765:0xffca7d,'shade')
  relief(ctx,d,0,4.34,1.231,19.948,.479,2.18)
}
