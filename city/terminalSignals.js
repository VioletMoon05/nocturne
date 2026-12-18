import { TAU,HALF,cos,sin,tint } from './draft.js'
import { CENTRAL as C, STAIRS } from './terminalPlan.js'
import { brass,iron,ink,copper,sides,glaze,lozenge } from './terminalCraft.js'
import { print } from './terminalPrint.js'
import { wheel,hoop } from './movement.js'

// A pair of opposing repeater panels on the sides of the staircase. The
// three destination tiles read upright from either aisle and the live
// position always moves south, from Lexington through Central to the ferry.
// Keep the enamel behind each of the raised brass relay sockets.
const interval=4.02
function lineDiagram(d){
  const sockets=[]
  for(const facing of sides) {
    const {x,half,start,end}=STAIRS
    d.at(x+facing*(half+.221),C.lower,-(start+end)*.5,facing*HALF,()=>{
      d.block(0,1.193,.004,9.493,1.387,.013,glaze,'marble',.006)
      d.block(0,1.237,.012,9.377,1.299,.009,copper,'metal')
      d.block(0,1.26,.019,9.316,1.251,.007,ink,'metal')
      d.panel(0,1.692,.026,7.836,.046,brass,'metal')
      d.panel(0,1.354,.026,7.417,.015,copper,'metal')
      for(const j of sides){
        const u=j*4.489
        for(const y of [1.397,2.371])wheel(d,u,y,.042,.033,.019,brass,'metal',7)
        for(let k=0;k<2;k++){
          const a=j*(4.135+k*.151)
          for(const h of sides)
            d.rod([a+.083*facing,1.872+.224*h,.032],[a-.074*facing,1.872,.032],.012,brass,'metal',5)
        }
      }
      for(let i=-1;i<=1;i++){
        const u=i*facing*3.052
        const label=i<0?'SOUTH FERRY':i>0?'LEXINGTON':'GRAND CENTRAL'
        print(d,label,u,2.001,.035,i?1.658:2.318,i?.312:.388,i?0xe2af78:0xfff4e2)
        d.block(u,1.852,.029,.039,.107,.013,brass,'metal')
        lozenge(d,u,1.71,.03,.157,.157,brass)
        lozenge(d,u,1.71,.034,.126,.126,glaze)
      }
      for(let i=-13;i<=13;i++){
        const u=facing*i*.2774,r=i%11===0?.087:.058
        hoop(d,u,1.712,.0385,r+.021,.027,copper,'metal',10)
        const first=d.batch('lamp').p.length/3
        d.face(Array.from({length:10},(_,k)=>[u+r*cos(k*TAU/10),1.712+r*sin(k*TAU/10),.043]),ink,'lamp')
        sockets.push({first,i})
      }
      // Porcelain fretwork above the dado, short flutes below the board.
      for(const y of [.27,1.025,2.698,2.817,3.119])
        d.block(0,y,.012,10.619,.046,.021,brass,'metal')
      for(let i=-8;i<=8;i++){
        const u=.618*i
        d.panel(u,.392,.012,.514,.519,ink,'metal')
        d.panel(u,.428,.016,.437,.446,glaze,'marble')
        d.panel(u,2.874,.01,.594,.212,0xb8a48d,'slab')
        lozenge(d,u,2.98,.018,.205,.092,glaze)
        lozenge(d,u,2.98,.022,.107,.069,brass)
      }
    })
  }
  let last
  const cold=tint(0x245258,.916),head=tint(0xffcf75,3.52)
  const tail=[head,tint(0xff9054,1.36),tint(0xa05e40,.792)]
  return (rgb,position)=>{
    const mark=Math.round((position-17.28)/interval)
    if(mark===last)return false
    last=mark
    for(const {first,i} of sockets){
      const [r,g,b]=tail[i-mark]||cold
      for(let k=first;k<first+10;k++)rgb.setXYZ(k,r,g,b)
    }
    return true
  }
}

// Two independent block relays. An engine clears the incoming section
// before the tail lamp clears the departure throat.
const colors=[0xdb3422,0xffb444,0x4fc4a7]
export function blocks(ctx,d,group,track,position) {
  const posts=[],name=d.name+' • lamp'
  const first=d.batch('lamp').p.length/3
  const diagram=lineDiagram(d)
  for(const facing of sides){
    const s=facing>0?33.087:1.373
    const bank=[]
    d.at(4.667,C.lower+2.673,-s,facing>0?-.145:Math.PI+.145,()=>{
      d.block(0,-.741,.131,.097,2.336,.122,copper,'metal')
      d.block(0,-.601,.159,.411,1.267,.179,iron,'metal',.031)
      d.block(0,-.557,.226,.336,1.193,.098,ink,'metal',.031)
      for(let i=0;i<3;i++){
        const y=.436-.403*i
        wheel(d,0,y,.305,.171,.059,copper,'metal',16)
        wheel(d,0,y,.336,.146,.044,iron,'metal',16)
        wheel(d,0,y,.351,.138,.033,brass,'metal',16)
        const start=d.batch('lamp').p.length/3
        d.face(Array.from({length:14},(_,k)=>[.12*cos(k*TAU/14),y+.12*sin(k*TAU/14),.356]),0x090b14,'lamp')
        const lid=(j,r,z)=>[r*cos(j*Math.PI/9),y+r*sin(j*Math.PI/9),z]
        for(let j=0;j<9;j++)
          d.face([lid(j,.164,.313),lid(j,.163,.542),lid(j+1,.163,.542),lid(j+1,.164,.313)],iron,'metal')
        const halo=ctx.glow(...d.world(0,y,.46),colors[i],1.633,0,'railway')
        bank.push({start,halo})
      }
      for(const j of sides)for(const y of [-.518,.588])wheel(d,j*.143,y,.294,.012,.031,brass,'metal',6)
    })
    posts.push({s,bank,active:-1})
  }
  // Cast bronze housings. The floor shader supplies their opal glass and
  // the reflected light so the advancing ripple is not a row of sprites.
  for(let i=0;i<22;i++){
    const z=-(2.031+i*1.451)
    for(const k of sides)
      d.block(4.366+k*.119,C.lower+.001,z,.021,.012,.189,brass,'metal')
    for(const k of sides)
      d.block(4.366,C.lower+.001,z+k*.089,.221,.012,.021,brass,'metal')
  }
  const count=d.batch('lamp').p.length/3-first
  let rgb
  ctx.updates.push(()=>{
    if(!group.visible||ctx.camera.position.y>-.14){
      for(const p of posts)if(p.active!==-1){
        for(const {halo} of p.bank)if(halo&&typeof halo==='object')halo.opacity=0
        p.active=-1
      }
      return
    }
    rgb??=group.getObjectByName(name).geometry.attributes.color
    let changed=diagram(rgb,position.value)
    for(const p of posts){
      const gap=p.s-position.value
      const aspect=gap<0?2:gap<track?0:gap<track+12?1:2
      if(aspect===p.active)continue
      p.active=aspect
      for(const [i,{start,halo}] of p.bank.entries()){
        const [r,g,b]=tint(colors[i],i===aspect?2.765:.034)
        for(let j=start;j<start+14;j++)rgb.setXYZ(j,r,g,b)
        if(halo&&typeof halo==='object')halo.opacity=i===aspect?.564:0
      }
      changed=true
    }
    if(changed){
      rgb.clearUpdateRanges()
      rgb.addUpdateRange(first*3,count*3)
      rgb.needsUpdate=true
    }
  })
}
