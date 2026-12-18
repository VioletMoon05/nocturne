import { Draft, HALF, random, tint } from './draft.js'
import { post, glint, brass, copper, iron, slate, dark, honey, red, pearl, green } from './tidework.js'
import { legend } from './passage.js'
import { crane } from './basins.js'
import { riverX } from './river.js'
import { helm, launchRegistry } from './consulate.js'

const brick=0x674047

function launchHouse(ctx,d) {
  // Hull doors face the channel (+X). A tooth of orange light shows through
  // each of the glazed panels above the waterline.
  d.at(220,0,125,HALF,()=>{
    d.block(0,-2.173,0,31.87,2.624,14.928,slate,'stone',.213)
    d.block(0,.378,0,31.968,.212,15.113,0x92605d)
    d.block(0,.552,-1.503,30.884,5.438,11.406,brick,'stone',.312)
    d.block(0,5.699,-1.537,31.17,.314,11.882,0x986054,'metal',.312)
    d.at(0,0,-7.219,Math.PI,()=>{
      launchRegistry(d)
      for(const x of [-12.93,-4.31,4.31,12.93])glint(ctx,d,x,4.591,.529,0xffb668,.741,1.219,.296)
    })
    for(let i=-3;i<=3;i++){
      const x=4.284*i
      d.panel(x,.747,4.222,3.733,4.753,0x17182c)
      for(const s of [-1,1]){
        const u=x+s*.928
        d.panel(u,.853,4.245,1.757,4.478,i%2===0?0x325055:0x552337)
        for(let j=0;j<7;j++)d.panel(u,1.032+.273*j,4.267,1.732,.054,0x341c2e)
        d.panel(u,3.384,4.261,1.446,1.848,i%2===0?0xffbd76:0xd65538,'lamp')
        d.panel(u,3.392,4.28,.103,1.878,iron)
        d.panel(u,4.312,4.286,1.491,.086,iron)
        for(const p of [-1,1]) {
          d.block(u+p*.788,.834,4.283,.091,4.458,.114,copper,'metal')
          d.panel(u+p*.788,.873,4.347,.039,4.277,brass,'metal')
          for(const y of [1.287,2.273,3.796])d.panel(u+p*.762,y,4.36,.267,.111,brass,'metal')
        }
        d.rod([x+s*.089,1.316,4.357],[x+s*1.812,2.744,4.357],.064,iron,'metal',4)
        d.rod([x+s*1.812,1.316,4.357],[x+s*.089,2.744,4.357],.054,copper,'metal',4)
      }
      d.block(x,2.939,4.219,4.16,.16,.521,copper,'metal')
      glint(ctx,d,x,4.281,4.366,honey,1.178)
    }
    for(const s of [-1,1]){
      d.at(15.461*s,0,-1.39,s*HALF,()=>{
        d.panel(0,1.073,.047,9.78,4.337,0x321d30)
        for(let i=-3;i<=3;i++){
          const x=i*1.287
          d.panel(x,1.378,.088,1.139,2.871,i%2?0xb25c3e:0x4a2432,'lamp')
          d.block(x,1.378,.128,.077,2.871,.098,iron,'metal')
          for(const y of [1.381,2.043,2.991,4.137])d.block(x,y,.173,1.208,.09,.096,copper,'metal')
          for(const side of [-1,1]){
            d.block(x+side*.556,1.101,.103,.122,3.711,.123,iron,'metal')
            d.panel(x+side*.556,1.219,.178,.047,3.281,brass,'metal')
          }
          d.panel(x,4.369,.107,1.109,.377,0xcc8d5d,'metal')
          for(const k of [-1,0,1])d.panel(x+.298*k,4.435,.121,.237,.254,0xffba78,'lamp')
        }
        for(const y of [1.11,4.772,5.378])d.block(0,y,.176,9.742,.092,.189,copper,'metal')
        d.block(0,4.844,.182,5.291,.519,.138,iron,'metal')
        legend(d,'EASTERN NAVIGATION',0,4.877,.273,4.947,.462,0xffbc78)
        for(const u of [-3.259,3.259])glint(ctx,d,u,3.494,.212,0xffad6e,1.054,2.93,.134)
        helm(d,0,2.949,.411,1.176)
        for(const v of [-1,1]){
          d.block(v*4.889,.549,.138,.431,5.211,.317,brick,'stone',.075)
          d.block(v*4.889,.821,.169,.173,4.937,.381,copper,'metal')
          d.block(v*4.889,2.48,.313,.338,1.254,.347,pearl,'lamp',.076)
          for(const y of [2.321,3.723])d.block(v*4.889,y,.317,.458,.165,.476,iron,'metal',.071)
          d.rod([5.977*v,5.936,.167],[0,7.186,.167],.069,brass,'metal',5)
        }
        for(let j=-6;j<=6;j++){
          const h=1.076-Math.abs(j)*.157
          d.block(j*.679,5.855,.127,.381,h,.143,copper,'metal')
          d.panel(j*.679,5.889,.209,.142,h*.764,0xffac58,'lamp')
        }
      })
      const ridge=[[-15.626,7.194,-1.509],[-15.626,5.942,-1.509+s*6.378],[15.626,5.942,-1.509+s*6.378],[15.626,7.194,-1.509]]
      d.face(s===1?ridge:ridge.reverse(),0x3b2d3f,'metal')
      d.face([[s*15.42,5.963,-1.491+s*6.316],[s*15.42,5.963,-1.511-s*6.316],[s*15.42,7.207,-1.51]],0x492e3d)
      d.block(0,5.849,-1.509+s*6.298,31.443,.157,.246,copper,'metal')
    }
    d.block(0,5.181,4.593,13.465,1.653,.412,0x392036,'metal')
    d.block(0,6.758,4.694,13.657,.097,.479,brass,'metal')
    legend(d,'EASTERN NAVIGATION',0,5.293,4.838,12.913,1.314,0xffbc78)
    for(let j=-8;j<=8;j++){
      const x=j*1.953,v=7.621
      d.column(x,-1.041,v,.165,2.322,0x493142,'stone',.176,7)
      d.column(x,1.188,v,.192,.135,0xad6e4c,'metal',.196,7)
      d.rod([x,5.897,4.881],[x,7.212,-1.53],.059,0x71494d,'metal',4)
      if(j%4===0)post(ctx,d,x,1.282,v,2.701,j===-8?green:pearl,.942,3.281)
    }
    for(const x of [-8.143,8.143]) {
      d.block(x,6.829,-1.397,3.208,.271,1.866,0x653b46,'metal')
      d.block(x,7.095,-1.391,3.483,.167,1.929,copper,'metal')
    }
  })
}

// The deck and hull share one visibility range and the stock of the
// adjacent warehouses. Keep the three lamps in the original water pass.
function lighterLights(ctx,d) {
  d.at(314,0,104,0,()=>{
    for(const s of [-1,1])
      glint(ctx,d,-7.846,.617+1.747*.973,s*1.957,s>0?red:green,.841,2.346,.53)
    glint(ctx,d,-6.847,2.282,0,0xffac63,.917,2.177,.327)
  })
}

function warehouseHoist(ctx,d){
  const x=332.274,y=25.402,z=103.27,a=Math.PI+.089,k=1.253
  crane(ctx,d,x,y,z,a,k)
  d.at(x,y,z,a,()=>{
    // These mullions turn the luminous block into a pilot's cab. The
    // rail and grated walkway run outside it on the counterweight side.
    for(const s of [-1,1]){
      d.at(.29*k,9.233*k,s*1.1985*k,s<0?Math.PI:0,()=>{
        for(const i of [-1,0,1])d.block(i*.768,-.057,.082,.087,1.173,.115,iron,'metal')
        d.block(0,.777,.079,2.427,.084,.097,copper,'metal')
      })
      d.at((.29+.97*s)*k,9.233*k,0,s*HALF,()=>{
        for(const i of [-1,0,1])d.block(i*.943,-.083,.042,.112,1.196,.143,iron,'metal')
        d.block(0,.769,.076,2.955,.101,.115,copper,'metal')
        d.block(0,1.067,.024,3.141,.157,.296,iron,'metal')
      })
      const V=s*2.427
      for(let i=-4;i<=1;i++)
        d.block(i*1.474,8.48*k,V,.074,.916,.097,copper,'metal')
      d.block(-2.203,8.48*k+.857,V,7.518,.068,.119,brass,'metal')
      d.block(-2.203,8.48*k+.431,V,7.518,.048,.077,iron,'metal')
      d.block(-2.201,8.43*k,V*.974,7.82,.118,.692,iron,'metal')
      d.rod([16.095*k,5.813*k,.211*s],[16.079*k,4.131*k,.091*s],.061,copper,'metal',5)
    }
    d.column(16.082*k,4.036*k,0,.241,.499,brass,'metal',.204,9)
    const curve=i=>[16.082*k+.234*Math.sin(.48*i),4.047*k-.217+.234*Math.cos(.48*i),0]
    for(let i=0;i<10;i++)d.rod(curve(i),curve(i+1),.067,brass,'metal',6,i===9?.018:.067)
  })
}

function silos(ctx,d,x,z,k) {
  const r=random(k)
  d.at(x,0,z,x<riverX(z)?HALF:-HALF,()=>{
    d.block(0,0,0,24.384,5.393,11.638,0x42314a)
    for(const n of [-2,-1,0,1,2]){
      const w=4.621*n
      const h=15.87+r()*2.978
      d.column(w,5.284,2.691,2.301,h,0x775566,'stone',2.301,13)
      d.column(w,h+5.223,2.691,2.329,.536,0x4a334d,'metal',2.323,13)
      d.column(w,h+5.712,2.691,2.395,.934,0x45334d,'metal',.848,13)
      for(let i=1;i<=3;i++)d.column(w,5.379+i*3.811,2.691,2.332,.138,copper,'metal',2.316,13)
      d.panel(w,6.521,5.013,2.319,.961,0xb16b4e,'lamp')
    }
    for(const s of [-1,1]){
      d.column(s*9.621,5.339,-2.984,1.416,31.294,0x693340,'stone',.942,13)
      for(let i=0;i<4;i++)d.column(s*9.621,23.164+i*3.722,-2.984,1.183-.041*i,.789,0xbca28f,'metal',1.172-.041*i,13)
      d.column(s*9.621,36.379,-2.984,1.113,.564,0x3d2538,'metal',1.149,12)
      d.column(s*9.621,36.926,-2.984,.161,.423,tint(red,2.371),'lamp',.19,7)
      glint(ctx,d,9.621*s,37.218,-2.984,red,.624,4.253,.894)
    }
    d.block(0,24.191,2.39,20.383,1.424,2.474,0x522737,'metal')
    for(let i=-6;i<=6;i++)d.panel(i*1.461,24.38,3.699,.925,.826,0xffb96b,'lamp')
    d.block(0,25.588,2.394,21.33,.207,2.72,copper,'metal')
  })
}

export function cargoLine(ctx,root) {
  const d=new Draft(ctx.materials,'Rivergate • the Eastern Navigation piers')
  launchHouse(ctx,d)
  lighterLights(ctx,d)
  // Rails span the party line and bear on the two roofs below.
  d.block(332.274,24.858,103.27,11.631,.544,9.677,0x522d3c,'metal')
  for(const x of [328.243,337.323])for(const z of [99.3,107.24]){
    d.block(x,23.783,z,.671,1.172,.699,copper,'metal')
    d.block(x,24.649,z,.867,.203,.867,0xcb8051,'metal')
  }
  for(const z of [99.277,103.27,107.263])
    d.block(332.612,24.602,z,10.271,.289,.342,iron,'metal')
  warehouseHoist(ctx,d)
  const front=d.finish(root)
  const t=new Draft(ctx.materials,'South Point • grain elevators')
  for(const [z,s] of [[223,-1],[252,1],[291,-1],[346,1],[378,-1]]){
    const x=riverX(z)+s*84.115
    silos(ctx,t,x,z,z*74)
    const a=s>0?Math.PI+.51:-.438
    crane(ctx,t,x-14.383*s,3.745,z-6.181,a,1.418)
  }
  const yards=t.finish(root)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    front.visible=p.z> -141&&p.z<368&&p.x>146
    yards.visible=p.z>10&&p.x>129
  })
}
