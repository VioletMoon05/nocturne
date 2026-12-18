import { cos, sin, tint, HALF } from './draft.js'
import { spot } from './pigment.js'
import { lamp } from './ornament.js'
import { print } from './quarterEngraving.js'
import { porcelainJar, stalls } from './jadeMarket.js'
import { brass, claret, eave, gold, honey, ice, ink, ivory, lantern, post, red, rose, signs, teal, blue } from './jadeEaves.js'

// Each lightbox is a deep cabinet. Viewers looking across the glass see the
// book-matched inner rails and the object silhouettes shift against the silk.
export function cabinet(d,w,type,reverse=false){
  const h=2.142,depth=.755
  const name=['silk','opera','tea','koi'][type]
  const move=reverse?-1:1
  d.block(0,.008,-depth-.074,w+.032,h-.016,.14,ink,'metal')
  print(d,type%2?'lattice':'folds',0,.04,-depth+.004,w,h-.09,tint(0xffffff,.38))
  for(const s of signs){
    d.block(s*(w*.5+.014),0,-depth*.5,.099,h,depth+.25,blue,'metal')
    d.block(s*(w*.5-.062),0,.114,.049,h,.06,brass,'metal')
    d.block(0,s<0?-.062:h-.064,-.311,w+.185,.138,.965,claret,'metal',.021)
    d.block(0,s<0?.043:h-.135,.145,w+.107,.027,.062,gold,'metal')
  }
  const labelX=-move*w*.199
  d.block(labelX,.162,-.419,.929,1.79,.079,brass,'metal',.012)
  print(d,name,labelX,.191,-.374,.889,1.727,tint(0xffffff,.93))
  d.rod([labelX,.147,-.331],[labelX,.147,-.075],.067,brass,'metal',5)
  for(const s of signs){
    const x=labelX+s*.332
    d.rod([x,1.944,-.412],[x,h,-.493],.009,brass,'metal',4)
  }
  const width=w*.452
  d.at(w*.237*move,.093,-.368,0,()=>{
    if(type===0){
      // Tightly rolled bolts face the street, with ivory-cardboard cores.
      const tones=[0x8f2449,0xe8b38b,teal,red,0x924678,0x85b9ad]
      for(let row=0;row<3;row++){
        for(let j=0;j<4-row;j++){
          const x=(j-1.5+row*.5)*.221,y=.123+row*.195
          d.rod([x,y,-.297],[x,y,.322],.114,tones[(j+row*2)%6],'velvet',10,.112,true)
          d.rod([x,y,.31],[x,y,.345],.043,brass,'metal',7,.031,true)
        }
      }
      for(let j=0;j<3;j++){
        const x=(j-1)*.323,y=.471+j*.052
        print(d,'folds',x,y,-.149,.319,1.81-y,tones[[1,3,5][j]])
        d.rod([x-.173,y,-.139],[x+.173,y,-.139],.019,gold,'metal',5)
      }
    }else if(type===1){
      // A pleated theatre fan and two souvenir drums.
      d.block(0,.19,0,.191,.901,.146,brass,'metal')
      for(let k=0;k<16;k++){
        const point=(a,r,z)=>[sin(a)*r,.682+cos(a)*r,z]
        const a=(k-8)*.162,b=a+.162,r=width*.473
        const z=k%2?.098:.017,p=.111-z
        d.face([point(a,r*.247,z),point(b,r*.247,p),point(b,r,p),point(a,r,z)],k%2?0xff9554:0xfd5e4f,'shade')
        d.rod(point(a,.026,z),point(a,r,z),.008,brass,'metal',4)
        d.rod(point(a,r,z),point(b,r,p),.014,gold,'metal',4)
      }
      for(const s of signs){
        d.rod([s*.267,.263,.045],[s*.267,.263,.311],.197,red,'metal',12,.202,true)
        d.rod([s*.267,.263,.312],[s*.267,.263,.32],.178,honey,'shade',12,.179,true)
      }
    }else if(type===2){
      for(let i=0;i<3;i++){
        const y=.521*i
        d.block(0,y,.034,width,.047,.58,brass,'metal')
        for(let j=-1;j<=1;j++)porcelainJar(d,j*.176*width,y+.048,.081,.123,.356+Math.abs(j)*.059,
          (i+j)%2?'sachet':'willow')
      }
    }else{
      for(const s of signs)porcelainJar(d,s*width*.179,.017,.079,.194,.695)
      d.block(0,.745,.004,width,.086,.55,brass,'metal')
      porcelainJar(d,0,.832,.021,.248,.841)
    }
  })
  for(const s of signs){
    d.block(w*.37*s,.067,.074,.021,h-.123,.035,brass,'metal')
    d.rod([w*.37*s,h-.423,.074],[w*.476*s,h-.157,.074],.014,brass,'metal',4)
  }
  d.panel(0,.071,.097,w-.168,h-.157,0x97b8d6,'crystal')
  d.block(0,h-.156,-.139,w-.223,.039,.083,ivory,'lamp')
  d.block(0,h-.133,-.191,w-.385,.11,.23,brass,'metal')
  spot(d,0,.087,-.221,width*.83,.388,0x9e491f)
}

function facadeWindow(d,x,w,type){
  d.at(x,0,0,0,()=>{
    // Cut the rails back to the post, leaving a reveal between adjacent
    // frames. The wider returns used to occupy the same face on the sill.
    d.block(0,.019,-.164,w,.592,.608,blue,'marble')
    d.block(0,.265,.124,w-.044,.061,.041,brass,'metal')
    d.block(0,.498,.059,w-.016,.117,.435,brass,'metal',.013)
    print(d,'scroll',0,.104,.157,w-.17,.322,tint(0xefbe89,.46))
    d.at(0,.642,.044,0,()=>cabinet(d,w-.19,type,x<0))
    d.block(0,2.746,-.121,w,3.969,.658,blue,'metal')
    print(d,'house'+type,0,2.858,.224,w-.125,.674)
    d.block(0,3.557,.36,w-.024,.19,.608,red,'metal')
    print(d,'lattice',0,3.878,.224,w-.123,1.666,type%2?0xff926f:0xdfbc9d)
    for(let i=-2;i<=2;i++){
      const p=i*(w-.29)*.25
      d.block(p,3.857,.277,.069,1.741,.133,claret,'metal')
      d.block(p,3.87,.349,.016,1.719,.014,brass,'metal')
    }
    d.block(0,5.614,.372,w-.014,.302,.556,teal,'metal')
    print(d,'scroll',0,5.676,.658,w-.056,.227,0xcba572)
  })
}

function gallery(ctx,d,id,south){
  const hue=south?ice:rose
  const wood=south?teal:claret
  // The west façade retains the existing cast-iron company balcony at
  // the seventh metre. The new gallery surrounds the deck above its rail.
  const y=south?7.4:9.05
  const z=.46
  d.block(0,y,z-.377,8.82,4.10,.824,blue,'metal',.096)
  for(let j=-2;j<=2;j++){
    const x=j*1.68
    print(d,j%2?'folds':'lattice',x,y+.15,z+.104,1.556,2.98,0xcc9c73)
    d.block(x+.813,y+.087,z+.248,.17,3.134,.466,wood,'metal')
    for(const s of signs)d.rod([x+.359*s,y+.127,z+.178],[x+.359*s,y+3.19,z+.178],.034,brass,'metal',5)
    if(j%2)lantern(ctx,d,x,y+1.86,z+1.16,.362,hue,false)
  }
  d.block(-4.26,y,z+.238,.189,3.317,.44,wood,'metal')
  d.block(0,y-.138,z+.561,9.04,.251,1.706,wood,'metal',.1)
  d.block(0,y+.923,z+1.376,8.75,.1,.122,brass,'metal',.04)
  for(let i=-12;i<=12;i++){
    const x=i*.355
    d.block(x,y+.08,z+1.372,.066,.836,.082,red,'metal')
    if(i%3===0)d.ball(x,y+1.039,z+1.37,.072,.091,.072,honey,'shade',6)
  }
  for(let j=-1;j<=1;j++)print(d,'scroll',j*2.83,y+.201,z+1.329,2.811,.62,tint(0xfdebbe,.77))
  d.block(0,y+3.055,z+.313,9.461,.411,.906,wood,'metal')
  eave(d,0,y+3.354,.072,11.12,2.43,1.87,1.322,true)
  d.block(0,y+4.26,z-.205,5.486,1.835,.81,wood,'metal')
  print(d,id,0,y+4.759,z+.22,3.99,1.178)
  eave(d,0,y+6.018,-.037,6.147,1.471,1.131,.765)
  for(const s of signs){
    d.block(s*4.131,y-.164,z+.859,.186,3.487,.25,claret,'metal')
    d.rod([s*4.115,y+2.562,z+.874],[s*4.89,y+3.617,z+1.47],.132,gold,'metal',5,.074)
    d.rod([s*4.793,y+3.837,z+1.78],[s*4.793,y+3.318,z+1.78],.023,gold,'metal',4)
    lantern(ctx,d,s*4.793,y+2.925,z+1.78,.345,honey)
  }
  lamp(ctx,...d.world(0,y+2.376,1.792),hue,8.9,.17)
}

function hangingBoard(ctx,d,x,key,hue){
  d.at(x,4.055,2.287,0,()=>{
    const h=4.566,w=1.79
    d.block(0,0,0,.293,h,w,ink,'metal',.114)
    for(const s of signs){
      d.at(.162*s,0,0,s*HALF,()=>{
        print(d,key,0,.256,0,w-.224,h-.58,tint(0xffffff,1.2))
        for(const a of signs){
          const u=a*(w*.5-.051)
          d.rod([u,.076,0],[u,h-.088,0],.034,brass,'metal',6)
          // Float the glass tube in brass shoes clear of the upright.
          d.rod([u,.199,.073],[u,h-.205,.073],.023,hue,'lamp',6)
          for(const y of [.298,1.622,2.949,4.247]){
            d.rod([u,y,.021],[u,y,.077],.039,gold,'metal',7,.044,true)
            d.rod([u,y-.049,.073],[u,y+.049,.073],.034,brass,'metal',7)
          }
        }
      })
    }
    for(const y of [.051,h-.212]){
      d.block(0,y,0,.464,.156,w+.213,brass,'metal',.07)
      d.rod([0,y,-.69],[0,y+1.017,-2.263],.068,brass,'metal')
    }
    lantern(ctx,d,0,-.292,.132,.273,hue)
    lamp(ctx,...d.world(0,h*.5,.041),hue,5.4,.165)
  })
}

export function jadeFront(ctx,d,south){
  for(const s of signs){
    const bay=4.204
    for(let j=0;j<2;j++){
      const x=s*(5.694+j*bay)
      const type=south?(s<0?1-j:2+j):(s<0?j+2:j)
      facadeWindow(d,x,bay,type)
    }
    d.block(s*7.778,2.794,.174,.24,3.033,.66,brass,'metal')
    for(const x of [3.589,7.789,11.858])post(d,s*x,0,.241,x===3.589?.259:.197,3.876)
    for(const y of [2.73,3.565,5.559,6.461])d.block(s*7.795,y,.192,8.51,.067,.437,brass,'metal')
    eave(d,s*7.796,3.86,.095,8.85,1.656,.632,.423)
    eave(d,s*7.796,6.018,.126,9.104,1.684,1.121,.625)
    for(let i=0;i<5;i++){
      const x=s*(4.524+i*1.653),r=i%2?.215:.265
      d.rod([x,3.873,1.331],[x,3.449,1.331],.016,brass,'metal',5)
      lantern(ctx,d,x,3.45-1.23*r,1.331,r,i%2?honey:rose,i%2===0,i===2)
    }
    d.block(s*3.439,.037,-.372,.352,4.935,.911,claret,'metal')
    d.block(s*3.334,.184,.156,.162,4.582,.193,brass,'metal')
    post(d,s*3.709,3.537,.309,.196,2.492)
  }
  // Double-returned head and chamfered splays leave a 6.5 metre mouth.
  d.block(0,4.413,-.217,7.231,2.295,.963,teal,'metal',.053)
  for(const s of signs){
    d.rod([s*3.373,3.147,.207],[s*2.113,4.479,.207],.237,teal,'metal',8,.396)
    d.rod([s*3.401,3.334,.422],[s*2.321,4.456,.422],.068,gold,'metal',5)
    d.block(s*3.812,.066,.224,.804,.326,.809,blue,'marble',.101)
  }
  d.block(0,4.181,.41,7.27,.221,.966,brass,'metal',.1)
  d.block(0,4.427,.449,7.099,1.405,.727,claret,'metal')
  print(d,south?'arcade':'garden',0,4.496,.826,7.018,1.284,tint(0xffffff,1.51))
  for(const y of [4.381,5.83])d.block(0,y,.545,7.216,.101,.845,gold,'metal')
  eave(d,0,6.141,-.054,9.876,2.597,1.322,1.159,true)
  for(const s of signs){
    d.rod([s*3.244,5.903,1.814],[s*3.244,4.542,1.814],.058,brass,'metal')
    lantern(ctx,d,s*3.244,4.092,1.814,.419,rose,true,true)
  }
  gallery(ctx,d,south?'gate':'lantern',south)
  hangingBoard(ctx,d,south?9.29:-9.29,south?'koi':'opera',south?ice:honey)
  stalls(ctx,d,south)
  lamp(ctx,...d.world(0,5.043,.913),south?ice:rose,7.1,.249,7.7,1.38)
}
