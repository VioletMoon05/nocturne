import { TAU, HALF, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { antique, copper, gilt, ivory, pine, ice, midnight, jet, sides,
  cut, stamp, piping, oval, arc, fold, fin, star, cabochon, stud } from './westBlockMetal.js'

const deep=0x20354a,oxide=0x327670,glow=0x9cffff,mercury=0xbfe4dd
const gold=[0xa45229,0xffb351,0xffde91,0xce662a]
const glass=[0x24456a,0x64cedb,0xb9f1db,0x267493]

// The microphone is hung on trunnions in a U yoke. The ribbed cage
// wraps the ribbon, so its profile and grille survive a glancing view.
function ribbon(d){
  const outline=(w,h)=>cut(0,-h/2,w,h,.381)
  stamp(d,outline(1.712,3.823),1.312,.678,pine)
  piping(d,outline(1.606,3.711),1.345,.083,gilt)
  const curve=t=>[.825*sin(t),1.331+.581*cos(t)]
  for(let j=0;j<14;j++){
    const q0=-HALF+j*TAU/28,q1=q0+TAU/28
    const [a,b]=curve(q0),[c,e]=curve(q1)
    const h0=1.68-.194*Math.abs(sin(q0))**4,h1=1.68-.194*Math.abs(sin(q1))**4
    patch(d,[[a,-h0,b],[c,-h1,e],[c,h1,e],[a,h0,b]],
      [0x0f1723,0x173541,0x1c2832,0x1d4760],'shell')
    if(j===0)continue
    for(let k=0;k<2;k++){
      const [x,z]=curve(q0+TAU/56*k)
      d.rod([x,-h0,z],[x,h0,z],.019,k?0x41738a:0x437476,'inlay',4)
    }
  }
  // The bright fillet is a second rolled lip, not a painted stripe.
  for(let i=-5;i<=5;i++){
    const y=i*.305
    const rim=(t,h,r)=>[(.871+r)*sin(t),y+h,1.319+(.631+r)*cos(t)]
    const extent=HALF-(Math.abs(i)===5?.331:0)
    for(let j=0;j<14;j++){
      const a=-extent+j*extent/7,b=a+extent/7
      const shine=.46+.54*Math.abs(cos(a+.774))
      d.face([rim(a,-.067,0),rim(b,-.067,0),rim(b,.021,0),rim(a,.021,0)],tint(gilt,shine),'inlay')
      d.face([rim(a,.021,0),rim(b,.021,0),rim(b,.066,-.041),rim(a,.066,-.041)],i%3?ivory:mercury,'shade')
      d.face([rim(a,-.067,0),rim(a,-.044,-.074),rim(b,-.044,-.074),rim(b,-.067,0)],antique,'brass')
    }
  }
  for(const s of sides){
    const end=1.711*s
    d.ball(0,end,1.333,.827,.28,.653,gilt,'brass',14)
    d.block(0,end-.066,1.524,1.587,.128,.861,gilt,'inlay',.201)
    const arm=[s*1.316,.02,1.209]
    d.rod([s*.755,.02,1.209],arm,.192,gilt,'brass',12,.178,true)
    d.rod([s*1.222,.02,1.209],[s*1.423,.02,1.209],.249,copper,'inlay',14,.214,true)
    d.ball(s*1.421,.02,1.209,.054,.178,.178,ivory,'shade',8)
    d.block(s*1.243,-1.264,1.21,.215,1.491,.262,gilt,'brass',.042)
    d.panel(s*1.243,-1.234,1.351,.064,1.376,ivory,'shade')
    d.block(s*.702,-2.273,1.218,.213,1.036,.257,gilt,'brass',.044)
    d.rod([s*1.245,-1.216,1.212],[s*.692,-2.277,1.212],.127,ivory,'inlay',7)
  }
  d.block(0,-2.391,1.194,1.618,.237,.279,gilt,'inlay',.091)
  d.block(0,-2.343,1.331,1.377,.105,.069,ivory,'shade')
  d.block(0,-1.787,1.956,.181,3.574,.152,gilt,'inlay',.027)
  d.panel(0,-1.741,2.042,.056,3.489,ivory,'shade')
  stamp(d,oval(0,0,.515,.515,16),2.136,.169,copper,'brass')
  stamp(d,oval(0,0,.436,.436,16),2.149,0,midnight)
  arc(d,0,0,2.157,.458,.458,.037,0,TAU,ivory,'shade',24)
  star(d,0,0,2.18,.37,.393,glow,8)
  d.column(0,-3.783,1.194,.232,1.411,antique,'brass',.191,10)
  for(const y of [-3.611,-3.095,-2.991,-2.521])d.column(0,y,1.194,.329,.091,gilt,'inlay',.314,10)
}

// Each step of the illuminated broadcast pattern is laid out around
// the axis of the grille. Long brass returns pick up passing headlamps.
function transmission(d){
  const n=36,edge=oval(0,0,3.078,3.078,n)
  stamp(d,edge,.877,.853,antique,'brass')
  stamp(d,oval(0,0,2.956,2.956,n),.913,.035,jet)
  const at=(t,r,z)=>[r*cos(t),r*sin(t),z]
  for(let j=0;j<n;j++){
    const a=j*TAU/n,b=a+TAU/n
    const p=r=>at(a,r,.926),q=r=>at(b,r,.926)
    patch(d,[p(1.17),p(2.769),q(2.769),q(1.17)],[0x212e49,0x983e30,j%2?0xc65437:0xe66f40,0x532b35],'shade')
    const k=2.67-(j%3===0?.548:.193)
    d.face([at(a,k,.943),at(a-.019,2.744,.943),at(a+.019,2.744,.943)],ivory,'shade')
    if(j%3===0)stud(d,2.899*cos(a),2.899*sin(a),.959,.053,ivory)
  }
  arc(d,0,0,.937,3.044,3.044,.062,0,TAU,ivory,'shade',48)
  arc(d,0,0,.951,2.804,2.804,.076,0,TAU,gilt,'inlay',48)
  arc(d,0,0,.975,1.956,1.956,.263,0,TAU,midnight,'shell',36)
  arc(d,0,0,.983,1.824,1.824,.034,0,TAU,gilt,'shade',36)
  for(const s of sides){
    for(let i=0;i<4;i++){
      // Alternating bands of prismatic milk glass on either side.
      const r=3.478+.649*i,bend=.765-.059*i
      const branch=(t,size,z)=>[(r+size)*cos(t)*s,(r+size)*sin(t),z]
      const root=.878-.111*i
      for(let j=0;j<16;j++){
        const a=bend*(2*j/16-1),b=a+bend/8
        const a0=branch(a,-.193,root),a1=branch(a,.193,root)
        const b0=branch(b,-.193,root),b1=branch(b,.193,root)
        const weight=.309+.691*(1-Math.abs(a)/bend)
        fold(d,[a0,b0],[a1,b1],[branch(a,0,root+.14),branch(b,0,root+.14)],
          (i===3?gold:glass).map(c=>tint(c,.6*weight+.4)))
        d.face([a0,b0,branch(b,-.193,.041),branch(a,-.193,.041)],pine,'brass')
        d.face([a1,b1,branch(b,.193,.041),branch(a,.193,.041)],copper,'brass')
        for(const sign of sides){
          const k=sign*.221
          d.face([branch(a,k,root+.041),branch(b,k,root+.041),branch(b,k*.842,root+.041),branch(a,k*.842,root+.041)],ivory,'inlay')
        }
      }
      for(const tip of [-bend,bend]){
        const [x,y,z]=branch(tip,0,root)
        d.ball(x,y,z,.237,.17,.216,antique,'brass',7)
        stud(d,x,y,z+.211,.094,ivory)
      }
    }
  }
  // Stepped crest above the two signal waves. Backed by the podium,
  // with real returns and a smaller run of fins under the stand.
  for(let i=-4;i<=4;i++){
    const x=i*.419,j=Math.abs(i)
    const y=2.36-.137*j
    const top=5.456-.616*j
    d.block(x,y,.195,.392,top-y,.498,pine,'shell',.063)
    d.block(x,y+.017,.464,.311,top-y-.096,.098,gilt,'inlay',.042)
    d.panel(x,y,.521,.19,top-y-.219,j%2?ice:ivory,'shade')
    d.block(x,y+.033,.525,.045,top-y-.246,.06,pine,'brass')
    d.ball(x,top,.22,.094,.153,.098,copper,'inlay',7)
  }
  star(d,0,4.927,.649,.663,1.279,ivory,8)
  for(let i=0;i<4;i++){
    const width=5.824-i*.918
    d.block(0,-3.855+i*.23,.584,width,.215,1.121,i%2?pine:deep,'marble',.137)
    d.block(0,-3.853+i*.23,1.17,width-.202,.047,.108,i===0?ivory:gilt,i===0?'shade':'inlay')
  }
}

const channels={
  R:[[-.326,-.47],[-.326,.47],[.111,.47],[.296,.31],[.296,.108],[.132,-.033],[-.284,-.033],null,[.052,-.033],[.326,-.47]],
  A:[[-.344,-.47],[-.048,.47],[.048,.47],[.344,-.47],null,[-.208,-.154],[.208,-.154]],
  D:[[-.326,-.47],[-.326,.47],[.095,.47],[.316,.26],[.316,-.26],[.095,-.47],[-.326,-.47]],
  I:[[-.219,.47],[.219,.47],null,[0,.47],[0,-.47],null,[-.219,-.47],[.219,-.47]],
  O:[[-.141,.47],[.141,.47],[.316,.284],[.316,-.284],[.141,-.47],[-.141,-.47],[-.316,-.284],[-.316,.284],[-.141,.47]]
}
function channel(d,id,x,y){
  let prev=null
  for(const pt of channels[id]){
    if(pt&&prev)for(const [z,r,c,mat] of [[.169,.085,0xa93d27,'inlay'],[.247,.048,tint(0xff5531,1.35),'shade'],[.29,.012,0xffc294,'shade']])
      d.rod([x+prev[0],y+prev[1],z],[x+pt[0],y+pt[1],z],r,c,mat,6)
    prev=pt
  }
}
function blade(d){
  const height=8.747
  for(const y of [.571,3.514,7.387]){
    d.block(0,y,-1.171,.334,.227,1.422,antique,'brass',.057)
    d.block(0,y-.17,-1.312,.494,.534,.21,pine,'shell',.066)
  }
  d.block(0,0,0,.281,height,1.71,midnight,'shell',.062)
  for(const s of sides){
    d.at(0,0,0,s*HALF,()=>{
      for(const edge of sides){
        d.block(edge*.769,.06,.143,.119,height-.12,.114,gilt,'brass',.018)
        d.block(edge*.652,.159,.162,.038,height-.316,.086,ivory,'shade')
        for(let j=0;j<21;j++)stud(d,edge*.766,.211+j*.415,.21,.027,ivory)
      }
      for(let i=0;i<5;i++)channel(d,'RADIO'[i],0,6.539-i*1.224)
      for(const y of [1.01,7.266])for(let k=0;k<3;k++){
        d.panel(0,y+k*.081,.165,1.178-k*.229,.038,k===1?ice:gilt,'shade')
      }
      for(const side of sides)for(let j=0;j<3;j++){
        const x=side*(.064+j*.218)
        d.chain([[x,1.021,.173],[x,.511+.251*j,.184],[0,.244+j*.142,.184]],.033,ice,'shade',4)
      }
      star(d,0,8.093,.257,.551,.662,ivory,8)
    })
    d.block(0,.173,s*.858,.142,height-.346,.054,copper,'inlay')
  }
  const crown=height-.252
  for(let i=-2;i<=2;i++){
    const x=i*.238,h=1.22-Math.abs(i)*.299
    d.block(0,crown,x,.253,h,.189,pine,'shell')
    d.block(0,crown+.099,x,.276,h-.223,.063,ice,'shade')
  }
}

export function wireless(d){
  d.at(-.272,10.41,0,0,()=>{
    transmission(d)
    ribbon(d)
    for(const side of sides){
      const x=side*5.995
      d.block(x,-3.668,.122,.26,7.642,.394,oxide,'brass',.051)
      d.block(x,-3.642,.327,.142,7.135,.099,copper,'inlay',.022)
      fin(d,x,2.686,.479,.489,1.79,gilt)
      cabochon(d,x,2.971,.516,.142,ice)
    }
  })
  d.at(8.99,6.108,1.448,0,()=>blade(d))
}
