import { BLACK, BLUE, BRONZE, BRASS, CREAM, TAU, cos, sin, tint } from './draft.js'

export function lamp(ctx,x,y,z,color,size,opacity,radius=0,strength=1,glowMode) {
  ctx.glow(x,y,z,color,size,opacity,glowMode)
  if (radius>0) ctx.lights.push({x,y,z,color,radius,strength})
}

export function fan(d,x,y,z,r,wide,depth=1,base=0x684444) {
  for (let i=-4;i<=4;i++) {
    const a=wide*i/4
    d.rod([x,y,z],[x+r*sin(a),y+r*cos(a)*depth,z],.012,base,'metal',4)
  }
  const arc=[]
  for (let i=-9;i<=9;i++) {
    const a=i*wide/9
    arc.push([x+r*sin(a),y+r*cos(a)*depth,z])
  }
  d.chain(arc,.02,BRONZE,'metal',4)
  d.ball(x,y,z,.093,.093,.045,BRASS,'metal',8)
}

export function fluted(d,x,y,z,h,r=.32,base=0x151d39,n=16) {
  d.column(x,y,z,r*1.21,.16,BLACK,'stone',r*1.21,n)
  d.column(x,y+.16,z,r*1.17,.13,0x293458,'marble',r*1.07,n)
  d.column(x,y+.29,z,r*1.06,.07,BRONZE,'metal',r*1.06,n)
  d.column(x,y+.36,z,r*.943,h-.87,base,'marble',r*.85,n)
  for (let i=0;i<n;i++) {
    const a=i*TAU/n
    const dx=sin(a)*r, dz=cos(a)*r
    d.rod([x+dx*.918,y+.37,z+dz*.918],[x+dx*.83,y+h-.51,z+dz*.83],r*.114,
          i%2===0 ? tint(base,1.47) : base,'stone',5,r*.094)
  }
  d.column(x,y+h-.53,z,r*.986,.054,BRASS,'metal',r*.986,n)
  d.column(x,y+h-.476,z,r,.14,base,'marble',r*1.29,n)
  d.column(x,y+h-.336,z,r*1.28,.054,BRONZE,'metal',r*1.28,n)
  d.block(x,y+h-.282,z,r*2.58,.282,r*2.58,BLUE,'marble',r*.32)
}

// A self-contained leaded lantern, hung from the short arm above the window.
// Individual curved, backlit alabaster panes darken in the retaining
// channels. UVs follow each pane from the lower bezel to the cap.
export function diffuser(d,x,y,z,r,h,rt,count,color){
  if(!d.materials.diffuser)return d.column(x,y,z,r,h,color,'lamp',rt,count)
  const point=(i,t)=>{
    const a=i*TAU/count,b=r+(rt-r)*t
    return [x+b*cos(a),y+h*t,z+b*sin(a)]
  }
  const rows=[[0,.31],[.09,.68],[.53,1.42],[.87,.88],[1,.39]]
  for(let i=0;i<count;i++){
    for(let j=1;j<rows.length;j++){
      const [a,lo]=rows[j-1],[b,hi]=rows[j],u=i*.25
      const face=[point(i,a),point(i,b),point(i+1,b),point(i+1,a)]
      const batch=d.batch('diffuser'),start=batch.color.length
      d.face(face,color,'diffuser',[[u,a],[u,b],[u+.25,b],[u+.25,a]])
      for(let k=0;k<12;k++)batch.color.data[start+k]*=k<3||k>=9?lo:hi
    }
  }
}

export function lantern(ctx,d,x,y,z,k=1,light=true) {
  const [u,v,w]=d.world(x,y,z)
  d.block(x,y-.22*k,z-.19*k,.063*k,.57*k,.067*k,BLACK,'metal')
  d.chain([[x,y+.28*k,z-.185*k],[x,y+.39*k,z-.16*k],[x,y+.418*k,z-.075*k],[x,y+.39*k,z],[x,y+.28*k,z]],.015*k,BRONZE)
  diffuser(d,x,y-.177*k,z,.074*k,.322*k,.142*k,6,CREAM)
  for (let i=0;i<6;i++) {
    const a=TAU*i/6
    d.rod([x+.144*k*sin(a),y+.15*k,z+.144*k*cos(a)],[x+.074*k*sin(a),y-.18*k,z+.074*k*cos(a)],.009*k,BLACK,'metal',4)
  }
  d.column(x,y+.14*k,z,.157*k,.15*k,0x231a25,'metal',.049*k,8)
  d.column(x,y-.191*k,z,.082*k,.021*k,BRONZE,'metal',.085*k,8)
  d.ball(x,y-.215*k,z,.04*k,.053*k,.04*k,BLACK,'metal',8)
  if (light) lamp(ctx,u,v,w,0xff9958,1.4*k,.49,2.3*k,1.14)
}

// The balustrade uses repeating scrolls in relief. The upper profile is low
// at the stage so a standing eye clears it even on a downward camera move.
export function balustrade(d,x,y,z,w,stone=false,scrolls=true) {
  const n=Math.ceil(w/2.55), m=w/n
  const pier=stone ? .33 : .117
  const top=stone ? 1.09 : .988
  d.block(x,y,z,w,.087,stone ? .389 : .119,BLUE,'marble')
  d.block(x,y+top-.078,z,w,.08,stone ? .42 : .126,stone ? 0x23355b : 0x19152a,stone ? 'marble':'metal')
  d.block(x,y+top+.005,z,w,.019,stone ? .44 : .135,stone ? 0x354676 : 0x4c2736,'metal')
  if (!stone) d.block(x,y+.181,z,w,.028,.038,BLACK,'metal')
  for(let i=0;i<=n;i++) {
    const u=x-w/2+i*m
    // Seat the foot just into the stone instead of leaving a coincident
    // underside on the bottom rail. The cap remains at the original level.
    d.block(u,y-.008,z,pier,top+.008,pier,stone ? BLUE : BLACK,'stone')
    d.block(u,y+top-.135,z,pier*1.18,.086,pier*1.18,stone ? 0x2d416a : 0x271931,'metal')
    if(i===n) continue
    const count=stone ? Math.round(m/.47) : Math.round(m/.221)
    for(let f=1;f<count;f++) {
      const q=u+m*f/count
      if (stone) {
        d.column(q,y+.083,z,.094,.186,0x13203f,'marble',.119,8)
        d.column(q,y+.269,z,.124,.456,BLUE,'stone',.063,8)
        d.column(q,y+.725,z,.063,.281,0x182645,'marble',.124,8)
      } else {
        d.block(q,y+.075,z,.029,top-.11,.03,BLACK,'metal')
      }
    }
    if (scrolls && !stone) {
      for(let s=-1;s<=1;s+=2) {
        const p=[]
        for(let j=0;j<17;j++) {
          const a=j*.448
          const radius=.183*(1-j/18)
          p.push([u+m*.5+s*(.19+radius*cos(a)),y+.39+radius*sin(a),z+.019])
        }
        d.chain(p,.014,0x10132b,'metal',4)
      }
    }
  }
}

export function rose(d,x,y,z,outer,inner,rays=24,color=BRONZE) {
  for (let n=0;n<rays;n++) {
    const a=TAU*n/rays
    const length=outer*(n%2===0 ? 1 : .78)
    d.face([[x+inner*cos(a),y,z+inner*sin(a)],
      [x+inner*1.48*cos(a+.096),y,z+inner*1.48*sin(a+.096)],
      [x+length*cos(a),y,z+length*sin(a)]],color,'metal')
    d.face([[x+inner*cos(a),y,z+inner*sin(a)],
      [x+length*cos(a),y,z+length*sin(a)],
      [x+inner*1.48*cos(a-.096),y,z+inner*1.48*sin(a-.096)]],tint(color,.47),'metal')
  }
  d.disc(x,y+.001,z,inner,inner,color,'metal',32)
  d.ring(x,y,z,outer,.013,color,'metal',56)
  d.ring(x,y,z,outer+.084,.028,color,'metal',56)
}
