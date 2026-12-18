import * as THREE from 'three'
import {Draft,sin,cos,HALF,tint} from './draft.js'
import {leadlights} from './madisonPanels.js'

// The same engraved plate carries four masonry bonds, upstairs room
// backdrops, wrought panels, hanging leaves and the seven house numbers.
const black=0x0b111b, iron=0x253145, brass=0xb58658, gold=0xf6b667
const pairs=[-1,1]
export function houseFinishes(ctx) {
  if(ctx.brownstoneFinishes)return ctx.brownstoneFinishes
  let map=null
  if(typeof document!=='undefined') {
    map=new THREE.TextureLoader().load(new URL('./madison.webp',import.meta.url).href)
    map.name='Madison • brownstone, parlor glass and ornamental iron'
    map.colorSpace=THREE.SRGBColorSpace
    map.flipY=false
    map.anisotropy=4
  }
  const ink=opts=>ctx.ink(0xffffff,{vertexColors:true,map,...opts})
  return ctx.brownstoneFinishes={...ctx.materials,
    stone:ctx.materials.ashlar,
    leaded:leadlights(ctx),
    fired:ink({lit:.846,rim:.104}),
    parlor:ink({emissive:.711}),
    lattice:ink({side:THREE.DoubleSide,alphaTest:.39,lit:.534,rim:.15,metal:.13})}
}
// Keep the stone and burnished metal surveys shared with the avenues.
// Wash the cornice tops with cool light and stain the lower courses
// where water splashes back from the pavement.
export class Masonry extends Draft {
  vertex(batch,x,y,z,nx,ny,nz,color,u,v) {
    if(batch.kind==='stone'||batch.kind==='metal') {
      const dry=1.37+.24*ny-.27*Math.max(0,1-y)
      color=[color[0]*dry,color[1]*dry,color[2]*(dry+.09*ny)]
    }
    super.vertex(batch,x,y,z,nx,ny,nz,color,u,v)
  }
}
function cut(x,y,w,h,u=0,v=0,p=1,q=1) {
  const X=t=>(x+1.66+t*(w-3.32))/1536
  const Y=t=>(y+1.66+t*(h-3.32))/1536
  return [[X(u),Y(q)],[X(p),Y(q)],[X(p),Y(v)],[X(u),Y(v)]]
}
export function brick(d,x,y,z,w,h,bond,light=1) {
  d.panel(x,y,z,w,h,tint(0xffffff,light),'fired',cut(bond*384,0,384,384,0,0,Math.min(1,w/6.042),Math.min(1,h/3.461)))
}
export function plaque(d,id,x,y,z,w) {
  d.panel(x,y,z,w,w*1.084,tint(0xffe4b5,.813),'parlor',cut(id*192,1328,192,208))
}
export function planter(d,id,x,y,z,w,h) {
  d.block(x,y-.173,z,w,.219,.257,0x633f35,'metal',.037)
  d.block(x,y-.044,z,w+.056,.069,.298,0xaf8165,'metal',.039)
  d.block(x,y+.018,z,w-.032,.019,.229,0x120f16,'metal')
  const uv=cut((id%6)*256,1100,256,228)
  // One spray returns over the soil and another hangs past the lower face.
  const p=w*.54
  d.face([[x-p,y-h*.72,z+.262],[x+p,y-h*.72,z+.262],
          [x+p,y+.199,z+.121],[x-p,y+.199,z+.121]],tint(0xffffff,1.376),'lattice',uv)
  d.face([[x-p*.817,y-.014,z+.077],[x+p*.817,y-.014,z+.077],
          [x+p*.817,y+h*.569,z-.012],[x-p*.817,y+h*.569,z-.012]],tint(0xffeaba,1.13),'lattice',
          cut(((id+3)%6)*256,1100,256,228,0,1,1,0))
}
export function vines(d,id,x,y,z,w,h) {
  d.panel(x,y-h,z,w,h,tint(0xfff2d2,1.419),'lattice',cut((id%6)*256,1100,256,228))
}

// Side cheeks and the overhanging lintel put the room behind the sash.
// A bay can share one panorama through its three facets.
export function glass(d,x,y,z,w,h,room,lux,u=0,v=1,pane=2,style=0) {
  const wood=style===1?0x765148:style===2?0x716451:iron
  const a=x-w*.5,c=x+w*.5,deep=Math.min(.155,.145*w)
  const r=room%12
  if(room==null)d.panel(x,y,z,w,h,0x74929a,'glass')
  else d.panel(x,y,z,w,h,tint(0xffffff,lux),'parlor',cut((r%6)*256,384+Math.floor(r/6)*256,256,256,u,0,v,1))
  for(const side of pairs){
    const X=side<0?a:c
    d.block(X,y,z+deep*.48,.094,h,deep+.073,wood,'metal')
    d.panel(X+side*.037,y+.022,z+deep+.049,.024,h-.044,brass,'metal')
  }
  for(const k of [0,1]){
    const Y=y+h*k
    d.block(x,Y-.058,z+deep*.46,w+.146,.116,deep+.132,wood,'metal')
    d.block(x,Y-.014,z+deep+.076,w+.118,.019,.032,brass,'metal')
  }
  for(let k=1;k<pane;k++){
    const u=a+w*k/pane
    d.block(u,y+.018,z+deep*.91,.052,h-.039,.072,black,'metal')
    d.panel(u+.019,y+.033,z+deep+.021,.019,h-.065,0x786045,'metal')
  }
  const top=y+h*(style===1?.732:.686)
  d.block(x,top,z+deep*.862,w,.075,.088,black,'metal')
  d.panel(x,top+.039,z+deep+.036,w,.017,brass,'metal')
  for(let k=0;k<pane;k++){
    const u=a+w*(k+.5)/pane
    if(style===2){
      for(const s of pairs)d.rod([u,top+.056,z+deep],[u+s*(w/pane)*.486,y+h-.043,z+deep],.019,black,'metal',4)
    }else{
      d.panel(u,top+.064,z+deep,.028,y+h-top-.081,iron,'metal')
    }
  }
}

// A solid curved plate in front of the room. The rail follows the same
// outline and every return is drawn, including the two end posts.
export function balcony(d,x,y,z,w,depth,key,rise=.931) {
  const round=key%2===0,steps=round?10:4
  const path=[]
  for(let j=0;j<=steps;j++){
    const t=j/steps
    const u=round?.5*w*sin((2*t-1)*HALF):w*(t-.5)
    const v=depth*(round?.246+.754*sin(Math.PI*t):j===0||j===steps?.681:1)
    path.push([u,v])
  }
  const rim=[[-w*.5,-.096],[w*.5,-.096],...path.slice().reverse()]
  d.solid(x,y-.182,z,rim,.188,0x423541,'metal')
  d.solid(x,y-.097,z,rim.map(([u,v])=>[u*1.013,v*1.024]),.047,0xc38858,'metal')
  const line=[[-w*.5,-.011],...path,[w*.5,-.011]]
  const loc=(j,h)=>[x+line[j][0],y+h,z+line[j][1]]
  const n=round?5:2
  for(let j=1;j<line.length;j++){
    const edge=j===1||j===line.length-1
    const u=edge?0:((j-2)%n)/n,v=edge?.334:u+1/n
    const h=rise-.03
    d.face([loc(j-1,.024),loc(j,.024),loc(j,h),loc(j-1,h)],tint(0xffffff,1.67),'lattice',
      cut((key%4)*384,896,384,204,u,0,v,1))
    d.rod(loc(j-1,rise),loc(j,rise),.042,brass,'metal',5)
    d.rod(loc(j-1,.055),loc(j,.055),.031,iron,'metal',4)
    if(j%2===1){
      const a=j
      d.rod(loc(a,-.064),loc(a,rise+.045),.044,iron,'metal',5)
      const [X,Y,Z]=loc(a,rise+.043)
      d.column(X,Y,Z,.062,.077,brass,'metal',.021,5)
    }
  }
  for(const s of pairs){
    const u=x+s*w*.342
    d.rod([u,y-.523,z],[u,y-.191,z+depth*.712],.056,iron,'metal',5,.042)
    d.rod([u,y-.437,z],[u,y-.209,z+depth*.477],.033,brass,'metal',4)
  }
}

export function fan(d,x,y,z,w,h,shade=true) {
  const p=(t,r=1)=>[x+.5*w*r*cos(t),y+h*r*sin(t),z]
  const arc=[],n=18
  for(let j=0;j<=n;j++)arc.push(p(Math.PI*j/n))
  d.face(arc,shade?tint(gold,.69):tint(0xff7d3c,.269),'lamp')
  d.chain(arc,.05,black,'metal',5)
  const a=(t,r=1)=>{const q=p(t,r);q[2]+=.034;return q}
  for(let j=1;j<8;j++)d.rod(a(0,0),a(Math.PI*j/8),.024,black,'metal',4)
  d.chain(arc.map((v,j)=>a(Math.PI*j/n,.51)),.022,brass,'metal',4)
  d.block(x,y-.047,z+.01,w+.134,.089,.11,black,'metal')
}
