import {HALF} from './draft.js'

const ink=0x0c1727, iron=0x233549, marble=0x5e5148
const coral=0x6f2229, oldGold=0xb37e51, bronze=0x785046, oxide=0x244947
const ivory=0xffcc8a, jade=0xa7e5d6, pink=0xff7853
const courtyards=[
  // Parcel, wall, offset, soffit, width, reach, bays, silhouette.
  [-1,-1,2,-.546,6.176,16.133,3.427,7,0],
  [-2,-2,0,-7.413,6.234,6.677,2.735,3,2],
  [2,0,3,-3.784,5.979,11.628,2.566,5,3],
  [2,0,0,2.477,6.124,13.674,3.444,6,2],
  // The florist's final brace lands on the jamb beside Aster Court.
  [0,1,1,3.705,6.074,10.19,2.832,4,3],
  [1,2,3,3.814,6.013,13.287,3.973,5,0],
  [3,0,0,-3.313,6.012,16.55,3.415,8,3],
  [1,0,2,-3.477,6.154,12.644,3.416,5,1],
  [-1,-2,0,-2.781,6.142,13.65,3.979,6,3],
  [-3,-1,2,2.417,5.759,15.241,3.513,6,1]
]

// A different plan for each group of canopies. Ribs spring from the bays
// themselves so their lower edges leave the shop names and doorways free.
export function promenades(d,{block,face,line,panel,show,glow,bounds}){
  function arcade(width,depth,n,style,shift){
    const arch=!style,round=style===1,column=style===2
    const trim=[iron,coral,marble,oxide][style],lit=[ivory,pink,ivory,jade][style]
    const w=width/n
    function station(k){
      const t=k/n,v=2*t-1,x=v*width*.5
      const y=round?-.396*(1-v*v):arch?.274*(k===0||k===n):column?-.15:0
      const z=depth*(round?.37+.63*Math.sqrt(1-v*v):column?1-.67*v*v:arch?1-.23*v*v:.97-.27*Math.abs(v))
      return {x,y,z,p:(h=0,s=0)=>[x,y+h,z+s]}
    }
    function knee(k,a){
      if(Math.abs(a.x+shift)<4.311){
        line([a.x,-.043,.167],a.p(-.017,.081),.104,iron)
        return
      }
      const side=k<n*.5?1:-1
      const h=(arch||column)&&Math.abs(a.x)>3.421?2.02:1.256
      const foot=[a.x,-h,.416],head=[a.x,a.y+.116,.416]
      const shoulder=a.p(-.08,-.166)
      // The end brackets sit inside the closing panel, behind their ribs.
      const plate=[foot,[a.x,-h,a.z-.224],shoulder,head]
      panel(24,k===0||k===n?plate.map(([x,y,z])=>[x+side*.029,y,z]):plate,.921)
      line(foot,shoulder,.092,bronze)
      line(head,shoulder,.11,iron)
      line(foot,head,.125,iron)
      line([a.x+side*.029,-h,.491],a.p(-.106,-.096),.036,oldGold)
      if(column||arch){
        const p=a.p(-.281,-.146)
        line(p,[a.x,a.y-.652,a.z-.647],.088,oldGold)
        line(p,a.p(.491,-.146),.168,marble)
        block(a.x,a.y-.251,a.z-.146,.491,.174,.416,bronze)
      }
    }
    const levels=round?.494:column?1.146:arch?.716:.688
    for(let j=0;j<n;j++){
      const a=station(j),b=station(j+1)
      const strip=(h,z,g,u)=>[a.p(h,z),b.p(h,z),b.p(g,u),a.p(g,u)]
      const light=(h,l,c,f)=>panel(-1,strip(h,.146,h+l,.146),f,c)
      const beam=(h,z,r,c)=>line(a.p(h,z),b.p(h,z),r,c)
      // A roof, scrolled iron front and amber glass in a grid of ribs.
      face([a.p(levels,.146),b.p(levels,.146),[b.x,.723,-.267],[a.x,.723,-.267]],iron)
      face([[a.x,0,-.244],[b.x,0,-.244],b.p(0,.073),a.p(0,.073)],ink)
      panel(column?21:round?38:13,[[a.x,-.02,.238],[b.x,-.02,.238],b.p(-.021,-.142),a.p(-.021,-.142)],round?.66:.842)
      panel([29,8,28,31][style],strip(0,.071,levels,.071),.809)
      beam(.039,.118,.085,oldGold)
      beam(levels,.101,.071,bronze)
      light(.146,.041,lit,column?1.136:1.884)
      if(round){
        light(.274,.059,lit,2.165)
        light(.391,.047,ivory,1.565)
      }else{
        panel(arch?30:column?21:22,strip(.245,.104,levels-.064,.104),.846)
      }
      if(column){
        d.at(a.x+w*.5,a.y,(a.z+b.z)*.5,Math.atan2(a.z-b.z,w),()=>{
          block(0,.079,.11,.37,1.382,.171,iron)
          show(29,0,.094,.21,.272,1.284,1.133)
          show(38,0,.314,.224,.078,.732,1.524,ivory)
        })
      }
      if(arch){
        // Corners of the opening are cut away. A vertical return is a
        // springing point only, suspended above the walk.
        panel(25,strip(-1.199,-.116,.034,-.116),.81)
        const f=a.p(-1.149,-.116)
        line(f,a.p(.12,-.116),.044,oldGold)
        if(j===n-1)line(b.p(-1.155,-.116),b.p(.123,-.116),.044,oldGold)
      }
      if(j===0||j===n-1||j===Math.floor(n*.5)){
        const p=station(j+.5)
        glow(p.x,p.y-.113,p.z-.831,lit,3.264,.171)
      }
      if(j%2===0)knee(j,a)
      else line([a.x,-.043,.212],a.p(-.038,.071),.089,iron)
    }
    knee(n,station(n))
    for(const k of [0,n]){
      const a=station(k)
      const side=[[a.x,0,-.263],a.p(0,.121),a.p(levels,.121),[a.x,.723,-.263]]
      face(k?side.reverse():side,trim)
      line([a.x,.677,.328],a.p(.391,.107),.047,oldGold)
    }
  }
  for(const [i,j,k,u,y,w,z,n,style] of courtyards){
    const close=bounds()
    d.at(48*i,0,48*j,k*HALF,()=>d.at(u,y,13,0,()=>arcade(w,z,n,style,u)))
    close()
  }
}
