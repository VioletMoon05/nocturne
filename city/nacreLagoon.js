import { TAU, sin, cos, random, tint } from './draft.js'
import { plate } from './quarterEngraving.js'
import { paint } from './lapidary.js'
import { hoop, wheel } from './movement.js'
import { aqua, brass, gilt, jade, lapis, night, opal, sides } from './nacreFront.js'

const cells={reef:[0,0,1536,768],wave:[0,768,1024,256],wing:[1024,768,512,256]}

export function lagoon(ctx){
  const {work,uv}=plate(ctx,'Nacre • School of flying fish',cells,1536,1024,draw=>{
    const {g,cell,curve,line,ellipse,halo,fill}=draw
    const ink='#06142d',azure='#3dbdc1',foam='#70f7e6',gold='#e6a24e',pale='#ffe4a3'
    const rand=random(819)
    const fish=(x,y,r,t,flip,warm)=>{
      g.save()
      g.translate(x,y);g.scale(r*flip,r);g.rotate(t)
      const hull='M-63 1C-48 -37 23 -31 65 -1C8 37 -44 22 -63 1Z'
      const tail='M43 -5Q79 -7 106 -31L86 -3L111 34Q67 8 45 7Z'
      curve(warm?'#cc382c':azure,0,tail);curve(pale,3,tail)
      curve(warm?'#ffb256':foam,0,hull);curve(pale,2,hull)
      curve(warm?'#db4a2c':'#1399aa',0,'M-53 -6Q-8 -32 48 -2L27 -4Q-11 9 -53 -6Z')
      curve(ink,3,'M-17 -17Q-3 -6 -21 13')
      ellipse(-39,-4,5,5,ink);ellipse(-41,-6,2,2,pale)
      line(gold,3,-26,4,22,0,7,9)
      g.restore()
    }
    const spark=(x,y,r,c=pale)=>{
      curve(c,0,'M'+x+' '+(y-r*1.81)+' l'+r*.19+' '+r*1.56+' l'+r*.86+' '+r*.25+' l'+(-r*.86)+' '+r*.25+' l'+(-r*.19)+' '+r*1.56+' l'+(-r*.19)+' '+(-r*1.56)+' l'+(-r*.86)+' '+(-r*.25)+' l'+r*.86+' '+(-r*.25)+'Z')
    }
    function plant(x,y,r,flip){
      g.save()
      g.translate(x,y);g.scale(r*flip,r)
      for(let i=0;i<6;i++){
        g.save()
        g.rotate(-.83+i*.28);g.scale(1,.52+.56*rand())
        const kelp='M0 16 C-35 -57 -92 -92 -37 -194 C-4 -249 -31 -256 -56 -297 C11 -294 6 -226 -9 -190 C-43 -129 41 -110 0 16Z'
        curve(i%2?'#1b9081':'#136a72',0,kelp)
        curve(i%2?foam:gold,2.8,kelp)
        curve('#c6ce96',2,'M0 12C-14 -100 -61 -106 -23 -194Q-5 -257 -52 -293')
        g.restore()
      }
      g.restore()
    }
    cell('reef',ink,()=>{
      halo(764,350,814,580,'#277580')
      for(let j=-16;j<=16;j++){
        const a=TAU*j/62
        g.save();g.translate(768,519);g.rotate(a)
        curve(j%2?'#0586aa63':'#53b9ae49',0,'M0 0L-46 -918H17Z')
        g.restore()
      }
      for(let i=0;i<11;i++){
        g.save()
        g.translate(0,i*17)
        curve(i%2?'#77bca761':'#eb995c7c',3,'M-128 39 C331 16 384 315 804 136 S1212 266 1647 116')
        g.restore()
      }
      for(const r of [345,318,287,256,238,228]){
        ellipse(768,397,r,r,r%2?gold:foam,r===318?7:3)
      }
      for(let i=0;i<40;i++){
        const a=i*TAU/40
        spark(768+331*cos(a),397+331*sin(a),i%2?7:11)
      }
      for(let j=0;j<200;j++){
        const x=rand()*1536,y=rand()*768,r=1+rand()*11
        if(j%5===1)spark(x,y,r,j%3?foam:gold)
        else ellipse(x,y,r,r,'#c2fce69a',1+rand()*2)
      }
      for(let k=0;k<2;k++)for(let j=0;j<29;j++){
        const t=j/29
        const x=91+431*t+rand()*76
        const y=77+k*124+251*t+43*sin(t*9.8)+rand()*93
        fish(k?1536-x:x,y,.146+rand()*.369,.419*sin(t*11.8),k?-1:1,j%5===1)
      }
      fish(1259,159,1.032,.138,-1,true);fish(291,409,.949,.228,1,false)
      fish(362,203,1.239,-.253,1,true);fish(1146,396,1.233,.143,-1,false)
      for(let j=0;j<9;j++)plant(64+174*j,743,1.164+.322*sin(j*2.61),j%2?1:-1)
      // Minute glass tesserae are staggered on every other course.
      for(let row=0;row<83;row++)for(let i=0;i<170;i++){
        const x=i*9.4-9.4+(row%2)*4.7,y=9.4*row
        if(rand()>.44)fill(rand()>.47?'#f8e48c15':'#02143448',x,y,8.37,8.37)
      }
      for(let j=0;j<8;j++){
        const v=4+j*5
        g.strokeStyle=[ink,gold,azure,ink,pale,ink,gold,ink][j]
        g.lineWidth=4.88;g.strokeRect(v,v,1536-v*2,768-v*2)
      }
    })
    cell('wave',ink,()=>{
      for(let j=-3;j<5;j++)for(let i=-1;i<=8;i++){
        const x=128*i+(j%2)*64,y=115+59*j
        ellipse(x,y,72,82,j%2?'#164c5f':'#105161')
        for(let k=0;k<6;k++){
          const r=65-10*k
          ellipse(x,y,r,r*1.19,k===0?gold:k%2?azure:'#327ca5',k%2?4:6)
        }
        spark(x,y,8,pale)
      }
      for(const y of [11,19,238,246])line(gold,4,0,y,1024,y)
    })
    cell('wing',ink,()=>{
      halo(281,144,274,173,'#186177')
      for(let i=0;i<5;i++)line(azure,3,0,83+i*6,129,128+i*6,378,128+i*6,520,61+i*6)
      fish(179,136,1.363,-.172,1,true)
      fish(391,144,.77,.151,1,false)
      for(const x of [60,321,407])spark(x,67,13)
      for(const y of [13,27,229,243])line(gold,6,0,y,512,y)
    })
  })
  return {reef:work,reefUV:uv}
}

export function grotto(d){
  d.block(0,.877,.116,10.178,5.032,.156,brass,'metal',.065)
  d.panel(0,.969,.207,10.059,4.831,0xffffff,'reef',d.materials.reefUV.reef)
  for(const x of [-4.973,-2.816,2.816,4.973])d.block(x,.887,.249,.067,5.032,.154,brass,'metal')
  // A fan of opaline ridges opens out of the mosaic. Every rib gradually
  // leaves the masonry, coming forward into the reflected light of a jet.
  d.at(0,2.374,.34,0,()=>{
    const flap=(i,t,offset)=>{
      const a=(i-11)*.114
      const length=2.819-.478*Math.abs(i-11)/11
      const r=.251+t*(length-.177)+.163*offset*t
      return [sin(a)*r,cos(a)*r,.328*t+.218*offset*t-.266*t*t]
    }
    for(let i=0;i<22;i++){
      for(let j=0;j<3;j++){
        const a=j/3,b=a+1/3
        for(const s of [0,1]){
          const u=flap(i+s,a,0),v=flap(i+s,b,0),p=flap(i+.5,a,1),q=flap(i+.5,b,1)
          paint(d,[u,v,q,p],[lapis,tint(jade,.88+b),tint(s?0x29acac:0x4ed6bd,.473+b),tint(aqua,a*.716)])
          if(j===2)d.rod(q,v,.023,opal,'shade',4)
        }
      }
      d.rod(flap(i,0,0),flap(i,1,0),.034,brass,'metal',5)
    }
    d.ball(0,.557,.531,.491,.491,.479,0xf7ffdd,'diffuser',20)
    for(const s of sides){
      d.rod([s*.707,.312,.583],[s*.219,-.163,.696],.097,brass,'metal',7)
      d.ball(.723*s,.371,.562,.115,.104,.109,gilt,'lamp',8)
      for(let i=0;i<6;i++){
        const x=(1.183+.572*i)*s
        wheel(d,x,-.479,.244,.198,.257,night,'metal',12)
        hoop(d,x,-.479,.254,.158,.024,brass,'shade',16)
        d.ball(x,-.479,.247,.094,.094,.097,i%2?opal:aqua,'lamp',8)
      }
    }
  })
}

export function goldenVault(d){
  const off=8.067
  for(const s of sides){
    const p=(a,z)=>[s*off*cos(a),5.118+1.324*sin(a),z]
    const [[l,b],[u],[,v]]=d.materials.reefUV.wave
    for(let k=0;k<3;k++){
      const ra=.581+k*.27,rb=ra+.245
      for(let j=0;j<3;j++){
        const y=(j-1)*5.378
        for(let i=0;i<7;i++){
          const start=y-2.546,end=y+2.546,a=ra+i*.035,c=a+.035
          const col=tint(0xfbe599,k===1?.833:.468)
          const pts=[p(a,start),p(c,start),p(c,end),p(a,end)]
          const uv=[[l,b+(v-b)*i/7],[l,b+(v-b)*(i+1)/7],[u,b+(v-b)*(i+1)/7],[u,b+(v-b)*i/7]]
          d.face(s>0?pts.reverse():pts,col,'reef',s>0?uv.reverse():uv)
        }
        for(const a of [ra,rb])d.rod(p(a,y-2.564),p(a,y+2.564),.017,brass,'metal',4)
      }
    }
    for(const u of [-5.378,0,5.378]){
      d.at(8.067*s,0,u,-s*Math.PI/2,()=>{
        for(const x of [-1.876,1.876]){
          d.panel(x,4.588,.236,1.016,.448,tint(0xffcc8a,.863),'reef',d.materials.reefUV.wing)
          for(const w of [-.536,.536])d.block(x+w,4.571,.247,.036,.487,.051,brass,'metal')
        }
      })
    }
  }
}
