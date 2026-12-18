import { Draft, HALF, rectangle, random, tint } from './draft.js'
import { linerFinish } from './linerFinish.js'
import { packetCourse, packetDeck, packetPort, packetRail, packetTrim } from './packetPlate.js'
import { glint, iron, brass, dark, honey, red, green } from './tidework.js'
import { steamship } from './channel.js'
import { waterLevel } from './river.js'

const hull=0x0a162c, tape=0xdca56e, snow=0xc1ac99, carmine=0xcc3036, sill=0x71474a
// Longitudinal lines of the riveted hull. The top rail follows the sheer
// instead of lying on a plane. At the bow the forward rake exposes the red
// antifouling paint right down to the waterline.
const stations=[
  [-27.879,.057,1.144],[-27.19,.894,1.087],[-25.83,2.131,.924],
  [-23.763,3.763,.703],[-21.05,5.117,.432],[-18.797,5.896,.251],
  [-14.67,6.488,.071],[-11.11,6.612,0],[-6.5,6.679,0],[3.77,6.679,0],
  [10.44,6.634,0],[16.096,6.527,.047],[20.637,6.16,.183],[23.311,5.821,.293],
  [25.67,4.97,.368],[27.032,3.398,.477],[27.786,1.736,.494],[27.96,.079,.503]
]

function plank(i,side,y,breadth=.999) {
  const [z,x,rise]=stations[i]
  const water=Math.max(0,1-y/3.314)
  return [x*side*breadth,y+rise*Math.max(0,1-water*.817),z+(z<0?1:-.612)*water*rise]
}

function finishHull(ctx,d) {
  const r=random(4451)
  const strakes=[
    [-2.54,-.621,.773,.873,0x591e2b],[-.621,.529,.873,.962,0xbe2833],
    [.529,.729,.962,.967,0xad655b],[.729,2.582,.967,.995,hull],
    [2.582,2.673,.995,.997,0x23405c],[2.673,4.081,.997,1,hull],
    [4.081,4.23,1,1.009,0xb1826b],[4.23,4.609,1.009,1.008,0xf3c598],
    [4.609,4.738,1.008,1.013,0x93554a]]
  for(let i=0;i<stations.length-1;i++){
    const j=i+1
    const face=(p,s,c,kind)=>d.face(s===1?p:p.reverse(),c,kind)
    for(const s of [-1,1]){
      for(const [a,b,l,f,color] of strakes){
        const seed=r()
        const corners=[plank(i,s,a,l),plank(i,s,b,f),plank(j,s,b,f),plank(j,s,a,l)]
        if(color===hull)packetCourse(d,...corners,s,i,a>2?1:0,seed)
        else face(corners,s,tint(color,.783+.234*seed),a>4?'nickel':'shell')
      }
      const p=plank(i,s,4.74),q=plank(j,s,4.74)
      const width=Math.hypot(q[0]-p[0],q[2]-p[2])
      const n=Math.max(1,Math.round(width/1.357))
      for(let k=0;k<n;k++){
        const t=(k+.5)/n
        const x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,z=p[2]+(q[2]-p[2])*t
        packetRail(d,x,y,z,p,q,s,k===Math.floor(n*.5)&&[4,7,9,11,13].includes(i))
        if(Math.abs(z)>25.91)continue
        const lit=r()<.653
        const point=plank(i,s,3.238),v=plank(j,s,3.238)
        const X=point[0]+(v[0]-point[0])*t,Y=point[1]+(v[1]-point[1])*t
        packetPort(ctx,d,[X,Y,z],point,v,s,lit,(k+i)%7,i%3===0)
      }
      packetTrim(d,p,q,s)
    }
    d.face([plank(i,-1,4.738),plank(j,-1,4.738),plank(j,1,4.738),plank(i,1,4.738)],0x725250)
  }
  packetDeck(ctx,d)
}


// Sight lines through the dinner saloon. The chairs and linen are well behind
// the rails, so they move past successive panes as the Vesper draws alongside.
function salon(ctx,d,n,stride,length,height,r) {
  const glow=0xffbd69
  const drapes=[0x7a2639,0x571c2f,0x52192f]
  const timber=0x502b39,champagne=0xffdc91
  const half=length*.5
  const w=n*stride
  d.panel(0,.421,-1.921,w+.24,height-.624,0x673043,'lamp')
  d.block(0,.047,-.158,w,.566,.408,0x986158,'metal')
  d.block(0,height-.324,-.049,w,.303,.132,0x734e4d,'metal')
  d.block(0,.525,.059,w+.307,.119,.217,0xc39065,'metal')
  for(const side of [-1,1]){
    d.block((half-.472)*side,.531,-.993,.947,height-.699,1.972,0x8b4f46)
    d.block((half-.476)*side,.518,-.012,.951,height-.76,.066,snow,'metal')
  }
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*stride,a=u-stride*.5,b=u+stride*.5
    const tone=tint(glow,.537+.631*r())
    d.panel(u,.461,-1.907,stride-.015,height-.712,tone,'lamp')
    d.panel(u,1.595,-1.894,stride-.172,.247,tint(champagne,.68+r()*.527),'lamp')
    d.panel(u,.78,-1.892,stride,.065,0xb4764c,'lamp')
    d.panel(u,1.51,-1.885,stride,.047,0xb46b4e,'lamp')
    d.block(a,.557,-.063,.158,height-.684,.286,0x825050,'metal')
    d.block(a,.561,.075,.083,height-.712,.05,snow,'metal')
    d.block(u,1.735,-.013,stride,.043,.116,sill,'metal')
    if(i%3===1){
      d.block(u,1.741,.034,.038,.327,.107,sill,'metal')
      d.column(u,1.735,-.733,.022,.462,timber,'metal',.028,5)
      d.column(u,1.585,-.733,.209,.169,tint(champagne,1.38),'lamp',.066,8)
      d.column(u,1.559,-.733,.221,.026,0xc78352,'lamp',.222,8)
      d.ball(u,1.551,-.733,.092,.067,.092,tint(champagne,1.98),'lamp',6)
      glint(ctx,d,u,1.648,-.693,0xff9c3e,.529)
    }
    if(i%3!==1||i===n-1) {
      const s=i%3===0||i===n-1?-1:1
      const x=s===1?a:b,k=1.982
      for(let j=0;j<2;j++){
        const w=(j?.267:.368)*(i%4===0?1.27:1)
        const v=x+s*.112
        const y=1.028+j*.067,z=-.193+j*.036
        const curve=[[x,k,z],[x+s*w,k,z],[v,y,z],[x+s*w*.628,.586,z],[x,.586,z]]
        const c=drapes[(i+j)%3]
        d.face((s>0?curve.slice(0,3).reverse():curve.slice(0,3)),c,'lamp')
        const lower=[curve[0],curve[2],curve[3],curve[4]]
        d.face(s>0?lower.reverse():[curve[4],curve[0],curve[2],curve[3]],c,'lamp')
        d.panel(x+s*w*.291,y,z+.013,w*.462,.045,0xe7a052,'lamp')
      }
    }
    if(i%3)continue
    // Three windows to a table. Low shade lamps and a pair of glasses are
    // visible across the runner, especially from the opposite embankment.
    const v=u+stride
    d.column(v,.614,-.981,.532,.185,0xcf7160,'lamp',.466,10)
    d.column(v,.799,-.981,.473,.039,0xffcf98,'lamp',.451,10)
    d.column(v,.823,-.954,.025,.324,0x6c392d,'metal',.018,6)
    d.column(v,1.115,-.954,.198,.139,0xff9358,'lamp',.136,9)
    d.column(v,1.113,-.954,.193,.027,tint(champagne,1.74),'lamp',.197,9)
    for(const s of [-1,1]){
      const x=v+.332*s
      d.panel(x,.831,-.824,.015,.094,0x996057,'lamp')
      d.column(x,.889,-.824,.019,.09,0x7b1939,'lamp',.059,6)
      d.column(x,.981,-.824,.065,.024,0xffcb7a,'lamp',.072,6)
      const seated=r()<.72
      const p=v+s*(.652+r()*.189),z=-1.021+.073*r()
      const dress=s===1?0x432239:0x2a1c2e
      d.block(p+s*.149,.558,z,.189,seated?.452:.507,.443,0x773447,'metal',.073)
      if(!seated)continue
      const h=1.185+r()*.121
      d.column(p,.617,z,.177,h-.797,dress,'stone',.206,7)
      d.ball(p,h-.202,z,.183,.08,.213,dress,'stone',6)
      d.ball(p-s*.058,h,z,.113,.149,.113,0x602e36,'lamp',7)
      d.ball(p-s*.041,h+.049,z,.127,.122,.123,dress,'stone',7)
      if(s>0)d.ball(p+.07,h+.019,z,.084,.097,.089,dress,'stone',6)
      d.rod([p,h-.187,z+.135],[v+s*.401,.869,z+.151],.06,dress,'stone',5)
    }
  }
}

function deck(ctx,d,z,y,len,w,tall,trunks) {
  const r=random(Math.floor(y*127))
  if(trunks){
    d.block(0,y,z,w,.574,len,0xab8078,'stone',.861)
    d.block(0,y,z,w-3.859,tall,len,0xab8078,'stone',.17)
    for(const side of [-1,1])d.block(0,y,z+side*(len*.5-.469),w,tall,.938,0xab8078,'stone',.331)
    d.block(0,y+tall-.256,z,w,.253,len,0xab8078,'stone',.861)
  }else d.block(0,y,z,w,tall,len,0xab8078,'stone',.861)
  d.block(0,y+.09,z,w+.241,.194,len+.236,0x6d454a,'metal',.942)
  d.block(0,y+tall-.087,z,w+1.017,.216,len+.891,snow,'metal',1.033)
  d.block(0,y+tall+.128,z,w+1.03,.086,len+.902,0xb58566,'metal',1.041)
  for(const s of [-1,1]){
    d.at(w*.5*s,y,z,s*HALF,()=>{
      const n=Math.max(4,Math.round((len-1.877)/1.318)),stride=(len-1.882)/n
      if(trunks) {
        salon(ctx,d,n,stride,len,tall,r)
        for(let i=-4;i<=4;i++){
          const x=i*len*.107
          d.column(x,.138,.49,.066,tall-.276,snow,'metal',.068,6)
          d.column(x,.189,.49,.087,.193,tape,'metal',.068,6)
          d.column(x,tall-.276,.49,.071,.152,tape,'metal',.123,6)
        }
        d.block(0,.423,.038,len-1.53,.069,.127,0x975f5a,'metal')
        return
      }
      d.panel(0,.48,.021,len-1.739,tall-.713,dark)
      for(let i=0;i<n;i++){
        const u=(i+.5)*stride-.5*n*stride
        const color=tint(i%5===2?0xdb784a:0xffbd6a,.434+.88*r())
        d.panel(u,.667,.031,stride*.792,tall-.981,color,'lamp')
        d.panel(u,tall-.571,.053,stride*.792,.058,sill)
        if(i%3===1&&len>8){
          const a=u+stride*.392
          d.face([[a-.231,tall-.315,.041],[a-.089,.667,.041],[a,.667,.041],[a,tall-.315,.041]],0x8a4743,'lamp')
          d.panel(u,1.231,.047,stride*.792,.018,0xdb8e54,'lamp')
        }
        if((i+1)%2===0)d.panel(u,.649,.056,.042,tall-.966,0x775048)
        d.block(u+.514*stride,.387,.126,.097,tall-.539,.241,snow,'metal')
        if(i%5===0)glint(ctx,d,u,1.152,.085,0xffab51,.697)
      }
      d.block(0,.423,.038,len-1.53,.069,.127,0x975f5a,'metal')
    })
    d.at(0,y,z+s*len*.5,s>0?0:Math.PI,()=>{
      d.panel(0,.436,.019,w-1.693,tall-.678,dark)
      for(let i=-2;i<=2;i++){
        const u=(w-1.893)*i/5
        d.panel(u,.593,.039,(w-1.937)/5-.107,tall-.881,tint(0xffcb8a,.44+.66*r()),'lamp')
        d.panel(u,tall-.601,.054,(w-1.937)/5,.046,sill)
      }
      glint(ctx,d,0,1.031,.175,honey,1.442,4.968,.519)
    })
  }
}

function boatDeck(ctx,d) {
  // The stacks share a three-degree rake. Five distinct enamel bands keep
  // their silhouette legible at the end of the promenade.
  for(const z of [-4.414,3.749]) {
    const bands=[[0,.356,1.393,1.278,0x724346],[.343,3.009,1.247,1.258,carmine],
      [2.995,3.293,1.274,1.273,snow],[3.282,4.039,1.257,1.251,0x121526],
      [4.021,4.128,1.297,1.298,0x3d3347]]
    for(const [a,b,r,k,c] of bands) {
      d.rod([0,9.277+a,z+a*.088],[0,9.277+b,z+b*.088],r,c,'metal',22,k,b>4)
    }
    for(const s of [-1,1]){
      d.rod([s*1.5,9.232,z-2.241],[s*.908,12.745,z],.026,dark,'metal',4)
      d.rod([s*2.24,9.232,z+1.673],[s*.908,12.745,z],.026,dark,'metal',4)
      d.column(s*1.583,9.082,z,.134,.253,0xff955f,'lamp',.13,7)
    }
  }
  for(const z of [-19.862,18.81]){
    d.column(0,4.711,z,.147,9.139,0xa66a56,'metal',.057,8)
    d.rod([-1.722,11.22,z],[1.722,11.22,z],.068,brass,'metal',6)
    d.rod([-1.156,12.06,z],[1.156,12.06,z],.049,brass,'metal',6)
    d.column(0,13.719,z,.097,.31,tint(red,1.649),'lamp',.1,7)
    glint(ctx,d,0,13.95,z,red,.517,2.892,.646)
    for(const s of [-1,1]) {
      d.rod([s*3.782,4.914,z],[s*1.639,11.241,z],.029,dark,'metal',4)
      d.rod([s*1.639,11.241,z],[0,13.258,z],.026,dark,'metal',4)
      const a=z>0?1:-1
      d.rod([s*.951,12.063,z],[s*.16,5.713,27.438*a],.017,tape,'metal',4)
      d.rod([s*.953,12.063,z],[s*2.211,9.29,8.63*a],.019,dark,'metal',4)
    }
  }
  for(const s of [-1,1])for(let j=-1;j<=1;j++){
    const z=j*7.694+2.379
    d.at(s*5.193,7.428,z,0,()=>{
      d.solid(0,.193,0,rectangle(.871,4.291,.427),.434,0xd6a475,'metal',1.337)
      d.block(0,.626,0,1.182,.151,5.743,snow,'metal',.493)
      d.block(0,.762,0,1.114,.128,5.596,0x593040,'metal',.432)
      for(const a of [-1,1]){
        const k=a*1.935
        d.chain([[-.546*s,.029,k],[-.546*s,1.271,k],[-.294*s,1.622,k],[.169*s,1.643,k]],.059,snow,'metal',5)
        d.rod([0,1.623,k],[0,.767,k],.029,iron,'metal',4)
      }
    })
  }
  d.column(0,11.189,-11.487,.122,2.141,snow,'metal',.084,8)
  d.rod([0,12.933,-11.487],[0,13.291,-19.863],.019,iron,'metal',4)
  for(let j=0;j<8;j++){
    const z=-12.358-j*.9,y=12.944+j*.039
    d.face([[0,y,z],[0,y,z-.671],[0,y-.889,z-.213]],j%3===0?0xffcb67:j%3===1?0xe46146:0xeac9a7,'shade')
  }
  for(const s of [-1,1]){
    const color=s<0?red:green
    d.column(s*4.187,9.817,-11.001,.134,.272,tint(color,1.389),'lamp',.151,7)
    glint(ctx,d,s*4.187,9.951,-11.001,color,.897,3.358,.817)
    d.column(s*4.187,7.026,-11.001,.073,2.826,brass,'metal',.066,6)
    d.rod([s*4.187,8.66,-11.001],[s*2.85,9.133,-11.001],.048,snow,'metal',5)
  }
}

export function aurelia(ctx,root) {
  const {x,z}=steamship
  const clock={value:0}
  const d=new Draft(linerFinish(ctx,clock,steamship),'Rivergate • SS Aurelia')
  d.at(x,waterLevel,z,0,()=>{
    finishHull(ctx,d)
    deck(ctx,d,-.663,4.719,33.774,10.169,2.296,true)
    deck(ctx,d,-.538,7.184,25.262,7.208,1.99,false)
    deck(ctx,d,-10.851,9.306,4.026,6.291,1.904,false)
    boatDeck(ctx,d)
    // Mooring bollards at the two ends of the quay. The narrow strip between
    // wall and hull is closed to launches.
    for(const s of [-1,1]) {
      d.rod([-5.19,5.112,s*19.715],[-9.646,1.283,s*24.259],.064,0x885758,'metal',5)
      d.rod([-4.434,5.221,s*21.411],[-9.646,1.224,s*24.259],.056,0x725056,'metal',5)
      d.column(-9.646,.643,s*24.259,.166,.676,iron,'metal',.146,7)
      d.column(-9.646,1.251,s*24.259,.205,.091,brass,'metal',.217,7)
    }
  })
  const group=d.finish(root)
  ctx.updates.push((_dt,time)=>{
    clock.value=time
    const p=ctx.camera.position
    group.visible=p.x>102&&p.x<449&&p.z<125&&p.z> -362&&p.y<118
  })
}
