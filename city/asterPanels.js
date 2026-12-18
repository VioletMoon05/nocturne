import { sin, cos, tint } from './draft.js'

const gold=0xf4bc74, bronze=0xa0603c, ebony=0x0d1224, jade=0x165057
const sides=[-1,1]

// Lost-wax palm sprays. Each blade is folded along the midrib and lifted
// from its backing so the two sides pick up the arcade lights separately.
function frond(d,x,y,z,w,h,seed){
  const base=[x,y,z]
  for(let i=-6;i<=6;i++){
    const a=i*.198+.051*sin(seed),r=.886+.107*sin(7.63*i+seed)
    const tip=[x+w*r*sin(a),y+h*r*cos(a),z-.021]
    const u=x+.433*(tip[0]-x),v=y+.433*(tip[1]-y)
    const k=[u,v,z+.024]
    for(const s of sides){
      const q=[u+s*w*.066*cos(a),v-s*h*.066*sin(a),z-.012]
      const c=tint(i%4===0?bronze:jade,s>0?1.48:.645)
      d.face(s>0?[base,q,k]:[base,k,q],c,'metal')
      d.face(s>0?[k,q,tip]:[k,tip,q],tint(c,1.47),'metal')
    }
    d.rod(base,k,.006,gold,'metal',3)
    d.rod(k,tip,.005,bronze,'metal',3,.001)
  }
}

// The Fleurs cabinets have real depth. The other prints hang over masonry
// with only the 14 cm between the print and its supporting frame available.
export function mountPanel(d,type,u,y,w,h,display,index) {
  const top=y+h
  for(const s of sides){
    const x=u+s*(w*.5-.035)
    d.block(x,y,.081,.053,h,.087,ebony,'metal',.012)
    d.panel(x,y,.126,.014,h,gold,'metal')
    for(const edge of [-1,1]){
      const v=edge===1?top-.049:y+.048
      const p=(a,b)=>[x-s*a,v-edge*b,.131]
      d.chain([p(0,.425),p(.064,.367),p(.064,.112),p(.122,.112),p(.122,.067),p(.271,.067),p(.331,0)],.009,gold,'metal',5)
      d.ball(...p(.065,.047),.028,.028,.018,bronze,'metal',6)
    }
  }
  if(w<1.15)return
  // Raked gallery light in a chamfered housing over the engraved prints.
  const span=Math.min(w*.64,1.43)
  d.block(u,top+.017,.112,span+.066,.072,.139,ebony,'metal',.021)
  d.panel(u,top+.035,.184,span,.011,bronze,'metal')
  d.block(u,top+.002,.133,span-.094,.016,.045,tint(0xffd895,1.47),'lamp')
  if(type!=='shade')return
  const z=display?-.376:.113
  const cx=u+(index%2?1:-1)*w*.064
  const r=w*.279
  for(const s of sides){
    const x=u+s*w*.404
    d.block(x,y+.007,z,.066,h-.017,.055,ebony,'metal',.012)
    d.panel(x,y+.012,z+.031,.009,h-.021,gold,'metal')
    // Graduated brass fins over a fluted jade-green jardinière.
    for(let j=0;j<4;j++){
      const v=x-s*w*.021*j,k=h*(.612-.099*j)
      d.block(v,y,z+.017,.039,k,.049,j%2?jade:ebony,'metal')
      d.panel(v,y+k-.041,z+.044,.035,.019,gold,'metal')
    }
    const a=u+s*w*.297
    const vase=(i,top)=>{
      const t=i*Math.PI/8
      return [a+sin(t)*(top?.144:.083),y+(top?.3:.014),z+cos(t)*.064]
    }
    for(let j=-4;j<4;j++){
      d.face([vase(j,0),vase(j+1,0),vase(j+1,1),vase(j,1)],tint(jade,j%2?.57:1.7),'metal')
      d.rod(vase(j,1),vase(j+1,1),.012,gold,'metal',4)
    }
    frond(d,a,y+.297,z+.042,w*.153,h*.336,index+s)
  }
  const base=y+h*.147
  d.block(u,y,z,w*.653,base-y,.07,ebony,'metal')
  for(let j=-6;j<=6;j++){
    const t=u+w*.046*j
    const height=(.246+.099*cos(j*1.23+index)+.058*sin(j*1.791))*h
    d.block(t,y+.009,z+.013,w*.042,height,.042,j%2?jade:ebony,'metal')
    d.panel(t,y+height-.015,z+.038,w*.033,.011,gold,'metal')
  }
  // Sun-trap above the centre, in a band of inset gold and coral.
  const v=y+h*.393
  const point=(j,radius,depth)=>[cx+sin(j*.1309)*radius,v+cos(j*.1309)*radius,z+depth]
  for(let j=-12;j<12;j++){
    d.face([point(j,r,.006),point(j+1,r,.006),point(j+1,r+.026,.011),point(j,r+.026,.011)],j%2?gold:bronze,'metal')
    if(j%2===0)d.rod(point(j,r*.904,.025),point(j,r*.98,.025),.008,gold,'metal',4)
  }
}
