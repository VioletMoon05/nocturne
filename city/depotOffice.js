import { HALF, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { hoop, wheel } from './movement.js'
import { plaque } from './depotPrint.js'
import { enamel } from './enamel.js'
import { pane } from './glazing.js'

const brass=0xf3b577,copper=0xa16144,ink=0x0f1526
const bone=0xffe9b7,melon=0xff9557,sea=0x8bf4d7

function scallop(d,x,y,z,rx,ry,r,color,kind='metal',n=16){
  let a
  for(let i=0;i<=n;i++){
    const angle=HALF*(2*i/n-1)
    const b=[x+sin(angle)*rx,y+cos(angle)*ry,z]
    if(a)d.rod(a,b,r,color,kind,4)
    a=b
  }
}

export function cornice(ctx,d,west) {
  const c=west?melon:sea
  // Enamel station name held in a paired cast-metal frame. Rosettes are
  // set on the returns so the main title reads cleanly even from the quay.
  for(const y of [7.065,8.657]){
    d.block(0,y,.921,13.79,.074,.384,copper,'metal',.028)
    d.panel(0,y+.021,1.121,12.27,.023,brass,'lamp')
  }
  d.block(0,8.765,.668,21.664,.187,.842,ink,'metal',.071)
  d.panel(0,8.814,1.106,21.348,.051,brass,'metal')
  d.block(0,9.089,.766,21.877,.16,.529,copper,'metal',.079)
  for(const s of [-1,1]){
    const x=s*6.678
    d.block(x,6.992,.794,.759,1.712,.536,ink,'metal',.071)
    wheel(d,x,7.872,1.134,.421,.16,copper,'metal',16)
    wheel(d,x,7.872,1.153,.349,.035,0x220d19,'metal',16)
    hoop(d,x,7.872,1.182,.359,.031,c,'lamp',20)
    for(let j=0;j<8;j++){
      const a=j*HALF*.5
      d.rod([x,7.872,1.202],[x+sin(a)*.302,7.872+cos(a)*.302,1.215],.067,j%2?brass:bone,j%2?'metal':'lamp',4,.005)
    }
    for(let j=0;j<4;j++){
      const y=7.145+j*.404
      d.block(s*8.965,y,.491,3.667,.191,.644,0x151f30,'metal',.073)
      d.panel(s*8.965,y+.084,.832,3.401,.035,copper,'metal')
    }
    for(let j=-4;j<=4;j++){
      const x=s*(8.952+j*.372),h=1.631-.293*Math.abs(j)
      d.block(x,7.873-h*.5,.833,.193,h,.189,copper,'metal')
      d.panel(x,7.904-h*.5,.943,.081,h-.061,j===0?bone:c,'lamp')
    }
  }
  for(let i=-16;i<=16;i++)
    d.ball(i*.41,6.948,1.377,.062,.055,.047,i%5?0xffc27a:bone,'lamp',6)
  lamp(ctx,...d.world(0,7.569,1.74),west?0xff6f38:0x53cfe3,8.94,.173)
}

export function booking(ctx,d,x,s,west){
  const accent=west?0xffad67:sea,casework=west?0x49182a:0x0d3139
  d.at(x,0,0,0,()=>{
    d.block(0,1.062,.316,2.826,5.445,.122,ink,'metal')
    // The silhouette lines up with a clerk seated behind the counter.
    d.panel(0,1.151,.391,2.484,2.788,0xb6693b,'lamp')
    pane(d,s===1?5:7,0,1.21,.406,2.361,2.274,tint(0xffc18a,1.31))
    for(const t of [-1,1]) {
      const u=1.266*t
      d.block(u,1.149,.414,.157,2.833,.113,copper,'metal',.018)
      d.panel(u,1.249,.481,.049,2.599,brass,'metal')
      d.block(u,1.181,.427,.205,.226,.153,brass,'metal')
      d.block(u,3.424,.427,.221,.186,.151,brass,'metal')
      // Vertical flutes on the two sides of the curved transom.
      const shaft=t*1.659
      for(let j=-1;j<=1;j++){
        const h=2.717-.218*Math.abs(j)
        d.column(shaft+.106*j,1.026,.352,.052,h,copper,'metal',.049,6)
      }
      for(const y of [1.014,3.683,4.859,5.987]) {
        d.block(shaft,y,.32,.435,.103,.185,brass,'metal',.022)
        d.block(shaft,y+.094,.321,.366,.076,.154,copper,'metal')
      }
    }
    for(let j=-5;j<=5;j++){
      const u=j*.208
      const base=Math.abs(j)<2?1.75+.089*cos(j*1.23):1.191
      d.column(u,base,.444,.015,3.316-base,copper,'metal',.015,6,0,false)
      d.column(u,2.714,.444,.032,.081,brass,'metal',.026,6)
      d.chain([[u-.098,3.317,.444],[u,3.117,.446],[u+.098,3.317,.444]],.016,brass,'metal',4)
    }
    for(const y of [1.174,2.687,3.281,3.89])
      d.block(0,y,.441,2.633,.054,.069,copper,'metal',.019)
    scallop(d,0,1.566,.471,.359,.291,.028,brass)
    for(const t of [-1,1])d.column(t*.356,1.193,.471,.028,.384,brass,'metal',.028,7)
    for(let j=-3;j<=3;j++)
      d.rod([.282*j,3.329,.433],[.287*j,3.876,.438],.015,ink,'metal',4)
    d.block(0,1.055,.418,3.041,.139,.263,0x7b574b,'marble',.059)
    d.block(0,1.096,.541,2.963,.032,.032,brass,'metal')
    // A pressed copper grille around the circular voice opening.
    wheel(d,0,1.806,.485,.129,.039,ink,'metal',18)
    hoop(d,0,1.806,.503,.125,.024,brass,'metal',20)
    for(let i=-2;i<=2;i++){
      const v=.175-.016*Math.abs(i)**2
      d.panel(i*.036,1.806-v*.5,.512,.015,v,copper,'metal')
    }
    for(const t of [-1,1]){
      d.block(.908*t,1.287,.46,.486,.503,.047,copper,'metal',.019)
      plaque(d,t*s===1?'fare':'service',.908*t,1.313,.499,.431,.453)
    }
    // Brass shell canopy with an opal soffit and an enamel nose.
    d.block(0,3.942,.814,3.873,.148,1.478,copper,'metal',.265)
    d.block(0,4.073,.818,3.798,.596,1.376,casework,'metal',.197)
    d.block(0,4.651,.818,3.886,.097,1.458,brass,'metal',.149)
    d.block(0,4.748,.813,3.693,.148,1.297,copper,'metal',.157)
    d.block(0,3.902,.945,3.228,.061,1.015,0xffb268,'diffuser',.084)
    for(let j=-5;j<=5;j++) {
      d.block(j*.301,3.889,.963,.034,.054,1.039,ink,'metal')
      d.ball(j*.295,4.022,1.548,.047,.045,.032,0xffce85,'lamp',6)
    }
    plaque(d,s<0?'tickets':'transfer',0,4.097,1.533,2.423,.532,tint(0xffffff,1.22))
    for(const t of [-1,1]){
      d.rod([t*1.626,5.997,.385],[t*1.523,4.853,1.312],.026,brass,'metal',6)
      d.rod([t*1.626,5.997,.385],[t*1.549,5.241,.99],.061,copper,'metal',6,.044)
      for(let j=-1;j<=1;j++)d.panel(t*(1.409+.079*j),4.191+.062*Math.abs(j),1.533,.038,.328-.124*Math.abs(j),accent,'lamp')
    }
    // The arched fanlight and cheek pieces are glazed rather than painted.
    for(let i=-8;i<=8;i++){
      const a=i*HALF/9,p=(t,z)=>[1.289*t*sin(a),5.416+.945*t*cos(a),z]
      d.rod(p(.217,.452),p(.993,.453),.012,i%2?0xd66b3b:accent,'lamp',4,.09)
    }
    scallop(d,0,5.417,.507,1.304,.956,.043,brass)
    d.block(0,5.148,.673,2.423,.604,.618,casework,'metal',.108)
    for(const y of [5.157,5.707])d.panel(0,y,.995,2.252,.028,brass,'lamp')
    enamel(d,'LINE 24',0,5.161,1.013,2.218,.558,accent)
    lamp(ctx,...d.world(0,3.747,1.237),0xff9c58,2.811,.285,5.06,1.18)
  })
}

export function bayLights(ctx,d,west) {
  const hue=west?melon:sea
  for(const s of [-1,1]){
    const x=s*5.667
    // Light the lip of each platform. Farther into the bore, stop before
    // the transition to the unlit rails beyond the last arched rib.
    for(let j=0;j<17;j++) {
      const z=-.347-j*.424
      d.block(x,.386,z,1.652,.015,.391,j%2?0x7f554b:0x8d6353,'stone')
      d.block(s*4.829,.402,z,.097,.019,.292,tint(hue,.454-.024*j),'lamp')
      d.block(s*.965,.431,z,.093,.017,.296,tint(0xff9049,.414-.02*j),'lamp')
    }
    d.at(6.637*s,0,-3.964,-s*HALF,()=>{
      for(const [i,j] of [[-1.688,0],[1.688,1]]) {
        // These frames are above the signed platform and below the girders.
        for(const t of [-1,1]){
          const u=i+.574*t,night=(t*s<0)===Boolean(j)
          d.block(u,.818,.047,1.089,1.05,.097,brass,'metal',.036)
          plaque(d,night?'night':'table',u,.874,.116,.978,.938,j?0xb79c8e:0xa2857e)
          d.block(u,.797,.044,1.129,.066,.171,copper,'metal',.025)
        }
        for(const k of [-1,1]){
          d.rod([i+k*.776,3.917,.104],[i+k*.776,4.752,.104],.026,copper,'metal',5)
        }
        d.block(i,3.311,.101,2.495,.635,.168,copper,'metal',.064)
        // On the city side of either station the right-hand rail enters
        // the tunnel. Its partner arrives from the far end of the avenue.
        plaque(d,west===(s>0)?'inbound':'outbound',i,3.366,.204,2.334,.534,0xf3cdab)
      }
      for(const y of [1.957,2.728,4.276])
        d.panel(0,y,.137,6.921,.047,hue,'lamp')
    })
    for(const [i,z] of [-.917,-3.344,-6.217].entries()){
      const shade=i===0?0xffc16e:i===1?0xd57539:0x824335
      const x=5.062*s
      d.column(x,4.657,z,.088,1.104,copper,'metal',.046,6)
      d.column(x,4.433,z,.396,.249,copper,'metal',.111,12)
      d.column(x,4.278,z,.204,.17,shade,'diffuser',.347,12)
      d.column(x,4.216,z,.123,.066,brass,'metal',.208,10)
      d.ball(x,4.209,z,.116,.065,.116,shade,'lamp',8)
      lamp(ctx,...d.world(x,4.195,z),shade,2.461,.377,i===0?6.596:0,1.41)
      for(const a of [-1,1]){
        const u=6.135*s+a*.121
        d.column(u,3.137,[-.543,-3.869,-6.876][i]+.202,.033,.873,brass,'metal',.028,6)
      }
    }
    d.rod([s*.321,3.918,.215],[s*2.289,5.795,.216],.029,brass,'metal',5)
    d.rod([s*.282,4.152,.18],[s*2.267,5.771,.166],.035,hue,'lamp',4)
    for(let j=1;j<5;j++){
      const x=j*.476
      d.rod([x*s,4.238+x*.797,.087],[x*s,6.531-x*x*.026,.087],.037,copper,'metal',4)
    }
  }
}
