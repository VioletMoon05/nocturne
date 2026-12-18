import { TAU, BLACK, BRONZE, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { mould } from './fanlight.js'
import { bayLamp } from './ballroomGlass.js'

const marble=0x1c1b30,coal=0x100f21,gilt=0xac7347,oxblood=0x4a1223

function divan(ctx,d,w) {
  d.block(0,.011,.689,w+.088,.142,.833,coal,'metal',.063)
  d.block(0,.153,.695,w+.052,.031,.806,0x593039,'metal',.049)
  d.block(0,.184,.687,w,.145,.775,0x291424,'velvet',.061)
  d.block(0,.327,.664,w+.013,.128,.881,0x651d34,'velvet',.088)
  d.block(0,.423,.378,w,.572,.212,oxblood,'velvet',.073)
  for(const s of [-1,1]) {
    d.block(s*(w*.5-.065),.328,.674,.146,.296,.897,0x310e1b,'velvet',.051)
    d.rod([s*(w*.5-.065),.626,.392],[s*(w*.5-.065),.626,1.043],.069,0x652539,'velvet',7,.074,true)
    d.rod([s*(w*.5-.065),.63,1.047],[s*(w*.5-.065),.63,1.063],.079,gilt,'metal',8,.078,true)
  }
  for(let k=-5;k<=5;k++){
    const x=(w-.417)*k/10
    d.column(x,.412,.454,.127,.548,tint(0x601d30,k%2?.749:.914),'velvet',.128,9)
    if(k%2)d.ball(x,.659,.581,.017,.017,.013,0x996343,'metal',6)
  }
  d.rod([-w*.5,.993,.436],[w*.5,.993,.436],.021,gilt,'metal',6)
  d.rod([-w*.5,.381,1.105],[w*.5,.381,1.105],.009,0x9b5746,'metal',5)
  ctx.nav.wall(...d.world(0,.01,.689),w+.089,1.006,.913)
}

// Gathered floor-length moiré, hemmed with a single metallic braid.
// The curved tieback runs through a shallower section of the pleats.
export function curtain(d,anchor,side,z,start=.149,height=6.031,width=.814) {
  const pleats=16
  const outline=[[0,.92],[.26,.52],[.351,.33],[.46,.449],[.722,.782],[1,1]]
  let before
  for(let j=0;j<=pleats;j++) {
    const t=j/pleats
    const wave=sin(t*TAU*3.97)
    const hem=(cos(t*TAU*4)+1)*.023
    const ring=outline.map(([v,m])=>[
      anchor-side*t*m*width,start+height*v+(v===0?hem:0),z+wave*.083*m+.074*t+.087*sin(Math.PI*v)
    ])
    if(before) {
      for(let k=0;k<ring.length-1;k++) {
        const q=[before[k],ring[k],ring[k+1],before[k+1]]
        // The warm lining faces the street. The opaque velvet faces the
        // room. Keep the two sides opposite so they never fight for depth.
        const wave=sin((t-.049)*TAU*4)
        d.face(side>0?q.reverse():q,tint(0x831d36,.724+.42*wave),'velvet')
        d.face(q.reverse(),tint(0x8b1c37,.426+.237*wave),'velvet')
      }
      d.rod(before[0],ring[0],.012,0x71513d,'metal',4)
    }
    if(j===pleats)d.chain(ring,.017,0x966144,'metal',5)
    before=ring
  }
  const tx=anchor-side*width*.284,ty=start+.351*height
  d.rod([anchor+.04*side,ty+.024,z+.073],[tx,ty-.032,z+.156],.035,gilt,'metal',6)
  d.rod([tx,ty-.028,z+.17],[tx-.083*side,ty-.334,z+.181],.016,BRONZE,'metal',5)
  d.column(tx-.083*side,ty-.464,z+.181,.049,.164,0xa66d42,'metal',.021,7)
}

function windowBay(d,width) {
  const half=width*.5,aperture=1.332
  d.block(0,0,0,width,1.061,.42,marble,'stone')
  d.block(0,6.027,0,width,2.635,.42,marble,'stone')
  for(const s of [-1,1]) {
    d.block((half+aperture)*.5*s,1.061,0,half-aperture,4.966,.42,marble,'stone')
    d.block(s*aperture,1.061,.057,.154,4.986,.46,0x412835,'metal')
    d.block(s*(aperture-.079),1.064,.231,.026,4.937,.053,gilt,'metal')
    for(const j of [.808,1.042])d.block(j*s,1.095,.038,.041,4.913,.066,0x462633,'metal')
    const p=[[.791*s,3.837],[0,4.711],[.795*s,5.513],[1.23*s,5.083]]
    mould(d,p,.071,.043,.064,0x4c2f30,gilt)
    d.face([[.81*s,3.992,.001],[.126*s,4.713,.001],[.81*s,5.419,.001]],0x55323e,'glass')
    d.face([[.81*s,4.294,.028],[.421*s,4.712,.028],[.81*s,5.104,.028]],0x8c4e2b,'glass')
    // External bronze apron, pilasters, rows of ceramic plaques.
    for(let j=0;j<3;j++) {
      const a=s*(half-.131-j*.123),h=6.44-j*.55
      d.block(a,0,-.26,.075,h+.72,.201,0x272940,'marble',.023)
      d.block(a,.52,-.365,.031,h,.044,0x95653f,'shade')
      d.block(a,h+.504,-.312,.093,.112,.141,gilt,'metal')
    }
  }
  for(const h of [1.068,6.027]){
    d.block(0,h-.057,0,3.267,.131,.648,0x261d32,'marble',.043)
    d.block(0,h+.074,0,3.307,.042,.684,BRONZE,'metal',.041)
  }
  for(const h of [1.824,1.895,4.672,5.725]){
    d.block(0,h,.031,2.634,h===4.672?.066:.033,.104,0x5f403c,'metal')
  }
  d.block(0,1.081,.018,.055,4.954,.094,0x382327,'metal')
  d.block(0,6.291,.096,width-.061,.112,.693,0x82553f,'metal')
  d.block(0,6.404,.105,width-.072,.26,.636,0x282134,'marble')
  d.block(0,6.664,.111,width-.084,.048,.657,gilt,'metal')
  for(let j=-4;j<=4;j++) {
    const h=1.064-.16*Math.abs(j)
    const x=j*.309
    d.block(x,6.683,-.284,.256,h,.181,0x34344f,'marble',.027)
    d.block(x,6.716,-.377,.049,h-.04,.023,0x966540,'lamp')
  }
  for(const h of [7.833,7.974,8.301])d.block(0,h,0,width-.037,.048,.613,0x785039,'metal')
}

export function lanternPier(ctx,d) {
  for(const [y,h,w,c] of [[0,.319,.713,coal],[.319,.069,.747,BRONZE],[.388,5.727,.582,marble],
    [6.115,.115,.733,gilt],[6.231,.367,.749,coal],[6.598,.078,.795,gilt],[6.676,1.186,.639,marble]]) {
    d.block(0,y,.341,w,h,.524,c,c===marble?'marble':'metal',.059)
  }
  for(let j=-2;j<=2;j++) {
    d.block(j*.096,.474,.603,.042,5.562,.045,0x161222,'metal')
    const h=.966-.153*Math.abs(j)
    d.block(j*.105,6.706,.623,.048,h,.021,0x8c5440,'metal')
  }
  d.block(0,1.941,.667,.123,.674,.221,BRONZE,'metal')
  for(let j=-1;j<=1;j++) {
    const h=.734-.214*Math.abs(j)
    const x=j*.108
    d.column(x,2.079,.769,.049,h,j===0?0xffbf65:0xd88448,'lamp',.051,7)
    d.column(x,2.079+h,.769,.054,.049,gilt,'metal',.01,7)
  }
  d.column(0,1.822,.769,.028,.192,0x704437,'metal',.199,8)
  d.column(0,2.014,.769,.199,.065,gilt,'metal',.2,8)
  lamp(ctx,...d.world(0,2.373,.813),0xff9746,1.856,.37,3.64,1.19)
  ctx.nav.wall(...d.world(0,0,.399),.759,7.907,.624)
  ctx.nav.wall(...d.world(0,1.817,.764),.427,1.079,.408)
}

export function wing(ctx,d,detail,north) {
  const [z,end,count,orientation]=north?[-58.596,58.911,5,0]:[-36.658,53.798,4,Math.PI]
  const left=37.436,w=(end-left)/count
  ctx.nav.wall((left+end)*.5,96,z,end-left,8.662,.426)
  for(let i=0;i<count;i++) {
    d.at(left+(i+.5)*w,96,z,orientation,()=>windowBay(d,w))
    detail.at(left+(i+.5)*w,96,z,orientation,()=>{
      const height=bayLamp(detail,i,north)
      lamp(ctx,...detail.world(0,height,1.135),0xffa15c,1.76,.21,3.68,.62,'plate')
      for(const s of [-1,1])curtain(detail,s*1.642,s,.334,.749,5.546,1.029)
      divan(ctx,detail,2.749)
    })
    if(i>0)detail.at(left+i*w,96,z,orientation,()=>lanternPier(ctx,detail))
  }
  if(!north)ctx.nav.wall(53.448,96,-37.017,.687,6.629,.421)
}
