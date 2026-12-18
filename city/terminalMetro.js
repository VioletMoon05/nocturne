import {HALF} from './draft.js'
import {lamp} from './ornament.js'
import {wheel} from './movement.js'
import {CENTRAL as C,STAIRS as T,POSTS,stairRise} from './terminalPlan.js'
import {badge, ink, iron, glaze, shale, brass, copper, bright, gold, oak, ice, cream, sides, arc, bend, framed, light, lozenge} from './terminalCraft.js'

const ivory=0xbaae9a,jade=0x227269,black=0x080916
const {lower}=C

export function staircase(ctx,d) {
  const {x,half,start,cover,end,steps}=T
  const run=(end-start)/steps,rise=(C.hall-lower)/steps
  d.block(x,lower-.038,-start+.113,half*2+.378,6.161,.202,shale,'marble')
  for(let k=0;k<steps;k++) {
    const s=start+k*run,y=C.hall-(k+.5)*rise
    d.block(x,y-rise-.031,-s-run/2,half*2,rise+.031,run+.003,k%2?0x847973:0x84767a,'slab')
    d.block(x,y-.034,-s-run+.013,half*2-.054,.039,.065,brass,'metal')
    for(const j of sides)d.block(x+j*1.374,y+.005,-s-run/2,.057,.005,run-.073,ink,'metal')
  }
  for(const j of sides) {
    const u=x+j*half
    d.block(u+j*.113,lower,-(start+end)*.5,.224,5.817,end-start+.084,glaze,'marble')
    d.block(u+j*.061,-.247,-(start+cover)*.5,.102,.425,cover-start+.169,shale,'marble')
    d.block(u+j*.023,.166,-(start+cover)*.5,.226,.162,cover-start+.227,ink,'marble')
    d.block(u+j*.023,.317,-(start+cover)*.5,.247,.062,cover-start+.268,brass,'metal')
    for(let k=0;k<=10;k++){
      const v=-start-(cover-start)*k/10
      d.column(u,.337,v,.041,.828,brass,'metal',.036,6)
      if(k<10){
        const mid=v-.385
        d.at(u,0,mid,HALF,()=>bend(d,[[0,.372,0],[-.314,.721,0],[0,1.083,0],[.311,.721,0]],.019,copper,'metal',true))
      }
    }
    d.rod([u,1.129,-start],[u,1.129,-cover],.064,brass)
    for(const h of [1.01,1.94,3.59,4.376])d.block(u-j*.013,lower+h,-(start+end)*.5,.038,.051,end-start-.079,brass,'metal')
    for(let k=0;k<4;k++) {
      const s=10.472+k*2.321,y=stairRise(s)+1.614
      light(ctx,d,u-j*.061,y,-s,.092,.538,k%2?ice:cream,.664)
    }
    d.rod([u-j*.097,C.hall+.89,-start],[u-j*.097,lower+.89,-end],.037,brass)
    for(let k=0;k<9;k++){
      const s=start+(end-start)*k/8
      d.rod([u-j*.097,stairRise(s)+.897,-s],[u-j*.097,stairRise(s)+.011,-s],.031,copper)
    }
    d.column(u-j*.095,lower,-end,.076,1.038,copper,'metal',.076,8)
    d.ball(u-j*.095,lower+1.062,-end,.114,.114,.114,brass,'metal')
    d.column(u,.129,-start,.119,3.827,glaze,'metal',.092,10)
    light(ctx,d,u,3.967,-start,.201,.723,0xffc975,1.224)
  }
  badge(d,'↓   SUBWAY',x,3.101,-start,3.826,.791)
  d.block(x,.137,-cover,4.128,.303,.253,ink,'marble')
  d.rod([x-half+.021,1.129,-cover],[x+half-.021,1.129,-cover],.053,brass)
  for(let k=-5;k<=5;k++)d.column(x+k*.34,.416,-cover,.036,.719,brass,'metal',.031,6)
  d.at(x,0,-cover,Math.PI,()=>{
    badge(d,'EXIT',0,-1.382,.157,3.489,.616)
    for(const j of sides)d.rod([j*1.419,-.78,.154],[j*1.419,-.182,.154],.034,brass)
    d.at(0,0,.063,Math.PI,()=>badge(d,'CENTRAL  •  5¢',0,-1.382,0,3.489,.616))
  })
}

function column(d,s) {
  const x=.465
  d.block(x,lower+.204,-s,.421,4.466,.42,glaze,'metal',.062)
  for(const [y,w,h,c] of [[0,.697,.278,iron],[.288,.56,.081,brass],[.377,.48,.665,iron],[1.042,.503,.075,copper],
    [1.181,.491,.039,gold],[3.821,.516,.105,brass],[3.927,.644,.19,glaze],[4.119,.79,.216,copper],[4.324,1.009,.294,iron]]) {
    d.block(x,lower+y,-s,w,h,w,c,'metal',.062)
  }
  for(const j of sides)for(const k of sides) {
    d.rod([x+j*.213,lower+1.109,-s+k*.166],[x+j*.213,lower+3.83,-s+k*.166],.027,brass)
    d.rod([x+j*.183,lower+3.77,-s+k*.084],[x+j*1.386,lower+4.628,-s+k*.084],.077,glaze,'metal',5)
  }
  // Enamel castings on all four faces. Relief stays within the stone foot,
  // leaving the same clearance for luggage, passengers and the lens.
  for(let i=0;i<4;i++)d.at(x,lower,-s,i*HALF,()=>{
    d.block(0,1.237,.216,.209,2.508,.021,ink,'metal')
    d.block(0,1.27,.227,.149,2.433,.012,jade,'marble')
    d.block(0,1.314,.238,.025,2.311,.012,copper,'metal')
    for(const k of sides){
      const a=.099*k
      d.block(a,1.257,.228,.012,2.433,.012,brass,'metal')
      for(const y of [.507,.927,3.993])wheel(d,a,y,y>3?.341:.257,.026,.03,brass,'metal',6)
    }
    lozenge(d,0,2.013,.251,.156,.267,brass)
    lozenge(d,0,2.013,.257,.133,.227,ink)
    lozenge(d,0,2.013,.263,.102,.164,i%2?gold:brass,i%2?'diffuser':'metal')
    if(i%2===0)lozenge(d,0,2.013,.269,.062,.107,glaze)
  })
}

// Glazed cream tiles with staggered horizontal joints and an inlaid band.
function dado(d,width,recess=0) {
  // The brass courses on the return walls fit inside the long wall
  // bands. Staggering their mitres avoids a doubled face in each corner.
  d.block(0,lower+recess,0,width,5.667-recess*2,.19,ivory,'slab')
  d.block(0,lower-.033+recess,.089,width-.024,1.181-recess*2,.112,glaze,'marble')
  for(const y of [1.052,1.164,3.142,3.501,3.582])d.block(0,lower+y+recess,.139,width-.048,.068-recess*2,.074,brass,'metal')
  d.block(0,lower+3.22+recess,.083,width-.041,.258-recess*2,.132,jade,'marble')
  for(let n=0;n<8;n++) {
    d.block(0,lower+1.422+n*.223,.098,width,.013,.007,iron,'metal')
    const v=lower+1.215+n*.223
    for(let x=-width*.5+(n%2?.432:.212);x<width*.5;x+=.47)
      d.panel(x,v,.105,.011,.214,iron,'metal')
  }
  for(let x=-width*.5+.26;x<width*.5;x+=.547)lozenge(d,x,lower+3.35,.155,.163,.111,bright,'metal')
}

function tunnel(d) {
  const z=-17.288
  d.block(6.861,lower-.827,z,4.482,.139,142,black,'ashlar')
  d.block(8.998,lower-.828,z,.246,5.814,142,black,'ashlar')
  d.block(4.632,lower-.78,z,.383,.758,32.714,iron,'ashlar')
  d.block(4.788,lower-.087,z,.082,.092,32.51,brass,'metal')
  for(const j of sides)d.block(6.763+j*.839,lower-.628,z,.145,.136,142,steel,'metal')
  for(let i=0;i<51;i++) {
    const v=-1.271-.642*i
    d.block(6.773,lower-.729,v,2.471,.144,.241,iron,'ashlar')
  }
  for(let i=0;i<2;i++){
    const k=i===0?26.134:-57.322
    d.block(4.722,lower-.824,i===0?-1.204:-33.211,.263,5.917,.243,glaze,'metal')
    // The track wall stops at the tile return, behind each violet post.
    // A continuous lining here would partly bury the north signal lenses.
    const end=i===0?-1.204:-33.211,far=i===0?47:-80.671
    d.block(4.463,lower-.849,(end+far)*.5,.288,6.138,Math.abs(end-far),black,'ashlar')
    d.block(6.811,lower+4.142,k,4.843,1.574,50.803,black,'ashlar')
    d.block(6.811,lower-.824,i===0?46.8:-80.56,4.543,5.676,.36,black,'ashlar')
  }
  for(let i=0;i<10;i++){
    const s=3.08+i*3.19
    d.at(8.783,0,-s,-HALF,()=>{
      d.block(0,lower,-.005,3.157,4.707,.193,iron,'ashlar')
      for(const y of [.431,.619,3.169,3.356])d.block(0,lower+y,.102,3.121,.063,.065,glaze,'metal')
      if(i%3===2)badge(d,'GRAND CENTRAL',0,lower+1.483,.125,3.009,.665)
      else framed(d,['atlas','pearl','mail','atlas','mail'][i%5],0,lower+.829,.142,1.397,2.087)
    })
  }
}
const steel=0x666275

function bench(d) {
  for(const s of [5.991,8.616]) {
    d.block(.14,lower,-s,.519,.444,.121,iron,'metal',.049)
    d.rod([-.207,lower+.139,-s],[.291,lower+.73,-s],.047,brass)
    d.rod([-.235,lower+.73,-s],[.307,lower+.73,-s],.042,brass)
  }
  for(let k=0;k<5;k++) {
    const c=k%2?oak:0x834a32
    d.block(-.242+k*.139,lower+.412,-7.311,.131,.054,3.286,c,'walnut',.022)
    d.block(-.245-k*.037,lower+.473+k*.109,-7.311,.074,.096,3.286,c,'walnut',.032)
    for(const s of [5.991,8.616]){
      d.column(-.242+k*.139,lower+.462,-s,.012,.011,brass,'metal',.011,6)
      d.rod([-.221-k*.037,lower+.521+k*.109,-s],[-.201-k*.037,lower+.521+k*.109,-s],.013,brass,'metal',6,.012,true)
    }
  }
}

export function buildMetro(ctx,d) {
  const lid=(x,w,a,b)=>d.block(x,-.235,-(a+b)*.5,w,.192,b-a,0x544e51,'ashlar')
  lid(-.22,18.416,1.194,T.start)
  lid(-7.927,3.068,T.start,T.cover)
  lid(3.235,11.486,T.start,T.cover)
  lid(-.22,18.416,T.cover,33.29)
  d.at(-9.345,0,-17.28,HALF,()=>dado(d,32.198))
  for(const [s,a] of [[1.248,Math.PI],[33.295,0]]) {
    d.at(-2.3,0,-s,a,()=>{
      dado(d,14.142,.009)
      for(let k=-2;k<=2;k++){
        if(k===0)badge(d,'GRAND CENTRAL',0,lower+1.479,.179,4.487,.92)
        else if(Math.abs(k)===1)light(ctx,d,k*2.857,lower+2.097,.239,.157,1.516,cream,.855)
        else framed(d,(k>0)===(s<5)?'atlas':'mail',k*2.637,lower+.586,.175,1.564,2.35)
      }
    })
  }
  d.at(-9.109,0,-17.286,HALF,()=>{
    for(let k=0;k<8;k++){
      const x=-13.974+k*4
      if(k%2)badge(d,'GRAND CENTRAL',x,lower+1.437,0,3.906,.814)
      else framed(d,k%3?'atlas':'pearl',x,lower+.467,.021,1.628,2.461)
    }
  })
  for(const b of POSTS)column(d,b)
  for(const x of [.465,4.776,-8.961]) {
    d.block(x,-1.42,-17.12,.431,1.271,32.248,glaze,'metal')
    d.block(x,-1.445,-17.12,.493,.084,32.311,brass,'metal')
  }
  for(let k=0;k<10;k++) {
    const s=2.134+k*3.2
    d.block(4.651,-1.251,-s,8.983,.433,.263,iron,'metal')
    d.block(4.655,-1.375,-s,8.938,.111,.346,brass,'metal')
    if(s<8||s>19)d.block(-4.294,-1.226,-s,9.235,.421,.299,glaze,'metal')
    for(const x of [2.411,-4.762]){
      if(x<0&&s>=8&&s<=19)continue
      d.rod([x,-1.146,-s],[x,-1.972,-s],.057,copper)
      d.column(x,-1.957,-s,.559,.123,brass,'metal',.281,12)
      d.column(x,-2.151,-s,.391,.191,cream,'diffuser',.469,12)
      d.ball(x,-2.132,-s,.36,.154,.36,0xffdf99,'diffuser',10)
      lamp(ctx,...d.world(x,-2.264,-s),0xffc27d,3.923,.219,6.77,1.419,'pendant')
    }
    d.at(2.62,-2.173,-s+.61,HALF,()=>arc(d,0,0,0,1.897,.781,.066,brass,'metal',12))
  }
  for(const x of [2.357,-3.96]){
    // Hang the two faces halfway between pendant bays, keeping the top
    // rail below the opal shades even from the far end of the platform.
    const s=2.134+(x>0?2.5:6.5)*3.2
    for(const j of sides)d.rod([x+j*1.533,-.352,-s],[x+j*1.533,-2.461,-s],.03,brass)
    d.at(x,.104,-s,x>0?0:Math.PI,()=>{
      badge(d,x>0?'SOUTH FERRY':'WAY OUT  ↑',0,-3.216,0,3.654,.822)
      d.at(0,0,-.105,Math.PI,()=>badge(d,x>0?'UPTOWN  →':'GRAND CENTRAL',0,-3.216,0,3.654,.822))
    })
  }
  tunnel(d)
  bench(d)
}
