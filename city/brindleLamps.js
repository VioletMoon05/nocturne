import { TAU, HALF, sin, cos, tint } from './draft.js'
import { lamp } from './ornament.js'
import { paint } from './lapidary.js'

const brass=0xbb8953,red=0x81282b,bronze=0x744542,black=0x131327,reed=0xebbb73
const pair=[-1,1]

// Each lamp is fitted into the radial joints of the 23-stone vault. The
// copper cames return beneath the arch, so a visitor passing the threshold
// sees coloured glass through the soffit and then the reverse of the ribs.
function rib(d,r,depth,hot,turn){
  const p=(i,w,z)=>{
    const t=i*Math.PI/23
    return [(r-.107+w)*cos(t),3.146+(1.395+w)*sin(t),depth+z]
  }
  const jade=turn<0
  for(let i=1;i<22;i++){
    const key=i===11,heavy=(i+1)%4===0,e=key?.209:heavy?.128:.082
    const a=i+.061,b=i+.939,m=i+.5
    const tintA=jade?0x71b5da:0xc52c30,tintB=jade?0xfbeac1:0xffb75a
    const metal=jade?0x709b92:brass
    const tone=tint(tintA,(hot?.927:.663)*(.763+.242*sin(i*2.612+.821)))
    const back=tint(tintA,.115),tip=tint(tintB,heavy?1.383:.537)
    const low=-.052,hi=-.012
    const set=(line,origin,edge,mid)=>{
      for(let k=0;k<4;k++)paint(d,[line[k],line[(k+1)%4],origin],[edge,k%2?back:edge,mid],'lamp')
    }
    // Pressed lozenges have a round brass came at the joint. The colour
    // falls off across the cut instead of alternating flat primary tiles.
    const c=p(m,low-.039,-.029)
    set([p(a,low,.124),p(b,low,.124),p(b,low,-.182),p(a,low,-.182)],c,back,heavy?tip:tint(tone,1.261))
    for(const s of pair){
      const z=s>0?.124:-.182,h=s>0?.213:-.273
      const cap=[p(a,low,z),p(a,hi,h),p(b,hi,h),p(b,low,z)]
      if(s<0)cap.reverse()
      paint(d,cap,[back,tone,tone,back],'lamp')
      const jewel=[p(a+.031,.009,h),p(m,e,h+.013*s),p(b-.031,.009,h),p(m,-.024,h+.013*s)]
      set(s>0?jewel:jewel.reverse(),p(m,e*.318,h+.029*s),tone,key?0xffe89d:tip)
      d.rod(p(i,-.061,z),p(i+1,-.061,z),.013,metal,'metal',4)
      if(heavy){
        const edge=[p(a,.004,h),p(m,e+.027,h+.013*s),p(b,.004,h)]
        d.chain(edge,.013,metal,'metal',5)
      }
    }
    d.rod(p(i,-.058,-.221),p(i,-.058,.159),.021,i%2?bronze:metal,'metal',5)
    if(heavy)d.ball(...c,.037,.036,.041,tint(0xffeeb6,1.212),'lamp',5)
  }
  d.rod(p(22,-.054,-.216),p(22,-.054,.159),.018,bronze,'metal',5)
}

// Replace the single round pendant with a suspended basket, two tiers of
// opal glass and a lower amber boss. The silhouette frames the distant
// gantry and leaves the 3.63 m camera envelope completely clear.
function basket(ctx,d,warm){
  const z=.581
  const tiers=[[3.527,.073],[3.569,.222],[3.687,.357],[3.728,.374],[3.812,.293],[4.018,.142]]
  for(let i=1;i<tiers.length;i++){
    const [y,r]=tiers[i-1],[v,h]=tiers[i]
    const glass=i===2||i===4
    const color=glass?(i===4?warm?0xd95b28:0xb15d37:0xffdea8):i===3?bronze:brass
    d.column(0,y,z,r,v-y,color,glass?'lamp':'metal',h,12,0,false)
  }
  d.column(0,3.496,z,.046,.055,black,'metal',.133,12)
  d.column(0,4.002,z,.129,.218,black,'metal',.077,10)
  for(const [y,r] of [[3.551,.164],[3.704,.377],[3.797,.319],[4.066,.131],[4.191,.096]])
    d.column(0,y,z,r,.019,reed,'metal',r,12)
  for(let j=0;j<12;j++){
    const k=j*TAU/12
    d.chain(tiers.map(([y,r])=>[(r+.006)*cos(k),y,z+(r+.006)*sin(k)]),.011,bronze,'metal',4)
    if(j%3===0)d.rod([.287*cos(k),3.857,z+.287*sin(k)],[.066*cos(k),4.212,z+.066*sin(k)],.012,brass,'metal',4)
  }
  lamp(ctx,...d.world(0,3.508,z),warm?0xff9c4d:0xffcc84,3.942,.34,6.19,2.047,'sconce')
}

export function gateLamps(ctx,d,gate){
  const {r,side}=gate,south=side>0
  d.at(0,.171,0,0,()=>basket(ctx,d,south))
  for(const z of [-2.843,.127,2.842])rib(d,r,z,z!==.127,side)
  for(const s of pair){
    // Long fluted guards run out from the pilasters. Every sconce and
    // porcelain spacer stays within the existing side-wall collision band.
    d.at(r*s,0,0,-s*HALF,()=>{
      const opal=south?0xff8b3e:0xffcc85
      for(const x of [-2.903,2.903]){
        d.block(x,.697,.275,.191,2.295,.063,black,'metal',.027)
        d.column(x,.961,.289,.059,1.733,opal,'lamp',.057,8)
        for(const t of pair)d.column(x+.062*t,.76,.312,.015,2.101,brass,'metal',.015,5)
        for(const [y,w] of [[.736,.157],[.888,.204],[1.178,.139],[2.398,.142],[2.67,.197],[2.834,.159]]){
          d.block(x,y,.306,w,.047,.088,y>2.5?reed:bronze,'metal',.018)
        }
        for(const t of pair){
          const u=1.808+t*.832
          d.block(x,u-.037,.31,.088,.083,.039,red,'metal')
          d.ball(x,u,.33,.023,.023,.017,reed,'metal',6)
        }
        ctx.glow(...d.world(x,1.971,.355),opal,1.916,.175,'sconce')
      }
      // Reflectors above the two posters have a peaked, oxidised hood.
      const u=s<0?-1.838:.616
      d.block(u,2.889,.131,1.392,.078,.226,bronze,'metal',.024)
      d.block(u,2.861,.186,1.172,.037,.111,0xffca85,'lamp')
      for(const t of pair)d.rod([u+t*.523,2.913,.222],[u+t*.523,3.219,.017],.026,brass,'metal',5)
      ctx.glow(...d.world(u,2.849,.26),0xffb764,1.781,.123,'sconce')
    })
  }
}

// Backlighting separates the pulley and the crossed stays from the dark
// loading gantry. The radius and axis follow the existing twin sheaves.
export function gantryLights(ctx,d){
  d.at(1.417,0,-.756,0,()=>{
    const y=4.355,p=(i,r,z)=>[cos(i*TAU/32)*r,y+sin(i*TAU/32)*r,z]
    for(let i=0;i<32;i++){
      const a=i+.03,b=i+.969
      const face=[p(a,.337,.142),p(a,.549,.142),p(b,.549,.142),p(b,.337,.142)]
      d.face(face,tint(0xff8936,(i%4===0?.39:.886)*(.788+.207*sin(a*.731))),'lamp')
      d.face(face.slice().reverse().map(([x,v])=>[x,v,.106]),0xb65527,'lamp')
      d.rod(p(i,.551,.13),p(i+1,.551,.13),.027,bronze,'metal',5)
      if(i%4===0)d.rod(p(i,.18,.145),p(i,.576,.145),.025,black,'metal',4)
    }
    for(const s of pair){
      const x=1.117*s
      d.block(x,2.103,1.025,.058,.721,.031,0xf98839,'lamp')
      d.block(x,2.469,1.043,.108,.032,.031,brass,'metal')
      d.block(x,2.738,1.043,.111,.038,.033,brass,'metal')
      d.block(s*1.018,3.923,.954,.052,1.128,.043,0xdb6232,'lamp')
      for(let i=0;i<6;i++)d.block(s*1.037,3.911+.221*i,.958,.113,.043,.074,bronze,'metal',.014)
      for(const t of pair){
        const z=t*.862
        d.block(.607*s,3.277,z,.752,.031,.154,0xffc785,'lamp')
        for(let j=0;j<3;j++)d.block(.607*s+.182*(j-1),3.26,z,.013,.067,.189,black,'metal')
      }
    }
    lamp(ctx,...d.world(.01,4.392,.765),0xff8046,2.321,.299,3.059,1.372,'sconce')
    ctx.glow(...d.world(0,3.16,1.183),0xff9e4f,1.986,.191,'plate')
  })
}

// Soft fill baked into only the existing metal and wood batches, including
// the load on the hoist. The practical lights remain available for moving
// bodies. Restrict the spill to these two arches and the footprint lit by
// the dead stop, away from neighbouring shops, painted notices and glass.
export function vaultBounce(d){
  for(const key of ['metal','brass']){
    const batch=d.data.get(key)
    if(!batch)continue
    const p=batch.p.data,n=batch.n.data,c=batch.color.data
    for(let j=0;j<batch.p.length;j+=3){
      const x=p[j],y=p[j+1]-.12,z=p[j+2]+48
      if(y>5.79)continue
      const a=Math.abs(z)
      let amber=0,red=0,blue=0
      if(a<3.12){
        const dx=x-1.417,dz=z+.756,r2=dx*dx+.761*dz*dz
        if(r2>5.66)continue
        const fill=Math.max(0,1-r2/5.66)
        const up=.427+.517*Math.max(0,n[j+1])+.191*n[j+2]
        const side=Math.max(0,1-(y-2.26)**2*.192)
        const top=Math.max(0,1-(y-4.382)**2*.782)
        amber=fill*(side*(.359+up*1.32)+top*(.66+Math.max(0,n[j+2])*1.01))
        red=.564*top*fill
        blue=.339*(1.07-n[j+2])*fill
      }else if(a>5.514&&a<13.31){
        const south=z>0,dx=south?x-.5:x+3.35
        if(Math.abs(dx)>3.128)continue
        const foot=Math.min(1,Math.max(0,Math.min(13.31-a,a-5.514)*1.417))
        const dr=a-10.1995
        const alt=y-3.803
        const wall=.637-.164*n[j]*dx+.27*Math.max(0,-n[j+1])
        const top=Math.max(0,1-alt*alt*.132)
        amber=foot*wall*(top*(.698+1.269*Math.max(0,1-dr*dr*.12))+.211)
        red=south?foot*top*.503:0
        blue=foot*(.236+(south?.141:.819)*top)
      }else continue
      c[j]=c[j]*(1+2.082*amber+red)+.064*amber+.039*red
      c[j+1]=c[j+1]*(1+.874*amber+.315*blue)+.024*amber+.022*blue
      c[j+2]=c[j+2]*(1+blue)+.011*amber+.039*blue
    }
  }
}
