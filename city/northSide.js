import { HALF,TAU,cos,sin,tint } from './draft.js'
import { wheel } from './movement.js'
import { arc } from './terminalCraft.js'
import { dark,blue,jade,bronze,brass,pearl,coral,celadon,blueGlass,sides,strip,glow,prism } from './northCraft.js'

const wine=0x762535,rose=0xde4064,mint=0x53b98d,tangerine=0xfe8147,iris=0x8775d6

// The upper friezes are sculpted behind the projecting masts and flowers.
// These shallow pieces start at the high sill below the old vent panels.
function relief(d,j,c,...points) {
  d.face(j<0?points.reverse():points,c,'diffuser')
}
function belt(ctx,d,col,h) {
  for(const side of sides) {
    const x=side*7.547
    d.block(x,h,.622,8.489,.104,.382,bronze,'metal',.053)
    d.panel(x,h+.008,.817,8.293,.042,col,'lamp')
    for(let i=-1;i<=1;i++){
      const u=x+i*3.017
      // A belt of hammered rosettes wraps the masonry below the glass.
      d.panel(u,.249,.367,2.621,.073,bronze,'metal')
      for(let k=-3;k<=3;k++){
        const a=u+k*.365
        d.face([[a-.114,.271,.379],[a,.15,.379],[a+.114,.271,.379],[a,.392,.379]],brass,'metal')
        d.panel(a-.032,.214,.384,.054,.122,dark,'metal')
      }
    }
    // Edge lights and regular glass jewels register in the wet pavement.
    for(let n=0;n<12;n++) {
      const u=x+(n-5.5)*.693
      d.block(u,h-.063,.774,.071,.149,.111,n%3?pearl:col,'diffuser')
    }
    glow(ctx,d,x,h-.198,1.286,col,4.114,6.512,1.373,.226)
  }
}
function liner(d) {
  // A twin-funnel steamer. The waterline sits in front of the patinated
  // hull and the stack caps lean with the sweep of the three smoke trails.
  d.block(0,4.645,.688,6.141,1.685,.197,blue,'metal',.093)
  d.face([[-1.94,4.942,.85],[1.826,4.942,.85],[2.391,5.457,.841],[-2.241,5.338,.841]],wine,'metal')
  d.block(-.061,5.391,.837,2.796,.319,.137,pearl,'diffuser',.024)
  d.block(.22,5.702,.784,1.939,.128,.133,bronze,'metal')
  strip(d,[-2.209,5.331,.917],[2.348,5.459,.917],brass,.033)
  for(let n=-5;n<6;n++){
    d.panel(n*.228,5.487,.921,.148,.145,blue,'metal')
    d.panel(n*.272,5.109,.87,.104,.101,pearl,'lamp')
  }
  for(const j of sides){
    const x=j*.627
    strip(d,[x,5.744,.843],[x-.072,6.048,.843],coral,.138,true)
    strip(d,[x-.072,6.048,.843],[x-.086,6.126,.843],dark,.152)
    strip(d,[j*1.651,5.311,.851],[j*1.651,5.959,.843],brass,.041)
    strip(d,[j*2.172,5.431,.867],[j*1.651,5.952,.86],bronze,.014)
  }
  for(let i=0;i<3;i++){
    const x=i===0?-.918:.264-i*.026,y=6.081+i*.081
    d.face([[x,y,.873],[x,y+.04,.873],[x-.916,y+.153,.873],[x-1.234,y+.131,.873]],pearl,'diffuser')
  }
  for(let i=-3;i<=3;i++){
    arc(d,i*.758,4.946,.92,.389,.116,.038,i%2?celadon:pearl,'lamp',6,Math.PI,Math.PI)
  }
}
function voyage(d) {
  // Foreshortened bows and sails, with advancing wake on the swept rail.
  const x=1.814,y=4.87
  d.face([[-2.363,y,.747],[x-.993,y,.877],[x+.801,y+.572,.873],[-3,y+.372,.779]],coral,'diffuser')
  d.face([[-.522,y+.384,.909],[x-.994,y,.876],[x+.712,y+.592,.882]],brass,'metal')
  strip(d,[-.466,y+.433,.831],[-.466,y+1.632,.801],brass,.035)
  d.face([[-2.687,y+.532,.782],[-.591,y+.491,.962],[-.591,y+1.638,.881]],celadon,'diffuser')
  d.face([[-.421,y+1.602,.824],[-.421,y+.519,.948],[2.151,y+.662,.839]],pearl,'diffuser')
  d.face([[-.329,y+1.481,.849],[-.33,y+.692,.941],[.415,y+.691,.877]],blueGlass,'diffuser')
  for(let n=0;n<3;n++)d.block(-.636+n*.357,4.712-.11*n,.828,4.99-n*.776,.053,.057,celadon,'lamp')
}
function folio(d) {
  // Fan signatures of an open volume, with a gold fore-edge and quill.
  for(const j of sides){
    for(let n=0;n<5;n++){
      const a=[0,4.895,.981-.032*n],b=[j*2.787,5.005+n*.177,.772-.023*n],c=[j*2.751,5.157+n*.217,.873-.023*n]
      relief(d,j,[rose,coral,brass,pearl,pearl][n],a,b,c)
      strip(d,a,b,n%2?wine:bronze,.031)
    }
    d.block(j*1.66,4.719,.734,2.877,.057,.096,brass,'metal')
  }
  for(let i=0;i<8;i++){
    const v=i*.115,x=-1.123+i*.187
    const a=[x,5.632+v,.953],b=[x+.481,5.629+v,.971],c=[x+.557,5.713+v,.93]
    relief(d,1,i%2?celadon:blueGlass,a,b,c)
    relief(d,1,tint(celadon,.597),[x-.056,5.816+v,.912],a,[x+.106,5.694+v,.94])
  }
  strip(d,[-1.351,5.398,1.067],[.552,6.566,1.022],brass,.038)
}
function bow(d) {
  for(const j of sides){
    const a=[j*.226,5.629,.819],b=[j*1.873,5.067,.723],c=[j*1.631,5.76,.941],e=[j*1.819,6.247,.714]
    relief(d,j,wine,a,b,c)
    relief(d,j,rose,a,c,e)
    for(const u of [b,e]){
      strip(d,a,u,brass,.045)
      strip(d,c,u,bronze,.032)
    }
    for(const u of [2.1,2.35,2.6]) {
      const h=3.142-u
      d.panel(j*u,5.626-h*.5,.704,.078,h,coral,'lamp')
    }
  }
  prism(d,0,5.652,.815,.386,.527,brass,pearl)
}

// One window full of hanging wisteria, opposite a border of marigolds.
// The folded petals sit on copper stems rather than sharing the glass.
function hanging(d) {
  for(let i=-7;i<=7;i++){
    const u=i*.398,h=5.57+.398*cos(i*.837),r=sin(i*.729)
    const a=[u-.227,h+.216,.873],b=[u,h+.073,.947],c=[u+.226,h+.182,.888]
    strip(d,a,b,mint,.028,true)
    strip(d,c,b,mint,.028,true)
    const n=5+((i+7)*19+15)%3
    for(let k=0;k<n;k++){
      const x=u+.102*r*k/n,y=h+.031-.11*k,z=.877+.043*k
      for(const j of sides) {
        const v=(.276-.163*(k+1)/n)*j
        relief(d,j,[iris,rose,0xed93c0][(k+i+9)%3],
          [x,y-.174,z],[x+v,y-.034,z-.043],[x,y+.133,z+.071])
      }
    }
  }
}
function sunflower(d) {
  for(let i=-2;i<=2;i++){
    const x=i*1.226,y=5.548+.285*cos(i*1.716)
    const radius=.583-.088*Math.abs(i)
    strip(d,[x,y,.836],[x-.217,4.716,.892],mint,.028,true)
    for(let n=0;n<12;n++){
      const a=n*TAU/12,r=radius*(n%2?1.119:1.32)
      const p=(k,f,h)=>[x+r*f*cos(a+k),y+r*f*sin(a+k),h]
      d.face([p(0,.225,.837),p(-.214,.533,.949),p(0,1,.824),p(.224,.584,.926)],n%2?coral:pearl,'diffuser')
    }
    wheel(d,x,y,.947,radius*.326,.136,tangerine,'diffuser',8)
  }
}
function crossing(d) {
  // A low sunset off the other bow, cut by the mast on the eastern side.
  for(let i=0;i<8;i++){
    const h=.139*i,r=Math.sqrt(1.112**2-h*h)
    d.panel(-.651,5.129+h,.839,r*2,.119,i<4?coral:pearl,'diffuser')
  }
  for(let n=0;n<4;n++) {
    const x=.675+Math.cos(n*1.637)*.31+n*.513,y=5.933-.352*Math.sin(n*1.747)
    for(const j of sides)strip(d,[x,y-.058,.888],[x+.254*j,y+.05,.913],celadon,.035,true)
  }
  for(let n=0;n<4;n++)d.panel(n%2?.687:-.62,4.634+.133*n,.86,3.123+n*.489,.052,celadon,'lamp')
}
function needle(d) {
  for(const j of sides) {
    const x=j*1.471,y=5.294
    arc(d,x,y,.924,.608,.423,.082,brass,'metal',15,0,TAU)
    strip(d,[x*.689,y+.279,.924],[j*.261,5.67,.942],coral,.069,true)
    relief(d,j,pearl,[j*.298,5.581,.921],[j*.311,5.791,.907],[-1.98*j,6.237,.964])
  }
  wheel(d,0,5.742,1.044,.139,.167,brass,'metal',10)
  wheel(d,0,5.742,1.056,.061,.061,dark,'metal',10)
}
function stacks(d) {
  for(let i=0;i<5;i++){
    const x=sin(i*1.719)*.452,h=4.811+i*.296,w=3.611+.433*cos(i*1.888)
    d.block(x,h,.683,w,.248,.346,i%2?wine:jade,'metal',.087)
    for(const k of sides){
      const u=x+k*(w*.5-.218)
      d.panel(u,h+.012,.859,.073,.22,brass,'metal')
      d.panel(u-.109*k,h+.012,.859,.036,.22,pearl,'lamp')
    }
    d.panel(x,h+.097,.866,.936+.666*sin(i*3.72),.067,i%2?coral:celadon,'diffuser')
  }
}
function merchant(ctx,d,col,height,motif,right=motif){
  belt(ctx,d,col,height)
  d.at(-7.55,0,0,0,()=>motif(d))
  d.at(7.55,0,0,0,()=>right(d))
}
function frontage(ctx,d,depth,drawWest,drawEast) {
  d.at(-11,0,depth,HALF,()=>drawWest(ctx,d))
  d.at(11,0,depth,-HALF,()=>drawEast(ctx,d))
}
export function palmMerchants(ctx,d) {
  frontage(ctx,d,3.211,
    (ctx,d)=>merchant(ctx,d,celadon,4.323,voyage,crossing),
    (ctx,d)=>merchant(ctx,d,coral,4.32,bow,needle))
}
export function wireMerchants(ctx,d) {
  frontage(ctx,d,7.827,
    (ctx,d)=>merchant(ctx,d,pearl,4.32,folio,stacks),
    (ctx,d)=>merchant(ctx,d,blueGlass,4.323,crossing,liner))
}
export function caravanMerchants(ctx,d) {
  frontage(ctx,d,6.337,
    (ctx,d)=>merchant(ctx,d,mint,4.356,hanging),
    (ctx,d)=>merchant(ctx,d,tangerine,4.322,sunflower))
}
