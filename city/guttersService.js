import { random, HALF, TAU, cos } from './draft.js'
import { WALK } from './navigation.js'
import { apronFrame } from './aprons.js'

// The cast deck and its glass are two different physical surfaces. At a
// low angle the near lip hides a piece of every lens in the pavement.
export const register={
  deck:[0,1286,508,178],prism:[516,1286,508,178],
  datum:[0,1471,188,188],hatch:[195,1471,264,188]
}
const streets=['STAR AVENUE','PARK','MERCER','LEXINGTON','GRAND','BELMONT']
streets.forEach((name,i)=>register[name]=[467+(i%2)*281,1471+(i>>1)*65,275,58])

export function serviceInk(g,{frame,at,gradient,disc,box,shape,rivet,type,scratches}){
  const r=random(314789),iron='#232132',soot='#080e18',brass='#b77a49'
  function cells(draw){
    for(let y=0;y<5;y++)for(let x=0;x<17;x++)draw(30+x*28,33+y*28,x,y)
  }
  frame('prism',()=>{
    box(soot,0,0,508,178)
    cells((x,y,i,j)=>{
      const lit=.5+.5*cos(i*.478+j*.729)
      const warm=(i>11||i<4)&&j!==4||r()<.116
      const broken=r()<.064
      const hue=broken?'#2e2434':warm?'#d77941':lit>.511?'#7a6289':'#4f476d'
      const highlight=broken?'#725662':warm?'#ffd89f':'#c59ca1'
      const wash=g.createRadialGradient(x-3,y+2,1.7,x,y,12.6)
      wash.addColorStop(0,highlight);wash.addColorStop(.58,hue);wash.addColorStop(1,iron)
      disc(wash,x,y,12)
      if(broken)return
      for(let k=-1;k<2;k++)
        box('#f8d9a86f',x-7,y+5*k,14,1.34)
      disc('#ffe9bf8a',x-4,y-4,2.2)
    })
  })
  frame('deck',()=>{
    const old=gradient(0,0,428,61,'#533c37','#423841','#716065','#524138','#43404a')
    const rub=gradient(11,0,489,163,'#d4a778','#836653','#bc9883','#68606c','#d99e5f')
    box(soot,0,0,508,178)
    box(rub,3,3,502,172)
    box(old,5,5,498,168)
    box(soot,12,12,484,154)
    box(old,14,14,480,150)
    for(const x of [8,129,251,376,500])for(const y of [8,170])rivet(x,y,4.77)
    for(const x of [8,500])for(const y of [48,89,130])rivet(x,y,4.77)
    cells((x,y,i,j)=>{
      disc(soot,x,y,13.1)
      disc(rub,x-.49,y-.67,12.1)
      disc(iron,x,y,11.13)
      if(i<16&&j<4)at(x+14,y+14,.786,()=>{
        box(soot,-3,-3,6,6);box(old,-2,-3,4,5)
      })
    })
    scratches(3,5,494,167,681,12)
    g.globalCompositeOperation='destination-out'
    cells((x,y)=>disc('#fff',x,y,9.91))
    g.globalCompositeOperation='source-over'
    cells((x,y)=>{
      shape('#faf5ef72','M'+(x-8)+' '+(y+1)+' q1 -8 9 -9',1.47)
    })
  })
  frame('datum',()=>at(94,94,0,()=>{
    const bronze=gradient(-77,-52,36,72,'#86604d','#e2ba83','#7a5743','#b18460')
    const dark=gradient(-89,83,18,-52,'#75604e','#352832','#4b3840')
    for(const [radius,c]of [[93,soot],[88,bronze],[85,dark],[72,iron],[69,bronze],[51,iron],[49,bronze],[47,dark]])
      disc(c,0,0,radius)
    for(let i=0;i<8;i++)at(0,0,i*TAU/8,()=>rivet(0,79,4.24))
    for(const s of [-1,1]){
      const word=s<0?'CITY SURVEY':'NOCTURNE'
      for(let i=0;i<word.length;i++)at(0,0,-s*(i-(word.length-1)*.5)*.225,()=>{
        type(word[i],0,s*60+5,14,13,iron)
      })
      at(0,0,s*HALF,()=>shape(iron,'M0 54 L5 60 L0 66 L-5 60 Z'))
    }
    // Four sight lines and a punched centre.
    for(let i=0;i<4;i++)at(0,0,i*HALF,()=>{
      shape(bronze,'M0 43 L-4 9 L4 9 Z')
      shape(soot,'M0 13 V42',1.6)
    })
    disc(bronze,0,0,12);disc(soot,0,0,5)
    g.beginPath();g.arc(0,0,91,0,TAU);g.clip()
    scratches(-91,-91,182,182,577,9)
  }))
  frame('hatch',()=>{
    const body=gradient(0,0,229,174,'#393342','#6e5548','#35313c','#6b5650','#413343')
    const light=gradient(61,142,177,26,'#6c4a3e','#c5996d','#826750','#d6a376')
    box(soot,0,0,264,188)
    box(light,3,3,258,182);box(body,5,5,254,178)
    box(soot,15,14,234,158);box(body,18,17,228,152)
    for(let i=0;i<14;i++)for(let j=0;j<9;j++){
      at(29+i*15.7,28+j*16.1,.785,()=>{
        box(soot,-4,-4,9,9);box(light,-4,-5,8,8);box(body,-4,-4,7,7)
      })
    }
    for(const x of [10,132,254])for(const y of [9,179])rivet(x,y,4.684)
    for(const x of [41,223]){
      box(light,x-12,61,24,65);box(soot,x-10,63,20,60)
      box('#372c33',x-9,84,18,18);box(light,x-8,84,16,3)
    }
    box(soot,64,67,136,52);box(light,66,68,132,48);box(body,68,70,128,44)
    type('ELECTRIC',132,96,22,117,soot)
    type('ELECTRIC',131,94,22,117,'#c69868')
    type('N   •   E   •   C',132,109,11,93,brass)
    scratches(0,0,254,188,719,14)
  })
  streets.forEach((name,i)=>frame(name,()=>{
    const tile=i%2?'#24474d':'#252e43'
    box('#181b26',0,0,275,58)
    box('#b09472',2,2,271,54)
    box(tile,4,4,267,50)
    box('#efd3a4',10,10,255,38)
    type(name.split('').join(' '),137,38,23,194,tile,'bold Georgia')
    for(const x of [23,252])at(x,29,0,()=>{
      shape(tile,'M0 -12 L3 -3 L9 0 L3 3 L0 12 L-3 3 L-9 0 L-3 -3 Z')
    })
    // Fine grout runs through the lettering as well as the border.
    for(let x=4;x<274;x+=7.05)for(let y=4;y<55;y+=7.05){
      box(r()<.63?'#4e323118':'#e5c08324',x,y,7,7)
      box('#18172972',x,y,7,.79)
      box('#2c1e246d',x,y,.79,7)
    }
    scratches(2,4,262,48,211,6)
  }))
}

// Most shops have a plain flag outside. The older cellars and the
// electrical conduits along the streetcar route have individual covers.
export const windows=[
  [-10.003,13.906,0],[10.104,13.906,0],[42.473,13.918,0],[53.643,13.918,0],
  [40.847,34.128,2],[-7.156,34.146,2],[7.148,34.146,2],
  [-38.257,13.931,0],[-54.262,13.923,0],[-43.179,34.093,2],
  [14.013,4.802,1],[33.827,4.812,-1],[61.927,-4.417,1],
  [82.067,3.974,-1],[88.119,13.991,0],[55.383,62.086,0],
  [-34.012,-56.627,1],[-34.042,88.491,1],[-91.229,-61.867,2]
]
export const boxes=[
  [-6.489,16.017,0],[5.992,16.047,0],[16.683,8.418,1],[31.819,12.731,1],
  [39.112,16.054,2],[58.667,31.796,0],[57.934,16.167,0],
  [14.167,31.262,2],[-11.397,31.891,2],[-38.331,16.226,0],
  [-33.847,-39.731,-1],[-32.097,91.352,-1],[60.926,31.876,0],
  [81.594,32.313,2],[-85.093,-64.058,0]
]
// Set each name into the near end of its own crossing. The top of the
// letters faces the carriageway, ready to read before stepping off.
const corners=[
  [0,0,0,1,1],[0,0,0,-1,1],[0,1,0,-1,-1],[1,1,0,-1,-1],
  [-1,0,0,1,1],[-1,1,0,-1,-1],[2,0,0,-1,1],
  [0,1,1,1,-1],[1,0,1,-1,1],[1,0,2,1,1],[2,1,2,-1,-1],
  [0,0,3,-1,-1],[-1,1,3,1,-1],[-1,0,4,-1,1],[-2,1,4,1,-1],
  [0,1,5,-1,1],[1,1,5,1,1]
]
export function tablets(visit) {
  for(const [i,j,id,sx,sz]of corners){
    const side=id>0&&id<5
    const u=48*i+(side?17:14.379)*sx,v=48*j+(side?14.379:17)*sz
    const curb=apronFrame(u,v)
    const a=side?-sx*HALF:sz>0?Math.PI:0
    const x=side?(curb?.x??u)-sx*.974:u
    const z=side?v:(curb?.z??v)-sz*.974
    visit(streets[id],x,z,a)
  }
}
export function streetService(site,flat) {
  for(const [x,z,k]of windows)site(x,WALK,z,k*HALF,()=>{
    flat('pool',0,0,.001,2.092,.923,0x060516)
    const colour=x<0?0xe6cec1:z>23?0xffdaa1:0xfff4e7
    flat('prism',0,0,.0026,1.679,.591,colour,x<0||z>30?Math.PI:0)
    flat('deck',0,0,.0121,1.679,.591,0xf6ebe1)
  })
  for(const [x,z,k]of boxes)site(x,WALK,z,k*HALF,()=>{
    flat('pool',0,0,.001,1.097,.919,0x090716)
    flat('hatch',0,0,.0055,.764,.538,0xe4d3ce)
  })
  tablets((word,x,z,a)=>site(x,WALK,z,a,()=>flat(word,0,0,.0024,1.453,.308,0xe7d6c9)))
  for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
    const x=i*48+24,z=j*48+24
    site(x,0,z,(i+j)%2?Math.PI:0,()=>flat('datum',0,0,.0054,.445,.445,0xfff2db))
  }
}
