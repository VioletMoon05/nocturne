import { TAU, sin, cos } from './draft.js'

const brass=0x9f7048,worn=0xcb9159,iron=0x34353d,black=0x11151c
const sides=[-1,1]

// Inlaid strainers following the line of the scuppers. The flukes and
// stock are cut out of the centre grille and sit flush to the walk.
export function scupper(d,x,z){
  d.at(x,.134,z,0,()=>{
    d.disc(0,0,0,.347,.347,black,'iron',16)
    d.ring(0,.003,0,.322,.014,iron,'iron',16)
    d.ring(0,.006,0,.278,.005,worn,'brass',24)
    d.ring(0,.007,0,.169,.009,brass,'brass',24)
    for(let j=0;j<24;j++){
      const a=j*TAU/24
      const pos=(r,h=.009)=>[r*cos(a),h,r*sin(a)]
      d.rod(pos(.166),pos(.28),.014,iron,'iron',4,.021)
      if(j%3===0)d.column(.299*cos(a),.001,.299*sin(a),.012,.013,brass,'brass',.01,6)
    }
    const line=(x,z,a,b,c=brass)=>d.rod([x,.009,z],[a,.009,b],.012,c,'brass',4)
    d.ring(0,.009,-.097,.027,.009,worn,'brass',10)
    line(0,-.072,0,.111,worn)
    line(-.072,-.048,.072,-.048)
    for(const s of sides){
      line(0,.111,s*.081,.082)
      line(s*.081,.082,s*.116,.024)
      d.face([[s*.112,.014,.002],[s*.067,.014,.038],[s*.128,.014,.056]],worn,'brass')
    }
  })
}

export function festoonPin(d,x,h){
  const z=-.001
  d.column(x,1.106,z,.101,.131,iron,'iron',.073,10)
  d.column(x,1.226,z,.076,.031,worn,'brass',.077,10)
  d.column(x,1.254,z,.069,.127,brass,'brass',.049,10)
  for(const [y,r] of [[1.451,.064],[1.615,.062],[2.633,.061],[h-.268,.061],[h+.126,.106]]){
    d.column(x,y,z,r,.052,brass,'brass',r,10)
    d.column(x,y+.045,z,r+.002,.012,worn,'brass',r+.002,10)
  }
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    d.rod([x+.046*cos(a),1.362,z+.046*sin(a)],[x+.044*cos(a),h-.234,z+.044*sin(a)],.006,iron,'iron',5,.005)
  }
  d.column(x,h+.178,z,.071,.085,iron,'iron',.053,8)
  d.column(x,h+.252,z,.041,.107,worn,'brass',.006,8)
  d.rod([x-.118,1.546,z+.057],[x+.112,1.53,z+.061],.017,brass,'brass',6,.014,true)
  for(const s of sides)d.rod([x+s*.101,1.53,z+.061],[x+s*.132,1.549,z+.071],.011,worn,'brass',6,.009,true)
}