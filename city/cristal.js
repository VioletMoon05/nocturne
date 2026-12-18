import { TAU, cos, sin, tint } from './draft.js'
import { patch, rim } from './pigment.js'

// A colored cut at the foot of a glass catches the red from the liquid.
// Keep the body open above it. The long tapered reflections are painted onto
// the curvature in a separate pass, so they're legible even against silk.
export function claret(d,x,y,z,s=1) {
  d.at(x,y,z,0,()=>{
    d.disc(0,.0008,0,.033*s,.029*s,0x403749,'paint',22)
    d.column(0,.001,0,.029*s,.0036*s,0xe5dcdd,'etched',.026*s,24)
    d.column(0,.004*s,0,.024*s,.005*s,0xe0d3bb,'etched',.003*s,22)
    d.column(0,.008*s,0,.0033*s,.071*s,0x696174,'paint',.0026*s,12)
    d.rod([-.001*s,.006*s,-.0023*s],[-.001*s,.075*s,-.0023*s],.00112*s,0xffeee3,'paint',4)
    rim(d,0,.0045*s,0,.029*s,.00105*s,0xfff0df,-2.991,-.337,15)
    rim(d,0,.0045*s,0,.025*s,.00101*s,0xd0bac3,.031,2.814,13)
    const facets=28
    const ring=(y,r,a)=>[s*r*cos(a),s*y,s*r*sin(a)]
    function turn(profile,kind,cap=false) {
      for(let j=1;j<profile.length;j++) {
        const [y,r,c]=profile[j-1],[Y,R,C]=profile[j]
        for(let i=0;i<facets;i++){
          const a=TAU*i/facets,b=TAU*(i+1)/facets
          const m=.79+.11*cos(a*3)-.17*sin(a)
          patch(d,[ring(y,r,a),ring(Y,R,a),ring(Y,R,b),ring(y,r,b)],
            [tint(c,m),tint(C,m),tint(C,m),tint(c,m)],kind)
        }
      }
      if(cap){
        const [y,r]=profile.at(-1)
        d.disc(0,y*s,0,r*s,r*s,0x15060b,'paint',facets)
      }
    }
    turn([[.074,.0028,0xd1b4b4],[.079,.006,0xf2d5c8],[.085,.018,0xeda98d],[.092,.026,0xb87059],
      [.106,.032,0x817988],[.121,.034,0x575e7b],[.143,.032,0xe6c1a7],[.159,.028,0xd7cac5]],'frost')
    turn([[.081,.006,0xb33119],[.084,.013,0xfc5d16],[.09,.022,0x5f090e],[.105,.0305,0x140409],[.119,.0327,0x0a020a]],'paint',true)
    rim(d,0,.119*s,0,.0328*s,.00064*s,0x925354,0,TAU,22)
    rim(d,0,.159*s,0,.028*s,.00138*s,0xb7a9ae,0,TAU,24)
    for(const [a,b] of [[-.92,-.37],[.162,1.41],[2.26,3.67]])rim(d,0,.16*s,0,.028*s,.001*s,0xfef0d4,a,b,12)
    for(const [a,b,c] of [[-.186,.031,0xfff7e2],[.52,.074,0x9298b9],[2.543,.18,0x8b87a9],[3.14,.08,0xd0cdd6],[3.46,.052,0xfff1de],[4.136,.023,0xe8d7db]]) {
      d.face([ring(.125,.0343,a+.019),ring(.144,.0325,a),ring(.159,.0288,a),
        ring(.159,.0288,a+b),ring(.143,.0327,a+b*.82)],c,'paint')
    }
    d.ball(-.007*s,.083*s,-.015*s,.008*s,.0037*s,.003*s,tint(0xffad72,1.545),'paint',9)
  })
}

export function chambord(d,x,y,z) {
  d.at(x,y,z,0,()=>{
    const profile=[[0,.028,0x060b11],[.006,.033,0x050912],[.096,.033,0x040909],
      [.119,.031,0x040905],[.142,.026,0x0a0d03],[.162,.016,0x131502],[.172,.012,0x070b07],
      [.214,.0105,0x0f100b],[.217,.0125,0x332d2a],[.232,.0115,0x151412],[.235,.011,0x3a3331]]
    for(let i=1;i<profile.length;i++){
      const [y,r]=profile[i-1],[Y,R,color]=profile[i]
      d.column(0,y,0,r,Y-y,color,'paint',R,24,0,i===profile.length-1)
      for(const [a,t,c] of [[-.35,.043,0x715544],[-.255,.09,0x362c2a],[3.337,.07,0x283351],[3.934,.028,0x1b243e]]) {
        const point=(y,r,q)=>[(r+.0002)*cos(a+q),y,(r+.0002)*sin(a+q)]
        d.face([point(y,r,0),point(Y,R,0),point(Y,R,t),point(y,r,t)],c,'paint')
      }
    }
    rim(d,0,.219,0,.0127,.0009,0xe4dbd1,0,TAU,18)
    rim(d,0,.235,0,.0112,.0007,0xe4e7ef,-3.14,.172,10)
    const sides=15
    for(let i=0;i<sides;i++){
      const pt=(y,k)=>{
        const a=4.58+k*2.22/sides
        return [.03355*cos(a),y,.03355*sin(a)]
      }
      const color=i<=5?0x3b4772:i<=7?0xecddcf:0x968483
      d.face([pt(.029,i),pt(.089,i),pt(.089,i+1),pt(.029,i+1)],color,'paint')
      if(i<4)for(const y of [.036,.047,.064,.069,.075]) {
        d.rod(pt(y,i),pt(y,i+1),.0008,0x263152,'paint',3)
      }
    }
    d.disc(-.008,.001,-.044,.034,.076,0x323048,'paint',18)
  })
}

export function saucer(d,x,y,z) {
  d.at(x,y,z,0,()=>{
    d.disc(.001,.0007,-.006,.081,.068,0x333044,'paint',28)
    d.column(0,0,0,.065,.0074,0x101524,'paint',.077,32)
    d.column(0,.0074,0,.077,.006,0xd8d7df,'paint',.075,32)
    d.disc(0,.0137,0,.061,.061,0xf8f7e7,'paint',32)
    d.disc(0,.0141,0,.045,.045,0xcaca90,'paint',32)
    rim(d,0,.0148,0,.068,.0018,0xfffdf7,0,TAU,32)
    for(let i=0;i<5;i++){
      d.ball(.018*cos(i*3.1),.015,(i-2)*.007,.003,.0023,.002,0x634224,'paint',6)
    }
  })
}
