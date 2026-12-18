import { abs, sin, cos, tint } from './form.js'
import { casing, pace } from './instrumentMounts.js'
import { disc, stripe, rim } from './coachTrim.js'

const steel=0x535c6a,nickel=0xb0b1ad,black=0x080c14
const brass=0xc38b46,bone=0xefd4a4,oxblood=0x5c1d20,teal=0x185265
const signs=[-1,1]
const plane=(place,z)=>(x,y)=>place(x,y,z)

// Pixel-space transfers sit just behind the lip. The rest of the case is
// modelled in the same local axes so the artwork stays in its frame when
// the driver leans across to look out of the window.
function ink(f,place,x,y,z,w,h,u,v,a,b,dye=0xffffff) {
  const verts=[]
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])
    verts.push([place(x+i*w*.5,y+j*h*.5,z),(u+i*a*.5)/1024,(v-j*b*.5)/512])
  f.decal(10,verts,dye)
}
function slotted(f,p,x,y,z,r=.0048) {
  f.atlas(2)
  disc(f,plane(p,z),x,y,r,r,nickel,10)
  stripe(f,plane(p,z+.00065),[[x-r*.68,y-r*.38],[x+r*.68,y+r*.38]],r*.39,black)
}

function stardust(f,p,paint) {
  // A lacquered arch with brass wings encloses the illuminated tuning glass.
  const at=z=>plane(p,z)
  const edge=paint.edge
  casing(f.atlas(2),p,.156,.092,.04,
    [[0,-.003,steel],[0,.006,black],[-.003,.009,edge],[-.007,.01,black]],3)
  f.atlas(14).patch(rim(0,0,.15,.086,.029).slice(0,-1).map(([u,v])=>p(u,v,.0085)),0x25151a)
  for(const s of signs) {
    for(let i=0;i<6;i++) {
      const x=s*(.136-i*.0034),y=-.02-i*.009
      stripe(f.atlas(2),at(.0103),[[s*(.074-i*.004),y-.006],[x,y]],.0023,i===5?edge:0x977149)
    }
    // Ridged Bakelite tuning knobs with an ivory index.
    const form=[[.023,.008,black],[.023,.013,edge],[.016,.015,black],
      [.017,.029,black],[.015,.032,edge],[.011,.033,oxblood]]
    f.atlas(2).grid(16,form.length-1,(a,j,i)=>{
      const r=form[j][0]+(j===3&&i%2?.0015:0)
      return p(.124*s+r*sin(a),.026+r*cos(a),form[j][1])
    },(a,j)=>form[j][2],true,true)
    stripe(f.atlas(5),at(.034),[[s*.124,.03],[s*.12,.039]],.0021,bone)
  }
  const glass=(x,y,z)=>p(x,y+.027,z)
  casing(f.atlas(2),glass,.097,.044,.008,
    [[0,.008,steel],[0,.014,edge],[-.003,.017,brass],[-.007,.015,black]],2)
  ink(f,glass,0,0,.0157,.18,.072,896,560,251,91)
  stripe(f.atlas(6),plane(glass,.0169),[[-.027,-.001],[-.027,.034]],.0018,0xd6442e)
  // Each push key projects above the shadow line cast by the surrounding rail.
  for(let i=-2;i<=2;i++){
    const x=i*.023
    const key=(u,v,z)=>p(x+u,v-.047,z)
    const h=i===0?.020:.028
    casing(f.atlas(13),key,.0095,.011,.002,[[0,.009,0xbc9b6c],[-.0008,h-.002,0xaf885d],[-.0017,h,bone]],1)
    stripe(f.atlas(2),plane(key,h+.0006),[[-.004,.003],[.004,.003]],.0015,steel)
  }
  stripe(f.atlas(2),at(.0116),[[-.085,-.07],[0,-.075],[.085,-.07]],.0029,edge)
}

// An enamel rally plate with a curved spring catch. The fluted aluminium
// on each side follows the actual pressing rather than the light direction.
function sport(f,p) {
  const at=z=>plane(p,z)
  casing(f.atlas(2),p,.166,.105,.045,[[0,-.004,black],[0,.005,steel],[-.002,.008,nickel],[-.006,.007,black]],3)
  for(const s of signs) {
    for(let i=-3;i<=3;i++){
      const u=.15-.0038*abs(i),v=.019*i
      const left=.096-.005*abs(i)
      stripe(f.atlas(2),at(.011),[[s*left,v*.87],[s*u,v]],.0083,steel)
      stripe(f,at(.0119),[[s*left,v*.87+.0027],[s*u,v+.0027]],.0017,nickel)
    }
    for(const t of signs)slotted(f,p,s*.122,t*.077,.009)
  }
  const plate=(x,y,z)=>p(x,y+.003,z)
  casing(f.atlas(2),plate,.089,.058,.008,[[0,.002,black],[0,.009,nickel],[-.003,.013,nickel],[-.006,.013,teal]],2)
  ink(f,plate,0,0,.0136,.168,.106,896,688,249,155,0xcde7e7)
  const curve=[[-.084,.084],[-.066,.077],[-.042,.077],[0,.081],[.042,.077],[.066,.077],[.084,.084]]
  f.atlas(2).sweep(curve.map(([x,y],i)=>p(x,y,i===0||i===6?.003:.025)),.0058,nickel,7)
  for(let j=0;j<2;j++){
    const width=.086-.024*j
    stripe(f,at(.009),[[-width,-.057-j*.013],[0,-.069-j*.013],[width,-.057-j*.013]],.0027,j?steel:nickel)
  }
}

function post(f,p) {
  const at=z=>plane(p,z)
  // A folded leather dispatch wallet, saddle stitched along the binding.
  // The route card is loose of its backing, but stays under the spring.
  casing(f.atlas(11),p,.159,.107,.017,[[0,-.005,black],[0,.009,0x4c2118],[-.004,.015,0x692e20],[-.011,.015,0x2d1718]],2)
  stripe(f.atlas(11),at(.016),rim(0,0,.149,.097,.011),.0023,0xc4834a)
  for(const s of signs) {
    for(let i=0;i<13;i++){
      const v=.0128*i-.08
      stripe(f.atlas(11),at(.017),[[.142*s,v],[.142*s,v+.007]],.0018,0xdeae7e)
    }
    for(const t of signs)slotted(f,p,s*.134,.085*t,.017,.0059)
  }
  // The upper card is deliberately set at a small angle to the other mail.
  const page=(x,y,z)=>p(x-.043*y+.003,.043*x+y+.011,z)
  const back=(x,y,z)=>p(x+.056*y-.005,y-.056*x+.008,z)
  f.atlas(13).patch([[-.116,-.076],[.116,-.076],[.116,.076],[-.116,.076]].map(([u,v])=>back(u,v,.0178)),0xa28159)
  ink(f,page,0,0,.019,.231,.147,640,596,250,163,0xd9bba0)
  for(const s of signs){
    f.atlas(2).sweep([p(s*.024,.102,.011),p(s*.024,.105,.025),
      p(s*.018,.072,.032),p(s*.007,.07,.031),p(0,.071,.027)],.0036,nickel,6,false)
    slotted(f,p,s*.023,.098,.027,.005)
  }
  const strap=(x,y,z)=>p(x,y-.078,z)
  casing(f.atlas(11),strap,.151,.025,.007,[[0,.006,black],[0,.023,oxblood],[-.004,.026,0x67251c]],2)
  ink(f,strap,0,0,.027,.113,.037,640,724,251,83,0xe3be8f)
  for(const s of signs){
    stripe(f.atlas(2),plane(strap,.027),[[s*.064,0],[s*.114,0]],.0034,brass)
    slotted(f,p,s*.132,-.078,.028,.006)
  }
}

export function cabinetDoor(f,place,paint,variant) {
  if(variant===0)stardust(f,place,paint)
  if(variant===2)sport(f,place)
  if(variant===3)post(f,place)
}

// Variations in the metal pressing around the main dial. Keep the entire
// sweep, including the two lamps, visible through the wheel.
export function coachBezel(f,variant,paint) {
  const edge=paint.edge
  const at=z=>plane(pace,z)
  if(variant===2) {
    for(const s of signs) {
      for(let i=0;i<3;i++) {
        const a=.48+.19*i
        const path=Array.from({length:7},(_,j)=>{
          const b=a+.020*j
          return [s*.0834*sin(b),.0834*cos(b)]
        })
        stripe(f.atlas(2),at(.0033),path,.004,nickel)
      }
    }
    return
  }
  if(variant!==3)return
  const wood=tint(0x39151e,edge,.06)
  casing(f.atlas(2),pace,.096,.085,.027,[[0,-.016,black],[0,-.004,steel],[-.001,.002,edge],[-.004,.002,wood]],3)
  for(const s of signs)for(const t of signs)slotted(f,pace,s*.079,t*.065,.0038,.005)
}
