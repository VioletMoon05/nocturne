import * as THREE from 'three'
import { Draft, TAU, random, cos, sin, tint } from './draft.js'
import { binding, jacket, roseUV, paperEdge, spines, ticket } from './arcadiaPrint.js'

export const iron=0x090d1b, navy=0x13203a, brass=0x995735, gilt=0xe9ad62
export const cedar=0x582632, walnut=0x321727, claret=0x60152b, jade=0x174348
export const bone=0xffd99b
const bindings=[navy,claret,jade,0x883226,0x5c3655,0x99552f]
export const rosewood=0x693035

// Circumferential cuts in the growth rings form the long dark cathedrals
// in the varnish. Every face uses the long edge of its board as the grain
// direction, including the vertical stiles and the sloping shelf ladders.
export function timber(ink){
  const w=256,h=256,r=random(218997)
  const data=new Uint8Array(w*h*4)
  const loop=Float32Array.from({length:2048},(_,i)=>sin(i*TAU/2048))
  const wave=u=>loop[(u*2048)&2047]
  for(let j=0;j<h;j++){
    const y=j/h,pores=.043*(r()-.5)
    for(let i=0;i<w;i++){
      const x=i/w
      const sweep=wave(x+.097*wave(x*2)+y)
      const cut=wave(y+.093*sweep+.011*wave(2*x+y*3))
      const rings=17*cut+.238*wave(5*y+x)+.029*wave(4*x-y)
      const late=.5+.5*wave(rings)
      const fiber=wave(71*y+.327*wave(x)+.067*wave(3*x+4*y))
      const squared=late*late
      const shade=.68+.106*sweep+.077*wave(4*cut)+.068*fiber+pores
        -.26*(squared*squared*late)+.099*wave(2*rings+.23*wave(y+3*x))+.141*(r()-.5)
      const k=4*(j*w+i),tone=Math.min(1,Math.max(.145,shade))
      data[k]=tone*255
      data[k+1]=tone*(216+33*tone)
      data[k+2]=tone*(205+44*tone)
      data[k+3]=255
    }
  }
  const map=new THREE.DataTexture(data,w,h)
  map.name='Arcadia • figured walnut'
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.anisotropy=4;map.needsUpdate=true
  return ink(0xffffff,{vertexColors:true,lit:.629,rim:.116,metal:.124,map})
}

export class Cabinetry extends Draft {
  face(points,c,kind,uv){
    if(uv||(kind!=='metal'&&kind!=='marble')||(c!==rosewood&&c!==cedar&&c!==walnut))
      return super.face(points,c,kind,uv)
    const size=[0,0,0],base=points[0]
    for(const p of points)for(let j=0;j<3;j++)size[j]=Math.max(size[j],Math.abs(p[j]-base[j]))
    const [along,across,depth]=[0,1,2].sort((u,v)=>size[v]-size[u])
    const offset=base[depth]*.487
    const coords=points.map(p=>[p[along]*.411+offset,p[across]*1.331+offset])
    const stain=c===walnut?0x48252d:c===cedar?0x72332e:0x854533
    super.face(points,tint(stain,depth===1?1.046:.849),'timber',coords)
  }
}

// All registered furniture follows the room axes, including pieces on
// the side walls. Let a third-person lens clear an armchair or a low desk.
export function solid(ctx,d,x,y,z,w,h,depth,circle=false){
  const turn=Math.abs(d.s)>.5
  ctx.nav.wall(...d.world(x,y,z),turn?depth:w,h,turn?w:depth,circle)
}

// Group the bindings in a recessed plane, then pull individual volumes
// forward with their own head caps and cloth boards. The three visible
// sections of the shelf meet the stiles, which cover the end grain.
function shelf(d,x,y,z,w,h,row,color,rand){
  d.panel(x,y,z,w,h,color,'folio',binding(row))
  const books=spines[row]
  const count=y>3.36?1:w>2?4:2
  for(let i=0;i<count;i++){
    const k=Math.floor((i+.19+.64*rand())*books.length/count)
    const {left,right,height,coords}=books[k]
    const a=x+w*(left-.5),b=x+w*(right-.5),t=y+h*height
    const q=z+.026+.048*rand(),c=bindings[(row+k)%6]
    d.face([[a,y,q],[b,y,q],[b,t,q],[a,t,q]],color,'folio',coords)
    for(const u of [a,b]){
      const p=[[u,y,z],[u,y,q],[u,t,q],[u,t,z]]
      d.face(u===a?p:p.reverse(),c,'metal')
    }
    if(y<2.3)d.face([[a,t,q],[b,t,q],[b,t,z],[a,t,z]],0xb08660,'metal')
  }
}

export function casework(d,x,y,z,w,h,rows,seed,light=1){
  const pitch=(h-.173)/rows
  const rand=random(51+seed*563)
  d.block(x,y,z-.18,w,h,.348,walnut,'metal')
  for(let i=0;i<rows;i++){
    const bottom=y+.102+i*pitch
    const t=light*(.775+.225*rand())
    shelf(d,x,bottom,z,w-.098,pitch,(seed+i*5)%6,tint(0xffe3ca,t),rand)
    const a=x-w/2,b=x+w/2,q=z+.082,f=bottom-.052,r=bottom-.003
    d.panel(x,f,q,w,.049,cedar,'metal')
    d.face([[a,r,q],[b,r,q],[b,r,z-.007],[a,r,z-.007]],cedar,'metal')
    d.face([[a,f,z-.007],[b,f,z-.007],[b,f,q],[a,f,q]],walnut,'metal')
    d.panel(x,bottom-.044,z+.084,w,.009,brass,'metal')
    if(i===3&&bottom<2.68&&seed%2===0){
      d.panel(x,bottom-.077,z+.09,.317,.097,brass,'metal')
      d.panel(x,bottom-.074,z+.095,.306,.091,tint(0xffdc9c,t),'folio',ticket(Math.floor(seed/2)))
    }
  }
  for(const s of [-1,1]){
    d.block(x+s*(w*.5-.038),y,z,.076,h,.16,walnut,'metal')
    d.panel(x+s*(w*.5-.037),y+.093,z+.081,.012,h-.176,brass,'metal')
  }
  d.block(x,y+h-.063,z,w+.03,.077,.226,cedar,'metal')
  d.panel(x,y+h-.017,z+.115,w,.017,brass,'metal')
}

export function pile(d,x,y,z,n,seed,k=1){
  const rand=random(seed*127+159)
  for(let i=0;i<n;i++){
    const h=(.046+.044*rand())*k,w=(.24+.07*rand())*k,l=(.315+.08*rand())*k
    const c=bindings[(seed+i)%6]
    d.at(x,y,z,rand()*.475-.237,()=>{
      d.block(0,0,0,w,h,l,c,'metal')
      d.panel(.003,.005,l*.5+.002,w-.018,h-.01,0xffe9d8,'folio',paperEdge)
      if((i+seed)%3===0)d.panel(-w*.226,.002,l*.5+.004,.013,h*.641,claret,'metal')
      if(i===n-1){
        const a=w*.468,b=l*.468,t=h+.0019
        d.face([[-a,t,b],[a,t,b],[a,t,-b],[-a,t,-b]],tint(0xffecd1,.59),'folio',jacket(seed%4))
      }
    })
    y+=h+.002
  }
}

export function edition(d,x,y,z,id,h=.46,a=0){
  const w=h*.7,l=.138*h
  d.at(x,y,z,a,()=>{
    d.block(0,0,-l*.5,w,h,l,bindings[id%6],'metal')
    d.panel(0,.001,.002,w,h,0xffecc7,'folio',jacket(id))
    d.block(0,h-.004,-l*.494,w-.017,.005,l*.72,0xd8ba91,'metal')
  })
}

// This casement has an actual rim and a recessed body. Separate triangles
// carry the mullions just clear of the glass at every viewing distance.
export function oculus(d,x,y,z,r,light=1){
  const p=(a,q,t)=>[x+r*q*cos(a),y+r*q*sin(a),z+t]
  const bands=[[1,.011,1.027,.104,iron],[1.027,.104,1.078,.088,gilt],
    [1.078,.088,1.107,.041,brass],[1.107,.041,1.179,.022,navy],[1.179,.022,1.196,.052,brass]]
  for(let i=0;i<48;i++){
    const a=TAU*i/48,b=TAU*(i+1)/48
    d.face([p(a,0,.011),p(a,1,.011),p(b,1,.011)],tint(0xffffff,light),'folio',
      [roseUV(0,0),roseUV(cos(a),sin(a)),roseUV(cos(b),sin(b))])
    for(const [q,t,u,v,c]of bands)d.face([p(a,q,t),p(a,u,v),p(b,u,v),p(b,q,t)],c,'metal')
  }
  // The brass outer dial shares the eighteen stations of the almanac.
  // Recess the enamel beneath them and leave the centre of every star
  // free for its animated reflection.
  for(let j=0;j<18;j++){
    const a=TAU*(j/18+.25)
    const knot=[p(a,1.103,.067),p(a-.056,1.142,.068),p(a,1.191,.075),p(a+.056,1.142,.068)]
    const c=p(a,1.143,.106)
    for(let i=0;i<4;i++)d.face([knot[i],knot[(i+1)%4],c],i<2?gilt:j%3?jade:claret,'metal')
    for(const s of [-1,1]){
      const k=a+s*TAU/36
      if(s===1)d.rod(p(k,1.079,.068),p(k,1.181,.052),.006*r,brass,'metal',4)
      if(r<2)continue
      const tip=p(a+s*.13,.86,.033)
      for(const v of [.754,.976])d.rod(p(a,v,.023),tip,.0033*r,0x492739,'metal',4)
    }
  }
  for(const s of [-1,1]){
    d.rod([x+s*r*.562,y-.823*r,z+.043],[x+s*r*.562,y+.823*r,z+.043],.009*r,iron,'metal',5)
    d.rod([x-.823*r,y+s*r*.562,z+.043],[x+.823*r,y+s*r*.562,z+.043],.009*r,iron,'metal',5)
  }
}
