import { HALF, TAU, sin, cos } from './draft.js'
import { print } from './lanewaysInk.js'

const coal=0x101628,teal=0x193242,verdigris=0x296267,oxblood=0x46192a
const bronze=0x734337,brass=0xc4945b,gilt=0xffc579,ice=0x8cebf2
const pair=[-1,1]

// A collar and evening shirt cut from folded enamel. The clear return
// tube is clipped into the brass backing on either side of the blade.
function shirt(d){
  const tube=(pts,c,r=.014)=>{
    const path=pts.map(([x,y])=>[x,y,.197])
    d.chain(path,r,c,'lamp',6)
    for(let i=0;i<path.length;i+=3){
      const [x,y,z]=path[i]
      d.rod([x,y,.137],[x,y,z],r*1.53,bronze,'metal',6)
    }
  }
  for(let i=0;i<12;i++){
    const t=i/12*TAU,a=.626*cos(t),b=.666*sin(t)
    d.rod([.472*cos(t),1.567+.492*sin(t),.152],[a,1.567+b,.152],.012,brass,'metal',5,.021)
  }
  for(const s of pair){
    const frame=[[0,1.116],[.319,1.116],[.327,1.726],[.418,1.638],[.511,1.846],[.303,2.008],[.183,2.037],[0,1.826]]
    const face=(arr,c)=>{
      const p=arr.map(([u,v,w])=>[u*s,v,w])
      d.face(s<0?p.reverse():p,c,'metal')
    }
    face([[0,1.117,.153],[.317,1.129,.149],[.32,1.913,.149],[0,1.863,.156]],verdigris)
    face([[.334,1.803,.152],[.437,1.732,.151],[.496,1.837,.151],[.306,2.002,.152]],teal)
    face([[0,1.827,.182],[.147,1.732,.166],[.236,1.903,.162],[.194,2.039,.16]],brass)
    tube(frame.map(([x,y])=>[s*x,y]),ice,.017)
    tube([[.186*s,2.091],[.236*s,1.917],[.141*s,1.721],[s*.057,1.788]],gilt)
    d.rod([.056*s,1.164,.162],[.056*s,1.751,.174],.011,bronze,'metal',4)
    const edge=Array.from({length:16},(_,i)=>{
      const a=1.298*(i/7.5-1)
      return [s*.737*cos(a),1.566+.788*sin(a)]
    })
    tube(edge,0xf29458,.012)
  }
  tube([[-.186,2.091],[0,2.102],[.186,2.091]],gilt)
  for(const y of [1.299,1.483,1.666])d.ball(0,y,.189,.028,.028,.021,0xffe9be,'lamp',6)
  for(let j=0;j<2;j++){
    const y=.682+j*.092
    const wave=Array.from({length:17},(_,i)=>[(i-8)*.073,y+.034*cos(i*.783)])
    tube(wave,j?ice:0x2887ac,.013)
  }
}

function board(d){
  d.block(0,.132,0,1.706,2.273,.236,teal,'metal',.06)
  for(const s of pair){
    d.block(s*.817,.138,0,.117,2.289,.297,bronze,'metal',.037)
    for(let k=0;k<10;k++){
      const y=.298+.213*k
      d.ball(s*.877,y,0,.032,.032,.032,k%2?brass:gilt,k%2?'metal':'lamp',5)
    }
    d.at(0,0,0,s===1?0:Math.PI,()=>{
      d.panel(0,.237,.124,1.49,2.037,coal,'metal')
      for(const k of pair){
        d.block(k*.756,.203,.138,.026,2.204,.044,brass,'metal')
        d.rod([k*.789,.236,.149],[k*.788,2.339,.149],.01,verdigris,'metal',5)
      }
      print(d,'wash',0,.221,.166,1.478,.386,0xffddac)
      shirt(d)
    })
  }
  for(const y of [.087,2.373]){
    d.block(0,y,0,1.831,.121,.343,brass,'metal',.037)
    d.block(0,y+.023,0,1.897,.036,.356,coal,'metal',.016)
  }
  for(let j=0;j<3;j++)d.block(0,.011-j*.071,0,1.621-.373*j,.084,.267-.021*j,j%2?bronze:teal,'metal',.033)
}

function blade(ctx,d,obstacle,x){
  for(const y of [3.81,6.116]){
    d.block(x,y-.131,.208,.342,.348,.366,teal,'metal',.047)
    d.block(x,y-.093,.422,.286,.256,.113,bronze,'metal',.036)
    for(const u of pair)for(const v of pair)d.ball(x+u*.091,y+.042+v*.079,.481,.027,.027,.026,brass,'metal',6)
    const reach=y<4?1.714:3.493
    d.rod([x,y+.014,.426],[x,y+.014,reach],.071,coal,'metal',8)
    d.rod([x,y+.074,.426],[x,y+.074,reach+.059],.029,brass,'metal',5)
    for(const z of [.572,1.118,1.432,reach-.06])d.rod([x,y+.016,z-.047],[x,y+.016,z+.046],.095,bronze,'metal',8,.095,true)
  }
  d.rod([x,3.819,.628],[x,6.137,1.568],.043,brass,'metal',6)
  const scroll=Array.from({length:33},(_,i)=>{
    const a=TAU*i/25,R=.437-.011*i
    return [x,4.881-R*cos(a),1.025+R*sin(a)]
  })
  d.chain(scroll,.024,bronze,'metal',5)
  d.rod([x,4.443,1.025],[x,3.816,1.161],.037,bronze,'metal',5)
  d.rod([x,5.195,1.014],[x,6.119,.883],.039,bronze,'metal',6)
  for(const z of [1.992,3.19]){
    d.rod([x,5.734,z],[x,6.166,z],.029,brass,'metal',6)
    for(const y of [5.796,6.097])d.column(x,y,z,.072,.093,bronze,'metal',.071,8)
  }
  d.at(x,3.291,2.591,HALF,()=>board(d))
  obstacle(ctx,d,x,2.584,.471,1.936,3.086,3.137)
  obstacle(ctx,d,x,.918,.362,1.777,2.664,3.658)
}

// Riveted steam-press gallery. Air and window light show through its deck.
// Braces line up with the masonry piers, between the existing gas lights.
function press(ctx,d,obstacle,span,begin){
  const along=u=>begin-span*u
  const bars=12
  function frame(i,y,delta=0){
    const q=i/bars
    return [along(q),y,1.411+.181*sin(q*Math.PI)+delta]
  }
  for(let i=0;i<bars;i++){
    const low=4.012
    const a=frame(i,low)
    const band=(y,t,z,color,material='metal')=>{
      // The local x axis of the street is reversed here.
      d.face([frame(i+1,y,z),frame(i,y,z),frame(i,y+t,z),frame(i+1,y+t,z)],color,material)
    }
    band(3.973,.239,0,i%3?teal:verdigris)
    band(3.992,.027,.011,brass)
    band(4.136,.054,.013,bronze)
    band(4.157,.014,.021,0xffb465,'lamp')
    d.rod([a[0],4.143,.21],frame(i,4.143),.048,coal,'metal',5)
    for(let j=0;j<6;j++){
      const x=along((i+j/6)/bars)
      d.rod([x,4.127,.197],frame(i+j/6,4.127),.021,bronze,'metal',4)
    }
    for(const y of [4.192,4.346,4.967,5.152])
      d.rod(frame(i,y),frame(i+1,y),y===5.152?.043:.023,y>5?brass:bronze,'metal',5)
    d.column(a[0],4.075,a[2],i%3?.019:.052,1.101,coal,'metal',.028,6)
    for(const k of [.12,.88])d.rod(frame(i+k,4.301),frame(i+k,4.996),.013,verdigris,'metal',4)
    for(const s of pair)d.chain([frame(i+.5,4.335),frame(i+.5+s*.337,4.662),frame(i+.5,4.986)],.021,brass,'metal',4)
    d.rod(frame(i+.5,4.339),frame(i+.5,4.983),.014,bronze,'metal',5)
    d.ball(...frame(i+.5,4.662),.067,.092,.031,verdigris,'metal',6)
    d.ball(...frame(i+.5,4.662),.044,.068,.045,i%3===1?gilt:brass,i%3===1?'lamp':'metal',6)
  }
  for(const end of [0,bars]){
    const [x,y,z]=frame(end,4.126)
    for(const h of [4.167,4.371,5.092,5.153])d.rod([x,h,.124],[x,h,z],.031,bronze,'metal',5)
    for(let i=0;i<4;i++)d.column(x,y,.288+.376*i,.034,1.001,coal,'metal',.027,5)
  }
  for(let j=0;j<=3;j++){
    const [x,y,z]=frame(j*4,3.952)
    const foot=[x,3.158,.311],top=[x,4.111,z]
    d.block(x,3.111,.265,.179,.945,.195,teal,'metal',.047)
    d.column(x,3.924,z,.086,1.303,bronze,'metal',.053,6)
    d.rod(foot,top,.063,bronze,'metal',6,.051)
    d.rod([x,3.264,.321],[x,3.897,z-.047],.022,brass,'metal',5)
    d.ball(x,5.241,z,.073,.117,.073,gilt,'lamp',7)
    d.block(x,4.012,z+.023,.174,.188,.087,bronze,'metal',.027)
    for(const u of pair)for(const v of pair)d.ball(x+.046*u,4.104+.06*v,z+.069,.017,.017,.014,brass,'metal',5)
  }
  obstacle(ctx,d,along(.5),.897,span+.211,1.613,1.516,3.912)
  for(let j=0;j<=3;j++)obstacle(ctx,d,along(j/3),.868,.202,1.409,.809,3.108)
}

export function washHouse(ctx,d,wall,r){
  function obstacle(c,f,x,z,w,depth,h,bottom){
    wall(c,f,x,z,w,depth,h,bottom)
    const a=Math.abs(f.c),b=Math.abs(f.s)
    c.nav.air?.(...f.world(x,bottom,z),a*w+b*depth,h,a*depth+b*w)
  }
  blade(ctx,d,obstacle,r+.98)
  press(ctx,d,obstacle,8.71,-r-.707)
}
