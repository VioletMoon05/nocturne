import { Draft, HALF, TAU, sin, cos } from './draft.js'
import { callSign } from './tradePrint.js'
import { lamp } from './ornament.js'

const wood=0x401623,copper=0x84503b,brass=0xbb8151
const patina=0x4a3431,ink=0x070e1a,steel=0x314266
const paper=0xd4ae80,red=0x791127,edges=[-1,1]

function tins(d,x,y,z,c) {
  d.column(x,y,z,.064,.032,patina,'metal',.066,12)
  d.column(x,y+.033,z,.067,.007,brass,'metal',.067,12)
  d.disc(x,y+.041,z,.056,.056,c,'metal',12)
  d.disc(x,y+.043,z,.041,.041,paper,'metal',10)
  d.block(x,y+.044,z,.05,.002,.007,c,'metal')
}

function carving(d,x,y,h,thickness,z){
  for(const [f,span,r,rt,c] of [[0,.13,.72,1,ink],[.13,.08,1,1,copper],
    [.21,.026,1.11,1.11,brass],[.236,.464,.647,.853,wood],[.70,.16,1,.99,patina],
    [.86,.072,1.12,1.12,brass],[.932,.068,.74,.93,copper]]) {
    d.column(x,y+f*h,z,r*thickness,h*span,c,'metal',rt*thickness,7)
  }
}

function title(d,x,z,yaw,w,y,legend) {
  d.at(x,y,z,yaw,()=>{
    d.block(0,-.026,0,w+.071,.294,.041,ink,'metal',.009)
    d.block(0,-.013,.026,w+.037,.267,.006,brass,'metal')
    d.panel(0,0,.031,w,.234,0x451d20,'metal')
    for(const k of [.038,.044,.191,.197])d.panel(0,k,.033,w-.033,.0031,0xd3a466,'metal')
    callSign(d,0,.03,.035,w-.014,.17,legend,0xffdda2)
  })
}

export function chair(ctx,lot,body) {
  const d=new Draft(ctx.materials,'Street • bootblack')
  const green=lot.index%2?0x15332d:0x511323
  const welt=lot.index%2?0x427067:0xa64730
  const x=-.712
  d.block(-.437,0,0,1.317,.067,.873,ink,'metal',.04)
  d.block(-.437,.067,0,1.316,.016,.881,brass,'metal',.013)
  d.block(-.437,.083,0,1.277,.038,.837,wood,'metal',.018)
  d.block(-.648,.121,0,.85,.297,.774,wood,'metal',.019)
  d.block(-.648,.424,0,.894,.035,.804,copper,'metal',.027)
  for(const i of edges) {
    // Two drawers in the foot locker. The folded cloth hangs under
    // the spare brush on the side away from the customer.
    d.block(-.44,.15,.381*i,.293,.239,.035,patina,'metal')
    d.block(-.44,.177,.397*i,.255,.182,.014,wood,'metal')
    d.rod([-.437,.266,.403*i],[-.437,.266,.427*i],.019,brass,'metal',8,.024,true)
    d.block(-.064,.121,.121*i,.315,.081,.151,copper,'metal',.02)
    d.block(-.064,.202,.121*i,.321,.019,.157,brass,'metal',.014)
    d.block(-.064,.221,.121*i,.308,.016,.142,ink,'metal',.014)
    d.block(-.082,.199,i*.121,.012,.047,.158,brass,'metal')
  }
  for(const s of edges)for(const t of edges) {
    carving(d,x+.234*s,.461,.168,.051,t*.274)
    carving(d,x+.217*s,.689,.292,.03,t*.323)
    d.ball(x+.218*s,.993,t*.323,.051,.033,.042,copper,'metal',8)
  }
  d.block(x,.621,0,.642,.037,.708,brass,'metal',.033)
  d.block(x,.658,0,.625,.047,.699,green,'velvet',.073)
  d.block(x,.706,0,.631,.009,.707,welt,'velvet',.077)
  d.block(x,.716,0,.601,.013,.663,green,'velvet',.066)
  d.block(x-.291,.676,0,.085,.682,.704,wood,'metal',.032)
  d.block(x-.244,.735,0,.044,.582,.629,green,'velvet',.017)
  for(const i of [-1,0,1])for(const j of [0,1,2,3]){
    const z=.211*i,y=.841+j*.103
    d.ball(x-.22,y,z,.023,.072,.139,green,'velvet',9)
    d.ball(x-.194,y,z,.009,.013,.012,copper,'metal',6)
  }
  for(const side of edges) {
    d.block(x,.945,.322*side,.597,.034,.098,brass,'metal',.02)
    d.block(x,.98,.322*side,.573,.046,.094,green,'velvet',.02)
    d.ball(x+.283,1.01,.322*side,.042,.027,.041,welt,'velvet',8)
    d.rod([x-.307,.715,.344*side],[x-.331,1.424,.344*side],.026,copper,'metal',7)
    d.ball(x-.331,1.427,.344*side,.041,.063,.041,brass,'metal',8)
    d.block(-.565,.12,side*.426,1.029,.026,.026,patina,'metal',.008)
  }
  d.block(x-.315,1.348,0,.114,.041,.704,copper,'metal',.019)
  d.rod([x-.317,1.389,-.336],[x-.317,1.389,.336],.023,brass,'metal',8)
  title(d,-.823,.406,0,.324,.151,'price')
  title(d,x-.355,0,-HALF,.561,.996,'shine')

  // Three legs and a boss turn under the low stool.
  for(let i=0;i<3;i++) {
    const a=i*TAU/3
    d.rod([.715+.204*cos(a),.013,.204*sin(a)],[.715+.104*cos(a),.292,.104*sin(a)],.027,wood,'metal',7,.033)
    d.rod([.715,.156,0],[.715+.147*cos(a),.11,.147*sin(a)],.017,brass,'metal',5)
  }
  d.column(.715,.256,0,.214,.042,patina,'metal',.213,16)
  d.column(.715,.298,0,.219,.031,green,'velvet',.203,16)
  d.column(.715,.293,0,.22,.008,brass,'metal',.22,16)
  d.block(.439,.006,.395,1.07,.083,.278,wood,'metal',.025)
  d.block(.439,.085,.394,1.07,.018,.283,brass,'metal',.023)
  d.block(.439,.109,.395,1.054,.067,.253,wood,'metal',.018)
  title(d,.464,.551,0,.562,.042,'shine')
  d.block(.411,.161,.393,.427,.026,.164,copper,'metal',.021)
  for(let j=0;j<12;j++)d.block(.234+j*.032,.182,.395,.023,.053,.137,ink,'velvet')
  for(const [i,c] of [red,steel,green].entries())tins(d,.035+i*.143,.177,.393,c)
  for(const i of edges) {
    d.column(.792+.087*i,.178,.396,.064,.186,i===1?red:ink,'metal',.06,9)
    d.column(.792+.087*i,.361,.396,.061,.035,copper,'metal',.021,9)
    d.column(.792+.087*i,.395,.396,.021,.038,brass,'metal',.023,7)
  }
  // A hooded gooseneck illuminates the leather and the tin.
  d.chain([[-1.051,.164,-.388],[-1.051,1.458,-.388],[-.967,1.77,-.389],
    [-.75,1.943,-.392],[-.387,1.943,-.392],[-.315,1.882,-.392]],
    .022,copper,'metal',6)
  d.column(-.315,1.739,-.392,.157,.143,green,'metal',.045,14)
  d.column(-.315,1.726,-.392,.162,.014,brass,'metal',.157,14)
  d.ball(-.315,1.734,-.392,.118,.037,.119,0xffe4ad,'lamp',9)
  const bulb=body.localToWorld(body.position.clone().set(-.315,1.701,-.392))
  lamp(ctx,bulb.x,bulb.y,bulb.z,0xffbf72,.849,.117,2.053,1.689,'sconce')
  d.finish(body)
  const brush=new Draft(ctx.materials,'Polish • horsehair')
  brush.block(0,.039,0,.084,.031,.127,copper,'metal',.021)
  brush.block(0,.053,0,.061,.018,.106,wood,'metal',.014)
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
    brush.column(j*.023,.001,i*.022,.013,.038,ink,'velvet',.009,5)
  lot.brush=brush.finish(body)
  lot.brush.position.set(.024,.311,.121)
}

// Editions are tied in parcels on a low wheeled news rack. A carried
// copy uses the same fold as the station vendors' single-sheet edition.
export function rack(ctx,lot,body) {
  const d=new Draft(ctx.materials,'News • late edition')
  const x=-.405
  d.block(x,.111,0,.904,.086,.731,wood,'metal',.044)
  for(const i of edges)for(const j of edges){
    const u=x+.397*i,v=j*.288
    d.block(u,.086,v,.052,.622,.055,patina,'metal')
    d.rod([u,0.073,v],[u,.073,v+.043*j],.073,ink,'metal',10,.073,true)
    d.rod([u,.073,v],[u,.073,v+.045*j],.038,brass,'metal',10,.038,true)
    d.ball(u,.717,v,.046,.044,.045,copper,'metal',7)
  }
  d.block(x,.156,0,.819,.396,.567,wood,'metal')
  for(const j of edges){
    d.block(x,.38,.294*j,.754,.018,.033,patina,'metal')
    d.block(x,.504,.303*j,.756,.025,.041,brass,'metal')
    for(const k of [-2,-1,0,1,2])d.block(x+k*.144,.18,.306*j,.052,.315,.012,patina,'metal')
  }
  d.block(x,.551,0,.822,.048,.65,copper,'metal',.023)
  d.block(x,.595,0,.854,.018,.682,ink,'metal',.016)
  title(d,x,.341,0,.633,.204,'edition')
  title(d,x,-.337,2*HALF,.655,.199,'edition')
  for(let i=0;i<3;i++)for(const j of edges){
    const u=x+(i-1)*.248,z=.154*j,h=.102+.043*((i+1+j)%3)
    for(let k=0;k<8;k++) {
      d.at(u,.613+h*k/8,z,.057*sin(i*j+k),()=>{
        d.block(0,0,0,.227,h/8,.284,k%2===0?paper:0x99705a,'stone',.009)
      })
    }
    d.block(u,.613+h,z,.187,.002,.259,0xe6cc8d,'stone')
    d.block(u,.616+h,z-.093,.174,.002,.036,ink,'stone')
    for(const q of edges) {
      d.block(u+q*.047,.619+h,z-.009,.076,.002,.092,q<0?0x46708a:0x9b5339,'stone')
      for(let r=0;r<5;r++)d.block(u+q*.043,.619+h,z+.06+.013*r,.072,.0015,.0061,patina,'stone')
    }
    d.chain([[u,.614,z-.145],[u,.624+h,z-.145],[u,.624+h,z+.145],
      [u,.614,z+.145]],.006,copper,'metal',4)
  }
  d.rod([x-.374,.662,-.247],[x-.374,1.257,-.247],.015,brass,'metal',6)
  title(d,x-.245,-.244,.196,.211,.985,'price')
  d.column(x-.374,1.298,-.247,.042,.045,brass,'metal',.026,7)
  d.ball(x-.374,1.278,-.247,.052,.063,.05,0xffe09e,'lamp',8)
  const p=body.localToWorld(body.position.clone().set(x-.374,1.289,-.213))
  lamp(ctx,p.x,p.y,p.z,0xffbd76,1.292,.101,2.5,1.28,'sconce')
  d.finish(body)
}
