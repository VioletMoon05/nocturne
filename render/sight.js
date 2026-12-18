// Paint a short sequence at native pixel size during loading. Swapping
// these small frames avoids allocating a filtered layer on the first pulse.
export function createSight(canvas) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const n=12,side=48,size=2*Math.round(side*.5*Math.min(3,devicePixelRatio||1))
  const page=document.createElement('canvas')
  page.width=(n+1)*size
  page.height=2*size
  const ink=page.getContext('2d',{willReadFrequently:true})
  const rays=new Path2D('M-14 0h7m14 0h7M0 -14v7m0 14v7')
  const stone=new Path2D('M0 -2.25 1.76 0 0 2.25 -1.76 0Z')
  const hit=new Path2D('M-8 -8 -4 -4M8 8 4 4M8 -8 4 -4M-8 8 -4 4')
  const ivory='#fff7dd',amber='#ffcf82'
  for(let j=0;j<2;j++)for(let i=0;i<=n;i++){
    const scale=size/side*(1+.31*i/n)
    ink.setTransform(scale,0,0,scale,(i+.5)*size,(j+.5)*size)
    ink.lineJoin='round'
    ink.shadowColor='#061022'
    ink.shadowBlur=scale*1.7
    ink.shadowOffsetY=scale*.63
    ink.strokeStyle='#0a0b17a8'
    ink.lineWidth=2.45
    ink.stroke(rays)
    ink.lineWidth=1.62
    ink.stroke(stone)
    if(j){ink.lineWidth=3.1;ink.stroke(hit)}
    ink.shadowColor='transparent'
    ink.strokeStyle=ivory
    ink.lineWidth=1.2
    ink.stroke(rays)
    ink.fillStyle=j?amber:ivory
    ink.fill(stone)
    if(j){ink.strokeStyle=amber;ink.lineWidth=1.83;ink.stroke(hit)}
  }
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  let shown=-1
  return (flash,confirmed)=>{
    // Follow the animation clock. A quick expansion trails away while
    // the hand returns, with the central diamond fixed at the sightline.
    const f=flash>0&&!reduced.matches?Math.min(1,flash/.142):0
    const rise=Math.min(1,(1-f)*4+.26)
    const fade=Math.min(1,f*1.36)
    const i=Math.round(n*rise*(2-rise)*fade*fade*(3-2*fade))
    const j=confirmed?1:0,key=j*(n+1)+i
    if(key===shown)return
    shown=key
    ctx.clearRect(0,0,size,size)
    ctx.drawImage(page,i*size,j*size,size,size,0,0,size,size)
  }
}
