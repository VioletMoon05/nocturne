// Rivergate and South Wharf lithographs. The insignia, portlights and
// coloured glass follow the castings on the buildings themselves.
const ink='#0b1326',navy='#121e37',tide='#164450',marine='#247883',sea='#80ccbe'
const gold='#e6a757',copper='#b75939',red='#cf3341',wine='#78243e',pearl='#ffeac2'
const tau=2*Math.PI

function blocks(g){
  const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const cut=(c,p,w=0)=>{
    const shape=new Path2D(p)
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(shape)}
    else{g.fillStyle=c;g.fill(shape)}
  }
  const line=(c,w,x,y,u,v)=>cut(c,'M'+x+' '+y+'L'+u+' '+v,w)
  const oval=(c,x,y,r,h=r,w=0)=>{
    g.beginPath()
    g.ellipse(x,y,r,h,0,0,tau)
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  const local=(x,y,s,h,r,draw)=>{
    g.save();g.translate(x,y);g.scale(s,h);g.rotate(r);draw();g.restore()
  }
  const wash=(a,b,y=0,h=515)=>{
    const dye=g.createLinearGradient(0,y,0,y+h)
    dye.addColorStop(0,a);dye.addColorStop(1,b)
    return dye
  }
  const compass=(x,y,r)=>local(x,y,r,r,0,()=>{
    oval(ink,0,0,1)
    oval(gold,0,0,.98,.98,.058)
    for(let i=0;i<8;i++){
      const s=i%2?.762:1
      local(0,0,s,s,i*tau/8,()=>{
        cut(pearl,'M0 0L-.16 -.16L0 -.89Z')
        cut(gold,'M0 0L.16 -.16L0 -.89Z')
      })
    }
  })
  const star=(x,y,r,c=pearl)=>local(x,y,r*.61,r,0,()=>{
    cut(c,'M0 -1 Q.07 -.06 1 0 Q.08 .064 0 1 Q-.07 .06 -1 0 Q-.08 -.064 0 -1')
  })
  const gilt=wash(pearl,gold,60,326)
  return {box,cut,line,oval,local,wash,compass,star,gilt}
}

function northStar({box,cut,line,oval,local,wash,compass,star,gilt}){
  // From water level, the prow cuts the plate across both diagonals.
  box(wash(tide,sea,17,366),0,0,490,515)
  for(let j=0;j<7;j++)local(162,262,1,1,j*.302-1.217,()=>cut('#efedbe24','M0 0L-37 -417H29Z'))
  oval(wash(pearl,gold,45,244),155,189,124)
  for(const r of [133,139])oval(pearl,155,189,r,r,r===139?1:2.6)
  cut('#1530487d','M235 118Q313 89 389 92L490 72V207Q403 178 310 147Z')
  cut(ink,'M50 131Q67 124 79 142Q87 120 111 121Q87 127 81 150Q66 135 50 131Z')
  cut(ink,'M122 167Q136 165 146 176Q155 163 172 163Q154 169 147 182Z')
  function stack(x,y,s){
    local(x,y,s,s,-.152,()=>{
      box(wash(red,wine,4,127),-37,0,74,127)
      box(copper,-35,18,10,107)
      box(ink,-37,-1,74,26)
      oval(ink,0,-1,37,5)
      box(gilt,-37,31,74,4)
      box(gold,-37,39,74,2)
      compass(-4,52,19)
    })
  }
  stack(461,214,.56)
  stack(387,173,.77)
  stack(284,122,1.054)
  line(ink,4.6,187,62,201,261)
  line(ink,3,165,108,224,108)
  line(ink,1.62,188,85,45,229)
  cut(ink,'M188 85Q314 209 506 214',1.6)
  for(let j=1;j<27;j++){
    const f=j/27
    oval(pearl,188+252*f+66*f*f,85+248*f-119*f*f,1.97)
  }
  cut(red,'M188 61L258 82L190 90Z')
  line(ink,1.4,188,61,190,90)
  // Wheelhouse terraces, then the long succession of salon lights.
  cut(ink,'M134 221L135 192L254 187L373 232L375 250L427 267L510 277V359L136 312Z')
  cut(gilt,'M132 196L253 191L372 234L252 216L133 214Z')
  cut(gilt,'M112 225L246 221L484 278L239 254L104 251Z')
  for(let j=0;j<6;j++)box(ink,143+j*17,194-j*.5,12,13)
  for(let j=0;j<15;j++)line(ink,4.1,243+13*j,220+3.1*j,242+13*j,248+1.67*j)
  cut(ink,'M39 222L151 218Q308 237 490 289V409L153 473Z')
  cut(wash(marine,navy,235,191),'M39 222L151 218L159 470Z')
  cut(gilt,'M39 222L151 218Q308 237 490 289V295Q309 248 151 231L44 234Z')
  cut(wine,'M103 360L156 349L490 381V412L150 476Z')
  cut(red,'M103 360L156 349L159 461Z')
  cut(gold,'M94 338L155 328L490 367V370L155 334L96 342Z')
  for(let j=0;j<15;j++){
    const a=1-j/26,x=183+28*j-.55*j*j
    for(let k=0;k<2;k++)oval((k+j*3)%5===3?copper:pearl,x,266+j*3.55+27*k*a,5.71*a,6.19*a)
  }
  for(let j=0;j<3;j++)oval(ink,80+j*21,255-j*1.48,5.2,7.1)
  for(const s of [-1,1])local(158,279,s,1,0,()=>{
    cut(gold,'M0 15L52 -7L5 0ZM0 23L48 1L5 9Z')
  })
  compass(158,283,23)
  // Two curling bow waves and a long jade slipstream.
  cut(marine,'M0 348L70 381L148 435L304 395L490 377V515H0Z')
  cut(pearl,'M0 321Q64 331 101 398Q63 355 33 364Q111 377 147 431Q207 388 287 374Q261 387 245 399Q322 367 408 372Q307 379 243 419Q381 383 490 391L180 481L0 407Z')
  cut(sea,'M0 348Q106 391 148 449Q244 397 351 388L209 443Q377 393 490 402V515H0Z')
  cut(tide,'M0 383L151 468L332 423L256 452L490 412V515H0Z')
  cut(ink,'M0 427L142 494L490 445V515H0Z')
  cut(sea,'M325 474L490 452V463ZM14 453L108 490L0 461Z')
  star(187,62,26)
  star(178,268,13)
  star(396,107,18)
}

function southPoint({box,cut,line,oval,local,wash,star,gilt}){
  box(wash(ink,marine,0,345),0,0,490,515)
  oval(wash(pearl,sea,52,305),275,209,148)
  for(const r of [158,164])oval(sea,275,209,r,r,r===158?3:1)
  // A half-tone silhouette below the cable, with a night launch at anchor.
  for(let j=0;j<22;j++){
    const h=58+43*Math.cos(j*6.86)+j%5*14
    const x=j*23
    box(tide,x,375-h,20,39+h)
    box(tide,x+4,365-h,12,13)
    for(let k=0;k<h/22;k++)box(marine,x+5,382-h+k*17,7,7)
  }
  box(wash(marine,ink,377,138),0,378,490,137)
  for(let j=0;j<31;j++){
    const y=381+3.7*j
    const w=110+58*Math.cos(j*31.02)-j*1.98
    box(j%5===1?pearl:sea,291-w*.5+19*Math.cos(25.7*j),y,w,j%3+1)
  }
  cut('#fff3c448','M112 81L450 0H490V37ZM366 183L24 84L61 15Z')
  function pylons(x,y,s){
    local(x,y,s,s,0,()=>{
      cut(ink,'M-49 363L-43 315L-32 273L-26 30L-17 22L0 -36L15 21L26 30L33 271L43 316L48 363Z')
      cut(wine,'M11 44L21 40L27 253L14 262Z')
      cut(copper,'M-21 38L-14 36L-18 275L-26 275Z')
      for(const side of [-1,1])local(0,0,side,1,0,()=>{
        cut(gold,'M8 44L12 42L14 231L10 236Z')
        cut(gilt,'M15 52L17 49L21 218L18 222Z')
      })
      cut(gilt,'M0 45L5 84L0 121L-5 84ZM0 178L5 199L0 222L-5 199Z')
      cut(copper,'M-13 -8L0 -42L15 -8Z')
      oval(red,0,-42,4)
      box(pearl,-13,-6,26,25)
      for(const i of [-1,1])box(ink,i*6,-6,2,26)
      box(gold,-24,24,48,4)
      box(gilt,-24,33,48,2)
      oval(ink,0,146,28)
      oval(sea,0,146,24,24,3)
      for(let j=0;j<12;j++)local(0,146,1,1,tau*j/12,()=>cut(marine,'M-3 -20L0 -7L3 -20Z'))
      cut(pearl,'M0 128L7 146L0 164L-7 146Z')
      box(gold,-39,261,78,5)
      box(copper,-42,271,84,3)
      box(ink,-48,296,96,50)
      star(2,3,23)
    })
  }
  const spanY=x=>246+x*.168
  function cable(a,b,y,v,sag,steps){
    const drop=(x,f)=>y*(1-f)+v*f+4*sag*f*(1-f)
    for(let j=0;j<=steps;j++){
      const f=j/steps,x=a+(b-a)*f,k=drop(x,f)
      line(ink,2.4,x,k,x,spanY(x)+2)
      if(j)line(ink,6.2,x-(b-a)/steps,drop(x,(j-1)/steps),x,k)
    }
    for(let j=0;j<=steps*2;j++){
      const f=j/(steps*2),x=a+(b-a)*f
      oval(pearl,x,drop(x,f),2.52)
    }
  }
  cable(-31,101,183,101,17,6)
  cable(101,376,101,181,78,13)
  cable(376,528,181,239,21,8)
  // The leeward tower stands behind the through train.
  pylons(376,162,.674)
  cut(ink,'M0 245L490 327V362L0 294Z')
  for(let j=0;j<13;j++){
    const x=j*39,y=spanY(x)
    cut(tide,'M'+x+' '+(y+9)+'l32 5l-17 19Z')
  }
  line(gold,3.5,0,246,490,328)
  line(gold,1.81,0,289,490,357)
  local(266,258,.94,.94,.166,()=>{
    box(ink,-165,-23,264,56)
    cut(red,'M-161 -19H73Q111 -17 119 16L96 27H-161Z')
    cut(ink,'M-162 -11H76Q94 -10 103 6H-162Z')
    for(let j=-9;j<5;j++)box(pearl,j*17,-8,12,11)
    box(gold,-166,10,271,3)
    cut(ink,'M-175 18H98L116 14L123 27H-175Z')
    oval(pearl,111,10,6)
    cut('#fff3c481','M111 10L301 -78V16Z')
    star(111,10,19)
  })
  pylons(101,77,1)
  cut(ink,'M0 417L136 409L221 424L84 469L0 455ZM432 375H490V496L447 442Z')
  cut(ink,'M204 396L321 392L371 383L334 418H226Z')
  cut(ink,'M224 396L238 376H308L327 392Z')
  box(pearl,241,382,64,7)
  for(let i=0;i<4;i++)box(ink,252+i*15,382,3,7)
  line(ink,3,277,350,277,378)
  star(277,351,9)
  star(224,73,15)
  star(440,87,18)
  for(let i=0;i<7;i++)box(i%2?marine:ink,189+i*31,445+Math.sin(i*2)*15,46,3)
}

function ironworks({box,cut,line,oval,local,wash,star,gilt}){
  box(wash(wine,red,0,446),0,0,490,515)
  oval(wash(gold,copper,50,370),245,219,193)
  for(let i=0;i<30;i++)local(245,219,1,1,i*tau/30,()=>cut('#eb7b405c','M0 0L-14 -390H12Z'))
  for(const r of [172,181,194])oval(pearl,245,219,r,r,r===181?4:1.4)
  // The clockwork owl above the furnace. Spread the flight feathers
  // out like the brass leaves of the two shutters at the boiler corner.
  function cog(x,y,r){
    local(x,y,r,r,0,()=>{
      for(let i=0;i<28;i++)local(0,0,1,1,i*tau/28,()=>box(ink,-.055,-1,.11,.164))
      oval(ink,0,0,.821,.821,.179)
      oval(copper,0,0,.883,.883,.02)
      for(let i=0;i<6;i++)local(0,0,1,1,i*tau/6,()=>box(ink,-.053,-.826,.106,.835))
      oval(ink,0,0,.244)
      oval(copper,0,0,.175)
      oval(ink,0,0,.102)
    })
  }
  for(const side of [-1,1])local(245,0,side,1,0,()=>{
    cog(182,329,134)
    cut(ink,'M0 105L52 79L66 148L131 111L256 47V195L189 221L143 244L73 271L0 327Z')
    cut(navy,'M41 237L112 149L249 79L249 168L151 226L82 256L32 291Z')
    for(let j=0;j<7;j++)local(61+j*22,189-j*12,1-j*.033,1,0,()=>{
      cut(gilt,'M0 15L22 -5L89 -43L42 -3L-9 39Z')
      cut(copper,'M-11 53L52 2L36 31L-5 59Z')
    })
    cut(ink,'M0 82L29 101L92 65L70 144L93 197L61 243L0 304Z')
    cut(gold,'M-2 112L25 128L82 82L62 132L5 153Z')
    cut(copper,'M0 121L20 134L54 113L34 141L0 152Z')
    cut(gilt,'M69 163L77 196L55 226L5 264L15 230Z')
    oval(ink,37,166,39)
    for(const r of [31,35])oval(gold,37,166,r,r,2)
    oval(gilt,37,166,26)
    oval(ink,31,170,14)
    oval(pearl,32,165,4)
    for(let i=0;i<5;i++)local(0,232+11*i,1-.102*i,1,0,()=>cut(i%2?copper:gold,'M0 3L51 -22L38 -10L0 12Z'))
    cut(ink,'M0 168L22 193L0 234Z')
    cut(gilt,'M0 180L9 196L0 221Z')
    cut(sea,'M0 270L9 287L0 306Z')
  })
  cut(ink,'M0 466L134 409L164 425L261 426L384 451L490 417V515H0Z')
  oval(ink,208,445,132,23)
  oval(gold,208,444,118,16)
  oval(pearl,208,440,96,8)
  local(316,347,1,1,.612,()=>{
    cut(ink,'M-96 -42H66L48 56H-54L-72 -19Z')
    cut(wine,'M-69 -34H54L40 42H-40Z')
    box(gold,-60,-30,111,6)
    box(copper,-53,29,93,8)
    for(const x of [-34,15])box(ink,x,-33,11,72)
    oval(ink,-3,-3,24)
    oval(copper,-3,-3,17)
    oval(gilt,-3,-3,10)
  })
  // White-hot stream against the shadowed side of the pot.
  cut(gold,'M291 275Q271 271 256 266L246 253Q224 250 209 276Q183 327 165 438L195 448Q207 327 232 280Q250 258 291 275Z')
  cut(pearl,'M248 257Q193 253 172 443L187 439Q209 277 248 257Z')
  for(let j=0;j<30;j++){
    const x=188+93*Math.sin(j*11.3),y=426-((j*j*3.17)%113)
    line(j%3?gold:pearl,2.17,x,y,x*.813+35,y*.827+77)
  }
  star(91,74,15)
  star(188,404,30)
  star(422,58,19)
  for(let j=0;j<5;j++)box(j%2?copper:gold,90+j*15,473+j*6,235-j*30,2.4)
}

function clipper({box,cut,line,oval,local,wash,star,gilt}){
  box(wash(navy,marine,0,304),0,0,490,515)
  for(let i=0;i<32;i++)local(177,193,1,1,i*tau/32,()=>cut('#6fcbc22e','M0 0L-14 -490H10Z'))
  for(const r of [146,153,166])oval(r===166?sea:gold,177,193,r,r,r===153?3:1.4)
  oval(wash('#ff9450',wine,57,258),177,193,137)
  for(let i=-7;i<=7;i++){
    const y=193+i*17.3,w=Math.sqrt(137*137-(i*17.3)**2)
    line(i%2?'#ff9661':'#ec5c3e',2.3,177-w,y,177+w,y)
  }
  cut(ink,'M0 336L91 306Q141 299 207 325Q343 368 490 302V515H0Z')
  // The upper sails are carried out on a slight rake. Alternating dark
  // reefs and full-bellied ivory cloth pick up the leaded glass high
  // above the street. The halyards stay behind the sails.
  local(248,317,1,1,-.138,()=>{
    for(const [x,h] of [[-107,175],[-14,241],[85,184]]){
      line(ink,2.3,x+22,-h,-182,-3)
      line(ink,2,x+22,-h,211,-31)
      line(gold,1.2,x+21,-h,207,-32)
    }
    function mast(x,h,n){
      local(x,0,1,1,.091,()=>{
        line(ink,6,0,14,0,-h-17)
        for(const x of [-57,52])line(ink,1.5,x,7,0,-h)
        local(0,-h,1,1,0,()=>{
          cut(wine,'M0 -14L-87 -11L0 1Z')
          cut(red,'M0 -15L-47 -11L-69 -11L0 -3Z')
          oval(gold,0,-15,4.3)
        })
        for(let k=0;k<n;k++){
          const step=(h-18)/n,w=.693+.119*k
          local(0,-h+11+step*k,w,step/57,0,()=>{
            const sail='M-43 0Q-31 27 -58 52Q-2 44 46 55Q66 33 49 0Q-9 6 -43 0Z'
            cut(ink,sail,6);cut(gilt,sail)
            cut('#fff3c2','M-43 0Q-31 27 -58 52L-26 49Q-1 20 -19 2Z')
            cut('#ebac59','M22 5Q41 28 20 51L43 55Q67 34 48 1Z')
            cut(copper,'M43 1Q60 29 31 53L46 55Q66 33 49 0Z')
            for(const a of [-22,-2,17])local(a,0,1,1,0,()=>cut('#8d4d39b5','M0 3Q16 28 -7 49',1.2))
            line(ink,3,-54,-1,57,-1)
          })
        }
      })
    }
    mast(-107,175,3);mast(85,184,3);mast(-14,241,4)
    cut(gilt,'M130 -150L210 -31L144 -24Q165 -55 130 -150Z')
    cut(copper,'M147 -117L206 -32L182 -31Z')
    line(ink,4.1,125,-15,221,-34)
    cut(ink,'M-195 -15Q-15 14 184 -28L155 2L138 42Q25 91 -160 43Z')
    cut(copper,'M-185 10Q-36 53 153 9L137 45L-140 64L-164 47Z')
    cut(wine,'M-172 29Q-20 57 145 28L136 54L-160 64Z')
    cut(gold,'M-193 -15Q-15 14 184 -28L171 -19Q-5 18 -188 -7Z')
    for(let j=-8;j<=8;j++)oval(pearl,j*19,16-j*.77-j*j*.38,2.8)
  })
  // The two opposing rollers make a diagonal continuation of the prow.
  cut(marine,'M0 348Q94 313 163 383Q223 414 317 368Q418 313 490 363V515H0Z')
  cut(pearl,'M0 358Q93 316 181 395Q58 333 0 385ZM232 391Q321 374 368 311Q414 263 465 302Q433 286 404 311Q437 296 458 316Q409 313 366 369L416 346Q373 394 277 407Z')
  cut(sea,'M0 382Q81 319 162 391Q256 463 359 383Q415 341 490 357V515H0Z')
  for(let i=0;i<5;i++)local(0,19*i,1,1,0,()=>{
    cut(i%2?tide:marine,'M0 395Q69 342 158 403Q242 468 375 391Q436 350 503 371V524H0Z')
    cut(i%2?marine:sea,'M0 407Q78 354 173 422Q247 470 368 412Q432 364 491 389',3)
  })
  for(const [x,y,h] of [[188,65,21],[397,57,17],[55,291,14],[424,297,29],[242,431,11]])star(x,y,h)
}

function freighter({box,cut,line,oval,local,wash,star,gilt}){
  box(wash('#612336',red,0,413),0,0,490,515)
  for(let j=0;j<27;j++)local(239,245,1,1,j*tau/27,()=>cut('#ff916c3c','M0 0L-19 -470H19Z'))
  oval(wash(tide,marine,57,338),239,245,184)
  for(const r of [184,190,195])oval(gold,239,245,r,r,r===190?4:1.52)
  for(let j=0;j<48;j++)local(239,245,1,1,j*tau/48,()=>box(j%3?gold:pearl,-1,-188,2,j%3?6:10))
  // The crane runs off the top of the print. Its booms converge on a
  // single lifting block directly above the four polished foils.
  for(const s of [-1,1])local(245,0,s,1,0,()=>{
    cut(ink,'M0 0H245V515H206L218 151L123 61L0 53Z')
    cut(wine,'M232 130L153 65H233Z')
    line(gold,3.1,139,62,232,136)
    for(let j=0;j<5;j++){
      const x=j*42
      cut(copper,'M'+x+' 10l19 24l18 -24Z')
      box(gold,x,42,45,3)
    }
    line(gold,3.2,234,66,229,419)
    for(let j=0;j<5;j++)box(copper,212,141+j*59,21,6)
  })
  for(const s of [-1,1]){
    line(ink,8,239+s*44,32,239+s*23,95)
    line(gold,2.4,239+s*44,32,239+s*23,95)
    line(ink,11,239+s*19,113,239+s*39,244)
    line(copper,3.2,239+s*19,111,239+s*39,242)
  }
  oval(ink,239,101,35)
  oval(copper,239,101,27)
  oval(ink,239,101,19)
  oval(gilt,239,101,11)
  for(let i=0;i<4;i++)local(239,245,1,1,tau*i/4+.024,()=>{
    const blade='M-24 -25Q-54 -128 55 -158C127 -178 167 -93 108 -78Q44 -64 32 -11Z'
    cut(ink,blade,9)
    cut(gilt,blade)
    cut(copper,'M-24 -25Q-18 -99 65 -123Q102 -134 126 -119Q136 -88 108 -78Q44 -64 32 -11Z')
    cut('#964039','M-20 -25Q22 -105 123 -100Q43 -91 27 -9Z')
    cut(pearl,'M-22 -57Q-25 -143 73 -158Q9 -122 -22 -57Z')
    for(let j=0;j<6;j++)local(0,0,1,1,-.074*j,()=>{
      cut('#ffefa788','M-3 -58 Q51 -108 99 -111',1.93)
    })
  })
  for(const [r,c] of [[54,ink],[48,copper],[36,gold],[29,ink],[20,gilt],[14,copper]])oval(c,239,245,r)
  for(let i=0;i<10;i++)local(239,245,1,1,tau*i/10,()=>oval(pearl,0,-42,2.79))
  cut(ink,'M0 427L140 387L165 431L251 443L365 417L490 381V515H0Z')
  cut(tide,'M0 448L129 401L148 441L273 487L0 509Z')
  cut(gold,'M0 417L139 386L134 397L0 432Z')
  cut(ink,'M0 403L121 377L140 388L0 421Z')
  for(let i=0;i<8;i++)oval(pearl,16*i+4,411-3.67*i,2.38)
  cut(copper,'M0 449L116 414L0 457ZM309 451L490 396V410Z')
  cut(marine,'M0 498L198 465L241 473L366 455L490 432V515H0Z')
  for(let j=0;j<19;j++)box(j%3?sea:gilt,(j*99.68)%470,475+Math.sin(j*6.98)*17,10+j*1.6,2)
  for(const [x,y,h] of [[161,174,16],[270,227,22],[382,322,19],[347,77,11],[99,342,12]])star(x,y,h)
}

function helmsman({box,cut,line,oval,local,wash,star,gilt}){
  box(wash(marine,ink,0,469),0,0,490,515)
  for(let j=0;j<9;j++)local(399,-104,1,1,.18*j+.04,()=>cut('#8be6cd34','M0 0L-60 790H58Z'))
  for(let j=0;j<24;j++){
    const x=31+(j*142.3)%425,y=21+(j*j*33.77)%314,r=5+(j*17.33)%15
    oval(sea,x,y,r,r,1.7)
    oval(pearl,x-.37*r,y-.54*r,1.73)
  }
  for(const [x,y,s] of [[62,214,.58],[339,63,.71],[384,105,.47]])local(x,y,s,s,.136,()=>{
    cut(tide,'M-82 0L-43 -3Q-17 -17 14 -31L4 -17Q30 -17 48 -5L73 -26L70 -2L81 22L48 2Q20 19 7 9L-1 21L-10 9L-47 5Z')
    line(sea,1.61,-48,0,43,-1)
  })
  // Two different colours of wire wound over a flexible feed hose.
  const hose='M187 156C170 11 62 11 43 136C31 218 87 276 37 428'
  for(const [c,w] of [[ink,39],[copper,26],[navy,17]])cut(c,hose,w)
  for(let j=0;j<=27;j++){
    const t=j/27,q=1-t
    const x=187*q**3+510*q*q*t+186*q*t*t+43*t**3
    const y=156*q**3+33*q*q*t+33*q*t*t+136*t**3
    const a=Math.atan2(-145*q*q+125*t*t,-17*q*q-216*q*t-19*t*t)
    local(x,y,1,1,a,()=>box(gold,-1,-13,2.63,26))
  }
  // Three-quarter view of the copper helmet. The front opening is
  // offset from the shoulder and slightly larger than the side light.
  local(235,277,1,1,-.182,()=>{
    cut(ink,'M-134 19Q-102 106 -164 137L-253 173V244H269V159L144 123L126 37Z')
    oval(ink,0,-24,164,157)
    oval(wash(gold,copper,-174,252),0,-24,154,148)
    cut(wine,'M-140 -61Q-122 24 -41 38L48 86L142 15L105 82L-104 95Z')
    cut('#f3b95c','M-149 -57Q-114 -184 20 -164L63 -150Q-93 -160 -149 -57Z')
    for(const s of [-1,1])local(86*s,-155,1,1,.44*s,()=>{
      box(ink,-19,-28,38,54)
      box(copper,-12,-27,24,53)
      box(gilt,-17,-28,34,8)
      box(ink,-17,-11,34,5)
    })
    function lens(x,y,w,h,n){
      local(x,y,w,h,0,()=>{
        for(const [r,c] of [[1.04,ink],[.967,gold],[.9,copper],[.767,ink],[.68,marine],[.627,tide]])oval(c,0,0,r)
        cut(sea,'M-.58 -.24Q-.19 -.82 .28 -.55L-.33 .537Q-.81 .199 -.58 -.24Z')
        cut('#93cdad','M.23 .57L.602 -.06Q.626 .402 .23 .57Z')
        for(let k=0;k<12;k++)local(0,0,1,1,k*tau/12,()=>{
          oval(ink,0,-.864,.053)
          oval(pearl,-.009,-.889,.02)
        })
        for(const t of [-.39,-.139,.139,.39]){
          const v=Math.sqrt(.696**2-t*t)
          line(ink,.061,t,v,t,-v)
          line(gilt,.023,t-.022,v,t-.022,-v)
          if(n===1)continue
          line(ink,.061,-v,t,v,t)
          line(gold,.021,-v,t-.017,v,t-.017)
        }
      })
    }
    lens(-119,-21,61,82,1)
    lens(48,-33,111,115,2)
    oval(ink,-21,-145,23);oval(copper,-21,-145,18);oval(gilt,-21,-145,11)
    for(const y of [78,99]) {
      cut(ink,'M-134 '+y+'q137 39 266 -2',19)
      cut(gilt,'M-134 '+y+'q137 39 266 -2',8)
    }
    cut(copper,'M-133 107Q0 148 130 106L241 182Q-24 263 -252 169Z')
    cut(ink,'M-94 133Q-7 166 87 137L153 181Q-30 228 -171 173Z')
    for(let j=-5;j<=5;j++)oval(pearl,33*j,174-.65*j*j,4.87)
    for(const [r,c] of [[27,ink],[22,gold],[17,tide],[9,copper]])oval(c,-39,42,r)
    for(const k of [-1,0,1])line(ink,3,-54,42+k*7,-25,42+k*7)
    star(137,-105,29);star(-144,-78,16);star(80,97,14)
  })
  cut(ink,'M0 458Q62 422 151 456Q313 534 490 404V515H0Z')
  for(let j=0;j<3;j++)local(0,13*j,1,1,0,()=>cut(j===0?gold:marine,'M0 467Q68 436 149 472Q279 537 490 422',j===0?4:3))
  star(247,48,15)
}

const plates={quay:northStar,southpoint:southPoint,foundry:ironworks,casting:ironworks,clipper,freighter,helmsman}
export function portPlate(g,id) {
  const paint=Object.hasOwn(plates,id)?plates[id]:null
  if(!paint)return false
  g.save()
  g.beginPath();g.rect(0,0,490,515);g.clip()
  paint(blocks(g))
  // Repeatable silk-screen speckle and the district guide's keyline.
  let state=157
  const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  g.globalAlpha=.168
  for(let i=0;i<4096;i++){
    g.fillStyle=i%3?pearl:ink
    g.fillRect(rng()*490,rng()*515,.3+2*rng(),.41+rng())
  }
  g.globalAlpha=.47
  g.strokeStyle=pearl
  g.lineWidth=2
  g.strokeRect(8,8,474,499)
  g.restore()
  return true
}
