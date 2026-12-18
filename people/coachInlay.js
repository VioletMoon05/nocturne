import { stripe, disc } from './coachTrim.js'
import { pace, auxiliary, clockFace } from './instrumentMounts.js'
import { sin, cos, tint } from './form.js'

// Brass files, ebony slip and shell let into a single pressing. All of it
// goes into the existing cabinet batch. Positive depth faces the driver.
const ebony=0x090d16, copper=0x815437, silver=0xb4b2aa
const lacquer=[0x143039,0x642623,0x102440,0x491c26]
export function fluting(f,paint,model) {
  const brass=paint.edge, dark=tint(brass,ebony,.85)
  const moss=lacquer[model]??lacquer[0]
  const cut=(p,z)=>(x,y)=>p(x,y,z)
  function bead(p,x,y,diameter,depth){
    f.atlas(2)
    disc(f,cut(p,depth),x,y,diameter,diameter,ebony,12)
    f.oval(...p(x,y,depth+.0007),diameter*.79,diameter*.79,.0018,brass,12,4)
    stripe(f,cut(p,depth+.0026),[[x-diameter*.58,y-.0011],[x+diameter*.58,y+.0011]],.00086,ebony)
  }
  // Radiating escapement around the clock. The long points and their dark
  // reveals lie *under* the rolled lip. Leave the taxi meter unadorned.
  if(model!==1) {
    for(const s of [-1,1]) {
      for(let i=-4;i<=4;i++) {
        const angle=i*.162, h=.01+.024*(1-Math.abs(i)/5)
        const pt=(a,r,z)=>clockFace(s*cos(a)*r,sin(a)*r,z)
        f.atlas(14).patch([pt(angle-.079,.078,-.004),pt(angle,.082+h,-.004),pt(angle+.079,.078,-.004)],moss)
        f.atlas(2).patch([pt(angle-.06,.081,-.002),pt(angle,.081+h,-.002),pt(angle,.081,-.002)],i%2?dark:brass)
        f.patch([pt(angle+.06,.081,-.002),pt(angle,.081+h,-.002),pt(angle,.081,-.002)],i%2?copper:dark)
      }
      bead(clockFace,.079*s,.054,.0044,.003)
    }
  }
  // A thin enamel rail follows the curved dash between instruments.
  const line=(u,v,d)=>[u,v,.429+.057*u*u+.171*(v-.832)-d]
  for(const [x0,x1] of [[-.55,-.258],[-.035,.194],[.464,.58]]){
    if(model===1&&x1===.194)continue
    const n=16
    for(const [y,w,d,c] of [[1.016,.017,.0023,ebony],[1.016,.011,.0029,moss],[1.023,.0016,.0034,brass],[1.008,.0016,.0034,dark]]){
      stripe(f.atlas(w>.005?14:2),cut(line,d),Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y]),w,c)
    }
    const x=(x0+x1)*.5
    for(const side of [-1,1]){
      for(let i=0;i<3;i++) {
        const u=x+side*(.011+i*.008)
        stripe(f.atlas(2),cut(line,.004),[[u,1.0105],[u+side*.005,1.016],[u,1.0215]],.0017,i===0?silver:brass)
      }
      stripe(f.atlas(2),cut(line,.004),[[x+side*.036,1.016],[side>0?x1-.006:x0+.006,1.016]],.0013,dark)
    }
    const lozenge=[[x-.011,1.016],[x,1.008],[x+.011,1.016],[x,1.024],[x-.011,1.016]]
    stripe(f.atlas(2),cut(line,.0043),lozenge,.0019,brass)
    disc(f,cut(line,.0047),x,1.016,.0031,.0031,silver,8)
  }
  // Recessed enamel around the mounting screws. Variations in the colour
  // of the metal follow each car throughout the cabin.
  for(const holder of auxiliary)for(const s of [-1,1])bead(holder,.049*s,-.042,.0038,.003)
  for(const s of [-1,1])bead(pace,.083*s,-.035,.0036,.003)
}
