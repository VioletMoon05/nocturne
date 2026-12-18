import { cos, sin, TAU } from './draft.js'

// The electric cameo is itself the setting. Its lower rim is hung
// with a collar of articulated pear cuts, like the necklace in the
// window below. Two strands of individual pearls span the gold claws.
const brass=0xc98545,bronze=0x80412f,ivory=0xffe4ae,milk=0xfff6d5
const navy=0x111c33,claret=0x4b142c,plum=0x9e1743,rose=0xff6375
const deep=0x10344b,sea=0x096668,mint=0x36d6be,ice=0xb4f9ec
const metal='metal'
const ray=(a,r,u,z)=>[sin(a)*r+u*cos(a),u*sin(a)-r*cos(a),z]

function pendant(d,face,a,k){
  const size=k===0?1.095:k===1?.773:k===2?.641:.508
  const q=(x,y,z)=>ray(a,4.425+y*size,x*size,z)
  const rim=(i,f,z)=>{
    const t=TAU*i/12
    return q(.375*f*sin(t)*(1-.288*cos(t)),.588+.611*f*cos(t),z)
  }
  const back=q(0,.576,-.254),tip=q(0,.557,.681)
  const pearl=k%2===0
  const low=pearl?claret:deep,body=pearl?plum:sea,lit=pearl?rose:mint,hot=pearl?ivory:ice
  for(let i=0;i<12;i++){
    const A=rim(i,1,.152),B=rim(i+1,1,.152)
    const C=rim(i,.874,.275),D=rim(i+1,.874,.275)
    const E=rim(i+.46,.532,.507),F=rim(i+1.46,.532,.507)
    d.face([A,B,back],i%2?brass:bronze,metal)
    face([A,C,D,B],i<6?[bronze,ivory,brass,bronze]:[brass,ivory,brass,ivory])
    face([C,E,D],[i%2?body:low,i%3?lit:hot,body])
    face([E,F,D],[i%2?lit:hot,body,i%3?lit:low])
    face([E,tip,F],[i%2?body:hot,lit,low],a*3+i*.372,4)
    if(i%3===0){
      const u=rim(i,1.074,.056),v=rim(i,.829,.319)
      d.rod(u,v,.029,brass,metal,6)
      d.ball(...v,.043,.041,.041,ivory,metal,6)
    }
  }
  d.rod(q(0,-.362,.038),q(0,.063,.038),.069,bronze,metal,8,.111)
  d.rod(q(0,-.138,.083),q(0,-.138,.322),.134,brass,metal,9,.108,true)
  d.rod(q(0,-.138,.319),q(0,-.138,.361),.081,hot,'celadon',8,.067,true)
}

export function collar(d,print){
  // This material is single-sided. Keep the forward facets visible from both
  // street approaches, regardless of which side of the setting they adorn.
  const face=(p,c,phase,bank)=>{
    const [a,b,e]=p
    if((b[0]-a[0])*(e[1]-a[1])<(e[0]-a[0])*(b[1]-a[1])){
      p.reverse()
      if(Array.isArray(c))c.reverse()
    }
    print(p,c,phase,bank)
  }
  const step=.308
  for(let j=-3;j<=3;j++){
    const a=step*j
    pendant(d,face,a,Math.abs(j))
    if(j===3)break
    for(const band of [0,1]){
      const point=(k,z)=>{
        const t=k/11
        return ray(a+t*step,4.241+(.459+band*.228)*sin(t*Math.PI),0,z)
      }
      let previous
      for(let i=0;i<=11;i++){
        const p=point(i,.071-band*.144)
        if(i&&i<11){
          const r=band?.045:.054
          d.rod(p,point(i,.21-band*.146),r*1.169,brass,metal,6,r)
          d.ball(...point(i,.212-band*.146),r,r,r,i%4?ivory:milk,'celadon',6)
        }
        if(i)d.rod(previous,p,.032,brass,metal,5)
        previous=p
      }
    }
  }
  // An openwork sheath curves behind the cabochons. Amber is visible
  // through its slots when approaching the gallery from the north.
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const a=s*(.942+j*.106)
      const p=(r,w,z)=>ray(a,r,w*s,z)
      const A=p(4.089,-.12,.061),B=p(4.113,.216,.059)
      const C=p(5.473-.183*j,.353,-.114),D=p(4.856-.132*j,-.058,.016)
      const E=p(4.737-.121*j,.097,.254)
      face([A,B,E],[navy,sea,ice])
      face([B,C,E],[brass,ivory,mint])
      face([C,D,E],[brass,sea,ice])
      face([D,A,E],[bronze,deep,sea])
      d.chain([A,B,C,D,A],.026,brass,metal,5)
      d.rod(E,C,.021,ivory,metal,5)
    }
  }
}