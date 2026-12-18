import { HALF, TAU, cos, sin, tint } from './draft.js'
import { windowRise } from './navigation.js'
import { patch, spot, rim } from './pigment.js'
import { lamp } from './ornament.js'

const iron=0x040910, frame=0x091021, stone=0x151e34, plum=0x321a32

export function westLight(d) {
  // Leaded sidelights and the clear central glass of the three-part window.
  d.block(0,.002,0,5.896,.72,.421,frame,'paint')
  d.block(0,.645,.06,5.868,.055,.488,0x4e536b,'slate')
  d.block(0,.714,.071,5.865,.051,.555,[1.19,1.31,1.738],'slate')
  d.block(0,.761,.075,5.864,.022,.538,0x141e38,'paint')
  d.block(0,7.094,0,5.896,1.037,.389,iron,'paint')
  d.block(0,7.148,.118,5.868,.186,.346,0x0c1227,'paint')
  d.block(0,7.318,.118,5.882,.037,.366,0x17203d,'paint')
  d.block(0,7.487,.094,5.861,.144,.379,0x090f1b,'paint')
  d.block(0,7.611,.093,5.884,.033,.389,0x141a32,'paint')
  d.panel(-.132,.777,.003,3.599,6.319,0x162143,'frost')
  for (const s of [-1,1]){
    d.at(-.13,0,0,0,()=>{
      d.block(s*2.336,.756,-.054,1.079,6.416,.254,0x6873a0,'slate')
      d.block(s*2.061,.756,.102,.248,6.416,.158,[1.488,1.636,2.583],'slate')
      d.block(s*1.878,.761,.086,.159,6.404,.259,iron,'paint')
      d.block(s*1.771,.764,.01,.069,6.422,.144,iron,'paint')
      d.block(s*1.469,.767,.017,.098,6.427,.158,iron,'paint')
      d.block(s*1.143,.764,.033,.084,6.393,.172,iron,'paint')
      for(const y of [2.392,3.817,6.223]){
        d.block(s*1.305,y,.012,.331,.066,.139,iron,'paint')
        if(y!==6.223)d.block(s*1.62,y,.018,.317,.069,.118,iron,'paint')
      }
      for(const t of [-1,1]){
        const y=t>0?6.669:1.266
        d.rod([s*1.161,y,.042],[s*1.485,y-t*.383,.042],.039,iron,'paint',4)
      }
    })
  }
  for(const y of [1.183,6.634])d.block(-.13,y,.031,3.564,.091,.187,iron,'paint')
}

export function eclipsePiers(ctx,d) {
  // Dark marble with the edge of each flute polished by reflected blue.
  for(const s of [-1,1]){
    const x=-12.215,z=5.628+s*3.041
    d.at(x,0,z,0,()=>{
      const n=31
      const pt=(a,r,y)=>[r*cos(a),y,r*sin(a)]
      for(let i=0;i<n;i++){
        const a=TAU*i/n,b=TAU*(i+1)/n,c=(a+b)*.5
        const path=[[a,.852],[c-.064,.852],[c-.021,.793],[c+.043,.801],[c+.067,.852],[b,.852]]
        for(let j=1;j<path.length;j++){
          const p=path[j-1],q=path[j],k=[0,.341,.968,.238,.69,.265][j]
          const dark=tint([.922,1.021,1.54],k*.788)
          patch(d,[pt(...p,.75),pt(...q,.75),pt(...q,7.399),pt(...p,7.399)],
            [dark,dark,tint(dark,.651),tint(dark,.651)],'slate')
        }
      }
      for(const [y,h,r,col] of [[0,.376,.978,.273],[.376,.144,.922,.566],[.521,.063,.923,.286],[.584,.073,.966,.567],
        [.657,.065,.992,.137],[.722,.063,.983,.916],[7.34,.158,.885,.712],[7.493,.082,.946,.702],
        [7.573,.105,.964,.189],[7.666,.099,.991,.936],[7.756,.23,1.062,.767]]) {
        d.column(0,y,0,r,h,tint([.9,.996,1.44],col),'slate',r,48)
      }
      for(const y of [.719,.788,7.477,7.669,7.725])d.ring(0,y,0,.967,.019,stone,'paint',44)
    })
    ctx.nav.wall(x,96,z,1.835,7.957,1.835,true)
  }
}

function dais(d) {
  const c=0x070a13
  const point=(x,z)=>[x,.011+windowRise(x,z),z]
  const ramp=[[-7.59,4.212],[-8.207,4.803],[-8.207,5.723],[-7.59,6.23]]
  d.face(ramp.map(q=>point(...q)),0x070a12,'paint')
  d.face([point(-8.207,4.803),point(-12.332,4.803),point(-12.332,5.723),point(-8.207,5.723)],iron,'paint')
  for(const [edge,rise] of [[4.212,.591],[6.23,-.507]]){
    d.face([point(-7.59,edge),point(-12.331,edge),point(-12.331,edge+rise),point(-8.207,edge+rise)],c,'paint')
  }
  for(const x of [-7.681,-7.82,-8.164,-8.244,-8.341]) {
    d.block(x,.011+windowRise(x,5.13),5.26,.017,.007,.906,0x121423,'paint')
  }
  // The rose cast from the two tall lights breaks around the bases of the
  // armchairs. Their two narrow uprights cast long diagonal shadows.
  const p=points=>points.map(([x,z])=>[x,.022,z])
  const blush=0x301620, bright=0x392026, deep=0x120d19
  patch(d,p([[-7.31,5.477],[-7.311,5.027],[-6.707,4.872],[-6.672,5.016]]),[bright,blush,0x251320,0x140f17])
  patch(d,p([[-6.707,4.872],[-6.672,5.016],[-6.291,5.072],[-6.329,4.551]]),[0x251320,0x140f17,0x070914,deep])
  patch(d,p([[-6.935,5.773],[-6.875,5.612],[-6.35,5.156],[-6.076,5.089]]),[blush,blush,deep,0x070913])
  patch(d,p([[-6.935,5.773],[-6.076,5.089],[-6.023,6.479],[-6.784,6.081]]),[blush,0x070915,deep,0x200f1b])
  d.face([[-6.618,.023,6.422],[-6.64,.023,6.187],[-5.968,.023,6.22],[-6.003,.023,6.372]],0x080912,'paint')
  d.face([[-6.823,.023,6.179],[-6.876,.023,6.071],[-6.097,.023,5.923],[-6.093,.023,5.989]],0x0f0b18,'paint')
}

// A continuous upholstered silhouette. Two seams pick up the light from the
// table behind it. Everything below the shoulder of the chair falls into ink.
function armchair(ctx,d,x,z,angle,c,k=1) {
  const y=windowRise(x,z)
  d.at(x,y,z,angle,()=>{
    d.column(0,.013,0,.234*k,.394*k,iron,'paint',.267*k,22)
    d.column(0,.391*k,0,.273*k,.066*k,0x070a12,'paint',.255*k,24)
    const p=(a,r,y)=>[r*sin(a)*k,y*k,-r*cos(a)*k]
    let last
    for(let i=-18;i<=18;i++){
      const a=2.311*i/18
      const t=Math.min(1,Math.abs(i/12))
      const h=.607+.369*Math.pow(Math.max(0,cos(t*HALF)),.814)-y*.667/k
      const next=[p(a,.242,.143),p(a,.281,.441),p(a,.291+.075*(h-.613),h-.013),p(a,.259+.074*(h-.613),h),p(a,.237,.417)]
      if(last){
        for(let j=0;j<4;j++){
          const shade=j===2?tint(c,Math.max(.071,.126+.299*cos(a))):0x040910
          d.face([last[j],next[j],next[j+1],last[j+1]],shade,'paint')
        }
        d.rod(last[2],next[2],.0041,tint(c,.515+.32*cos(a)),'paint',5)
        if(Math.abs(i)<=10)d.rod(last[3],next[3],.0026,tint(c,.32+.17*cos(a)),'paint',5)
        if(i===-11||i===12)d.chain(next.slice(0,3),.0038,tint(c,.183),'paint',4)
      } else d.face(next,frame,'paint')
      last=next
    }
    d.face(last,frame,'paint')
  })
  ctx.nav.wall(x,96,z,.586*k,.996*k,.586*k,true)
}

function silk(ctx,d,red) {
  const color=red?0xa50713:0xf98b31
  for(const [y,r,t,h,c] of [[0,.083,.083,.011,0x4c2520],[.011,.077,.024,.013,0x7c3920],[.024,.021,.012,.109,0x613322],
    [.133,.017,.022,.037,0xb55427],[.17,.018,.019,.044,0xd77e3c]])d.column(0,y,0,r,h,c,'paint',t,18)
  d.ring(0,.012,0,.081,.002,0xf09348,'paint',22)
  const low=.169,high=.336
  const p=(a,r,y)=>[r*cos(a),y,r*sin(a)]
  const n=12
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const t=tint(color,.83+.14*cos(a*2))
    const s=red?tint(0xd4111e,.718):tint(0xffca78,1.12)
    patch(d,[p(a,.117,low),p(b,.117,low),p(b,.081,high),p(a,.081,high)],[t,t,s,s])
    d.rod(p(a,.117,low),p(a,.081,high),.0017,tint(color,.558),'paint',4)
    d.rod(p(a,.081,high),p(b,.081,high),.0021,tint(color,.66),'paint',4)
  }
  d.disc(0,high-.002,0,.081,.081,0xffcc72,'paint',n)
  spot(d,0,.002,0,.447,.388,red?0x783220:0xbc6031)
  lamp(ctx,...d.world(0,.237,0),red?0xff3622:0xff8d37,1.221,red?.174:.335,1.73,red?.733:1.15)
}

function drinks(ctx,d,x,z,shade,teaService,programs) {
  d.at(x,0,z,0,()=>{
    const r=.504
    d.column(0,.013,0,.209,.061,iron,'paint',.166,18)
    d.column(0,.071,0,.067,.593,iron,'paint',.046,16)
    d.column(0,.635,0,.064,.079,iron,'paint',.236,16)
    d.column(0,.705,0,r,.066,0x6e7497,'slate',r,44)
    d.disc(0,.772,0,r,r,[1.58,1.872,2.412],'slate',52)
    d.ring(0,.772,0,r,.00151,0x555775,'paint',44)
    if(!shade)return
    d.at(0,.773,0,0,()=>silk(ctx,d,shade<0))
    if(shade>0)teaService(d,'pot')
    else {
      teaService(d,'cup')
      d.at(-.091,.002,-.488,0,()=>programs(d,1))
      d.at(.044,.776,-.221,.34,()=>{
        d.disc(0,0,0,.095,.114,0x110913,'paint',18)
        d.block(-.011,.001,0,.115,.006,.218,0x342332,'paint',.005)
        d.face([[-.06,.007,-.087],[.037,.007,.08],[-.057,.031,.081]],0x51414e,'paint')
        d.rod([-.021,.013,.081],[.003,.018,-.079],.0052,0x927679,'paint',7)
        d.ball(.01,.021,-.073,.014,.006,.026,0xaa8e84,'paint',10)
        d.rod([.001,.017,.093],[.027,.021,-.069],.0035,0xc69579,'paint',7)
        d.ball(.023,.022,-.069,.009,.005,.022,0xc9a887,'paint',10)
      })
    }
  })
  ctx.nav.wall(x,96,z,1.036,.776,1.036,true)
  if(shade)ctx.nav.wall(x,96.773,z,.227,.341,.227,true)
}

export function supperClub(ctx,d,teaService,programs) {
  d.block(-7.287,.0086,5.708,9.26,.0019,6.359,0x050911,'paint')
  dais(d)
  drinks(ctx,d,-8.044,6.482,-1,teaService,programs)
  drinks(ctx,d,-7.784,4.192,1,teaService,programs)
  drinks(ctx,d,-6.101,6.784,0)
  for(const args of [
    [-8.424,5.897,.032,0x394d98,.919],[-8.056,7.314,Math.PI,0x713449,.979],
    [-8.632,4.498,Math.PI*.915,0x623338,.938],[-7.493,3.496,.04,0x713143,.964],
    [-5.724,6.186,-.228,0x553353,.891],[-6.368,7.511,Math.PI,0x283766,.879]
  ])armchair(ctx,d,...args)
}
