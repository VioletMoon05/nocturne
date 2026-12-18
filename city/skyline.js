import { Channel, Triangles, packedBounds } from './packed.js'
import { outskirts } from './outskirts.js'
import { upperFloor, upperRooms } from './upperRooms.js'
import { highGalleries } from './highGalleries.js'
import { streetTower } from './streetTowers.js'
import { ironEaves } from './ironEaves.js'
import { roofRooms } from './towerRooms.js'
import * as THREE from 'three'
import { Draft, rectangle, oval, cos, sin, random, tint, BLACK, BLUE, COBALT } from './draft.js'
import { makeFacade } from './facade.js'
import { PITCH } from './navigation.js'
import { dawnCrown } from './crowns.js'
import { frontKind, frontStyle, recess } from './display.js'
import { hotelCrown, serviceRoof } from './roofs.js'
import { westernCourt, avenuePalace } from './western.js'
import { buildPanoramas } from './panorama.js'
import { makeTracery } from './traceries.js'
import { dressTier, frieze } from './masonry.js'
import { viaduct, eastPassage } from './skywalks.js'
import { streetSightlines } from './streetSightlines.js'
import { streetCourse, buildPodium } from './podiums.js'
import { buildLine } from './larkWorks.js'
import { landmark } from './landmarks.js'
import { streetCrowns } from './streetCrowns.js'
import { winter } from './winter.js'

const bodyTones = [0x0a1021,0x0a1224,0x12182e,0x0d1631,0x080e1c,0x11162a,0x11122a,0x111a34]
const caps = [0x1e2e56,0x25355f,0x1d2648,0x1c2749]
const rotate = (shape,a) => shape.map(([x,z])=>[cos(a)*x+sin(a)*z,cos(a)*z-sin(a)*x])

export class Stonework {
  constructor(nav) {
    this.nav=nav
    this.positions=new Channel(); this.pigment=new Channel(); this.tex=new Channel(); this.course=new Channel(); this.index=new Triangles()
  }
  vertex(x,y,z,u,v,c,cols,rows,form,seed) {
    this.positions.triple(x,y,z)
    this.tex.pair(u,v)
    this.pigment.triple(c[0],c[1],c[2])
    this.course.quad(cols,rows,form,seed)
  }
  band(x,y,z,shape,h,c,form=10,seed=0,span=2.35,story=3.65,taper=1,cap=true,skipMask=0,skin=null) {
    const count=shape.length
    let bx=0,bz=0
    for(const [u,v] of shape) {
      bx=Math.max(bx,Math.abs(u))
      bz=Math.max(bz,Math.abs(v))
    }
    const pad=2*Math.max(1,taper)
    this.nav.air(x,y,z,bx*pad,h,bz*pad)
    const rows=Math.max(1,Math.round(h/story))
    if(y===8.49&&this.entry&&shape.length===8&&bx>12&&bz>12&&!this.podium) {
      this.podium=streetCourse(this.entry.i,this.entry.j,y,h,rows,shape,seed)
    }
    const mat=tint(c,1)
    for (let k=0;k<count;k++) {
      if (skipMask & (1<<k)) continue
      const [a,b]=shape[k], [e,f]=shape[(k+1)%count]
      const side=Math.hypot(e-a,f-b)
      if (side<.01) continue
      const cols=Math.max(1,Math.round(side/span))
      const n=1/side
      const key=.71+.32*(f-b)*n-.18*(a-e)*n
      const edge=tint(mat,key)
      let role=(form<7.5 && side<span*.46) ? 10 : form
      if(form===13 && k%2===0) {
        const i=x/PITCH,j=z/PITCH,face=(6-k/2)%4
        role=13+frontKind(i,j,face)+frontStyle(i,j,face)*.125
        if(recess(this,i,j,face,role,seed+1.36*k,edge))continue
      }
      const m=this.positions.length/3
      const code=seed+1.36*k
      if(skin&&skin(k,edge,cols,rows,role,code))continue
      this.vertex(x+a,y,z+b,0,0,edge,cols,rows,role,code)
      this.vertex(x+a*taper,y+h,z+b*taper,0,1,edge,cols,rows,role,code)
      this.vertex(x+e*taper,y+h,z+f*taper,1,1,edge,cols,rows,role,code)
      this.vertex(x+e,y,z+f,1,0,edge,cols,rows,role,code)
      this.index.push(m,m+1,m+2,m,m+2,m+3)
    }
    if (cap) {
      const first=this.positions.length/3
      const top=form===11 ? mat : tint(0x1c2b50,.79)
      for (let i=0;i<count;i++) {
        const [a,b]=shape[i]
        this.vertex(x+a*taper,y+h,z+b*taper,a*.34,b*.34,top,1,1,form===11 ? 11 : 12,seed)
        if (i>1) this.index.push(first,first+i,first+i-1)
      }
    }
  }
  finish(group,m,region) {
    if (!this.index.length) return
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',this.positions.attribute(3))
    g.setAttribute('uv',this.tex.attribute(2))
    g.setAttribute('pigment',this.pigment.attribute(3))
    g.setAttribute('course',this.course.attribute(4))
    g.setIndex(this.index.index(this.positions.length/3))
    packedBounds(g)
    const mesh=new THREE.Mesh(g,m)
    mesh.name=region
    group.add(mesh)
    return mesh
  }
}

// Body heights below are composed for the ten-metre sight lines through the
// hotel. Openings to the west leave space for the drifting aerostat.
const heights = {
  '-4': [121,85,96,74.15,86,82,98,129,149],
  '-3': [165,96,104,68,73,111,109,128,138],
  '-2': [160,121,105,51,59,71,89,151,114],
  '-1': [89,76,95,83,48,96,121,130,85],
  '0': [72,65,49,38,96,96,91,83,120],
  '1': [101,71,49,86,53,71,94,61,131],
  '2': [97,128,94,119,94,149,84,128,135],
  '3': [139,108,129,99,163,108,142,123,121],
  '4': [174,138,114,102,168,189,139,92,171],
}

// The northern hotel has two narrow illuminated observation galleries.
// Its neighbouring penthouse is much lower, revealing the lantern between
// the railings on the hotel terrace.
function hotelLantern(ctx,b,x,y,z,seed) {
  const layer=(radius,h,role,tone,taper=1,bay=2.12)=>{
    const shape=oval(radius,radius,8,Math.PI/8)
    b.band(x,y,z,shape,h,tone,role,seed,bay,3.24,taper)
    y+=h
  }
  layer(7.014,.78,8,BLUE,.921,.72)
  layer(6.114,9.72,7.25,0x070f23)
  layer(6.216,.47,10,0x2a3965)
  layer(5.437,3.24,7.25,0x0e1d3c,.929,2.02)
  layer(5.094,.31,10,0x344269)
  layer(4.47,3.1,7.25,0x0c1734,.963,1.711)
  layer(4.281,.283,10,COBALT)
  layer(3.699,2.313,10,0x142243,.572)
  layer(2.122,.164,11,0xffba60)
  layer(2.124,3.739,10,0x0c1429,.556)
  layer(1.212,2.459,11,tint(0xffc764,4.819),.197)
  ctx.glow(x,y-1.44,z,0xff9841,10.21,.479)
  layer(.214,3.146,10,BLACK,.536)
  layer(.156,.306,11,0xff4553)
}

// The western promenade is outside the playable avenues. It connects the
// observation floor of the central tower with two neighbouring hotels.
// Its lights form a warm horizontal line low in the lounge's picture window.
function westernPromenade(ctx,b) {
  const x=-192,y=79.18
  for(const s of [-1,1]) {
    const a=3.81,c=s===1?39.2:40.76
    const length=c-a,z=s*(a+c)*.5
    b.band(x,y-1.147,z,rectangle(3.93,length),.72,0x142441,10)
    b.band(x,y-.427,z,rectangle(4.34,length),.427,0x2e3852,10)
    for(const j of [-1,1]){
      b.band(x+j*1.863,y,z,rectangle(.221,length),.924,0x121b36,10)
      b.band(x+j*1.863,y+.924,z,rectangle(.278,length),.161,0x574042,10)

    }
    viaduct(b,x,z,length*.5,1.97,y-1.12,6.33,31.7+s)
    for(let i=0;i<=8;i++){
      const pos=s*(a+.92+(length-1.75)*i/8)
      const rose=(i+(s>0?1:0))%4===1
      const h=rose?4.363:3.627
      const col=rose?0xff5e4d:0xffb957
      const u=x+1.81
      b.band(u,y+.989,pos,rectangle(.389,.389),h-.989,0x0b172a,10,0,1,1,.545)
      b.band(u,y+h,pos,oval(.355,.355,6),.838,tint(col,3.64),11,0,1,1,.94)
      b.band(u,y+h+.838,pos,oval(.421,.421,6),.337,0x11152b,10,0,1,1,.184)
      ctx.glow(u+.494,y+h+.42,pos,col,rose?4.27:5.317,rose?.37:.491)
    }
  }
}

// A ribbed nickel lantern seen across the river. The finial retains the
// height of the old broadcast mast, which also anchors a fan in the show.
function silverNeedle(ctx,b,x,z,seed) {
  const silver=0x546489, amber=tint(0xffbf61,2.8), dark=0x111b33
  let y=165
  function stage(w,top,c,role=10,taper=1,span=1.6) {
    const ring=oval(w,w,8,Math.PI/8)
    b.band(x,y,z,ring,top-y,c,role,seed,span,3.41,taper)
    y=top
  }
  stage(6.831,165.54,silver)
  stage(6.716,170.426,dark,7.25,1,1.227)
  stage(6.831,170.872,amber,11)
  stage(6.711,171.541,silver)
  stage(6.462,175.618,dark,8,.718,.873)
  stage(4.851,176.071,silver)
  stage(4.819,179.643,dark,7.25,1,1.31)
  stage(4.852,180.11,amber,11)
  stage(4.865,186.372,0x22304b,10,.394)
  for(let i=0;i<8;i++) {
    const a=Math.PI/8+i*Math.PI/4
    const band=(r,w)=>[r*cos(a)-w*sin(a),r*sin(a)+w*cos(a)]
    const fin=(r,base,h,width,taper,c,form=10)=>{
      b.band(x,base,z,[band(r-.31,-width),band(r,-width),band(r,width),band(r-.31,width)],
        h,c,form,seed,.24,3.51,taper)
    }
    fin(6.87,165.543,5.21,.218,.988,silver)
    fin(4.999,180.038,6.335,.267,.395,silver)
    fin(4.846,180.21,5.941,.131,.402,amber,11)
  }
  stage(1.998,186.82,silver)
  stage(1.884,190.92,amber,11,.552)
  stage(1.261,192.352,silver,10,.72)
  stage(.893,196.841,tint(0xffcf78,2.23),11,.244)
  stage(.317,203.807,dark,10,.466)
  stage(.216,204.12,0xf06846,11)
  ctx.glow(x,189.73,z,0xffb151,19.14,.361)
}

function crown(ctx,b,kind,x,y,z,w,d,form,seed,near,angle=0) {
  const color=bodyTones[Math.floor(seed)%bodyTones.length]
  const s=Math.min(w,d)
  const tier=(ratio,h,role,paint=color,taper=1,oct=false,span=1.72,turn=angle) => {
    const sides=oct ? oval(w*ratio/2,d*ratio/2,8,Math.PI/8) : rectangle(w*ratio,d*ratio,ratio*w*.067)
    b.band(x,y,z,turn===0 ? sides : rotate(sides,turn),h,paint,role,seed,span,3.2,taper)
    y+=h
  }
  const beacon=(height,base=.18) => {
    const rod=rectangle(base*2,base*2)
    b.band(x,y,z,rod,height,0x070b15,10,seed,1,2,.19)
    y+=height
    if (near && seed%2<1.58) {
      b.band(x,y,z,rectangle(.28,.28),.27,tint(0xff4258,1.4),11)
      ctx.glow(x,y+.13,z,0xfc314e,2.3,.6)
    }
  }
  // Different construction families use the same angular cornices and trim.
  switch (kind%7) {
    case 0: // fluted crown with stepped lantern
      tier(.99,.47,11,tint(0xff9943,.78))
      tier(.96,s*.54,8,color,.72,false,.73)
      tier(.59,s*.217,7,BLUE)
      tier(.556,s*.33,8,color,.44,false,.82)
      tier(.21,s*.203,11,0xffce77,.16,true)
      beacon(s*.91)
      break
    case 1: // needle over an octagonal wedding cake
      tier(.96,3.7,7,color,.92)
      tier(.87,.29,10,COBALT)
      tier(.76,4.3,form,color,.92,true)
      tier(.71,.2,11,0xffac62,1,true)
      tier(.69,s*.78,10,0x0e1630,.35,true)
      tier(.25,s*.37,11,0xffbe6d,.13,true)
      beacon(s*.71,.11)
      break
    case 2: // concert hall
      tier(.98,1.4,9,BLUE)
      tier(.88,.4,10,COBALT)
      tier(.78,3,form,BLUE)
      tier(.8,.29,10,0x303f72)
      tier(.72,4.2,8,color,.82,true,.98)
      tier(.39,s*.51,10,0x101832,.19,true)
      beacon(s*.15,.12)
      break
    case 3: // pyramidal roof with lit clock gallery
      tier(.98,.66,10,0x2b355d)
      tier(.93,s*.32,7,BLUE)
      tier(.95,.5,10,COBALT)
      tier(.76,s*.912,10,BLUE,.137)
      tier(.103,s*.196,11,0xffcb7f,.19)
      beacon(s*.46,.1)
      break
    case 4: // streamline moderne
      for(let i=0;i<3;i++) {
        tier(1-i*.13,1.48,9,color,1,true,.6)
        tier(.999-i*.13,.26,11,tint(0xffab63,.76),1,true)
      }
      tier(.58,s*.37,4,color,.92,true)
      tier(.47,s*.31,8,color,.2,true,.44)
      beacon(s*.58)
      break
    case 5: // broadcast mast
      tier(.94,2.7,9,color,1,false,.48)
      tier(.77,s*.6,3,color)
      tier(.76,.26,11,0xffbb70)
      tier(.58,s*.29,8,BLUE,.87,true,.6)
      tier(.32,s*.61,10,BLUE,.23,true)
      beacon(s*1.28,.29)
      break
    case 6: // a squat raked crown
      tier(1,.48,10,COBALT)
      tier(.96,s*.27,7,color)
      tier(.89,s*.32,10,BLUE,.8)
      tier(.56,s*.13,8,BLUE,.93)
      if (seed%2>1) beacon(s*.5)
      break
  }
  if (near && kind%7<2) ctx.glow(x,y-s*.92,z,0xffab59,s*1.86,.27)
}

const works=new Map([
  ['-2,-1',0],['-1,-2',2],['-1,-3',1],['-1,-1',1],['1,-1',0],['2,-3',2],
  ['2,0',1],['2,1',0],['0,1',2],['-1,2',1],['3,2',1],['-3,1',2],['0,3',0],
])

function skylineBlock(ctx,b,i,j,roofs,ground) {
  const {nav}=ctx
  const x=PITCH*i, z=PITCH*j
  const r=random(824+255*i+3983*j)
  const h=heights[j][i+4]
  const seed=r()*119.5
  const hero=j===-3 && i===1
  const near=Math.max(Math.abs(i),Math.abs(j))<=2
  const richest=Math.max(Math.abs(i),Math.abs(j))<2||j===0||j===1&&Math.abs(i)<3
  const grade=richest?2:near?1:0
  const hotel=i===0 && j===0
  const garden=i===1 && j===0
  const exchange=i===1 && j===1
  const ballroom=i===1 && j===-1
  const observatory=i===2 && j===0
  const exclusive=hotel || garden || exchange || ballroom || observatory
  const terrace=j===-4 && Math.abs(i)===3 || i===-2 && j===1
  const form=hero ? 1 : Math.floor(r()*7)
  const street=rectangle(26,26,.93)
  const color=bodyTones[Math.floor(r()*bodyTones.length)]
  const cap=caps[Math.floor(r()*caps.length)]
  {
    const parlor=ctx.rooms?.get(i+','+j)
    // Each of the four broad faces can open independently. Keep the
    // four diagonal corners between the public and service entrances.
    let openings=0
    for(let k=0;k<4;k++)if(parlor?.turn===k || ctx.openFronts?.has(i+','+j+','+k))
      openings |= 1 << [4,2,0,6][k]
    if(!ctx.rivergate||i!==4||j!==1)ground.band(x,0,z,street,6.8,color,13,seed,3.1,7,1,true,openings)
    const belt=(w,y,h,c,spacing)=>{
      const shape=rectangle(w,w,1)
      if(hotel){
        // Keep the fan-triangulated roof caps convex. Two short returns
        // flank the narrow strip reserved for the glass elevator.
        const front=w*.5,tip=front-1,heel=tip+front-13
        shape[4]=[heel,13]
        shape[5]=[-heel,13]
        for(const side of [-1,1]){
          const lip=[[2.092*side,13],[heel*side,13],[tip*side,front],[2.092*side,front]]
          if(side<0)lip.reverse()
          b.band(x,y,z,lip,h,c,21,seed,spacing,3.65,1,true,side<0?4:1)
        }
      }
      b.band(x,y,z,shape,h,c,21,seed,spacing)
    }
    belt(26.46,6.8,.43,cap,.612)
    b.band(x,7.23,z,street,1.01,color,9,seed,.51)
    belt(26.38,8.24,.25,BLACK,.483)
    if(near)frieze(b,x,z,8.491,26,26,.93,seed,0,1.051)
  }
  const story=3.29+r()*.37
  const bay=1.79+r()*.51
  let tx=x, tz=z
  let y=8.49, w=26,d=26
  const step=(length,role,cut=1,angle=0,mould=true) => {
    if (length<=0) return
    let shape=rectangle(w,d,cut)
    if (angle) shape=rotate(shape,angle)
    const custom=hotel&&length>=2.78
    b.band(tx,y,tz,shape,length,color,role,seed,bay,story,1,true,custom?1<<4:0)
    nav.tower(tx,y,tz,w,length,d,cut)
    if(custom||near||y<10) {
      dressTier(b,{x:tx,z:tz,y,h:length,w,d,cut,role,angle,seed,bay,grade,hotel:custom})
    }
    if(mould&&near&&length>4.41) {
      frieze(b,tx,tz,y+length,w,d,cut,seed,grade>1?0:1,1.171,angle)
    }else if(mould){
      const over=rectangle(w+.39,d+.39,cut)
      b.band(tx,y+length-.42,tz,angle?rotate(over,angle):over,.42,cap,21,seed,.583)
    }
    y+=length
  }
  if (exclusive) {
    step(13.1,3,.99)
    w=d=25.6
    const profile=hotel?1:exchange?3:ballroom?2:4
    const sill=ctx.art?(hotel?59.69:garden?48.631:exchange?69.196:ballroom?53.236:65.849):59.69
    const shoulder=ctx.art?(garden?2.24:exchange?2.991:ballroom?2.591:observatory?1.791:1.2):1.2
    if(ctx.art)upperFloor(b,i,j,bay,sill)
    step(sill-y,profile,1.26)
    step(4.7,9,1.21)
    step(94.09-y,profile,shoulder)
    step(95.18-y,10,.86)
    return
  }
  if(ctx.art)upperRooms(b,i,j)
  if(i===-1 && j===-1) return westernCourt(ctx,b,x,z,y)
  if(i===-2 && j===0) return avenuePalace(ctx,b,x,z,y)
  if(ctx.art&&streetTower(ctx,b,roofs,i,j,seed,form,step))return
  if(landmark(ctx,b,i,j,h,seed,roofs))return
  step((h-y)*(.19+r()*.225),form,.94)
  w=22+2*r()
  d=20+4*r()
  if (hero) {
    tx=x+1
    tz=z+.45
    step(32,1,2.9)
    step(4,7,2.9)
    w=14.6; d=14.6
    const shaft=h-y,turn=Math.PI*.19,cut=1.29
    step(shaft,1,cut,turn)
    dawnCrown(ctx,tx,y,tz,w,turn,shaft,bay,cut)
    return
  }
  const turn=r()
  if (turn<.36) {
    step((h-y)*.43,(form+4)%7,1.6)
    w*=.82; d*=.66
    tx+=r()*2-1
    step((h-y)*.8,form,.5)
    w*=.76
    d*=.85
    step(h-y,form,1)
  } else if (turn<.71) {
    step((h-y)*.31,form,1.35)
    const right=r()>.5 ? 1 : -1
    if (near) {
      const sideX=x-right*8
      const low=8+r()*11
      b.band(sideX,y,z,rectangle(5.4,12,.92),low,color,(form+2)%7,seed,bay,story)
      b.band(sideX,y+low,z,rectangle(5.63,12.23,.93),.33,cap,10)
      b.band(sideX,y+low+.33,z,rectangle(3.8,8.9,.46),2.34,BLUE,9)
      nav.tower(sideX,y,z,5.4,low,12,.92)
    }
    tx+=right*2.98
    w=13.8; d=12+r()*5
    step(h-y,form,2.2)
  } else {
    step((h-y)*.54,form,2.52)
    w*=.63
    d*=.78
    step(h-y,(form+1)%7,3.68)
  }
  const worksKind=works.get(i+','+j)
  if(i===-4 && j===-3) silverNeedle(ctx,b,tx,tz,seed)
  else if(i===-1 && j===-4) hotelLantern(ctx,b,tx,h,tz,seed)
  else if(worksKind!==undefined) serviceRoof(ctx,b,roofs,tx,h,tz,w,d,seed,worksKind)
  else if(ctx.art&&roofRooms(b,i,j,tx,h,tz,w,d,seed))return
  else if (!terrace) {
    const kind = i===0 && j===-1 ? 1 : i===0 && j===-2 ? 6 : i===0 && j===-3 ? 5 : Math.floor(r()*7)
    crown(ctx,b,kind,tx,h,tz,w,d,form,seed,near)
  }
}

export function* buildSkyline(ctx) {
  const facade=makeFacade(ctx)
  // Submit the low, projecting arcade first so the upper floors behind
  // it can fail the depth test before the window shader runs.
  const podium=makeTracery(facade,true)
  const masonry=makeTracery(facade)
  const courses=[masonry,podium]
  const arcade=family=>family>27.5&&family<=45.5
  if(ctx.rivergate)ctx.waterFacade=facade
  const parent=new THREE.Group()
  parent.name='The twelve o’clock skyline'
  if(ctx.rivergate)parent.userData.river=true
  ctx.scene.add(parent)
  const roofs=new Draft(ctx.materials,'Crown district • penthouses and lantern roof')
  hotelCrown(ctx,roofs)
  buildLine(ctx)
  yield .18
  const retain=streetSightlines(ctx)
  for (let a=-1;a<=1;a++) for (let f=-1;f<=1;f++) {
    const b=new Stonework(ctx.nav),ground=new Stonework(ctx.nav)
    const cuts=[],shopCuts=[]
    for(let i=a*3-1;i<=a*3+1;i++) for(let j=f*3-1;j<=f*3+1;j++) {
      b.entry={i,j}
      b.podium=null
      if(ctx.art&&j===4&&(i===0||i===1)){
        // The wheelfront replaces the original pair of southern towers.
        // Keep the parcel entries for visibility and reflection sorting.
      }else if(ctx.art&&i===-2&&j===-3)winter(ctx,b,ground,roofs,i,j)
      else {
        skylineBlock(ctx,b,i,j,roofs,ground)
        streetCrowns(ctx,b,i,j)
        if(ctx.art)highGalleries(b,i,j)
      }
      cuts.push(b.index.length)
      shopCuts.push(ground.index.length)
      buildPodium(ctx,b,b.podium)
      cuts.push(b.index.length)
    }
    b.entry=null
    if(a===-1 && f===0)westernPromenade(ctx,b)
    if(a===1 && f===0)eastPassage(b)
    retain(ground.finish(parent,facade,'Avenue storefronts '+a+' / '+f),shopCuts)
    retain(b.finish(parent,courses,'Parliament ward '+a+' / '+f),cuts,arcade)
    yield .18+.06*((a+1)*3+f+2)
  }
  const service=roofs.finish(ctx.scene)
  outskirts(ctx,parent,masonry,Stonework)
  yield .82
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    service.visible=eye.y>28
  })
  if(ctx.art)ironEaves(ctx)
  yield .93
  if(ctx.art)buildPanoramas(ctx,parent,service,courses)
}
