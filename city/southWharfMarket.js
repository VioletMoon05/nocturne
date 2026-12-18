import { sin, cos, random, tint, TAU } from './draft.js'
import { bronze, copper, brass, iron, pearl, sides } from './southWharfAlloy.js'
import { patch } from './pigment.js'
import { cardUV } from './southWharfPrint.js'

const green=0x276150,ochre=0xb77147,canvas=0xe9c992

// The two sellers under the market roof use the first metre of pavement.
// Both marquees fold back on a pair of brackets let into the window reveals.
function awning(d,s){
  const ink=s>0?green:0x943929,rim=s>0?0x7eceb6:0xebac77
  const x=s*6.141,w=7.528,n=21
  for(const k of sides){
    const a=x+k*(w*.5-.153)
    d.rod([a,2.72,.181],[a,3.371,1.726],.038,copper,'bronze',6)
    d.rod([a,3.374,1.726],[a,4.214,.144],.036,bronze,'bronze',6)
    d.boss(a,2.722,.173,.083,iron,'plate',8,.1)
    d.bar(a,2.825,.193,.092,.452,.166,bronze,'bronze')
  }
  d.rod([x-w*.51,3.354,1.713],[x+w*.51,3.354,1.713],.045,copper,'bronze',8,.043,true)
  const p=(k,t)=>[x+(k/n-.5)*w,4.302-.897*t-.121*sin(t*Math.PI),.213+1.554*t]
  for(let k=0;k<n;k++){
    const c=tint(k%2?canvas:ink,.937+.063*sin(k*1.831))
    for(let j=0;j<4;j++){
      const a=j/4,b=(j+1)/4
      d.face([p(k,a),p(k+1,a),p(k+1,b),p(k,b)],c,'plate')
    }
    const left=p(k,1),right=p(k+1,1),u=left[0],v=right[0]
    const points=[left,right,[v,3.262,1.813],[v-.063,3.164,1.827],[u+.061,3.164,1.827],[u,3.262,1.813]]
    d.face(points,tint(c,.888),'plate')
    d.rod(points[3],points[4],.011,canvas,'bronze',4)
    if(k%4===2)d.ball((u+v)*.5,3.281,1.56,.047,.069,.047,pearl,'bulb',6)
  }
  d.bar(x,5.343,.323,3.229,1.519,.196,bronze,'bronze')
  d.print(s>0?23:22,x,4.668,.433,3.043,1.336,pearl)
  d.bar(x,4.643,.452,2.987,.049,.081,rim,'glass')
  for(const t of sides){
    d.rod([x+t*1.17,6.12,.321],[x+t*1.17,6.756,.161],.039,bronze,'bronze',5)
    d.boss(x+t*1.171,6.038,.414,.063,brass,'bronze',8,.034)
    for(let k=0;k<3;k++){
      const a=x+t*(1.773+k*.198)
      d.bar(a,5.301,.473,.068,1.025-k*.242,.158,k?copper:rim,k?'bronze':'glass')
    }
  }
}

function stemLeaf(d,start,angle,length,w,h){
  const a=sin(angle),b=cos(angle),[x,y,z]=start
  const p=(t,k,v)=>[x+length*a*t+b*w*k,y+h*t+v,z+length*b*t-a*w*k]
  const ridge=p(.483,0,w*.879),tip=p(1,0,-.018)
  for(const s of sides){
    const edge=p(.478,s,.364*w)
    patch(d,[start,edge,ridge],[0x102824,s>0?0x56793e:0x255635,0x7a9346],'plate')
    patch(d,[ridge,edge,tip],[0x738847,0x416233,0x375c37],'plate')
  }
}

// Each flower leans out of its bouquet. Tilt the bowl first, so each petal
// curls around the same bud even on the stems reaching over the counter.
function flower(d,x,y,z,r,a,dip,color,count,rng){
  const c=cos(a),s=sin(a),u=sin(dip),v=cos(dip)
  const point=(angle,span,lift)=>{
    const offset=span*r*cos(angle),depth=span*r*sin(angle)
    const reach=offset*v+r*lift*u
    return [x+c*reach+s*depth,y+r*lift*v-offset*u,z+s*reach-c*depth]
  }
  const step=TAU/count
  for(let i=0;i<count;i++){
    const q=i*step+.231*rng(),span=.887+.183*rng(),lift=.143+.361*rng()
    const mid=point(q,.59*span,lift-.351),root=point(q,.03,-.319)
    const l=point(q-.54*step,.74*span,lift-.051),f=point(q+.498*step,.783*span,lift)
    const p=point(q-.238*step,span,lift+.164),k=point(q+.213*step,span,lift+.243)
    const c=tint(color,.706+.342*rng()),hot=tint(c,1.522),low=tint(c,.19)
    patch(d,[root,l,mid,f],[low,c,tint(c,.372),tint(c,.773)],'petal')
    patch(d,[l,p,k,mid],[c,hot,tint(hot,.884),tint(c,.337)],'petal')
    patch(d,[k,f,mid],[hot,tint(c,.724),tint(c,.382)],'petal')
  }
  const pollen=point(0,0,.039)
  d.ball(...pollen,r*.229,r*.224,r*.228,0xf4b34b,'petal',5)
}

export function blossoms(d,x,y,z,rng,id){
  const top=.241+.142*rng(),radius=.143+.044*rng(),base=radius*.744
  const metal=[0x496866,0x774735,0x466068,0x806349][id]
  const shade=[0xd73a52,0xffe1ad,0xfc856a,0xec8e28][id]
  d.column(x,y,z,base,top,metal,'plate',radius,14,0,false)
  d.disc(x,y+top-.017,z,radius,radius,0x0a191a,'plate',14)
  for(const [h,r] of [[.018,base],[top-.012,radius]]){
    d.column(x,y+h,z,r+.006,.014,copper,'bronze',r+.008,14,0,false)
    d.ring(x,y+h+.016,z,r+.006,.005,brass,'bronze',14)
  }
  const loop=t=>[x+(radius+.012)*cos(t),y+top-.046-.125*sin(t),z+.109*sin(t)]
  for(let k=0;k<12;k++)d.rod(loop(k*TAU/24),loop((k+1)*TAU/24),.0041,brass,'bronze',4)
  for(const s of sides)d.boss(x+s*radius,y+top-.046,z-.011,.016,copper,'bronze',7,.031)
  for(let k=0;k<15;k++){
    const q=k*2.399
    stemLeaf(d,[x+.071*cos(q),y+top-.019,z+.071*sin(q)],q,.107+.136*rng(),.025+.027*rng(),.052+.18*rng())
  }
  const bunch=.291+.191*rng(),count=11+id
  for(let i=0;i<count;i++){
    const a=i*2.399+.342*rng(),ratio=Math.sqrt(i/count),r=.193*ratio
    const u=x+r*cos(a),v=z+r*sin(a),h=y+top+bunch-.164*ratio+.089*rng()
    const start=[x+.28*r*cos(a),y+top-.033,z+.28*r*sin(a)]
    const end=[u,h,v]
    d.rod(start,end,.0041,0x456935,'plate',4,.003)
    for(const s of sides){
      const t=s>0?.644:.34
      const leaf=start.map((n,i)=>n*(1-t)+end[i]*t)
      stemLeaf(d,leaf,a+1.121*s,.096+.042*rng(),.026,.077+.081*rng())
    }
    flower(d,u,h,v,.045+.028*rng(),a,.417+ratio*.832,tint(shade,.717+.446*rng()),6+id,rng)
  }
}

export function chalk(d,x,h,z,id){
  d.at(x,h,z,.096*sin(2.591*x),()=>{
    d.bar(0,0,0,.276,.082,.017,bronze,'bronze')
    d.panel(0,-.034,.012,.268,.068,pearl,'leaflet',cardUV(id))
    for(const s of sides)d.boss(.118*s,-.001,.013,.005,brass,'bronze',6,.004)
  })
}

function citrus(d,x,y,z,rng,id){
  for(const s of sides){
    d.bar(x+s*.371,y+.127,z,.041,.224,.589,ochre,'walnut')
    for(let k=0;k<3;k++){
      d.bar(x,y+.043+k*.068,z+.284*s,.781,.057,.024,tint(ochre,.869+rng()*.196),'walnut')
      d.boss(x+.36*s,y+.046+k*.068,z+.294,.007,bronze,'bronze',6,.004)
    }
  }
  d.bar(x,y+.088,z,.752,.163,.558,0x351914,'plate')
  chalk(d,x+.033*sin(4*x),y+.109,z+.318,id)
  for(let row=0;row<2;row++)for(let i=0;i<5-row;i++)for(let j=0;j<4-row;j++){
    if(row&&rng()<.48)continue
    const u=x+(i-2+row*.5)*.135+.013*rng(),v=z+(j-1.5+row*.5)*.132+.014*rng()
    const r=.062+.009*rng(),h=y+.154+r+.089*row+.012*rng(),ry=r*(id===3?1.068:.896)
    const c=tint([0xff8c24,0xe32a13,0x91b841,0xf4c73c][id],.783+.318*rng())
    // Dimple the apples around the stem, leaving the lemons elongated.
    const g=d.batch('rind'),first=g.p.length
    d.ball(u,h,v,r,ry,r*.961,c,'rind',row?11:9)
    const p=g.p.data,n=g.n.data,baseHeight=d.oy+h
    for(let k=first;k<g.p.length;k+=3){
      const b=(p[k+1]-baseHeight)/ry
      const squash=id===1?-.203:id===3?.122:-.051
      p[k+1]+=ry*squash*b**7+.003*n[k]
      if(id===1){
        p[k]+=.112*r*b*n[k]
        p[k+2]+=.112*r*b*n[k+2]
      }
    }
    if(rng()<.54){
      const dir=rng()<.5?-1:1
      d.rod([u,h+ry*.741,v],[u+.013*dir,h+ry+.015,v],.0041,0x58361d,'plate',4)
      if(rng()<.61)stemLeaf(d,[u+.011*dir,h+ry+.011,v],dir*(.379+2.043*rng()),.071,.017,.021)
    }
  }
}

// Pin the fronds to the trunks visible through the panes. Separate tapered
// blades break up the broad silhouetted palm shapes under the hot glass.
function palm(d,j,rng){
  const x=j*4.117-.294*cos(2.186*j)+.252*sin(j*3.791)
  const top=3.169+.785*sin(j*1.761)
  for(let i=0;i<7;i++){
    const s=i%2===0?1:-1,len=.798+rng()*.82
    const rise=.389+rng()*.67,drop=.427+rng()*.987
    const z=-.486+rng()*.222
    const p=t=>[x+s*t*len,top+rise*t-drop*t*t,z-.14*cos(t*2.714)]
    for(let k=0;k<10;k++){
      const t=k*.1,a=p(t),b=p(t+.102)
      d.rod(a,b,.012,0x372939,'plate',3)
      const u=s*(.116+.223*sin(t*3.14)),v=.167+.236*rng()
      d.face([a,b,[a[0]+u,a[1]-v,z],[a[0]+u*.427,a[1]-.078,z]],k%3===0?0x283e31:0x192725,'plate')
    }
  }
}

// Bake soft contact directly into the countertop vertices. Preserve the
// grain and the reflection of the lights right up to each bucket's foot.
function worktop(d,x,stands){
  const knots=[]
  for(let j=0;j<=10;j++){
    const z=.252+j*.088
    for(let k=0;k<=36;k++){
      const u=x+(k-18)*.093
      let value=.894
      for(const [a,b] of stands){
        const r=(u-a)**2+(z-b)**2
        value-=.639*Math.exp(-r*44)+.219*Math.exp(-r*11)
      }
      const i=knots.length
      knots.push([[u,.887,z],tint(0x705449,Math.max(.132,value))])
      if(j&&k){
        const quad=[knots[i-38],knots[i-1],knots[i],knots[i-37]]
        patch(d,quad.map(p=>p[0]),quad.map(p=>p[1]),'slate')
      }
    }
  }
}

function counter(d,x,s,rng){
  const t=s>0?green:0x813927
  d.block(x,.016,.651,3.103,.196,.733,0x1b1620,'slate',.037)
  d.block(x,.158,.651,3.264,.651,.837,0x4c3931,'walnut',.059)
  d.block(x,.801,.692,3.413,s<0?.086:.068,.904,0x694e39,'slate',.031)
  for(let j=-4;j<=4;j++){
    const u=x+j*.353
    d.bar(u,.493,1.078,.332,.506,.047,tint(t,.865+.183*rng()),'walnut')
    d.boss(u,.61,1.091,.014,bronze,'bronze',5)
  }
  for(const h of [.196,.721])d.bar(x,h,1.097,3.216,.069,.078,copper,'bronze')
  if(s<0){
    for(let k=0;k<4;k++)citrus(d,x+(k-1.5)*.809,.887,.769,rng,(k+(x<-6?1:0))%4)
  }else{
    const stands=[]
    for(let j=-2;j<=2;j++){
      const u=x+.621*j+.089*rng(),v=.659+.154*sin(j*1.371+x)
      const id=(j+2+(x>6?3:0))%4
      stands.push([u,v])
      blossoms(d,u,.885,v,rng,id)
      if(j%2===0)chalk(d,u,.811,1.175,4+id)
    }
    worktop(d,x,stands)
    for(const k of sides){
      d.bar(x,.876,.692+.447*k,3.412,.029,.034,copper,'bronze')
      d.bar(x+k*1.702,.877,.692,.035,.033,.86,copper,'bronze')
    }
  }
}

export function coveredMarket(ctx,d){
  const rng=random(107)
  d.at(72,.12,178.793,Math.PI,()=>{
    const shell=t=>[10.963*cos(t),9.021+5.624*sin(t),.258]
    for(let i=0;i<32;i++){
      const t=Math.PI*i/32,u=t+Math.PI/32,a=shell(t),b=shell(u)
      d.rod(a,b,.134,bronze,'bronze',6)
      d.rod([a[0],a[1]-.04,.392],[b[0],b[1]-.04,.392],.037,0xffcb88,'glass',5)
      if(i%2===1){
        const v=[a[0]*.429,9.014+(a[1]-9.021)*.618,.107]
        d.rod(v,a,.049,0x356056,'plate',5)
        d.rod([v[0]*1.671,9.023,.139],v,.049,copper,'bronze',5)
        d.boss(a[0]*.985,a[1]-.227,.436,.081,pearl,'bulb',7,.046)
      }
    }
    for(const s of sides){
      awning(d,s)
      const u=10.497*s
      d.bar(u,4.389,.248,.899,8.607,.366,0x675847,'ashlar')
      d.block(u,.138,.362,.989,.934,.838,0x3e3935,'slate',.098)
      for(let k=-1;k<=1;k++){
        const x=u+.24*k
        d.bar(x,4.33,.471,.093,6.533,.111,bronze,'bronze')
        d.bar(x,4.541,.554,.061,4.218,0.084,k?copper:0xffca87,k?'bronze':'glass')
      }
      for(const y of [1.142,2.336,6.774,8.829])d.bar(u,y,.459,1.084,.137,.431,copper,'bronze')
      for(let j=0;j<5;j++){
        const x=s*(7.192+j*.487)
        d.bar(x,7.812,.499,.335,.554+.843*sin(j*.778),.153,0x438773,'plate')
        d.bar(x,7.812,.58,.066,.326+.713*sin(j*.778),.057,0xffcb82,'glass')
      }
      for(const k of [4.08,8.203]){
        d.bar(k*s,6.481,.448,4.081,.213,.651,0x355443,'plate')
        d.boss(k*s,6.494,.802,.056,brass,'bronze')
      }
    }
    for(const y of [6.842,8.872]){
      d.bar(0,y,.415,21.036,.081,.228,bronze,'bronze')
      d.bar(0,y+.054,.527,20.736,.021,.084,brass,'bronze')
    }
    // Four honed treads meet the glazed entrance above the stone plinth.
    for(let j=0;j<4;j++){
      const z=1.328-j*.314,h=.151+j*.154
      d.block(0,-.017,z,4.354-.079*j,h+.017,.316,0x55485a,'ashlar')
      d.bar(0,h-.023,z+.029,4.377-.079*j,.054,.344,0x7e716d,'slate')
      d.bar(0,h-.019,z+.204,4.307-.079*j,.016,.026,brass,'bronze')
    }
    for(const s of sides){
      d.bar(s*.158,2.032,.352,.064,1.183,.109,brass,'bronze')
      d.bar(s*.953,.964,.283,1.779,.422,.077,0x603d31,'bronze')
      for(let j=0;j<5;j++)d.boss(s*(.261+j*.342),.978,.321,.019,brass,'bronze',6)
    }
    d.front={s:0,c:-1,mid:d.batch('plate').i.length}
    for(const s of sides)for(const x of [4.071,8.239])counter(d,s*x,s,rng)
    for(const j of [-2,-1,1,2])palm(d,j,rng)
  })
  ctx.nav.wall(72,.12,178.089,4.36,.618,1.413)
  for(const s of sides){
    ctx.nav.wall(72+s*6.137,.12,178.048,7.739,1.831,1.121)
    ctx.nav.air(72+s*6.137,3.039,177.936,7.796,2.719,2.11)
  }
}
