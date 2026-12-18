const {min,max,abs,sin,cos,sqrt,hypot}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v))
const ease=t=>(t=clamp(t),t*t*(3-2*t))

function owns({run},x,z,post){
  const first=run.posts[0]
  if(abs(x-first.x)>run.length+.15||abs(z-first.z)>run.length+.15)return false
  if(post){
    for(const p of run.posts)if((x-p.x)**2+(z-p.z)**2<(p.radius+.048)**2)return true
  }else for(const s of run.segments){
    const a=x-s.x,b=z-s.z,k=clamp(a*s.tx+b*s.tz,-s.half,s.half)
    if((a-k*s.tx)**2+(b-k*s.tz)**2<(s.radius+.047)**2)return true
  }
  return false
}

// Snapshot only a stricken run and leave the handrest and plinths alone.
// A solid medallion tilts as one piece, pivoting on the brass lower band.
function capture({attributes,start,end,web,bosses,run}){
  const p=attributes.position.array,n=attributes.normal.array,c=attributes.color.array
  const points=[]
  let boss=0
  for(let i=start;i<end;i+=3){
    const y=p[i+1]
    if(y<.302||y>.859)continue
    while(boss<bosses.length&&i>=bosses[boss].end)boss++
    const crest=bosses[boss],stamp=crest&&i>=crest.start
    const x=p[i],z=p[i+2],post=i<web
    const f=clamp((y-.345)/.52)
    let w=sin(Math.PI*f),slope=6.04*cos(Math.PI*f)/max(.04,w)
    if(stamp){
      w=run.flat?.864:(y-.301)*3.91
      slope=run.flat?0:3.91/max(.04,w)
    }
    if(w<.004)continue
    points.push({i,x,y,z,u:stamp?crest.centre[0]:x,v:stamp?crest.centre[2]:z,
      nx:n[i],ny:n[i+1],nz:n[i+2],r:c[i],g:c[i+1],b:c[i+2],
      w:post?w*.357:w,slope,stamp,dx:0,dz:0,vx:0,vz:0,x0:0,z0:0})
  }
  return points
}
function dirty(piece,channel) {
  const a=piece.attributes[channel]
  a.addUpdateRange(piece.start,piece.end-piece.start)
  a.needsUpdate=true
}

function press(piece,{x,z,nx,nz,power,tangent=0,impulse}){
  const c=piece.attributes.color.array
  const speed=.74*power+.26*(impulse==null?power:min(1.29*power,impulse/1110))
  const rub=clamp(tangent*.091,-1,1)
  const strength=min(1,speed*.078+.014*min(8,abs(tangent)))
  const crease=ease((speed-2.05)/10.2)
  const scrape=clamp((speed+.32*abs(tangent)-.88)*.109)
  const ax=-nx+nz*rub*.211,az=-nz-nx*rub*.211
  const radius=.659+.225*strength
  piece.points??=capture(piece)
  for(const v of piece.points) {
    const x0=v.u-x,z0=v.v-z
    const r=(x0*x0+z0*z0)/(radius*radius)
    if(r>=1)continue
    const field=(1-r)**2*v.w
    const transfer=3.17*strength*field
    v.vx+=ax*transfer;v.vz+=az*transfer
    if(crease){
      const k=.038*crease*field*(1-r)**2
      v.x0+=k*ax;v.z0+=k*az
      const cap=.041*v.w,limit=cap/max(cap,hypot(v.x0,v.z0))
      v.x0*=limit;v.z0*=limit
    }
    // Bound the stored energy even in a pile-up. A loaded bar has less
    // room for a second impulse than one at rest.
    const potential=1200*((v.dx-v.x0)**2+(v.dz-v.z0)**2)
    const maxV=sqrt(max(0,(3.4*v.w)**2-potential))
    const scale=min(1,maxV/max(.0001,hypot(v.vx,v.vz)))
    v.vx*=scale;v.vz*=scale
    if(!scrape)continue
    const side=(v.x-x)*nz-(v.z-z)*nx
    const face=clamp((v.nx*nx+v.nz*nz+.24)*1.28)
    const band=abs(v.y-.554-.017*rub*side)
    const streak=v.stamp?.237*ease(1-band/.091):ease(1-band/.027)
    const glint=ease(1-abs(side-.203*rub)/(.392+.188*abs(rub)))
    const k=face*streak*glint*scrape
    if(!k)continue
    const steel=.602+.222*sin(113*side+279*v.y)
    const i=v.i
    c[i]+=(steel-c[i])*k
    c[i+1]+=(.853*steel-c[i+1])*k
    c[i+2]+=(.717*steel-c[i+2])*k
  }
  if(scrape)dirty(piece,'color')
  piece.age=0
}

// Closed-form damped beam response around the permanently bent shape.
// A second hit adds momentum to whatever is left of the first rebound.
function settle(piece,dt,reset=false) {
  const p=piece.attributes.position.array,n=piece.attributes.normal.array
  const c=piece.attributes.color.array
  piece.age+=dt
  const still=reset||piece.age>=.487
  const span=piece.run.length/piece.run.panels
  const rate=27.4/sqrt(span),drag=15.31
  const e=Math.exp(-dt*drag),s=e*sin(dt*rate)/rate,k=e*cos(dt*rate)
  const a=k+drag*s,b=k-drag*s,f=(rate*rate+drag*drag)*s
  for(const v of piece.points){
    const i=v.i
    if(reset){
      c[i]=v.r;c[i+1]=v.g;c[i+2]=v.b
      p[i]=v.x;p[i+2]=v.z
      n[i]=v.nx;n[i+1]=v.ny;n[i+2]=v.nz
      continue
    }
    if(still){
      v.dx=v.x0;v.dz=v.z0;v.vx=v.vz=0
    }else{
      const x=v.dx-v.x0,z=v.dz-v.z0
      v.dx=v.x0+a*x+s*v.vx
      v.dz=v.z0+a*z+s*v.vz
      v.vx=b*v.vx-f*x
      v.vz=b*v.vz-f*z
    }
    p[i]=v.x+v.dx;p[i+2]=v.z+v.dz
    const h=v.ny-(v.nx*v.dx+v.nz*v.dz)*v.slope
    const norm=h===v.ny?1:1/sqrt(v.nx*v.nx+h*h+v.nz*v.nz)
    n[i]=v.nx*norm;n[i+1]=h*norm;n[i+2]=v.nz*norm
  }
  dirty(piece,'position');dirty(piece,'normal')
  if(reset)dirty(piece,'color')
  return still
}

export function railResponse(ctx){
  const pieces=[],moving=new Set()
  function strike(hit){
    const {x,z,kind,power,tangent=0}=hit
    if((kind!=='fixture'&&kind!=='post')||!(power>.29||abs(tangent)>3.1))return
    for(const piece of pieces)if(owns(piece,x,z,kind==='post')){
      press(piece,hit)
      moving.add(piece)
      return 'rail'
    }
  }
  function reset(){
    for(const piece of pieces)if(piece.points){
      settle(piece,0,true)
      piece.points=null
    }
    moving.clear()
  }
  ctx.furniture?.push({strike,reset})
  ctx.updates.push(dt=>{
    if(!moving.size||!dt)return
    for(const piece of moving)if(settle(piece,dt))moving.delete(piece)
  })
  return ({attributes},rows)=>{
    for(const row of rows)pieces.push({...row,attributes})
  }
}
