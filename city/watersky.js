import { rectangle, random, tint } from './draft.js'
import { Stonework } from './skyline.js'
import { bays } from './riverBays.js'
import { riverX, riverRadius } from './river.js'
import { harborLantern, millFace, turbineHall, winterWalk } from './eastLanterns.js'

const facings=[0x1f223c,0x191c32,0x202539,0x292338,0x242039,0x1e2239,0x191a31]
const edges=[0x755259,0x4b4662,0x685267,0x51405c,0x39506a,0x534658,0x675869]
const at=(z,side,setback)=>riverX(z)+side*(riverRadius+setback)
const clean=(x,z,w,d)=>{
  const side=Math.sign(x-riverX(z))
  for(let i=-1;i<=1;i++)if((x-at(z+i*d*.5,side,w*.5))*side<0)return false
  return true
}

function skyscraper(b,row) {
  const [x,z,w,depth,h,form,kind,tones]=row
  const mills=x>344&&x<=356&&z>-180&&z<=180
  const highBank=x>381&&x<418&&Math.abs(z)<180&&h>58
  const r=random(Math.round(x*127+z*31))
  const color=facings[tones%7],trim=edges[tones%7],core=tint(color,.678)
  const seed=r()*118,story=3.24+r()*.49,grid=1.711+r()*.41
  const chamfer=Math.min(w,depth)*.072
  let y=0,W=w,D=depth
  function step(top,style,cut=chamfer,window=color,cap=trim) {
    const shape=rectangle(W,D,cut)
    const band=y>10?.369:.446
    // Only the wider coping is exposed. A second roof on the same
    // plane would also flicker in the river reflection.
    b.band(x,y,z,shape,top-y,window,style,seed,grid,story,1,false)
    b.band(x,top-band,z,rectangle(W+.462,D+.462,cut+.063),band,cap,10)
    b.band(x,top-.652,z,rectangle(W+.244,D+.244,cut),.263,core,10)
    if((mills||highBank)&&style<7)millFace(b,x,z,W,D,y,top,cut,grid,seed)
    y=top
  }
  if(h>32){
    // Neighboring bases can meet along the bend. Stagger their projecting
    // capstones so that two roof textures never compete in the reflection.
    step(Math.min(12.55+.0021*seed,h*.19),(form+3)%7,chamfer*.73,0x33263b)
    W*=.946; D*=.948
    step(h*(kind===2?.453:.59),form)
    const low=y
    W*=kind===2?.782:.851
    D*=kind===3?.861:.793
    step(h*(kind===1?.908:.816),form,chamfer*.81)
    if(kind===2||kind===4||kind===1){
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const a=x+sx*(W*.5-chamfer*.612),v=z+sz*(D*.5-chamfer*.58)
        b.band(a,low,v,rectangle(chamfer*.831,chamfer*.793),y-low+.68,trim,10)
      }
    }
    W*=.691;D*=.766
    step(h,form,chamfer*.64,tint(color,1.14))
  } else step(h,form,chamfer,kind===0?0x341e2f:color)
  const beacon=mills&&(z===-62||z===91)
  if(mills&&z===-29){
    turbineHall(b,x,y,z)
  } else if(beacon){
    harborLantern(b,x,y,z,W,D)
  } else if(kind===0) {
    b.band(x,y,z,rectangle(W*.513,D*.812),2.6,color,10)
    b.band(x+W*.18,y,z-D*.19,rectangle(W*.223,D*.27),4.84,core,10)
  } else if(kind===1||kind===3) {
    let k=kind===1?4:2
    for(let j=0;j<k;j++){
      W*=.814;D*=.832
      step(y+2.174,j===0?7:10,chamfer*.35)
    }
    if(kind===1)b.band(x,y,z,rectangle(W,D,.24),4.3,trim,10,0,2,3,.126)
  } else if(kind===2) {
    b.band(x,y,z,rectangle(W*.936,D*.931,chamfer*.49),3.844,color,7,seed,.743,4)
    b.band(x,y+3.84,z,rectangle(W,D,chamfer*.64),.37,trim,10)
    b.band(x,y+4.21,z,rectangle(W*.92,D*.94,chamfer*.5),8.26,tint(color,1.32),10,0,2,3,.276)
    b.band(x,y+12.43,z,rectangle(.389,.418),5.172,trim,10,0,2,3,.14)
  } else {
    for(const s of [-1,1])b.band(x+s*W*.238,y,z,rectangle(W*.17,D*.621,.37),3.725,color,9,seed)
    b.band(x,y,z,rectangle(W*.302,D*.749,.53),6.35,trim,10,0,2.2,3,.682)
  }
  if(Math.abs(z)<280&&h>40) {
    // Uneven pairs of flutes pick out the corners through the river mist.
    for(const f of [-1,1]){
      const X=x+f*(w*.473-chamfer*.79)
      b.band(X,6.143,z+depth*.453,rectangle(.341,1.34),h*.44,tint(trim,.764),10)
    }
  }
  if(h>52&&!beacon)b.band(x,y+1,z,rectangle(.46,.46),11.25,core,10,0,2,4,.34)
}

// The dispatcher's office bridges the two Line 24 tunnels. Keep it above
// the masonry roof of East Gate, between the stepped station lantern and
// the market's gable. The bores run all the way to the back of the plot.
function signalOffice(b) {
  const iron=0x101932,teal=0x244052,bronze=0x78564c
  const stripe=tint(0xffb368,.781)
  const deck=(y,h,width,depth,c,role=10,z=24,pitch=1.714)=>
    b.band(198.79,y,z,rectangle(width,depth,.379),h,c,role,38.13+y,pitch,3.631)
  for(const z of [15.423,32.577])deck(0,8.613,4.398,3.811,iron,10,z)
  deck(7.361,1.25,5.271,20.934,iron)
  deck(8.611,5.229,4.134,20.934,teal)
  deck(13.84,.386,4.426,21.292,bronze)
  deck(14.226,3.813,3.896,20.151,iron,3)
  deck(18.039,.377,4.442,20.797,teal)
  deck(18.416,.137,4.296,20.588,stripe,11)
  deck(18.553,.64,4.132,20.471,bronze)
  deck(19.193,3.092,3.84,7.216,iron,7,23.24,1.316)
  deck(22.285,.318,4.148,7.546,teal,10,23.24)
  for(const z of [15.186,16.772,29.931,31.517,33.103]){
    deck(19.193,1.082,2.784,1.304,iron,9,z,.567)
    deck(20.275,.236,3.014,1.454,teal,10,z)
  }
}

export function riverSkyline(ctx,root) {
  const b=new Stonework(ctx.nav)
  const r=random(132789)
  // Aim into the crook of the first bend: the silhouette that appears to
  // stand in the channel is actually the clock exchange on its western shore.
  const towers=[
    [197,-224,24,23,98,3,3,0],[216,-239,25,32,109,1,4,2],
    [197,-263,26,22,69,3,1,4],[237,-276,27,23,63,6,4,1],
    [217,-282,16,14,132,0,4,2],[249,-312,32,29,88,1,0,3],
    [261,-350,28,27,121,1,1,2],[279,-349,19,18,77,5,0,1],
    [301,-361,17.36,19.411,67.851,3,2,0],[319,-373,14,19,48,2,1,5],
    [271,-378,22,21,47,5,0,5],[323,-404,34,32,88,0,0,4],
    // The outermost coping of the merchant houses reaches 339.32.
    // Keep the mills on the other side of the service lane. A shallow
    // saddle behind the funnels separates their red from the upper city.
    [352,-178,19,24,35,5,1,5],[363,-210,28,25,73,1,2,3],
    [355,-148,27,22,64,0,1,2],[352,-121,20,21,48,6,0,4],
    [353,-93,22,26,55,4,0,0],[355,-62,26,24,43.076,5,4,2],
    [355,-29,27,31,31,2,3,3],[352,2,18,26,21,4,0,4],
    [352,36,22,28,34,1,3,5],[350,67,14,26,27,3,0,1],
    [352,91,17,19,56,3,4,0],[355,122,26,27,44,3,0,3],
    [352,153,17,24,47,0,0,4],[355,180,26,26,45,5,1,0],
    [208,-204,13,13,53,0,4,5],
    // Keep the river cornices at 199.5/200.5. The western returns
    // must clear the Palace liner, its promenade and the street halls.
    [192,-123,15,12,21,2,0,3],[191,-73,19,15,22,5,1,1],
    [191.5,-24,18,16,15,2,0,3],
  ]
  signalOffice(b)
  for(const row of towers)skyscraper(b,row)
  winterWalk(b,-107,36.077,0)
  winterWalk(b,137.5,33.591,1)
  for(let z=-490;z<=430;z+=26+r()*7)for(let j=0;j<4;j++){
    const side=j%2===0?-1:1
    const near=j<2
    const offset=near?23+r()*8:65+r()*25
    const u=z+r()*7
    if(side<0&&u> -219&&u<211||side>0&&near&&u> -221&&u<205)continue
    const h=(15+111*r()**1.74)*(z>165?.56:1)
    const x=at(u,side,offset)
    const w=13+15*r(),a=15+11*r()
    const row=[x,u,w,a,h,Math.floor(r()*7),h<32?0:Math.floor(r()*5),Math.floor(r()*7)]
    if(clean(x,u,w,a)&&!towers.some(([X,Z,W,D])=>Math.abs(X-x)<(W+w)*.451&&Math.abs(Z-u)<(D+a)*.45))
      skyscraper(b,row)
  }
  bays([b.finish(root,ctx.waterFacade,'Rivergate • customs exchange and the Crown Mills')],512,32)
}
