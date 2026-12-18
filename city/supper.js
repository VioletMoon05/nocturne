import { Draft, BRONZE, BRASS, HALF, sin, cos, random, tint, rounded } from './draft.js'
import { lamp, fluted } from './ornament.js'
import { label } from './finishes.js'
import { ROOF } from './navigation.js'
import { pendantZ } from '../render/fixtures.js'
import { buildOpal } from './opal.js'
import { cellar, carpet } from './cellar.js'

const champagne=0xa7674d, velvet=0x340d1e
const blueStone=0x172548, bone=0xcfc7bb, indigo=0x141831

export function wineglass(d,x,y,z,red=true,size=1) {
  const k=size
  d.column(x,y,z,.044*k,.005*k,0xe7c7ab,'crystal',.029*k,10)
  d.column(x,y+.005*k,z,.015*k,.009*k,0xc9b7a8,'crystal',.004*k,8)
  d.column(x,y+.014*k,z,.0031*k,.074*k,0xb7abb4,'metal',.0031*k,6)
  d.column(x,y+.087*k,z,.008*k,.022*k,0xb4b8cb,'crystal',.039*k,12,0,false)
  d.column(x,y+.109*k,z,.039*k,.031*k,0x644959,'glass',.046*k,12,0,false)
  d.column(x,y+.14*k,z,.046*k,.052*k,0x8897b2,'glass',.036*k,12,0,false)
  d.ring(x,y+.192*k,z,.036*k,.0014*k,0xe8c4b0,'metal',12)
  d.column(x,y+.094*k,z,.018*k,.017*k,red ? 0x741022 : 0xa6562a,'dark',.039*k,12)
  d.column(x,y+.111*k,z,.039*k,.028*k,red ? 0x1a0412 : 0x914c22,'dark',.045*k,12)
  d.ring(x,y+.139*k,z,.045*k,.0011*k,red ? 0x942636 : 0xe38840,'lamp',12)
  if(size>1) {
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4+.086
      const p=(h,r)=>[x+r*k*sin(a),y+h*k,z+r*k*cos(a)]
      const col=i%3===0?0xffe9bc:0x8596c8
      d.chain([p(.106,.035),p(.14,.046),p(.191,.036)],.00082*k,col,'lamp',4)
    }
    d.ring(x,y+.005*k,z,.041*k,.0013*k,0xbac7e2,'lamp',12)
    d.rod([x-.0027*k,y+.012*k,z],[x-.0027*k,y+.087*k,z],.0009*k,0xffdfb4,'lamp',4)
  }
}

function bottle(d,x,y,z,r,mode=0) {
  const height=(.238+r()*.137)*(mode===1 ? 1.24 : 1)
  const base=.028+.021*r()
  const body=[0x15182b,0x22111e,0x171528,0x152c35,0x392026,0x2a171a,0x292139][Math.floor(r()*7)]
  const neck=height*(.72+r()*.068)
  const n=mode===1 ? 10 : 7
  d.column(x,y,z,base,height*.616,body,'metal',base,n)
  d.column(x,y+height*.616,z,base,neck-height*.615,body,'metal',base*.4,n,0,false)
  d.column(x,y+neck,z,base*.39,height-neck,body,'metal',base*.35,n)
  if (r()>.17) {
    const paper=[0x865e49,0x585267,0x995b4b,0x595474,0x645970,0xb29a77][Math.floor(r()*6)]
    d.column(x,y+height*.139,z,base*1.017,height*.31,paper,'stone',base*1.017,n,0,false)
    if (mode===1) {
      d.column(x,y+height*.387,z,base*1.031,.006,0x623742,'metal',base*1.031,n,0,false)
      d.column(x,y+height*.185,z,base*1.033,.005,0x6f3645,'metal',base*1.033,n,0,false)
    }
  }
  d.column(x,y+height-.03,z,base*.445,.03,r()>.41 ? BRASS : 0x8f252b,'metal',base*.47,n)
}

function niche(d,w) {
  const r=w*.435
  const cy=2.45
  const back=.083
  const top=cy+r
  d.block(0,0,-.07,w,6.89,.18,blueStone,'marble')
  d.block(0,.77,.064,w*.91,cy-.77,.093,0x160e20,'stone')
  for(let i=0;i<24;i++) {
    const a=HALF*2*i/24, b=HALF*2*(i+1)/24
    const x=r*cos(a), y=r*sin(a)
    const u=r*cos(b), v=r*sin(b)
    const q=[0,cy,back]
    d.face([q,[x,cy+y,back],[u,cy+v,back]],0x191329,'stone')
  }
  for(const [R,width,k,col] of [
    [r+.026,.068,.241,0x342537],[r+.125,.033,.207,BRONZE],[r-.047,.029,.184,0x914839],
    [r-.126,.031,.113,0xee7d40],[r-.164,.015,.141,0x965336],
  ]) {
    const arc=[]
    for(let j=0;j<=28;j++) {
      const a=j*Math.PI/28
      arc.push([cos(a)*R,cy+sin(a)*R,k])
    }
    d.chain(arc,width,col,R===r-.126 ? 'lamp' : 'metal',5)
    for(const s of [-1,1]) d.block(s*R,.952,k,width*1.68,cy-.952,width*1.6,col,'metal')
  }
  for(const s of [-1,1]) {
    d.block(s*(w*.5-.019),0,.155,.115,6.864,.292,0x272542,'marble')
    d.block(s*(w*.5-.027),.07,.306,.042,6.734,.044,BRONZE,'metal')
  }
  d.block(0,top+.049,.198,.134,.324,.202,BRONZE,'metal')
  d.block(0,top+.283,.161,.291,.068,.259,0xba7b55,'metal')
}

function shelves(ctx,d) {
  const r=random(1319)
  const z0=6.47
  d.at(11.87,0,z0,-HALF,()=>{
    d.block(0,.009,-.161,10.56,7.369,.564,0x151e36,'marble')
    d.block(0,.009,.329,10.37,.953,1.11,indigo,'marble',.11)
    d.block(0,.961,.351,10.457,.086,1.159,0x56536a,'marble',.1)
    d.block(0,1.044,.349,10.474,.041,1.179,0x8d6a5d,'metal',.13)
    for(let i=-1;i<=1;i++) {
      d.at(i*3.284,0,.125,0,()=>{
        niche(d,3.284)
        for(let j=0;j<3;j++) {
          const y=1.084+j*.521
          d.block(0,y-.057,.232,2.88,.059,.397,0x493444,'metal')
          d.block(0,y-.022,.442,2.88,.018,.022,0xb77656,'metal')
          d.block(0,y+.003,.135,2.721,.045,.036,0xff9d5b,'lamp')
          for(let k=0;k<15;k++) {
            if (r()<.23) continue
            bottle(d,(k-7)*.168+(r()-.5)*.044,y+.006,.267+.06*r(),r,1)
          }
          if (j===0) {
            for(let k=0;k<5;k++) {
              const x=-.74+k*.168
              wineglass(d,x,y,.579,k%2===0,.86)
            }
            bottle(d,1.03,y,.637,r,1)
          }
          const xyz=d.world(0,y+.086,.165)
          lamp(ctx,...xyz,0xff8d40,2.06,.24,j===1 ? 2.17 : 0,.85)
        }
        d.block(0,2.68,.231,2.834,.067,.412,0x50333f,'metal')
        d.block(0,2.745,.132,2.607,.061,.033,0xffaf5b,'lamp')
        for(let k=0;k<9;k++) if (r()>.15) bottle(d,(k-4)*.236,2.756,.27,r,1)
        for(let t=-4;t<=4;t++) {
          const x=t*.238
          d.block(x,4.753,.107,.045,1.327-.044*Math.abs(t),.047,0x473042,'metal')
        }
      })
    }
    for(const h of [4.641,6.235]) d.block(0,h,.145,10.288,.073,.193,BRONZE,'metal')
    label(d,1,0,5.047,.231,5.108,1.021,0x946450)
    for(const x of [-5.124,5.124]) fluted(d,x,0,.374,7.48,.26,0x1b2039,12)
  })
  ctx.nav.wall(11.63,ROOF,6.47,1.244,7.44,10.876)
}

function counter(ctx,d) {
  const r=random(5728)
  const x=8.62,z=6.48
  d.solid(x,.011,z,rounded(1.19,8.96,.43),.119,0x0d101d,'marble')
  d.solid(x,.13,z,rounded(1.106,8.88,.382),.683,0x0b1226,'stone')
  for(let i=0;i<=112;i++) {
    const y=2.509+i*.071
    d.column(8.065,.106,y,.024,.706,i%3===0 ? 0x293258 : 0x181f37,'metal',.024,6)
  }
  for(const s of [-1,1]) {
    for (let i=0;i<=16;i++) {
      const angle=(i/16-.5)*Math.PI
      d.column(x+.542*sin(angle),.119,z+s*(4.015+.416*cos(angle)),.022,.70,0x22294b,'metal',.022,6)
    }
  }
  for(const [h,w,len,k,col] of [[.761,1.138,8.914,.062,0x3b3045],[.823,1.243,9.025,.032,BRONZE],
    [.855,1.25,9.033,.076,0x1e2848],[.931,1.31,9.102,.047,0x694449],[.978,1.28,9.056,.064,0x141e37]]) {
    d.solid(x,h,z,rounded(w,len,w*.399),k,col,'metal')
  }
  d.solid(x,1.042,z,rounded(1.299,9.093,.507,8),.058,tint(0x9da6c8,.495),'slab')
  d.block(8.601,1.101,z,.018,.003,8.983,0xbe8e69,'metal')
  d.rod([7.91,.207,2.561],[7.91,.207,10.39],.024,champagne,'metal',8)
  for(let j=0;j<7;j++) {
    const z=2.664+1.276*j
    d.rod([7.91,.207,z],[8.08,.208,z],.017,champagne,'metal',5)
  }
  for(const [x,z,red] of [[8.258,3.222,true],[8.292,5.223,true],[8.342,6.127,true],[8.211,8.422,false],[8.476,9.76,true]]) {
    d.disc(x,1.104,z,.079,.079,0x5a3a45,'metal',12)
    wineglass(d,x,1.109,z,red,1.082)
  }
  for(const [x,z] of [[9.002,2.352],[8.73,7.78],[8.811,10.155]]) {
    bottle(d,x,1.103,z,r,1)
    d.column(x-.25,1.103,z,.092,.018,0xc9bdba,'marble',.119,18)
    d.column(x-.25,1.119,z,.101,.005,0x46484f,'marble',.101,18)
    d.column(x-.25,1.12,z,.044,.008,0x933a30,'metal',.038,9)
  }
  ctx.nav.wall(8.62,ROOF,6.48,1.298,1.099,9.09)
}

function stools(ctx,d) {
  for (const z of [4.33,5.37,6.25,7.5,8.75,10]) {
    const x=z===4.33?7.54:7.25
    d.disc(x,.013,z,.46,.378,0x01040b,'shadow')
    for (const dx of [-.167,.167]) for (const dz of [-.152,.152]) {
      d.rod([x+dx*1.126,.02,z+dz*1.18],[x+dx*.9,.691,z+dz*.9],.023,0x281e31,'metal',6,.029)
      d.column(x+dx*1.126,.013,z+dz*1.18,.03,.059,BRONZE,'metal',.027,6)
    }
    d.ring(x,.274,z,.235,.016,BRONZE,'metal',14)
    d.column(x,.659,z,.236,.057,0x48303e,'metal',.275,16)
    d.column(x,.714,z,.276,.086,velvet,'velvet',.249,20)
    d.ring(x,.723,z,.27,.006,0xb36852,'metal',20)
    for(const s of [-1,1]) {
      d.rod([x-.16,.668,z+s*.164],[x-.282,.968,z+s*.213],.018,0x291b2a,'metal')
    }
    // Continuous bent brass tubing avoids faceted gaps visible at the bar.
    const batch=d.batch('metal'),base=batch.p.length/3,col=tint(0x3a2636,.83)
    for(let i=0;i<=18;i++) {
      const a=i*Math.PI/18
      for(let j=0;j<8;j++) {
        const b=j*Math.PI/4, nx=cos(b),ny=sin(a)*sin(b),nz=cos(a)*sin(b)
        d.vertex(batch,x-.281+.018*nx,.968+.193*sin(a)+.018*ny,z+.214*cos(a)+.018*nz,nx,ny,nz,col,0,0)
        if(i) {
          const p=base+(i-1)*8+j,q=base+(i-1)*8+(j+1)%8
          batch.i.push(p,p+8,q,q,p+8,q+8)
        }
      }
    }
    ctx.nav.wall(x,ROOF,z,.566,1.138,.566,true)
  }
}

function pendants(ctx,d) {
  for (const z of pendantZ) {
    const x=8.65
    d.column(x,3.081,z,.013,4.81,0x161522,'metal',.013,6)
    d.column(x,7.704,z,.067,.139,BRONZE,'metal',.13,8)
    d.column(x,2.957,z,.070,.14,0x332436,'metal',.053,10)
    d.column(x,2.57,z,.294,.396,0x090b16,'stone',.138,20,0,false)
    d.ring(x,2.579,z,.293,.013,0x8c5645,'metal',24)
    d.column(x,2.566,z,.284,.009,0xfff3d2,'lamp',.284,24)
    d.ball(x,2.583,z,.078,.072,.078,0xffffe7,'lamp',10)
    lamp(ctx,x,ROOF+2.523,z,0xffdaaa,1.65,.28,2.984,1.221,'pendant')
  }
}

export function buildBar(ctx) {
  const d=new Draft(ctx.materials,'The Opal Room • marble horseshoe and back bar')
  d.at(0,ROOF,0,0,()=>{
    if(ctx.art) {
      cellar(ctx,d)
      carpet(d)
      return buildOpal(ctx,d)
    }
    shelves(ctx,d)
    counter(ctx,d)
    stools(ctx,d)
    pendants(ctx,d)
  })
  const group=d.finish(ctx.scene)
  ctx.updates.push(()=>{ group.visible=ctx.camera.position.y>63 })
}
