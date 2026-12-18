import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { bend } from './crownWire.js'
import { bronze, straw, honey, milk, patina, ink, marine, pair } from './marketGlass.js'

// Patterns for the bender. Dimensions in tenths of cap height.
// The channel returns rather than a drop shadow carry the letters in
// profile under both ends of the market canopy.
const arc=(x,y,w,h,from,to,n)=>Array.from({length:n+1},(_,i)=>{
  const a=from+(to-from)*i/n
  return [x+w*cos(a),y+h*sin(a)]
})
const bowl=[[.617,.052],[.617,9.93],...arc(3.873,7.171,2.931,2.759,TAU*.25,-TAU*.25,14),[1.272,4.412]]
const bar=[[.614,0],[.614,10]]
const type={
 P:[bowl],
 E:[[[6.727,10],[.61,10],[.61,0],[6.727,0]],[[1.287,3.835],[5.661,3.835]]],
 A:[[[.042,0],[3.126,10],[4.076,10],[7.184,0]],[[1.428,2.829],[5.833,2.829]]],
 C:[arc(3.661,5,3.473,5.085,.612,TAU-.612,22)],
 O:[arc(3.617,5,3.589,5.172,0,TAU,26)],
 K:[bar,[[6.913,10.037],[1.133,3.156]],[[3.128,4.902],[7.169,.046]]],
 M:[[[.22,0],[.22,9.934],[3.708,3.828],[7.074,9.934],[7.074,0]]],
 R:[bowl,[[3.327,4.229],[6.851,.062]]],
 T:[[[.074,10],[7.069,10]],[[3.572,9.381],[3.572,0]]]
}

function channel(d,x,y,path,step){
  const q=path.map(([a,b])=>[x+(a-3.593)*.103,y+.102*b])
  const loop=Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])<.001
  const profile=[[-.077,.484,bronze],[-.071,.697,bronze],[-.049,.718,straw],[-.037,.708,honey],
    [.037,.708,milk],[.049,.718,straw],[.071,.697,bronze],[.077,.484,bronze]]
  const cross=(i)=>{
    const u=q[i],left=q[i-1]??(loop?q.at(-2):q[0]),right=q[i+1]??(loop?q[1]:q.at(-1))
    const dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
    const a=i===0&&!loop?dir(u,right):dir(left,u)
    const b=i===q.length-1&&!loop?a:dir(u,right)
    const nx=-sin(a)-sin(b),ny=cos(a)+cos(b)
    const scale=1/Math.max(.627,1+cos(a-b))
    return profile.map(([w,z])=>[u[0]+nx*w*scale,u[1]+ny*w*scale,z+.009*step])
  }
  let previous=cross(0)
  for(let i=1;i<q.length;i++){
    const current=cross(i)
    for(let j=0;j<7;j++){
      const c=j===3?tint(milk,1.371):profile[j][2]
      const b=j===3?tint(0xffd286,1.26):profile[j+1][2]
      patch(d,[previous[j],current[j],current[j+1],previous[j+1]],[c,c,b,b],j===3?'diffuser':'hammered')
    }
    if(!loop&&i===1)d.face(previous,straw,'hammered')
    if(!loop&&i===q.length-1)d.face(current,straw,'hammered')
    previous=current
  }
}

function palmette(d,s){
  for(let j=-3;j<=3;j++){
    const n=Math.abs(j),u=7.945+n*.061
    const start=[s*u,7.772+.123*j,.573],tip=[s*(9.733-.224*n),7.772+.211*j,.544]
    const mid=[s*(8.213+.157*n),7.762+.194*j,.898]
    const top=[mid[0],mid[1]+.071,.646],bottom=[mid[0],mid[1]-.071,.649]
    patch(d,[mid,start,top,tip],[0xc18b49,marine,honey,bronze],'hammered')
    patch(d,[mid,tip,bottom,start],[patina,0x78c1aa,marine,ink],'cloisons')
    d.rod(start,mid,.022,straw,'hammered',5)
    d.rod(mid,tip,.028,j%2?honey:0x9de5cf,'diffuser',5,.012)
  }
  const x=s*7.709
  d.ball(x,7.772,.512,.261,.447,.268,bronze,'hammered',16)
  d.ball(x,7.772,.681,.177,.357,.181,0x218c7b,'cloisons',16)
  d.ball(x,7.842,.838,.073,.129,.067,0xb7ffe6,'diffuser',10)
}

export function fascia(d){
  d.block(0,6.839,.333,20.534,1.819,.223,0x21202b,'marble',.064)
  for(let i=-5;i<=5;i++){
    const u=i*1.821
    patch(d,[[u-.904,6.982,.451],[u+.904,6.982,.451],[u+.904,8.578,.451],[u-.904,8.578,.451]],
      [ink,marine,ink,0x1b3034],'cloisons')
  }
  for(const k of pair){
    const y=7.772+k*.887
    d.block(0,y-.045,.495,20.677,.091,.396,bronze,'hammered',.043)
    d.block(0,y-.011,.701,20.657,.028,.027,straw,'diffuser')
    d.rod([-9.844,y-.101*k,.481],[9.844,y-.101*k,.481],.022,bronze,'hammered',7)
    palmette(d,k)
    for(let j=0;j<5;j++){
      const x=k*(10.336+.117*(j-2))
      d.column(x,5.926+.167*j,.654,.067,2.774-.167*j,j%2?bronze:patina,'hammered',.058,8)
      d.column(x,6.126+.167*j,.727,.026,2.324-.142*j,j%2?0x64d7ba:straw,'diffuser',.026,6)
    }
  }
  const name='PEACOCK MARKET'
  for(let i=0;i<name.length;i++){
    const c=name[i]
    if(c===' ')continue
    const x=(i-6.5)*1.068+(i<7?.217:-.217)
    for(const [step,shape]of type[c].entries())channel(d,x,7.264,shape,step)
  }
  const x=.534
  const points=[[x,8.053,.645],[x+.156,7.77,.645],[x,7.487,.645],[x-.156,7.77,.645]]
  bend(d,[...points,points[0]],.034,straw,'hammered',5)
  for(let i=0;i<4;i++)patch(d,[points[i],points[(i+1)%4],[x,7.77,.791]],[honey,i%2?0x86dfc8:0x399893,straw],'cloisons')
}
