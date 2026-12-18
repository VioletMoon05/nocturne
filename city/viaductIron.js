import { cos, sin, TAU } from './draft.js'
import { lamp } from './ornament.js'

const coal=0x10111c, iron=0x233145, copper=0x774237
const rim=0xc88955, old=0x926349, honey=0xffcb8b, green=0x9ee7d2

// Fluted opaline glass is held away from the tiled wall in a bronze shoe.
// The edge of the cage, rather than a second copy of the light, makes the
// alternating dark and bright verticals as the carriage rounds the bend.
export function sconce(ctx,d,cool,compact=false){
  const colour=cool?green:honey
  const y=2.364,b=compact?.096:.136
  d.block(0,y-.664,.034,b*2.731,1.322,.079,coal,'metal',.031)
  d.panel(0,y-.573,.081,b*2.368,1.193,old,'metal')
  d.panel(0,y-.496,.084,b*2.156,1.073,coal,'metal')
  d.column(0,y-.514,.119,.075,.126,copper,'metal',b+.033,8)
  d.column(0,y-.388,.119,b,.813,colour,'lamp',b,8,0,false)
  d.column(0,y+.425,.119,b+.033,.127,copper,'metal',.073,8)
  for(const off of [-.393,.387])d.column(0,y+off,.119,b+.016,.047,rim,'metal',b+.023,8)
  for(const a of [-.98,0,.98])d.block((b+.006)*sin(a),y-.361,.119+(b+.006)*cos(a),
    .019,.787,.019,iron,'metal')
  for(const h of [-.234,.229])d.column(0,y+h,.119,b+.009,.023,old,'metal',b+.009,8,0,false)
  const [x,g,z]=d.world(0,y,.127+b)
  ctx.glow(x,g,z,colour,1.473,.17,'sconce')
}

export function pendant(ctx,d,cool,span=1){
  const col=cool?green:0xffd797
  const r=.423*span
  d.column(0,-.055,0,.227,.094,copper,'metal',.321,10)
  d.column(0,-.353,0,.043,.32,old,'metal',.056,8)
  for(let i=0;i<4;i++){
    const t=TAU*i/4
    d.rod([.218*cos(t),-.054,.218*sin(t)],[r*cos(t),-.383,r*sin(t)],.012,old,'metal',4)
  }
  d.column(0,-.411,0,r+.059,.119,iron,'metal',r-.124,16)
  d.column(0,-.456,0,r+.072,.054,rim,'metal',r+.062,16)
  d.column(0,-.584,0,r-.032,.128,col,'lamp',r,16)
  d.column(0,-.611,0,r-.082,.041,old,'metal',r-.038,16)
  d.column(0,-.682,0,r-.219,.071,col,'lamp',r-.124,16)
  d.column(0,-.724,0,.066,.044,iron,'metal',.096,8)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    const at=(q,h)=>[q*cos(a),h,q*sin(a)]
    d.rod(at(r+.001,-.438),at(r-.019,-.601),.011,iron,'metal',4)
    d.rod(at(r-.019,-.601),at(.051,-.691),.011,copper,'metal',4)
  }
  const [x,y,z]=d.world(0,-.671,0)
  lamp(ctx,x,y,z,col,2.932,.216,6.23,.482,'sconce')
}

// A small recessed vent with a light behind the fly screen. A slight
// difference in each blade's angle makes the swept highlight read at speed.
export function grille(d,width,y,h,back){
  const r=width*.5
  d.block(0,y,.019,width,h,.051,coal,'metal',.018)
  d.panel(0,y+.066,.055,width-.093,h-.12,back,'lamp')
  const n=Math.floor(h/.094)
  for(let i=0;i<n;i++){
    const v=y+.056+(h-.113)*i/n
    const p=v+.041+.013*sin(i*3.41)
    d.face([[-r+.033,v,.096],[r-.033,v,.096],[r-.033,p,.059],[-r+.033,p,.059]],
      i%3?iron:copper,'metal')
  }
  for(const x of [-r+.01,0,r-.01])d.block(x,y,.068,.027,h,.067,copper,'metal')
  for(const v of [y-.013,y+h-.014])d.block(0,v,.071,width+.043,.038,.072,old,'metal')
  for(const s of [-1,1])for(const v of [y+.06,y+h-.06]){
    const x=s*(r-.079)
    d.rod([x,v,.092],[x,v,.115],.023,rim,'metal',5,.02,true)
  }
}

export function footplate(d){
  d.block(0,-.016,0,.313,.021,.69,coal,'metal',.031)
  d.block(0,.004,0,.27,.006,.648,0x080b16,'metal',.022)
  for(let i=-5;i<=5;i++)d.block(0,.01,.056*i,.266,.008,.024,i%3?0x3f3740:old,'metal')
  d.block(0,.012,0,.011,.009,.637,iron,'metal')
}
