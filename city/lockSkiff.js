import { Draft, HALF, sin, cos, tint } from './draft.js'
import { stamp } from './lockEtch.js'
import { waterLevel } from './river.js'
import { skiff } from './lockPlan.js'
import { glint } from './tidework.js'
import { coal,verdigris,bronze,oldBrass,brass,glow,side,curve } from './lockIron.js'

const timber=0x975337,tan=0xcb8d54,rope=0xb78e60
const forms=[[-2.346,.443,.483],[-1.71,.736,.415],[-.76,.893,.387],[.27,.922,.377],[1.016,.808,.419],[1.654,.581,.504],[2.194,.251,.64],[2.42,.048,.746]]

function hull(d){
  const point=(j,k,s)=>{
    const [x,w,y]=forms[j]
    return [x*(.874+.126*k),-.224+(.224+y)*k,s*w*(.359+.641*Math.sqrt(k))]
  }
  for(const s of side)for(let j=0;j<forms.length-1;j++){
    for(let i=0;i<6;i++){
      const t=i/6,u=(i+1)/6
      const q=[point(j,t,s),point(j+1,t,s),point(j+1,u,s),point(j,u,s)]
      d.face(q,i===5?0xd3ad73:i>2?0x154344:0x792a27,'shade')
      if(i>1)d.rod(q[0],q[1],.017,i===5?bronze:coal,'metal',4)
    }
    const a=point(j,1,s),b=point(j+1,1,s)
    const inner=x=>[x[0]*.897,.142,.673*x[2]]
    d.face([a,b,inner(b),inner(a)],0x452f30,'shade')
    d.rod(a,b,.037,oldBrass,'metal',5)
    d.rod(a,inner(a),.043,timber,'metal',5)
    if(s>0)d.face([inner(a),inner(b),inner(point(j+1,1,-1)),inner(point(j,1,-1))],0x5d3f39,'shade')
  }
  for(const j of [0,forms.length-1])d.face([point(j,0,1),point(j,0,-1),point(j,1,-1),point(j,1,1)],0x2f483d,'shade')
  for(let i=-2;i<=2;i++)d.block(-.159,.154,i*.161,Math.abs(i)===2?3.098:3.716,.026,.147,0x7d4e3b)
  for(const x of [-1.548,-.561,.743,1.538]){
    const width=Math.abs(x)>1?1.204:1.646
    d.block(x,.338,0,.297,.068,width,timber,'stone',.027)
    d.block(x,.397,0,.213,.016,width-.022,tan,'metal')
  }
  for(const s of side) {
    const x=s*1.973
    d.column(x,.213,0,.051,.492,bronze,'metal',.051,6)
    d.column(x,.639,0,.078,.042,brass,'metal',.077,6)
    d.at(-.236,.421,s*.169,-.082+s*.123,()=>{
      d.rod([-1.449,0,0],[1.39,.033,0],.033,tan,'metal',7,.034,true)
      d.block(1.284,.014,0,.523,.041,.146,tan,'metal',.021)
      d.block(1.515,.013,0,.069,.044,.152,verdigris,'metal')
    })
  }
  d.column(-1.583,.413,-.073,.108,.081,coal,'metal',.127,7)
  d.column(-1.583,.482,-.073,.098,.218,tint(0xffb240,1.827),'lamp',.093,7)
  d.column(-1.583,.697,-.073,.146,.112,coal,'metal',.044,7)
  const loop=curve(9,t=>[-1.583-.091*cos(Math.PI*t),.745+.128*sin(Math.PI*t),-.073])
  d.chain(loop,.012,brass,'metal',4)
  for(let k=0;k<4;k++)d.column(-1.583+.108*cos(k*HALF),.453,-.073+.108*sin(k*HALF),.012,.264,bronze,'metal',.009,4)
  d.at(-.186,.188,.922,0,()=>stamp(d,'boat',0,0,.001,.871,.172,0xefdbb7))
  d.chain(curve(52,t=>[.647+.22*cos(24*t),.419+t*.066,.287+.123*sin(24*t)]),.024,rope,'metal',5)
}

// Rest length is carried by the slack in each mooring. Interpolate the
// displacement at the gunwale down to zero at the permanently fixed post.
function moorings(ctx,parent){
  const d=new Draft(ctx.materials,'Blackwater • moorings')
  for(const s of side){
    const x0=skiff.x+1.973*s,x1=s<0?229.418:235.092
    const f=t=>[x0+t*(x1-x0),waterLevel+.608+t*(.219-waterLevel-.608)-.086*sin(Math.PI*t),skiff.z+t*(-100.069-skiff.z)]
    d.chain(curve(14,f),.027,rope,'metal',5)
  }
  const group=d.finish(parent)
  const attr=group.children[0].geometry.attributes.position,base=attr.array.slice()
  return (rise,tilt,move)=>{
    for(let i=0;i<base.length;i+=3){
      const w=Math.min(1,Math.max(0,(-100.069-base[i+2])/(-100.069-skiff.z)))
      attr.array[i+1]=base[i+1]+w*(rise+Math.sign(base[i]-skiff.x)*tilt*1.973)
      attr.array[i+2]=base[i+2]+w*move
    }
    attr.needsUpdate=true
  }
}
export function finch(ctx,parent){
  const d=new Draft(ctx.materials,'Blackwater • Finch')
  const {x,z}=skiff
  hull(d)
  const vessel=d.finish(parent),lines=moorings(ctx,parent)
  vessel.position.set(x,waterLevel,z)
  glint(ctx,d,x-1.583,.104,z,glow,.614,1.142,.44)
  ctx.updates.push((dt,t)=>{
    if(!parent.visible)return
    const wave=(u,v)=>ctx.water?.height?.(x+u,z+v,t)??waterLevel
    const bow=wave(1.941,0),stern=wave(-1.943,0),move=.047*sin(t*1.687)
    vessel.position.z=z+move
    vessel.position.y=(bow+stern+wave(0,0))/3
    vessel.rotation.z=(bow-stern)*.245
    vessel.rotation.x=(wave(0,-.61)-wave(0,.636))*.546
    lines(vessel.position.y-waterLevel,vessel.rotation.z,move)
  })
}
