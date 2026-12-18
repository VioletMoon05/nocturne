import { BLUE, BLACK, rectangle, oval, tint } from './draft.js'

const office=0x0d1122, graphite=0x151d34, slate=0x212745, granite=0x384363, bronze=0x6c4043

// The neighbouring hotels both face the window of the ballroom. Keeping the
// central well low lets the gap between the two pinnacles reach the avenue.
export function westernCourt(ctx,b,x,z,y) {
  const rect=(u,v,w,d,h,H,role,c,seed,cut=.44,span=1.48)=>{
    h+=y
    b.band(x+u,h,z+v,rectangle(w,d,cut),H,c,role,seed,span,2.884)
    ctx.nav.tower(x+u,h,z+v,w,H,d,cut)
  }
  const height=79.21-y
  rect(0,0,24.8,25.68,0,height,4,office,66.13,1.54,2.26)
  rect(0,0,25.15,26,height,.57,10,slate,1,1.6)
  rect(-2.2,0,16.47,18.22,height+.57,4.5,3,graphite,34.59,1.04)
  rect(-2.2,0,16.71,18.49,height+5.07,.54,10,granite,1,1.06)
  rect(-2.2,0,11.2,13.67,height+5.61,2.78,9,office,12,.61)
  const spire=(u,v,w,d,h,c,role,spire,seed)=>{
    let t=height+.571
    const rise=(W,D,H,R,C,walls=true)=>{
      if(walls)rect(u,v,W,D,t,H,R,C,seed,.537,1.109)
      else b.band(x+u,y+t,z+v,oval(W*.5,D*.5,8,Math.PI/8),H,C,R,seed,1.093,2.91,1)
      t+=H
    }
    const shank=h-y-t
    rise(w,d,shank,role,c)
    for(const a of [-1,1])for(const e of [-1,1]) {
      rect(u+a*(w*.5-.312),v+e*(d*.5-.283),.48,.46,height+.571,shank+.33,10,slate,11,.09)
      rect(u+a*(w*.5-.31),v+e*(d*.5-.282),.27,.29,h-y+.31,1.48,10,granite,11,.062)
    }
    rise(w+.19,d+.19,.367,10,granite)
    rise(w-.14,d-.14,.718,9,tint(c,1.57))
    rise(w-.509,d-.505,3.278,3,c)
    rise(w-.255,d-.254,.382,10,slate)
    rise(w*.708,d*.761,2.577,4,graphite,false)
    rise(w*.724,d*.782,.439,10,granite,false)
    b.band(x+u,t+y,z+v,oval(w*.34,d*.367,8,Math.PI/8),spire,0x14182f,10,seed,1,1,.146)
    const h0=t+y+spire
    b.band(x+u,h0,z+v,rectangle(.403,.403),.514,bronze,10)
    b.band(x+u,h0+.514,z+v,rectangle(.159,.159),3.064,BLACK,10,8,1,1,.218)
  }
  spire(5.559,10.606,8.279,4.514,113.461,office,1,4.216,76.467)
  spire(-7.215,7.586,6.212,4.211,100.613,graphite,0,2.973,14.275)
  spire(3.218,-10.329,6.661,4.309,101.188,office,1,4.003,45.17)
  // The darker water towers on the near corners provide parallax against
  // the longer vertical lines across the street.
  for(const [v,w,d,h,seed] of [[-11.177,6.772,3.197,100.213,76.581],[6.723,5.27,3.11,99.54,52.112]]) {
    const t=height+.572
    rect(8.081,v,w,d,t,h-y-t,3,graphite,seed,.559,1.941)
    rect(8.081,v,w+.17,d+.17,h-y,.344,10,granite,1,.556)
    rect(8.081,v,w-.91,d-.74,h-y+.344,1.293,10,slate,1,.32)
  }
}

// A stepped corner tower over a cantilevered cornice. The narrow triangular
// return faces the bay while the long side looks over the cross-town avenue.
// All projections start above the shops, leaving their pavement open.
export function avenuePalace(ctx,b,x,z,y) {
  const band=(a,h,w,d,H,role,c,seed=35.433,cut=.482,pitch=1.85)=>{
    const [X,Z]=a
    b.band(X,h,Z,rectangle(w,d,cut),H,c,role,seed,pitch,3.42)
    ctx.nav.tower(X,h,Z,w,H,d,cut)
  }
  band([x,z],y,25.78,25.79,46-y,2,BLUE,41.6,1.317)
  band([x,z],46,26.19,26.22,.77,10,granite,1,1.26)
  band([x+1,z-1],46.77,21.48,21.52,13.263,4,graphite,21.84,1.821)
  band([x+1,z-1],60.033,21.901,21.946,.65,10,granite,1,1.82)
  band([x+1,z-1],60.683,19.04,19.07,3.972,9,office,28.52,1.6)
  const steps=[
    [[-92,-9.91],46.77,18.842,6.317,5.828],
    [[-91.84,-10.873],52.598,20.827,7.044,4.331],
    [[-91.11,-11.542],56.929,22.781,8.191,2.86],
    [[-90.81,-11.889],59.789,24.161,9.341,2.882]
  ]
  for(const [a,h,w,d,H] of steps) {
    band(a,h,w,d,H-.312,6,office,46.584,1.15)
    band(a,h+H-.312,w+.31,d+.31,.312,10,slate,1,1.16)
  }
  // Rolled copper caps, shadowed corner chamfers and long unbroken pilasters.
  for(const [a,w,d,base,h,c,form,seed] of [
    [[-95.477,-15.46],11.417,5.368,62.671,121.744,graphite,4,63.151],
    [[-89.715,-14.026],10.661,5.72,62.671,126.107,office,1,52.375],
    [[-82.391,-12.492],9.417,6.21,62.671,121.783,graphite,4,17.728],
    [[-80.936,-9.398],6.117,3.266,62.671,113.569,office,0,29.351],
  ]) {
    band(a,base,w,d,h-base,form,c,seed,.713,1.476)
    const [u,v]=a
    for(const s of [-1,1]) {
      const p=[u+w*.5-.377,v+s*(d*.5-.371)]
      band(p,base,.714,.625,h-base+1.551,10,slate,1,.114)
      band(p,h+1.551,.739,.676,.233,10,granite,1,.109)
      band(p,h+1.784,.366,.382,3.12,10,slate,1,.067)
    }
    band(a,h,w+.46,d+.46,.469,10,granite)
    band(a,h+.469,w-.157,d-.155,2.637,3,c,seed)
    band(a,h+3.106,w-.273,d-.278,.317,10,bronze)
    band(a,h+3.423,w-.971,d-.864,3.824,4,c,seed)
    band(a,h+7.247,w-.817,d-.771,.513,10,slate)
    b.band(u,h+7.76,v,rectangle(w-1.18,d-1.167,.469),3.344,graphite,10,1,1,1,.622)
    b.band(u,h+11.104,v,rectangle(.267,.267),2.713,BLACK,10,1,1,1,.211)
  }
  // Slim return above the cornice, carried out over the avenue on ribs.
  for(let i=0;i<5;i++) {
    const w=.54+i*.93
    band([-79.31+.5*w,-8.147],65.3+i*1.063,w,4.21,1.063,10,slate,1,.184)
  }
  band([-76.943,-8.147],70.615,4.873,4.22,42.91,0,office,42.7,.394,1.627)
  band([-76.943,-8.147],113.525,5.19,4.377,.536,10,granite)
  band([-76.943,-8.147],114.061,4.711,4.102,4.671,3,graphite,32.028,.391,1.425)
  band([-76.943,-8.147],118.732,4.799,4.223,.453,10,slate)
  b.band(-76.943,119.185,-8.147,rectangle(4.621,4.109,.331),2.314,BLUE,10,1,1,1,.476)
}
