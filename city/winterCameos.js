import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { notice } from './winterInk.js'
import { arch as archMould } from './quarterMould.js'
import { iron, ink, brass, bronze, gilding, honey, champagne, celadon, lavender } from './winterIris.js'

const pair=[-1,1],pine=0x12695f,azure=0x347aac,velvet=0x811440
const pearl=0xffd4b7,pink=0xe34774,amber=0xf89d3f,navy=0x082641
const bez=(p,t)=>{
  const u=1-t
  return p[0].map((c,i)=>u*u*u*c+3*t*u*(u*p[1][i]+t*p[2][i])+t*t*t*p[3][i])
}

function blade(d,root,dest,bend,w,hue,light,depth=.16,shank=false){
  const [x,y,z]=root,[u,v,q]=dest
  const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len
  const p=(t,j=0)=>{
    const outer=Math.sin(Math.PI*t)
    const fold=.118*Math.sin(TAU*t)
    const width=w*(.017+outer**.628*(.615+t*.709))
    const side=bend*outer+j*width
    return [x+(u-x)*t-dy*side,y+(v-y)*t+dx*side,
      z+(q-z)*t+depth*outer*(1-.588*Math.abs(j))+.098*fold*j]
  }
  const dyes=[velvet,hue,hue,light,light,champagne]
  if(shank)dyes.splice(0,2,navy,pine)
  for(let i=0;i<5;i++){
    const t=i*.2,u=(i+1)*.2
    const a=p(t),b=p(u)
    const c=dyes[i],k=dyes[i+1]
    for(const s of pair){
      const edge=s<0?.43:.18
      paint(d,[a,b,p(u,s),p(t,s)],[c,k,tint(k,edge),tint(c,edge)],'opal')
      d.rod(p(t,s),p(u,s),.027,brass,'metal',5)
    }
    d.rod(a,b,.014,shank?brass:gilding,shank?'metal':'shade',4)
  }
}

// These are suspended stained-glass specimens. Each lamp is independently
// braced from the cast-iron arch. The two motifs correspond to the enamel
// exhibition bills on the opposite sides of the entrance.
function moth(d){
  for(const s of pair){
    blade(d,[s*.127,.089,.423],[s*1.848,1.059,.208],s*.096,.534,pine,celadon,.219)
    blade(d,[s*.147,.046,.387],[s*1.05,-1.137,.417],s*.233,.382,azure,lavender,.07)
    blade(d,[s*.126,-.044,.464],[s*1.668,-.443,.293],s*.361,.152,0x19455d,celadon,.088)
    const p=t=>bez([[s*.078,.297,.782],[s*.177,.888,.695],[s*.433,1.204,.413],[s*.727,1.146,.347]],t)
    for(let j=0;j<7;j++)d.rod(p(j/7),p((j+1)/7),.024,brass,'metal',5)
    d.ball(...p(1),.071,.071,.056,honey,'shade',7)
    for(const [x,y,z,r]of [[1.099,.568,.684,.217],[.719,-.409,.563,.124]]){
      d.bezel(s*x,y,z,r,.026,gilding,'shade',14)
      d.ball(s*x,y,z-.012,r*.896,r*.884,.061,navy,'opal',10)
      d.ball(s*(x-.249*r),y+r*.029,z+.058,r*.419,r*.632,.036,amber,'shade',8)
    }
  }
  d.ball(0,-.389,.773,.156,.377,.133,brass,'metal',8)
  d.ball(0,.317,.743,.133,.179,.153,brass,'metal',8)
}

function orchid(d){
  for(const s of pair){
    blade(d,[s*.06,.112,.438],[s*1.26,1.239,.269],s*.064,.528,0xc12e57,pink,.177)
    blade(d,[s*.106,-.087,.357],[s*1.828,.172,.201],-s*.195,.437,velvet,pearl,.261)
    blade(d,[s*.098,-.178,.403],[s*.91,-.847,.727],-s*.137,.331,pink,0xff9963,.161)
    blade(d,[s*.163,.136,.724],[s*.471,1.272,.49],s*.151,.302,amber,champagne,.197)
    blade(d,[s*.088,.216,.87],[s*.574,-.458,1.013],s*.087,.182,0xb52b46,amber,.121)
    const p=t=>bez([[s*.212,.182,.796],[s*.562,.132,.884],[s*.651,.492,.829],[s*.778,.514,.804]],t)
    for(let j=0;j<5;j++)d.rod(p(j/5),p((j+1)/5),.019,brass,'metal',5)
    d.ball(...p(1),.063,.104,.068,honey,'diffuser',6)
  }
  blade(d,[.025,.147,.732],[-.034,-.927,1.133],.066,.253,velvet,pink,.198)
}

function frame(d){
  for(const [u,y,r,k]of [[0,0,.082,iron],[.218,.046,.051,brass],[.068,.071,.022,gilding]])
    archMould(d,0,.127,.151+y,2.65-u,2.151-u,24,r,k,k===gilding?'shade':'metal',5)
  for(const s of pair){
    // Round shoulders spring from the iron posts in two concentric
    // castings. A third, delicate gilt string returns into the leaf.
    const arch=(t,u,y)=>[s*(2.65-u)*cos(t),.127+(2.151-u)*sin(t),.151+y]
    const n=12
    for(let i=0;i<n;i++){
      const a=i*Math.PI/(2*n),b=(i+1)*Math.PI/(2*n)
      paint(d,[arch(a,.021,0),arch(b,.021,0),arch(b,.204,.041),arch(a,.204,.041)],
        [navy,navy,i%2?azure:pine,i%2?pine:azure],'opal')
      if(!(i%2))d.ball(...arch((a+b)/2,.138,.073),.058,.062,.067,i%4?champagne:celadon,'diffuser',6)
    }
    const q=t=>bez([[s*2.657,.199,.157],[s*2.657,-1.107,.213],[s*1.731,-1.443,.212],[s*1.406,-.984,.273]],t)
    for(let i=0;i<12;i++){
      d.rod(q(i/12),q((i+1)/12),.072,brass,'metal',6,.066)
      const p=j=>q(j/12).map((v,k)=>k===1?v-.13:v)
      d.rod(p(i),p(i+1),.019,bronze,'metal',5)
    }
    const p=q(1)
    d.ball(...p,.114,.127,.118,gilding,'shade',7)
    blade(d,[s*2.49,-.437,.184],[s*1.892,.693,.473],-.109*s,.171,pine,celadon,.085,true)
    blade(d,[s*2.27,-.776,.171],[s*1.248,-.491,.323],-.027*s,.143,pine,azure,.074,true)
  }
  d.rod([0,2.271,.122],[0,.306,.623],.033,brass,'metal',5)
  d.rod([0,0,.081],[0,0,.779],.108,bronze,'metal',8)
  d.rod([0,.276,.813],[0,-.656,.832],.042,brass,'metal',6)
}

function dial(ctx,d,right){
  frame(d)
  if(right)orchid(d)
  else moth(d)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    const p=[.301*cos(a),.333*sin(a),.853]
    d.rod([0,0,.592],p,.024,brass,'metal',5)
    d.rod(p,[0,.02,1.112],.024,brass,'metal',5)
    d.ball(...p,.062,.062,.056,right?pearl:celadon,'diffuser',6)
  }
  d.ball(0,0,.834,.242,.337,.244,tint(champagne,1.44),'diffuser',12)
  d.ball(0,0,1.079,.074,.077,.091,brass,'metal',7)
  lamp(ctx,...d.world(0,0,1.16),right?0xfc9056:0x6ecde4,5.43,.337,6.44,1.615,'sconce')
}

export function cameos(ctx,d,front){
  d.at(0,0,front?12.887:-12.887,front?0:Math.PI,()=>{
    for(const s of pair){
      d.at(s*9.964,3.826,0,0,()=>dial(ctx,d,s===1))
      const x=s*7.023
      for(const [r,y,h,c,k]of [[.358,1.042,.173,bronze,.368],[.347,1.217,.164,brass,.29],
        [.291,4.728,.208,brass,.36],[.389,4.965,.227,iron,.391],[.388,5.177,.114,brass,.393]])
        d.column(x,y,.037,r,h,c,'metal',k,12)
      for(let i=1;i<6;i++){
        const a=i*Math.PI/6,v=x+.326*cos(a),z=.038+.341*sin(a)
        d.rod([v,1.259,z],[v,4.929,z],.039,brass,'metal',5)
        d.ball(v+.023*cos(a),1.728,z+.039*sin(a),.053,.227,.056,champagne,'shade',7)
      }
      // An acanthus returns into a collar at the spring point.
      for(let i=0;i<5;i++){
        const j=i-2
        blade(d,[x+j*.078,4.773,.357],[x+j*.264,5.627-.157*Math.abs(j),.603],j*.021,.072,bronze,gilding,.093,true)
      }
    }
  })
}

// The long sides have much less assembly depth than the approaches.
// Fanlights and suspended seed plates stay within the existing stone
// return so the pavement remains open right against the glass.
export function sideGallery(ctx,d,s){
  d.at(s*12.887,0,0,s*Math.PI/2,()=>{
    const bills=s<0?{1:'rose',2:'tea',5:'seed',6:'iris'}:{0:'palm',3:'lily',4:'iris',7:'rose'}
    for(let j=0;j<8;j++){
      const x=(j-3.5)*3.2192
      const p=(k,v,z)=>[x+1.453*cos(k*Math.PI/7)*v,4.838+1.133*sin(k*Math.PI/7)*v,z]
      for(let k=0;k<7;k++){
        const a=p(k,.962,.084),b=p(k+1,.962,.084),c=p(k+.5,.708,.136)
        const hue=(k+j)%2
        paint(d,[a,b,c],[navy,hue?pine:velvet,hue?celadon:gilding],'opal')
        d.rod(a,b,.03,brass,'metal',4)
        d.rod(p(k+.5,.179,.108),c,.017,brass,'metal',4)
      }
      d.ball(x,4.901,.122,.178,.171,.077,j%3?gilding:celadon,'diffuser',7)
      const bill=bills[j]
      if(bill){
        const long=bill==='seed'||bill==='tea'
        const w=long?2.559:1.183,h=long?.524:1.748,y=long?2.804:2.166
        d.block(x,y-.062,.136,w+.113,h+.117,.099,ink,'metal',.039)
        notice(d,bill,x,y,.191,w,h)
        for(const a of pair){
          const u=x+w*a*.394
          d.rod([u,y+h,.141],[u,4.843,.048],.018,brass,'metal',4)
          const edge=a>0?y+h+.056:y-.061
          d.rod([x-(.082+w*.5),edge,.198],[x+(.082+w*.5),edge,.198],.026,brass,'metal',5)
        }
      }
      for(const a of pair){
        const u=x+a*.786
        for(const k of pair){
          d.rod([u+k*.696,.736,.252],[u+k*.488,.553,.252],.019,brass,'metal',4)
          d.rod([u+k*.488,.553,.252],[u+k*.073,.698,.252],.019,brass,'metal',4)
          d.rod([u+k*.459,.931,.257],[u+k*.063,.777,.257],.021,bronze,'metal',4)
        }
        if(a===1)d.ball(u,.746,.273,.056,.088,.041,j%2?celadon:gilding,'diffuser',6)
      }
    }
    for(const j of [-3,-1,1,3]){
      const x=j*3.2192
      d.rod([x,3.927,0],[x,3.927,.284],.094,iron,'metal',7)
      d.rod([x,2.91,.241],[x,3.927,.241],.044,bronze,'metal',6)
      for(let k=0;k<5;k++){
        const u=x+(k-2)*.071,h=.796-.097*Math.abs(k-2)
        d.column(u,3.598-.5*h,.278,.039,h,k===2?champagne:honey,'diffuser',.036,6)
        d.column(u,3.614+.5*h,.278,.049,.119,brass,'metal',.017,5)
        d.column(u,3.492-.5*h,.278,.044,.126,brass,'metal',.037,5)
      }
      d.ball(x,3.019,.271,.082,.139,.085,celadon,'shade',6)
      lamp(ctx,...d.world(x,3.566,.374),0xffb463,3.336,.203,4.817,1.18,'sconce')
    }
  })
}
