import { TAU, sin, cos } from './draft.js'
import { iron, gunmetal, slate, edge, rim, badge } from './larkBrass.js'
import { imprint, transfer } from './larkFoundry.js'

const wings=[-1,1]
const night=0x101a26,green=0x33545d,ice=0x6486a1,bronze=0x936249
const rib=x=>9.658+1.091*Math.sqrt(Math.max(0,1-((x-3.251)/7.315)**2))
const crown=11.806
const plate=(d,x,y,z,w,h,t,c)=>d.block(x,y,z,w,h,t,c,'metal')

// A pierced plate girder, fabricated in four bays on either side of the
// track. Each web has an actual hole and a dark return. The rim of the last
// one is bronze, the little roundel remains visible through the train fog.
function panel(d,lo,hi,bay) {
  const round=bay===3,n=round?16:8
  const cx=(hi+lo)*.5,cy=(crown+rib(cx))*.5+.057
  const a=round?.403:(hi-lo)*.322,h=round?.403:.173+.041*bay
  const cut=round?1:1.197
  const sample=j=>{
    const t=TAU*j/n,c=cos(t),s=sin(t),w=Math.max(Math.abs(c),Math.abs(s))
    const u=.5+.5*c/w,v=.5+.5*s/w
    const x=lo+(hi-lo)*u,y=rib(x)
    const l=Math.min(cut,1/w)
    return {x,y:y+(crown-y)*v,a:cx+a*c*l,b:cy+h*s*l}
  }
  let p=sample(0)
  for(let j=1;j<=n;j++){
    const q=sample(j)
    for(const s of wings){
      const z=s*.331
      const pts=[[p.x,p.y,z],[q.x,q.y,z],[q.a,q.b,z],[p.a,p.b,z]]
      if(s<0)pts.reverse()
      imprint(d,'plate',pts,[1.21,1.183,1.19],
        pts.map(([x,y])=>[(x-lo)/(hi-lo),(y-rib(x))/(crown-rib(x))]))
      const lip=(p,k)=>[cx+(p.a-cx)*k,cy+(p.b-cy)*k,z+s*.009]
      const edge=[lip(p,1.168),lip(q,1.168),lip(q,1),lip(p,1)]
      d.face(s<0?edge.reverse():edge,round?rim:ice,'metal')
    }
    d.face([[p.a,p.b,-.332],[p.a,p.b,.332],[q.a,q.b,.332],[q.a,q.b,-.332]],night,'metal')
    p=q
  }
  // Laminate the flanges in deep shadow, wet blue and scored copper.
  const steps=round?4:2
  let x=lo,y=rib(lo)
  for(let j=1;j<=steps;j++){
    const u=lo+(hi-lo)*j/steps,v=rib(u)
    const path=[[x,y-.06,-.451],[u,v-.06,-.451],[u,v-.06,.451],[x,y-.06,.451]]
    imprint(d,'arch',path,[1.16,1.263,1.422])
    for(const s of wings){
      const z=s*.451
      const strip=(a,b,c)=>{
        const pts=[[x,y+a,z],[u,v+a,z],[u,v+b,z],[x,y+b,z]]
        d.face(s<0?pts.reverse():pts,c,'metal')
      }
      strip(-.061,.017,green)
      strip(.017,.047,bronze)
      const over=[[x,y+.047,z],[u,v+.047,z],[u,v+.047,s*.329],[x,y+.047,s*.329]]
      d.face(s<0?over.reverse():over,edge,'metal')
    }
    x=u;y=v
  }
  const top=11.862
  if(!bay)return
  const base=rib(lo)-.019
  plate(d,lo,base,0,.109,top-base,.827,slate)
  for(const s of wings){
    const z=s*.414
    for(const h of [base+.177,top-.204]){
      const head=Array.from({length:6},(_,i)=>[lo+cos(TAU*i/6)*.055,h+sin(TAU*i/6)*.055,z+.007*s])
      d.face(s<0?head.reverse():head,rim,'metal')
    }
  }
}

export function girders(d) {
  const spans=[3.292,5.173,7.007,8.849,10.527]
  for(let j=0;j<4;j++)panel(d,spans[j],spans[j+1],j)
  for(const s of wings)d.at(0,0,0,s<0?Math.PI:0,()=>{
    transfer(d,'arch',s*6.711,11.739,.519,7.333,.192,[1.478,1.315,1.128])
    transfer(d,'plate',s*3.133,10.792,.569,.671,.811)
    plate(d,s*3.13,10.623,.564,.798,.104,.087,bronze)
    // The twin feeder pipes drop from the outer deck to the lamp bracket.
    const elbow=[[s*8.823,11.794,.546],[s*8.816,11.616,.546],[s*7.013,11.526,.546],
      [s*5.173,11.543,.546],[s*3.228,11.497,.546],[s*3.202,10.718,.546]]
    d.chain(elbow,.048,bronze,'metal',4)
    for(const x of [5.172,7.011,8.814])d.panel(s*x,11.476,.595,.073,.376,green,'metal')
  })
}

// The reflector has a rolled skirt and a small glass acorn inside its cage.
// The bright spot follows the existing fixture's position on the crosshead.
export function pendant(d,x,y,z,amber=true) {
  const glow=amber?[2.614,1.514,.537]:[.588,1.738,2.187]
  const box=amber?bronze:green
  // Only the bottom cap of each closed section can be seen from the lane.
  const ring=(h,v,r,t,c,kind='metal',n=8)=>d.rod([x,y+h,z],[x,y+v,z],r,c,kind,n,t)
  ring(.141,.411,.146,.221,gunmetal)
  ring(.115,.263,.393,.192,box)
  ring(.091,.129,.399,.391,ice)
  d.face(Array.from({length:8},(_,i)=>[x+.399*cos(TAU*i/8),y+.093,z+.399*sin(TAU*i/8)]),
    amber?0xffc574:0xabdbeb,'lamp')
  ring(-.144,.098,.177,.237,glow,'lamp')
  ring(-.219,-.135,.063,.182,glow,'lamp')
  ring(-.244,-.18,.013,.119,box,'metal',6)
  for(let j=0;j<6;j++){
    const a=TAU*j/6
    d.rod([x+.164*cos(a),y-.17,z+.164*sin(a)],[x+.253*cos(a),y+.095,z+.253*sin(a)],.016,iron,'metal',3)
  }
  ring(-.171,-.146,.185,.189,gunmetal)
}

export function beam(d) {
  for(const s of wings)d.at(0,0,0,s<0?Math.PI:0,()=>{
    for(const u of wings)transfer(d,'arch',u*1.633,10.752,.412,2.655,.459,[1.394,1.362,1.308])
    plate(d,0,10.645,.419,1.332,.663,.119,gunmetal)
    d.panel(0,10.648,.528,1.501,.064,rim,'metal')
    badge(d,0,10.997,.495,.444)
    d.panel(0,11.199,.47,6.231,.048,green,'metal')
  })
  imprint(d,'grate',[[-3.113,10.734,-.388],[3.113,10.734,-.388],[3.113,10.734,.388],[-3.113,10.734,.388]])
}

export function feeders(d) {
  // Power and return stay tucked behind the running board lips and well
  // above the traffic lane. The short collars are instanced with the ties.
  for(const s of wings){
    for(let k=0;k<2;k++){
      const x=s*(2.662+.207*k)
      d.rod([x,10.68,-174.16],[x,10.68,174.16],k?.064:.087,k?bronze:green,'metal',7)
    }
  }
}
export function collars(d) {
  for(const s of wings){
    const a=s*2.744-.287,b=s*2.744+.287
    d.face([[a,10.526,-.083],[b,10.526,-.083],[b,10.526,.083],[a,10.526,.083]],ice,'metal')
    for(const h of [a,b]){
      const pts=[[h,10.526,-.083],[h,11.239,-.083],[h,11.239,.083],[h,10.526,.083]]
      d.face(h===a?pts.reverse():pts,edge,'metal')
    }
  }
}
