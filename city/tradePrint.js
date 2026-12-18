import * as THREE from 'three'

const names=['TELEPHONE','SHINE','LATE EDITION','5¢','OPAL EXTRA','CITY DESK']
const width=512,height=96

// Six narrow hand-spaced enamel legends, shared by every street fitting.
export function signs(ctx) {
  if(ctx.materials.trade)return
  let map=null
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas')
    sheet.width=width;sheet.height=height*names.length
    const g=sheet.getContext('2d')
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff'
    for(let j=0;j<names.length;j++) {
      const letters=Array.from(names[j])
      const serif=j===1||j===3||j===4
      const size=Math.min(j===3?92:70,Math.round(657/letters.length))
      g.font=(serif?'700 ':'600 ')+size+'px '+(serif?'Georgia, serif':'Arial, sans-serif')
      const measures=letters.map(l=>g.measureText(l).width)
      const all=measures.reduce((a,b)=>a+b,0)
      const advance=Math.min(21,(width-all-17)/(letters.length-1))
      let p=(width-all-advance*(letters.length-1))/2
      for(const [i,a] of letters.entries()){
        g.fillText(a,p+measures[i]/2,j*height+height*.547)
        p+=measures[i]+advance
      }
    }
    map=new THREE.CanvasTexture(sheet)
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
  }
  ctx.materials.trade=ctx.ink(0xffffff,{map,vertexColors:true,alphaTest:.38,emissive:.67})
}

export function callSign(d,x,y,z,w,h,legend,col=0x25151f) {
  const i=['phone','shine','edition','price','extra','city'].indexOf(legend)
  const v=(names.length-1-i)/names.length,v2=v+1/names.length
  d.panel(x,y,z,w,h,col,'trade',[[0,v],[1,v],[1,v2],[0,v2]])
}
