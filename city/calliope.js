import { rectangle, oval, sin, cos, tint } from './draft.js'

// Calliope, the city's great instrument. Four banks of organ pipes rise
// past the setbacks into an open belfry, suspending one faceted lantern.
// All courses stay in the ordinary northern borough stone batch.
export function calliope(ctx,b){
  const ink=0x070d1f,basalt=0x11162b,slate=0x202747,pier=0x353458
  const bronze=0x745035,gilt=0xfda855,ember=0xe36232,ivory=0xffd890
  const honey=tint(0xffb356,2.27),amber=tint(0xff843c,1.87)
  const sides=[-1,1],yaw=-.121,c=cos(yaw),s=sin(yaw)
  let seed=127.38
  const turn=(x,z)=>[c*x+s*z,c*z-s*x]
  function band(x,z,y,w,d,h,role,col,cut=.076,pitch=2.07,step=3.721,taper=1){
    const [u,v]=turn(x,z)
    const shape=cut<0?oval(w*.5,d*.5,-cut,Math.PI/-cut):rectangle(w,d,cut*Math.min(w,d))
    b.band(79+u,y,-304+v,shape.map(([x,z])=>turn(x,z)),h,col,role,seed+=.618,pitch,step,taper)
  }
  function course(y,w,h,role,col,cut=.088,pitch=2.127,step=3.671,taper=1){
    band(0,0,y,w,w*.944,h,role,col,cut,pitch,step,taper)
  }
  // Rake the four shafts inwards. The openings between them are real
  // gaps, so the violet ridgeline is visible through the lantern room.
  function brace(x,z,profile,role,col){
    let prev
    for(const [y,dx,dz,w,d]of profile){
      const [u,v]=turn(x*dx,z*dz)
      const corners=rectangle(w,d).map(([a,f])=>{
        const [p,q]=turn(a,f)
        return [79+u+p,y,-304+v+q]
      })
      if(prev){
        const {corners:low,y:bottom,x:a,z:f,w:width,d:depth}=prev
        const h=y-bottom
        ctx.nav.air(79+(u+a)*.5,bottom,-304+(v+f)*.5,Math.abs(a-u)+Math.max(width,w)*1.132,h,Math.abs(f-v)+Math.max(depth,d)*1.132)
        for(let i=0;i<4;i++){
          const j=(i+1)%4
          const start=b.positions.length/3
          const color=tint(col,[.59,.76,1,.82][i]),pattern=seed+=.114
          const edge=(p,r,t)=>b.vertex(...p,r,t,color,1,1,role,pattern)
          edge(low[i],0,0);edge(corners[i],0,1);edge(corners[j],1,1);edge(low[j],1,0)
          b.index.push(start,start+1,start+2,start,start+2,start+3)
        }
      }
      prev={corners,y,x:u,z:v,w,d}
    }
  }

  // Offices, rehearsal studios and a double-height public gallery.
  course(0,37.671,58.606,46,basalt,.134)
  course(58.591,37.993,1.411,21,slate,.127)
  course(59.978,36.513,10.231,48,ink,.143,1.783,5.114)
  course(70.181,36.718,.966,21,pier,.146)
  course(71.079,33.738,49.589,47,basalt,.089,2.114,3.811)
  course(120.609,34.164,1.143,21,pier,.087)
  course(121.712,31.019,13.288,48,ink,.086,2.1,6.644)
  course(134.944,31.437,.811,21,slate,.084)
  course(135.723,27.932,38.679,46,slate,.118,1.983,3.847)
  course(174.398,28.337,.914,21,bronze,.119)
  course(175.295,27.704,7.006,49,ink,.123,1.817,6.994)
  course(182.273,28.114,.667,21,bronze,.123)
  course(182.896,25.981,1.213,10,ink,.108)
  course(184.064,24.991,1.774,21,pier,.137)
  course(185.813,21.831,36.431,47,basalt,.149,1.844,3.629)
  course(222.179,21.482,2.16,21,slate,.139)
  course(224.292,19.831,8.648,49,ink,.137,1.715,4.317)
  course(232.902,20.727,1.018,21,bronze,.139)
  course(233.871,20.102,7.066,50,ink,.157,1.449,8)
  course(240.886,20.806,1.031,11,ember,.156)
  course(241.878,21.977,2.964,21,pier,.159,1.062,2.954,.781)

  for(const a of sides)for(const k of sides){
    // The side turrets break the straight bands into a rhythm of thirds.
    for(const [x,z,y,w,d,h,role] of [[14.63,12.671,0,7.229,7.38,96.381,46],
      [13.771,11.613,95.371,6.118,6.413,27.029,47],
      [11.636,10.769,122.331,5.731,5.363,35.314,46],
      [9.669,9.182,157.616,5.076,4.818,41.173,48],
      [9.619,9.157,198.717,4.839,4.621,6.182,50]]){
      band(a*x,k*z,y,w,d,h,role,ink,.128,1.661,role===48?6.878:role===50?7:3.611)
      band(a*x,k*z,y+h-.23,w+.206,d+.249,.549,21,slate,.148)
    }
    band(a*9.619,k*9.157,205.086,4.861,4.713,6.885,26,slate,.16,1.441,6.884,.221)

    // Three unequal pipe mouths cap each of the stepped turrets.
    for(let j=0;j<3;j++){
      const x=a*(11.698-j*1.419),z=k*(7.074+j*1.181),y=186.949+j*3.91
      const h=17.491+6.931*j
      band(x,z,y,1.473,1.559,h,21,pier,.181,1.219,h)
      band(x,z,y+h-.056,1.549,1.61,2.541,50,ink,.194,1.341,2.671)
      band(x,z,y+h+2.45,1.63,1.689,2.876,26,slate,.184,1.96,3,.154)
    }
    const main=[[224.169,7.33,6.941,5.083,5.113],[239.89,8.393,7.937,5.173,4.57],
      [248.424,10.633,9.952,3.737,3.673],[255.888,11.317,10.591,2.944,3.004],
      [266.926,10.316,9.192,2.761,2.69],[274.021,7.044,6.488,3.474,3.012],
      [278.483,3.211,2.942,4.124,3.782]]
    brace(a,k,main,21,pier)
    // Gilt strips on the outer arris and on the two inward faces read
    // as a single contour from the streets below the balloon route.
    brace(a,k,main.map(([y,x,z,w,d])=>[y,x+w*.246,z+d*.512,.712,.413]),11,honey)
    brace(a,k,main.map(([y,x,z,w,d])=>[y,x+w*.509,z+d*.174,.39,.768]),11,amber)
    const arch=main.slice(1)
    brace(a,k,arch.map(([y,x,z,w,d])=>[y,x-w*.244,z-d*.509,.79,.467]),11,honey)
    brace(a,k,arch.map(([y,x,z,w,d])=>[y,x-w*.512,z-d*.246,.392,.751]),11,gilt)
    band(a*11.317,k*10.591,255.14,3.21,3.311,1.41,21,bronze,.164)
    band(a*11.317,k*10.591,255.608,3.371,3.402,.415,11,honey,.169)
    band(a*7.044,k*6.488,273.547,3.613,3.284,1.007,21,bronze,.118)
    band(a*7.044,k*6.488,274.52,2.146,2.129,8.326,50,slate,.145,1.063,8.534,.09)
  }
  for(const sign of sides){
    for(let j=-1;j<=1;j++){
      const u=6.134*j
      band(u,sign*15.927,74.819,.641,.464,45.688,21,pier,.112)
      band(u,sign*13.219,136.779,.714,.606,36.792,21,pier,.126)
      band(u*.626,sign*10.284,186.317,.578,.571,35.472,21,pier,.118)
      band(sign*16.849,u,74.677,.552,.626,45.792,21,pier,.134)
      band(sign*14.051,u,136.447,.578,.727,37.124,21,pier,.141)
    }
    band(0,sign*18.921,2.117,8.918,1.886,57.899,48,ink,.053,2.221,6.413)
    band(0,sign*18.921,59.981,8.964,1.992,3.276,26,slate,.061,1.417,3.541,.823)
  }
  // The bell hangs by a slender brass rod inside the skyline.
  course(244.812,10.091,.813,21,bronze,-12,1.621)
  course(245.582,6.182,.81,11,gilt,-12,1.311)
  course(246.356,3.211,1.954,21,slate,-12,1.741,2.241,.341)
  course(250.693,.328,8.274,50,ember,-10,1.233,9,25.526)
  course(258.887,8.513,1.438,21,bronze,-10,1.481)
  course(259.209,8.671,.673,11,honey,-10,1.481)
  course(260.263,8.267,6.271,50,bronze,-10,2.411,7,.228)
  course(266.454,2.005,.77,11,amber,-8,1.323)
  course(267.189,1.324,7.672,11,gilt,-8,1.323)
  course(273.739,1.68,.754,21,bronze,-10,1.527)
  course(274.391,1.68,2.437,50,bronze,-12,1.131,3,5.719)
  course(276.794,9.959,1.273,21,slate,-12,1.783)
  course(278.01,11.194,.937,11,gilt,-12,1.618)
  course(278.915,11.029,5.472,50,ink,-12,1.356,6,.761)
  course(284.317,8.94,.917,21,bronze,-12,1.361)
  course(285.171,7.482,4.561,26,slate,-12,1.427,5,.421)
  course(289.666,3.141,2.611,11,ivory,-10,1.074)
  course(292.224,2.667,3.13,21,bronze,-10,1.012,4,.327)
  course(295.289,.884,7.61,11,honey,-8,.917,8,.177)
}
