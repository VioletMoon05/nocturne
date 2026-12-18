import { TAU, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { wheel, hoop } from './movement.js'
import { patch } from './pigment.js'
import { print } from './quarterEngraving.js'
import { brass, gold, red, claret, rose, honey, ice, ivory, blue, jade, teal, lantern, eave, signs } from './jadeEaves.js'

function corona(d){
  // A gold cloisonné blossom. Folded facets and the curved overlapping
  // petals read as a round lamp at a distance and a relief from the walk.
  wheel(d,0,0,.038,1.358,.113,blue,'metal',48)
  hoop(d,0,0,.051,1.364,.063,brass,'metal',48)
  hoop(d,0,0,.067,1.299,.029,gold,'lamp',48)
  hoop(d,0,0,.067,1.193,.037,ice,'shade',48)
  for(let k=0;k<12;k++){
    const a=k*TAU/12
    const point=(x,y,z)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z]
    const t=point(0,k%2?1.002:1.212,.128)
    const l=point(-.166,.604,.173),r=point(.166,.604,.173)
    const mid=point(0,.742,.291),stem=point(0,.173,.28)
    const warm=k%2===0
    patch(d,[l,t,mid,stem],[warm?red:jade,warm?ivory:ice,warm?honey:0x56eabb,warm?gold:teal],'shade')
    patch(d,[r,stem,mid,t],[warm?claret:teal,warm?gold:jade,warm?red:jade,warm?ivory:ice],'shade')
    d.chain([l,t,r,stem,l],.017,brass,'metal',4)
    d.rod(t,mid,.014,warm?ivory:ice,'shade',4)
  }
  d.ball(0,0,.278,.291,.291,.187,tint(ivory,1.61),'diffuser',13)
}

function gateFace(ctx,d){
  d.block(0,7.316,.358,9.443,2.809,.61,claret,'metal',.148)
  print(d,'scroll',0,7.429,.684,9.074,2.398,tint(0xffffff,.83))
  for(const s of signs){
    for(const j of [1.662,2.539,3.422,4.251]){
      const p=s*j
      d.block(p,7.629,.702,.063,1.994,.091,brass,'metal')
    }
    d.block(s*4.743,6.437,.362,.524,4.382,.722,red,'metal',.077)
    for(const h of [6.517,7.049,9.431,9.801])d.block(s*4.748,h,.481,.756,.171,.95,brass,'metal',.047)
    d.rod([s*4.781,7.025,.782],[s*4.781,8.954,.782],.037,gold,'lamp',5)
    d.rod([s*4.743,9.134,.791],[s*3.942,10.019,.794],.128,brass,'metal',6)
    d.rod([s*4.743,9.39,.793],[s*5.674,10.545,.802],.117,brass,'metal',6)
    d.block(s*7.988,7.799,.346,5.989,.894,.56,teal,'metal')
    print(d,'lantern',s*7.961,7.872,.642,3.401,.817,tint(0xffffff,1.213))
    for(const k of [6.183,9.831])d.block(s*k,7.734,.651,.119,1.044,.223,brass,'metal')
    // The two opposed sills end inside the spanning beam.
    d.block(s*7.934,7.653,.356,6.136,.132,.61,brass,'metal',.026)
    d.block(s*7.934,8.711,.411,6.136,.082,.779,honey,'shade',.064)
    eave(d,s*7.847,8.964,.033,6.524,1.26,.924,.645)
  }
  d.at(0,8.796,.781,0,()=>corona(d))
  d.block(0,7.145,.489,9.657,.249,.899,teal,'metal',.084)
  d.block(0,7.114,.921,9.807,.054,.111,ivory,'shade')
  d.block(0,9.964,.432,9.644,.253,.821,brass,'metal',.067)
  eave(d,0,10.336,.031,11.232,1.973,1.441,1.183,true)
  eave(d,0,11.547,.023,6.123,1.311,.891,.753)
  lamp(ctx,...d.world(0,8.796,1.123),honey,6.511,.266)
}

// A demountable festival span, seated on brackets above the two façades.
// There are no posts in the traffic lane, sidewalk or path of a tram.
export function festival(ctx,d){
  d.at(24,0,-106.16,0,()=>{
    for(const angle of [0,Math.PI])d.at(0,0,0,angle,()=>gateFace(ctx,d))
    d.block(0,7.158,0,22.038,.651,.354,blue,'metal')
    d.block(0,8.623,0,22.08,.411,.426,teal,'metal')
    d.block(0,11.446,0,6.262,.617,.839,claret,'metal',.148)
    d.rod([-2.951,12.481,0],[2.951,12.481,0],.118,brass,'metal',7)
    d.ball(0,12.934,0,.449,.461,.435,ivory,'diffuser',14)
    for(const s of signs){
      for(const z of [-.419,.419]){
        d.rod([s*4.802,10.666,z],[s*11.991,15.461,z],.066,brass,'metal',5)
        d.rod([s*8.294,8.826,z],[s*11.956,14.046,z],.034,blue,'metal',5)
        d.rod([s*11.072,5.11,z],[s*7.117,7.411,z],.159,brass,'metal',6,.103)
        d.rod([s*11.172,6.417,z],[s*8.536,7.454,z],.141,teal,'metal',5)
      }
      d.block(s*10.856,4.961,0,.743,4.116,1.523,claret,'metal',.187)
      d.column(s*10.68,4.209,0,.076,1.176,brass,'metal',.287,7)
      d.block(s*10.796,4.927,0,.932,.118,1.796,brass,'metal',.038)
      d.rod([s*4.739,6.468,0],[s*4.739,6.16,0],.048,brass,'metal',6)
      lantern(ctx,d,s*4.739,5.732,0,.376,rose,true,true)
      for(let j=0;j<4;j++){
        const x=s*(1.046+j*2.071),y=j<2?6.679:6.624
        d.rod([x,7.242,0],[x,y+.261,0],.019,brass,'metal',5)
        lantern(ctx,d,x,y,0,.231,j%2?honey:rose,false)
      }
    }
  })
  // Crossing the middle of the street also crosses the navigation index.
  for(const x of [18.413,29.587]){
    ctx.nav.wall(x,6.32,-106.16,11.224,5.376,2.686)
    ctx.nav.tower(x,6.28,-106.16,11.276,5.49,2.781,.21)
  }
  ctx.nav.air(24,5.388,-106.16,22.52,8.071,2.776)
}
