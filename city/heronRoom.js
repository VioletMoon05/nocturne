import * as THREE from 'three'
import { Draft, TAU, sin, cos, tint } from './draft.js'
import { openingTime, hoop, wheel } from './movement.js'
import { stroke } from './lapidary.js'
import { dial, room, plaque } from './heronGlass.js'

const iron=0x091224,reed=0x255265,brass=0xcb8052,gilt=0xffc875,light=0xffe0a0
const sides=[-1,1],axis=19.353,depth=3.336
const front=2.682
const clockRadius=1.681

function clockcase(d){
  d.at(0,axis,depth,0,()=>{
    wheel(d,0,0,-.062,1.962,.792,iron,'metal',40)
    wheel(d,0,0,-.039,1.887,.078,brass,'metal',40)
    hoop(d,0,0,-.015,1.842,.18,reed,'shade',48)
    hoop(d,0,0,-.012,1.811,.051,gilt,'shade',48)
    for(let j=0;j<48;j++){
      const a=TAU*j/48,b=TAU*(j+1)/48
      const p=a=>[clockRadius*cos(a),clockRadius*sin(a),0]
      d.face([[0,0,0],p(a),p(b)],0xffffff,'enamelHeron',[dial(0,0),dial(cos(a),sin(a)),dial(cos(b),sin(b))])
      if(j%2===0)d.panel(1.886*cos(a),1.886*sin(a)-.037,.012,.073,.073,j%4?brass:light,'shade')
    }
    wheel(d,0,0,.149,.117,.132,iron,'metal',10)
    hoop(d,0,0,.153,.091,.047,gilt,'shade',12)
  })
}

// Bevel the narrow pendant as a real fan. A stack of differently coloured
// strokes over the same apex flickers from the pavement across the square.
function pendant(d){
  const garnet=0x94283b
  const apex=[0,15.265,3.279]
  const rim=(i,z=3.261)=>[i*.214,16.119-.034*Math.abs(i),z]
  for(let i=-4;i<4;i++){
    const a=rim(i),b=rim(i+1),c=rim(i+.5,3.314)
    d.face([apex,a,c],i%2?brass:0x924e31,'shade')
    d.face([apex,c,b],i%2?0x226378:reed,'shade')
    d.face([a,[0,17.182,3.235],c],0x762e28,'shade')
    d.face([c,[0,17.182,3.235],b],iron,'shade')
  }
  for(let i=-4;i<=4;i++)d.rod(apex,rim(i),.004,i%2?gilt:light,'shade',5,.031)
  d.rod([0,15.284,3.284],[0,15.284,3.34],.106,brass,'metal',8,.093)
  d.rod([0,15.284,3.341],[0,15.284,3.373],.083,garnet,'shade',8,.049,true)
}

// The balconies have a second, narrow cornice, low enough to show a
// sliver of honey-coloured light even from directly under the crossing.
export function casements(d,reverse){
  for(const side of sides){
    for(let i=0;i<=4;i++){
      const x=side*(1.759+i*2.127)
      if(i<4){
        const ox=x+side*1.0635
        const index=(i+(side>0?2:0)+(reverse?1:0))%4
        const c=[1,.899,.993,.972][index]
        d.panel(ox,15.096,front,2.105,4.925,tint(0xffffff,c),'enamelHeron',room(index,side>0))
        d.block(ox,18.652,2.839,2.081,.096,.343,iron,'metal')
        d.panel(ox,18.716,3.015,2.071,.017,gilt,'shade')
        d.block(ox,15.122,2.864,2.079,.174,.365,reed,'metal')
        for(let j=0;j<6;j++){
          const a=Math.PI*j/6,b=a+Math.PI/6
          const p=(r,a)=>[ox+r*cos(a),18.748+r*sin(a),2.889]
          d.face([p(.96,a),p(1.041,a),p(1.041,b),p(.96,b)],brass,'metal')
        }
      }
      d.block(x,15.003,2.816,.18,5.423,.403,iron,'metal')
      d.block(x,15.421,3.043,.106,3.19,.133,brass,'metal')
      d.panel(x,15.44,3.113,.029,3.159,0xeba45f,'shade')
      for(const [y,k,w,h] of [[15.239,.53,.257,.178],[18.418,.516,.228,.235],[18.596,.589,.32,.108]]){
        d.block(x,y,2.822,w,h,k,reed,'metal')
        d.panel(x,y+h*.647,2.829+k*.5,w,.032,brass,'shade')
      }
      d.panel(x,18.746,3.029,.048,1.255,gilt,'metal')
    }
    for(let k=0;k<3;k++){
      const x=side*(1.452-.159*k),h=4.543-.46*k
      d.block(x,15.21,3.029,.136,h,.248,brass,'metal')
      d.panel(x,15.333,3.159,.046,h-.207,0xd6824e,'shade')
    }
  }
  d.block(0,15.093,2.816,3.538,6.612,.519,reed,'metal',.121)
  d.block(0,15.211,3.136,2.028,2.682,.173,iron,'metal')
  pendant(d)
  d.block(0,16.362,3.201,4.58,1.138,.414,iron,'metal',.132)
  d.block(0,16.408,3.381,4.411,1.012,.121,brass,'metal')
  d.panel(0,16.446,3.45,4.299,.932,0xffffff,'enamelHeron',plaque)
  clockcase(d)
}

function waiter(d){
  const flat=(xy,col=0x191120,z=0)=>d.face(xy.map(([x,y])=>[x,y,z]),col,'shade')
  const cloth=0x29182a
  // Tailcoat, collar, bow tie, and a flash of the waiter's shirtfront.
  flat([[-.29,-.16],[.286,-.16],[.177,.818],[-.206,.836]])
  flat([[-.196,.734],[.187,.755],[.249,1.473],[.06,1.716],[-.217,1.615],[-.28,1.435]],cloth,.006)
  flat([[-.073,1.693],[.081,1.713],[.277,1.42],[.194,1.211]],0xbf7955,.011)
  flat([[.065,1.609],[.18,1.598],[.157,1.522],[.054,1.535]],iron,.019)
  flat([[-.084,1.655],[.058,1.622],[.096,1.798],[-.093,1.852]],0x191120,.014)
  flat([[-.098,1.751],[.138,1.749],[.194,1.898],[.152,2.029],[.053,2.116],[-.101,2.093],[-.167,2.008],[-.142,1.829]])
  flat([[.15,1.934],[.233,1.871],[.119,1.863]])
  flat([[-.146,1.582],[-.279,1.468],[-.055,.99],[.114,1.098]],iron,.022)
  flat([[-.056,.99],[.078,.931],[.433,1.346],[.345,1.403]],iron,.025)
  flat([[.278,1.157],[.358,1.237],[.263,1.328],[.18,1.232]],0xc57543,.029)
  flat([[.313,1.321],[.436,1.315],[.518,1.448],[.36,1.436]])
  flat([[.153,1.408],[.852,1.408],[.898,1.462],[.146,1.462]])
  flat([[.227,1.467],[.792,1.467],[.77,1.564],[.648,1.668],[.464,1.685],[.334,1.643],[.259,1.555]])
  flat([[.47,1.649],[.548,1.649],[.54,1.731],[.479,1.731]])
  flat([[.633,1.624],[.744,1.557],[.671,1.649]],0xc66d35,.008)
}

// All four servers and both clocks share one small streaming position
// buffer. Each waiter turns in the blind space behind an end pilaster.
export function service(ctx,root,mats){
  const d=new Draft(mats,'The Heron • supper service')
  const batch=d.batch('shade').p,parts=[]
  function part(data,shape){
    const start=batch.length
    shape()
    parts.push({...data,start,end:batch.length})
  }
  for(const face of sides)d.at(0,0,0,face===1?0:Math.PI,()=>{
    for(const side of sides){
      const delay=(face+1)*1.938+(side+1)*2.649
      part({face,side,delay},()=>d.at(0,15.079,front+.063,0,()=>waiter(d)))
    }
    for(const [period,length,width,z] of [[43200,.957,.147,.051],[3600,1.313,.093,.08],[60,1.459,.029,.107]]){
      part({period,face},()=>{
        const col=period===60?0xd63428:0x130f22
        d.face([[0,-.364,depth+z],[width,length*.22,depth+z],[0,length,depth+z],[-width,length*.22,depth+z]],col,'shade')
        if(period!==60)stroke(d,0,.135,0,length*.738,depth+z+.007,.027,gilt)
      })
    }
  })
  const group=d.finish(root)
  const mesh=group.children[0],g=mesh.geometry,p=g.attributes.position,base=p.array.slice()
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,18,0),12.84)
  p.setUsage(THREE.DynamicDrawUsage)
  ctx.reflectionLimits.push({mesh:group})
  function update(t,visible){
    group.visible=visible
    if(!visible)return
    const tick=openingTime+ctx.clock.tick
    for(const q of parts){
      const {face,side,period,start,end}=q
      if(period){
        const a=face*TAU*tick/period,c=cos(a),s=sin(a)
        for(let k=start;k<end;k+=3){
          const x=base[k],y=base[k+1]
          p.array[k]=x*c+y*s
          p.array[k+1]=axis+y*c-x*s
        }
      }else{
        const pace=t+q.delay,cycle=(pace/19)%1,u=cycle<.5?cycle*2:2-cycle*2
        const near=Math.min(1,Math.max(0,(u-.044)/.912))
        const x=side*face*(.38+10.691*near)
        const step=.039*sin(11.4*pace),looking=side*(cycle<.5?1:-1)
        for(let k=start;k<end;k+=3){
          p.array[k]=x+base[k]*looking
          p.array[k+1]=base[k+1]+step
        }
      }
    }
    p.needsUpdate=true
  }
  update(0,true)
  return update
}
