import {HALF} from './draft.js'

const coal=0x101725, iron=0x31415c, plate=0x252a44, bronze=0x86503a
const oxide=0x285655, amber=0xffbc76, mint=0x8cd6d5, gold=0xcc9e65
const ivory=0xffdb9d, white=0xffffff
// Assign shutters in pairs at the sides so the windows along the kerb
// stay open to the rooms with people in them.
const rooms=[
  [3,1,1,0,1,0,3,3,1],
  [3,3,0,2,0,0,1,3,3],
  [2,3,1,0,2,3,0,3],
  [0,1,3,0,2,1,3,3,1],
  [3,0,2,1,1,0,3]
]
const signs=[-1,1]

// An elliptical corner conservatory bulges across the two pavements, then
// recedes into the ashlar on both returns. Each bay is glazed separately.
export function projectingBays(d,{block,face,line,panel,glow,bounds}){
  function bay(width,protrusion,n,h,style){
    const garden=style===0,vista=style===1||style===3,radio=style===2||style===4
    const body=garden?oxide:vista?0x5e3941:iron
    const warm=garden?mint:vista?amber:ivory
    const r=width*.5,depth=protrusion+r-.24
    function point(k){
      const a=HALF*(k*2/n-1)
      const x=Math.sin(a)*r,z=Math.cos(a)*depth-r+.241
      const u=Math.sin(a)*depth,v=Math.cos(a)*r,t=1/Math.hypot(u,v)
      const p=(y,offset=0)=>[x+u*t*offset,y,z+v*t*offset]
      return {x,z,p}
    }
    const crown=h+.966
    for(let j=0;j<n;j++){
      const a=point(j),b=point(j+1)
      const cells=(y,w,z,w2=z)=>[a.p(y,z),b.p(y,z),b.p(w,w2),a.p(w,w2)]
      const lip=(y,t,z,c)=>face(cells(y,y+t,z),c)
      const band=(y,t,z,c,l)=>panel(-1,cells(y,y+t,z),l,c)
      const rail=(y,z,r,c)=>line(a.p(y,z),b.p(y,z),r,c)
      // Back layer, inlaid coffer and deep supporting knees.
      face([b.p(.19,.286),a.p(.19,.286),[0,.19,-r]],plate)
      face([a.p(crown,.31),b.p(crown,.31),[0,crown,-r]],iron)
      const inward=p=>[p.x*.522,.161,p.z*.522-r*.478]
      panel(garden?(j%3?13:21):vista?30:23,[a.p(.161,.193),b.p(.161,.193),inward(b),inward(a)],vista?.528:.754)
      line(a.p(.149,.312),inward(a),.096,iron)
      if(j%2===1){
        const root=[a.x*.719,garden?-.19:-.72,.537-Math.abs(a.x*.719)]
        if(vista){
          const edge=a.p(.116,.085)
          const top=[root[0],.116,root[2]]
          const leg=[edge[0],root[1],edge[2]]
          panel(24,[root,leg,edge,top],.912)
        }
        line(root,a.p(.116,.075),.117,iron)
        line(root,a.p(.071,-.172),.043,gold)
      }
      if(j===Math.floor(n*.5)||j===1||j===n-2){
        const [x,,z]=a.p(0,.105)
        glow(x,-.029,z,warm,2.74,.133)
      }
      lip(.161,.707,.263,body)
      panel(garden?22:vista?31:30,cells(.219,.774,.284),.928)
      rail(.218,.304,.071,gold)
      band(.765,.053,.297,warm,1.934)
      face(cells(.834,.944,.258,-.146),iron)
      const low=.894,high=h+.111
      const stripe=rooms[style][j]
      const occupied=j===Math.floor(n/2)||j===2
      const tone=stripe===3?.378:(occupied?1.827:1.04)+.293*Math.sin(j*1.82+.371)
      panel(stripe,cells(low,high,-.367),tone,white,j%2===0)
      if(occupied||stripe===1)panel(stripe===1?6:4+j%2,cells(low,high-.372,-.214),.744,white,j%2===0)
      const arch=garden||style===3||j===3&&style===1
      panel(arch?25:7,cells(low,high,-.092),1.037)
      if(style===1&&j!==3)panel(39,cells(high-1.063,high-.028,-.069),1.061)
      if(style===3)panel(39,cells(low,low+1.403,.049),.916)
      panel(garden?9:10,cells(low,low+.829,.058),.892)
      rail(low+.84,.062,.036,gold)
      line(a.p(low,.025),a.p(high,.025),.092,body)
      if(!radio||j%2===0)
        line(a.p(low,.096),a.p(high,.096),.029,bronze)
      if(garden&&j%2===0)band(low+.176,.041,.123,amber,1.279)
      // Thin downlight on the sheltered lip and the overhanging crown.
      face(cells(high-.104,high+.127,-.162,.269),iron)
      lip(high+.117,.605,.275,body)
      panel(garden?30:vista?20:8,cells(high+.129,high+.581,.291),.822)
      band(high+.123,.052,.312,warm,1.339)
      rail(high+.614,.313,.071,bronze)
      face(cells(high+.63,crown,.308,.276),body)
      if(vista){
        const reach=.211+.186*Math.cos(j/n*Math.PI*2)
        panel(10,cells(crown-.17,crown+.417+reach,-.116),.842)
      }
    }
    for(const s of signs){
      const a=point(s<0?0:n)
      const back=[s*r,.186,-r-1.53]
      const side=[a.p(.179,.227),a.p(crown,.273),[back[0],crown,back[2]],back]
      face(s<0?side:side.reverse(),coal)
    }
    if(!radio){
      const level=garden?5:3
      for(let k=-level;k<=level;k++){
        const h=(level-Math.abs(k))*.257+.476
        block(k*.183,crown-.155,protrusion-.257,.162,h,.675,k%2?bronze:body)
        block(k*.183,crown-.094,protrusion+.082,.066,h-.041,.11,k?gold:ivory)
      }
    }
  }
  for(const [i,j,sx,sz,y,w,distance,bays,h,type] of [
    [2,1,-1,-1,7.624,7.834,3.91,9,2.46,0],
    [1,1,-1,1,7.155,8.703,3.473,9,4.028,1],
    [2,-1,-1,1,7.052,7.428,3.357,8,3.596,2],
    [-2,-1,1,-1,6.631,9.756,4.086,9,4.746,3],
    [0,-2,1,1,6.847,7.984,3.253,7,3.184,4]
  ]){
    const close=bounds()
    d.at(48*i+12.535*sx,y,48*j+12.535*sz,Math.atan2(sx,sz),()=>bay(w,distance,bays,h,type))
    close()
  }
}
