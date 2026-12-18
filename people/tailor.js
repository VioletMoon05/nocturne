import { abs, clamp, cos, max, min, mix, sin, smooth, sqrt, TAU, tint } from './form.js'

import { luggage } from './station.js'
import { goblet } from './social.js'
import { galaCoat } from './gala.js'
import { workingHand } from './grooming.js'

const frost = 0xcad5eb
const onyx = 0x060911
const brass = 0x99704f
const legs = [-1,1]

export function wardrobe({ woman, sax, blonde, role, variant = 0 }) {
  const coat = role==='usher' ? 0x581026 : role==='barber' ? 0x837b77 :
    [0x050b15, 0x10182b, 0x181e32, 0x29202c, 0x0a0b12, 0x211929][variant % 6]
  const dress = [0x700711, 0x0e1427, 0x371736, 0x122433, 0x45172c, 0x110d1e][variant % 6]
  const skin = sax ? 0x36202b : (woman ? 0x9b6058 : 0x6d4342)
  const shade = sax ? 0x090d16 : (woman ? 0x322033 : 0x241725)
  const hair = blonde ? 0x796044 : 0x090a13
  return {
    skin, shade, hair, coat, dress,
    shine: blonde ? 0xffdaa1 : 0x393b57,
    trim: tint(coat, 0x3d4973, .28),
    edge: tint(coat, 0x544775, .56),
    ribbon: tint(coat, 0x30305a, .18),
    hat: tint(coat, 0x050911, .53),
    shirt: sax ? 0x434c6e : (variant % 3 ? 0x7c7591 : 0x626b87),
    tie: variant % 3 === 0 ? 0x29162b : 0x140e1c,
    shoe: variant === 3 ? 0x160f18 : onyx
  }
}

export function neck(f, rig, c, style) {
  f.at(rig.chest)
  const base=style.woman?[[1.463,.057,.055,.003],[1.489,.06,.062,.003],[1.507,.064,.065,.004]]:
    [[1.43,.091,.083,.001],[1.495,.066,.067,.002]]
  f.loft([...base,
    [1.555,.056,.062,.008,0,[rig.chest,rig.head,.22]],
    [1.619,.063,.064,.016,0,[rig.chest,rig.head,.84]]],
    (a,j) => tint(c.shade,c.skin,max(0,cos(a+1.25))**2 * (j===2?.57:.3)), 14)
  if(style.gala&&style.woman) {
    const pearls=[]
    for(let i=0;i<=32;i++) {
      const a=i*TAU/32
      pearls.push([.07*sin(a),1.515-.029*max(0,cos(a)),.006+.073*cos(a),.00137])
    }
    f.sweep(pearls,.00137,0xdda254,5,false,[0,1,0])
    f.oval(0,1.479,.08,.005,.012,.005,0xfed987,9,6)
    return
  }
  if (style.woman) {
    f.loft([[1.504,.068,.071,.004],[1.522,.067,.07,.005]], onyx, 22, null, false)
    f.oval(0,1.503,.072,.008,.01,.005,brass,8,4)
    return
  }
  f.loft([[1.417,.105,.118,.028],[1.465,.09,.096,.015],[1.51,.076,.076,.003]], c.shirt, 16)
}

// A continuous coat: the seam at the waist blends from hip to spine while the
// notch, collar roll, watch chain and pocket details follow the fabric.
export function jacket(f, rig, c, style) {
  const { detail, sax } = style
  const rows = [
    [.785,.199,.143,-.009],[.814,.202,.147,-.009],
    [.922,.189,.139,-.01],[1.023,.179,.128,-.006],[1.115,.162,.119,-.003],
    [1.23,.193,.135,.001],[1.33,.222,.15,.002],[1.39,.235,.144,.001],
    [1.435,.242,.122,-.002],[1.463,.221,.106,-.005],[1.48,.155,.095,-.004],
    [1.497,.093,.081,0]
  ]
  const waist = (x,y) => [rig.hip,rig.chest, smooth((y-.972)/.256)]
  if(style.role==='barber')for(let j=0;j<4;j++) {
    rows[j][1]+=.021
    rows[j][2]+=.023
  }
  const edge = (x,y,extra=0) => {
    let i = 1
    while (i < rows.length - 1 && y > rows[i][0]) i++
    const a = rows[i - 1], b = rows[i]
    const t = clamp((y - a[0]) / (b[0] - a[0]))
    const rx = mix(a[1], b[1], t), rz = mix(a[2], b[2], t)
    return [x,y,mix(a[3],b[3],t) + .004 + extra + rz * sqrt(max(0, 1 - (x/rx)**2))]
  }
  f.at(waist)
  if(style.gala)galaCoat(f,c,rows)
  else f.loft(rows, (a, j) => {
    const line = max(0,cos(a-2.29)) ** 16
    const shoulder = smooth((j-7)/4) * (1 + sin(a))
    return tint(c.coat, c.trim, .17*line + .14*shoulder)
  }, detail ? 24 : 12, (p, a, j) => {
    if (j === 0) p[1] += .047 * max(0,cos(a-.14)) ** 31
    if (j < 2) p[2] -= .027 * max(0,-cos(a)) ** 2
    if(style.seat&&j<4)p[1]+=.165*max(0,cos(a))*(4-j)*.25
  })
  if (style.overcoat) {
    f.at((x,y,z)=>{
      if(y>.837)return waist(x,y,z)
      const leg=rig.legs[x<0?-1:1]
      return [rig.hip,leg.hip,.74*smooth((.882-y)/.43)]
    })
    f.loft([[.476,.241,.198,-.034],[.516,.234,.191,-.033],[.689,.221,.166,-.016],
      [.819,.204,.149,-.013],[.926,.196,.142,-.009],[1.051,.179,.13,-.006]],
      (a,j)=>tint(c.coat,c.trim,.16*max(0,cos(a+.78))**6+.033*(1+cos(a*6+j*.37))),16,
      (p,a,j)=>{if(j<2)p[1]+=.142*max(0,cos(a))**19})
    f.at(waist)
    f.loft([[1.011,.186,.137,-.004],[1.048,.182,.134,-.004]],c.ribbon,16,null,false)
    f.at(rig.chest)
    f.loft([[1.429,.163,.125,-.015],[1.478,.124,.102,-.013],[1.535,.091,.084,-.005]],
      c.coat,14,(p,a)=>{p[1]-=.12*max(0,cos(a))**2})
    f.at(waist)
  }
  // Surface strips run vertically so the shirt never cuts through the lapels.
  const rowsV = [[1.196,.008],[1.258,.024],[1.334,.044],[1.392,.065],[1.438,.08],[1.47,.06]]
  f.grid(6,rowsV.length-1,(a,j,i) => edge(rowsV[j][1]*(i/3-1),rowsV[j][0],.003),
    (a,j) => tint(c.trim,c.shirt,.46 + .06 * j), false)
  f.grid(4,rowsV.length-1,(a,j,i) => edge([.008,.023,.024,.018,.019,.011][j]*(i*.5-1),rowsV[j][0],.009),
    a => tint(c.tie,c.coat,.18+.14*cos(a)),false)
  f.oval(0,1.442,.136,.027,.024,.018,c.tie,10,5)
  for (const s of legs) {
    const profile = [
      [1.104,.006,.009],[1.194,.007,.049],[1.258,.022,.078],
      [1.332,.043,.13],[1.37,.054,.157],[1.392,.059,.124],
      [1.398,.061,.154],[1.435,.074,.119],[1.484,.072,.086]
    ]
    f.grid(4,profile.length-1,(a,j,i) => {
      const [y,u,v] = profile[j]
      const t = s === 1 ? i/4 : 1 - i/4
      return edge(s*mix(u,v,t),y,.003+.009*sin(t*Math.PI))
    }, (a,j,i) => tint(c.coat,c.trim, (sax ? .60 : .46) * (.7+.15*sin(a)+.12*i)), false)
    f.patch([edge(.02*s,1.435,.012),edge(.042*s,1.405,.014),
      edge(.076*s,1.46,.008),[.072*s,1.499,.052]], c.shirt, s<0)
    if (detail) {
      const stitch = profile.map(([y,u]) => edge(s*u,y,.006))
      f.stroke(stitch,.0018,c.edge,4)
      f.patch([edge(.083*s,.938),edge(.167*s,.917),edge(.164*s,.948),edge(.084*s,.965)],c.trim,s<0)
      f.stroke([edge(.084*s,.959,.003),edge(.13*s,.95,.003),edge(.162*s,.944,.003)],.0015,c.edge)
      // Shoulder pad piping, a back yoke and a pressed sleeve seam.
      f.stroke([[s*.08,1.49,-.034],[s*.14,1.479,-.043],[s*.216,1.455,-.053],[s*.235,1.42,-.061]],.0018,c.edge)
      f.stroke([[s*.136,.792,-.128],[s*.124,.89,-.114],[s*.102,1.04,-.103]],.0015,c.trim)
    }
  }
  if (!detail) return
  if (style.role==='hero' || style.role==='watch' || style.role==='aeronaut') {
    // A lifted collar and short silk highlights at points of tension. The
    // yoke and centre vent are fitted to the back of the same elliptical coat.
    const back=(x,y,depth=.004)=>{
      const p=edge(x,y)
      p[2]=-p[2]+.004-depth-.012*clamp((1.23-y)/.19)
      return p
    }
    if(style.role==='aeronaut') {
      f.loft([[1.011,.189,.139,-.004],[1.032,.185,.14,-.004],[1.043,.184,.137,-.004]],
        0x120e1d,24,null,false)
      f.loft([[1.036,.186,.141,-.004],[1.041,.186,.141,-.004]],0x463442,24,null,false)
      for(const s of legs) {
        f.stroke([back(s*.182,1.422),back(s*.133,1.221,.008),back(s*.117,1.03,.015)],.004,0x23273e,5)
        f.stroke([[s*.122,1.039,-.116],[s*.173,.729,-.149],[s*.189,.493,-.181]],.003,0x22243b,5)
      }
    }
    f.at(rig.chest)
    f.loft([[1.465,.123,.108,.003],[1.498,.106,.094,.001],[1.549,.101,.093,-.001]],
      (a,j)=>tint(c.coat,c.trim,j===2?.67:.32),24,
      (p,a,j)=>{p[1]-=(.021+.033*j)*max(0,cos(a))**2},false)
    f.loft([[1.544,.103,.095,-.002],[1.549,.103,.095,-.002]],0x384562,24,
      (p,a)=>{p[1]-=.087*max(0,cos(a))**2},false)
    f.at(waist)
    for(const s of legs) {
      const fold=(points,pigment)=>f.patch(points.map(([x,y,d])=>back(s*x,y,d)),pigment,s>0)
      fold([[.084,1.471,.007],[.145,1.456,.01],[.19,1.431,.009],[.138,1.45,.009]],0x2a3657)
      fold([[.122,1.44],[.193,1.405],[.184,1.375]],0x18243e)
      fold([[.191,1.373],[.194,1.326],[.144,1.254]],0x162138)
      fold([[.13,1.159],[.155,1.193],[.145,1.16],[.105,1.144]],0x172037)
      fold([[.141,1.079],[.107,1.063],[.061,1.061]],0x18213b)
      fold([[.044,.878,.007],[.077,1.019,.009],[.064,1.016,.009]],0x0d1728)
      f.stroke([back(s*.031,1.352),back(s*.093,1.36),back(s*.14,1.363),back(s*.2,1.35)],.0018,c.trim,5)
      f.stroke([back(s*.118,1.005),back(s*.14,.929),back(s*.147,.868)],.0017,c.trim,5)
    }
  }
  if(!style.gala)f.stroke([[0,.791,-.177],[0,.91,-.152],[0,1.022,-.136],[0,1.114,-.124],
    [0,1.233,-.135],[0,1.331,-.151],[0,1.434,-.126],[0,1.475,-.101]], .0019,c.trim)
  f.patch([edge(.105,1.298,.003),edge(.181,1.312,.003),edge(.18,1.325,.003),edge(.106,1.311,.003)],c.trim)
  f.patch([edge(.109,1.312,.004),edge(.171,1.325,.004),edge(.158,1.346,.004),edge(.137,1.33,.004)],sax?c.shirt:0x772332)
  if (style.role==='usher'||style.role==='concierge') {
    const gilt=0xc99a5f
    for (const s of legs) {
      for (const y of [1.252,1.167,1.084,1.003,.923]) {
        const x=.087*s
        const p=edge(x,y,.014)
        f.oval(...p,.009,.01,.008,gilt,9,4)
      }
      const braid=[[.026*s,1.175],[.068*s,1.333],[.126*s,1.377],[.096*s,1.39],[.134*s,1.406],[.076*s,1.475]]
      f.stroke(braid.map(([x,y])=>edge(x,y,.018)),.0032,gilt,5)
      f.oval(s*.181,1.46,.012,.071,.015,.061,0x926239,13,5)
    }
    if(style.role==='concierge') {
      for(const s of legs) {
        f.stroke([edge(.134+s*.018,1.351,.015),edge(.134-s*.018,1.401,.015)],.003,gilt)
        f.oval(...edge(.134-s*.018,1.4,.016),.007,.009,.006,gilt,8,4)
      }
    }
  }
  for (const y of [1.117,1.038,.959]) {
    for (const s of legs) {
      const p = edge(s*.043,y,.003)
      f.oval(...p,.009,.009,.004,0x373044,8,4)
    }
  }
}

export function trousers(f, rig, c, { detail, woman, walking, role, seat }) {
  const dark = role==='barber'?0x121526:tint(c.coat, 0x070a13, .48)
  for (const s of legs) {
    const leg = rig.legs[s]
    const legSkin = (x,y) => [leg.hip,leg.knee,1 - smooth((y-.408)/.196)]
    const xx = s*(woman ? .08 : .098)
    f.at(legSkin)
    if (woman && !walking) {
      f.at(rig.hip)
      f.loft([[.001,.044,.089,.062,xx],[.018,.046,.092,.062,xx],
        [.044,.044,.092,.062,xx],[.102,.038,.067,.04,xx]],c.shoe,10)
      continue
    }
    if (woman) {
      f.loft([[.074,.032,.039,0,xx],[.23,.047,.048,0,xx],[.32,.05,.066,-.008,xx],
        [.48,.044,.05,0,xx],[.75,.058,.066,0,xx]],0x352036,8)
    } else {
      const pants = [
        [.078,.082,.106,.005,xx],[.116,.083,.102,.001,xx],[.148,.073,.096,-.002,xx],
        [.215,.075,.088,-.004,xx],[.351,.076,.089,-.009,xx],
        [.47,.074,.086,.002,xx],[.519,.081,.087,.011,xx],[.585,.082,.098,.007,xx],
        [.71,.088,.113,0,xx],[.824,.093,.127,-.001,xx],[.947,.088,.117,-.005,.93*xx]
      ]
      if(!seat&&!walking) {
        // Set the waistband under the vent even as the player shifts weight.
        pants.splice(9,2,[.773,.087,.109,-.002,xx*.986],
          [.82,.074,.088,-.006,xx*.94],[.947,.069,.079,-.009,xx*.811])
      }
      f.loft(pants, (a,j) => tint(dark,c.trim,.13*max(0,cos(a-1.4))**5+(j===0?.08:0)),
        detail?14:8,(p,a,j) => {
          p[2]+=.006*cos(a)**11
          if (j===1 || j===5) p[1] += .01 * sin(a*2)
        })
      if (detail) {
        f.stroke(pants.slice(1).map(([y,rx,rz,z])=>[xx,y,z+rz+.007]),.0013,c.trim,4)
        f.stroke(pants.slice(0,10).map(([y,rx,rz,z])=>[xx+rx*s,y,z]),.0023,c.trim,4)
        f.loft([[.078,.084,.112,.005,xx],[.109,.085,.109,.003,xx]],0x101229,14,null,false)
      }
    }
    f.at(leg.foot)
    const soleWidth = woman ? .049 : .059
    const shoe = [
      [.012,soleWidth,.145,.059,xx],[.03,soleWidth+.002,.147,.058,xx],
      [.052,soleWidth,.143,.059,xx],[.069,soleWidth-.004,.119,.04,xx],
      [.101,soleWidth-.005,.089,.006,xx],[.139,soleWidth-.009,.062,-.006,xx]
    ]
    f.loft(shoe,(a,j) => j<2?0x161525:tint(c.shoe,0x41456b,j===3?.16:.035),detail?16:8,
      (p,a,j)=>{p[0]+=.009*s*cos(a);if(j===0)p[1]+=.013*max(0,cos(a))**6})
    if (detail) {
      f.loft([[.001,.05,.058,-.034,xx],[.019,.052,.063,-.033,xx]],c.shoe,10)
      f.stroke([[xx-.048,.045,.133],[xx-.023,.061,.137],[xx,.066,.132],[xx+.03,.061,.133],[xx+.051,.042,.123]],.0019,c.edge)
      if(!woman) {
        f.loft([[.018,.062,.148,.059,xx],[.023,.062,.148,.059,xx]],
          a=>tint(0x242944,0x896b4c,max(0,cos(a-2.63))**7),16,null,false)
      }
    }
  }
}

// Interpolate the position and ellipse of each measurement together. A
// clamped tangent avoids flaring past a tight wrist or folded satin hem.
function contour(rows,steps=3) {
  const result=[]
  for(let k=1;k<rows.length;k++) {
    const a=rows[k-1],b=rows[k]
    const previous=rows[max(0,k-2)],next=rows[min(rows.length-1,k+1)]
    for(let i=0;i<steps;i++) {
      const t=i/steps
      result.push(a.map((v,j)=>{
        const span=abs(b[j]-v)*2.18
        const from=clamp((b[j]-previous[j])*.49,-span,span)
        const to=clamp((next[j]-v)*.49,-span,span)
        return mix(v,b[j],smooth(t))+t*(1-t)*mix(from,-to,t)
      }))
    }
  }
  result.push(rows.at(-1))
  return result
}

export function dress(f, rig, c, style) {
  const { walking, detail } = style
  const shadow = tint(c.dress,0x080814,.76)
  const ruby = style.variant === 0
  const sheen = ruby ? 0xb71a20 : tint(c.dress,0x76779d,.25)
  const hem = walking ? .515 : .032
  f.at((x,y,z) => {
    if (y < .88) {
      const leg = rig.legs[x<0?-1:1]
      if (walking) return [rig.hip,leg.hip,Math.min(.85,smooth((.88-y)/.42))]
      return [rig.hip,rig.skirt,1-smooth(y/.86)]
    }
    return [rig.hip,rig.chest,smooth((y-.98)/.25)]
  })
  const skirt = [
    [hem,.263,.234,-.054],[hem+.037,.257,.224,-.056],
    [mix(hem,.71,.5),.201,.171,-.052],[.71,.165,.148,-.037],
    [.842,.184,.136,-.016],[.945,.174,.129,-.012],
    [1.022,.142,.114,-.008],[1.096,.123,.093,-.004],
    [1.17,.136,.114,.003],[1.223,.147,.143,.014],[1.282,.159,.159,.013],
    [1.34,.157,.134,.009],[1.362,.153,.115,.008]
  ]
  const density=style.bar?3:style.social?2:1
  f.loft(density>1?contour(skirt,density):skirt, (a,row) => {
    const j=row/density
    const line = max(0,cos(9*a + j*.16))**6
    const lit = max(0,cos(a+.98))**2
    const edge = max(0,cos(a-2.45))**9
    const base = tint(shadow,c.dress,.35+.57*lit+.1*cos(7*a+j*.22))
    return tint(base,sheen,line*lit*(j<7?.42:.24)+edge*.18)
  }, detail ? 40 : 16,(p,a,row)=>{
    const j=row/density
    const u = clamp((7-j)/7)
    const fold = .02*cos(9*a + j*.15) * u
    p[0] += fold*sin(a)
    p[2] += fold*cos(a)-.055*u**3*max(0,-cos(a))
    if (!j) p[1] += .015 * sin(7*a)
    if (j>8) p[1] -= .095 * max(0,cos(a))**17 * (j-8)/4
  })
  f.at(rig.chest)
  const shoulders=[[1.24,.129,.116,.009],[1.303,.144,.13,.011],[1.364,.157,.111,.003],
    [1.429,.191,.096,.001],[1.46,.172,.083,0],[1.474,.09,.068,0],[1.503,.064,.062,.002]]
  f.loft(style.social?contour(shoulders,3):shoulders,
    (a,j)=>tint(c.shade,c.skin,.28+.61*max(0,cos(a+.83))**3+(j===(style.social?12:4)?.13:0)),20)
  for (const s of legs) {
    if(style.social) {
      // Cut the ribbon over the curve of each shoulder and continue
      // down the back in a single strip to the top of the bodice.
      const cut=contour([
        [1.299,.083,.114,.156,.124],[1.345,.085,.115,.132,.106],
        [1.37,.09,.116,.102,.082],[1.405,.092,.115,.091,.081],
        [1.433,.093,.115,.089,.079],[1.462,.093,.115,.075,.066],
        [1.472,.093,.115,.057,.036],[1.476,.093,.115,.028,.019],
        [1.477,.093,.115,-.026,-.019],[1.473,.093,.115,-.054,-.031],
        [1.462,.093,.115,-.074,-.061],[1.431,.093,.115,-.092,-.08],
        [1.389,.087,.112,-.097,-.087],[1.356,.079,.105,-.106,-.089],
        [1.336,.079,.102,-.106,-.089],[1.316,.075,.095,-.089,-.073]
      ],2)
      f.grid(6,cut.length-1,(a,j,i)=>{
        const [y,x1,x2,z1,z2]=cut[j],t=s>0?i/6:1-i/6
        return [s*mix(x1,x2,t),y+.0013*sin(t*Math.PI),mix(z1,z2,t)]
      },(a,j,i)=>tint(c.dress,sheen,i===0?.53:.15+.08*cos(a)),false)
      continue
    }
    const strap = [
      [1.265,.01,.145,.176,.082],[1.31,.021,.148,.16,.069],
      [1.355,.032,.139,.136,.073],[1.41,.042,.118,.102,.075],
      [1.459,.056,.095,.073,.069],[1.492,.064,.078,.041,.044]
    ]
    const cut=style.bar?contour(strap):strap
    f.grid(7,cut.length-1,(a,j,i)=>{
      const [y,x1,x2,z1,z2] = cut[j]
      const t = s===1 ? i/7 : 1-i/7
      return [s*mix(x1,x2,t),y,mix(z1,z2,t)+(1-j/(cut.length-1))*.024*sin(t*Math.PI)]
    }, (a,j)=>tint(c.dress,sheen,(.16+.1*sin(a))*(s<0?1:.6)), false)
    f.patch([[s*.045,1.478,.056],[s*.092,1.463,.03],[s*.086,1.43,-.076],[s*.046,1.482,-.058]], c.dress, s<0)
    f.patch([[s*.046,1.482,-.058],[s*.086,1.43,-.076],[s*.115,1.338,-.102],[s*.075,1.318,-.116]],c.dress,s>0)
  }
  f.at([rig.hip,rig.chest,.48])
  f.loft([[1.057,.134,.106,-.004],[1.069,.134,.105,-.004],[1.118,.13,.104,-.003]],onyx,22,null,false)
  if (detail) {
    f.stroke([[-.026,1.064,.105],[.026,1.064,.105],[.026,1.111,.105],[-.026,1.111,.105],[-.026,1.064,.105]],.0033,brass)
    f.stroke([[0,1.087,.106],[.026,1.087,.106]],.0025,brass)
  }
  if(style.role==='waitress') {
    // A starched bib and rounded apron follow the bodice and pleated skirt.
    const rows=[[.477,.148,.141],[.54,.161,.133],[.711,.14,.129],[.886,.133,.129],
      [1.069,.101,.113],[1.115,.089,.116],[1.228,.079,.167],[1.289,.09,.18],[1.373,.091,.135]]
    f.at((x,y)=>[rig.hip,rig.chest,smooth((y-.969)/.27)])
    f.grid(16,rows.length-1,(a,j,i)=>{
      const [y,w,z]=rows[j],u=2*i/16-1
      return [w*u,y+(j===0?.084:0)*u*u,z-u*u*.044+.004*sin(5*a)]
    },(a,j)=>tint(0x625970,0xc0b5a7,.59+.17*sin(5*a)+.16*cos(a)),false)
    for (const s of legs) {
      f.patch([[s*.057,1.357,.142],[s*.084,1.357,.13],[s*.115,1.48,.052],[s*.089,1.48,.063]],frost,s<0)
      f.oval(s*.068,1.344,.16,.008,.009,.006,brass,8,4)
    }
    f.loft([[1.058,.143,.119,-.004],[1.111,.138,.119,-.004]],0xbab2ae,18,null,false)
  }
}

// A kid-leather glove wrapped over the 34 mm brass guard rail. These points
// are in the wrist's rest frame, so the cuff and stitched fingers bend together.
function grip(f) {
  const local=(x,y,z)=>[-.2594+.994*x-.013*y+.095*z,
    .7738+.052*x+.856*y-.512*z,-.0142-.083*x+.518*y+.855*z]
  const sections=[
    [.026,.086,-.023,.028,.032,-.001],
    [.021,.06,-.012,.029,.041,-.004],
    [.009,.041,-.001,.026,.047,-.012],
    [-.007,.034,.002,.021,.044,-.013],
    [-.019,.028,.002,.014,.043,-.011]
  ]
  f.grid(16,sections.length-1,(a,j)=>{
    const [x,y,z,u,v,w]=sections[j]
    return local(x-u*sin(a),y-w*sin(a),z+v*cos(a))
  },(a,j)=>tint(0x160e19,0x663a38,.28*max(0,sin(a-.4))**4+.16*(j===2)),true,true)
  for(let i=0;i<4;i++) {
    const z=(i-1.5)*.021+.002
    const r=i?.011:.0095
    const path=[[-.011,.035,z,r*1.19],[-.023,.026,z,r*1.11],[-.03,.011,z,r],
      [-.029,-.008,z,r*.93],[-.019,-.021,z+.002,r*.81],[-.008,-.024,z+.003,r*.7]]
    f.sweep(path.map(([x,y,z,size])=>[...local(x,y,z),size]),r,
      (a,j)=>tint(0x170f1a,0x753937,.34*max(0,cos(a-.68))**5*(1-j*.16)),8,true,[0,0,1])
    f.stroke([local(.015,.064,z*.64-.009),local(.002,.054,z-.002),local(-.015,.04,z)],
      .0014,0x523137,5)
  }
  f.sweep([[...local(.019,.044,.031),.017],[...local(.026,.023,.044),.015],
    [...local(.029,.002,.041),.012],[...local(.023,-.016,.029),.01]],.01,0x231525,8)
}

export const ember=[-.046,-.079,-.051]

// A common curl joint at each row of knuckles keeps a clean silhouette
// when a hand gestures, relaxes, tips the brim or closes during a run.
function openHand(f,arm,c,x,s,woman) {
  const skin=(a,j)=>tint(c.shade,c.skin,.33+.56*max(0,cos(a-.73))**2)
  const width=woman?.905:1
  const palm=[[.749,.016,.03,.006,x],[.763,.022,.042,.002,x],[.779,.025,.045,.001,x],
    [.801,.026,.041,.003,x],[.829,.027,.037,.003,x],[.853,.027,.031,0,x],[.874,.027,.028,0,x]]
  for(const row of palm){row[1]*=width;row[2]*=width}
  f.loft(contour(palm,2),skin,14)
  for(let i=0;i<4;i++) {
    const z=(.031-i*.019)*width
    const end=[.689,.681,.688,.702][i]+(woman?.003:0)
    const q=(i===3?.93:1)*width
    f.at((x,y)=>y>.739?[arm.hand,arm.fingers,1-smooth((y-.739)/.029)]:
      [arm.fingers,arm.curl,1-smooth((y-.707)/.031)])
    f.sweep([[x,.775,z,.011*q],[x,.752,z,.0109*q],[x-s*.001,.737,z,.0103*q],
      [x-s*.003,.722,z,.0098*q],[x-s*.008,end+.012,z,.0087*q],
      [x-s*.012,end+.003,z,.0075*q],[x-s*.013,end,z,.0036*q]],.01,skin,8)
  }
  f.at((x,y)=>[arm.hand,arm.thumb,1-smooth((y-.792)/.032)])
  f.sweep([[x-s*.009,.821,.018,.017],[x-s*.022,.804,.032,.015],
    [x-s*.029,.778,.049,.013],[x-s*.033,.765,.052,.011],
    [x-s*.036,.754,.051,.009],[x-s*.037,.751,.05,.005]],.012,skin,9)
}

export function sleeves(f, rig, c, style) {
  const { woman, detail, glass } = style
  for (const s of legs) {
    const x = s*(woman?.194:.239)
    const arm = rig.arms[s]
    const shaped=arm.hinge!==undefined
    const bone=shaped?(_,y)=>{
      if(y<1.144)return [arm.lower,arm.hinge,smooth((y-1.045)/.099)]
      return [arm.hinge,arm.upper,smooth((y-1.144)/.101)]
    }:(_,y)=>[arm.upper,arm.lower,1-smooth((y-1.081)/.132)]
    f.at(bone)
    const rows = [
      [.854,.05,.048,0,x],[.886,.049,.049,0,x],[1.013,.062,.063,-.006,x],
      [1.117,.063,.063,-.011,x],[1.153,.066,.071,-.008,x],[1.227,.064,.067,0,x],
      [1.336,.073,.083,.001,x],[1.418,.081,.096,0,x*.94],[1.456,.056,.071,0,x*.89],[1.462,.021,.026,0,x*.84]
    ]
    if(style.role==='aeronaut') {
      rows.splice(2,1,[.948,.055,.059,-.002,x],[1.016,.061,.06,-.005,x],
        [1.058,.062,.063,-.009,x],[1.073,.066,.068,-.01,x],[1.086,.062,.064,-.009,x])
      rows.splice(-2,2,[1.452,.075,.088,-.003,x*.88],[1.469,.052,.066,-.003,x*.86],
        [1.475,.022,.031,0,x*.8])
    }
    if (woman) rows.forEach((r,i)=>{r[1]*=.61+(i>6?.12:0);r[2]*=.63})
    if(shaped) {
      rows.splice(2,6,...(woman?[
        [.94,.03,.028,0,x],[1.032,.038,.036,0,x],[1.104,.039,.037,.002,x],
        [1.142,.036,.036,-.001,x],[1.181,.038,.037,0,x],[1.246,.042,.043,.001,x],
        [1.33,.048,.049,.002,x],[1.401,.054,.056,.002,x*.934]
      ]:[
        [.94,.048,.045,.002,x],[1.04,.053,.051,0,x],[1.096,.058,.055,.002,x],
        [1.144,.061,.059,-.002,x],[1.182,.061,.055,0,x],[1.246,.062,.065,0,x],
        [1.339,.071,.073,.001,x],[1.407,.082,.086,.002,x*.944]
      ]))
      rows.splice(-2,2,...(woman?[
        [1.434,.052,.054,0,x*.93],[1.452,.043,.045,0,x*.93],
        [1.469,.022,.026,0,x*.91],[1.472,.005,.008,0,x*.89]
      ]:[
        [1.441,.078,.07,0,x*.922],[1.464,.058,.056,0,x*.91],
        [1.478,.028,.031,0,x*.87],[1.483,.006,.007,0,x*.86]
      ]))
    }
    f.loft(shaped?contour(rows,2):rows, (a,j)=>woman?tint(c.shade,c.skin,.22+.53*max(0,cos(a+.72))**4):
      tint(c.coat,c.trim,(j>6?.23:.09)*max(0,cos(a-.92))**4),detail?14:8)
    f.at(arm.lower)
    if (!woman) {
      f.loft([[.838,.043,.043,0,x],[.863,.045,.046,0,x]],c.shirt,10)
      if(style.role==='usher'||style.role==='concierge')for(const y of [.879,.894]) {
        f.loft([[y,.052,.052,0,x],[y+.006,.052,.052,0,x]],0xaa7844,12,null,false)
      }
      if (detail) for (let j=0;j<3;j++) f.oval(x+s*.048,.878+j*.02,-.019,.006,.007,.007,c.edge,6,4)
    } else if (detail) f.loft([[.856,.034,.035,0,x],[.867,.035,.036,0,x]],frost,10)
    if(style.role==='aeronaut') {
      f.loft([[.857,.052,.049,0,x],[.884,.053,.054,0,x],[.903,.049,.05,0,x]],0x0a0d19,14,null,false)
      f.loft([[.896,.052,.053,0,x],[.901,.051,.052,0,x]],0x4d4554,14,null,false)
      f.stroke([[x+s*.032,.904,-.039],[x+s*.039,.958,-.044],[x+s*.049,1.033,-.049]],
        .0018,c.edge,5)
      if(s<0) {
        f.at(arm.hand)
        grip(f)
        continue
      }
    }
    f.at(arm.hand)
    if(style.role==='barber'){
      workingHand(f,rig,x,s)
      continue
    }
    if(style.item && s===(style.item==='lamp'?-1:1)) {
      luggage(f,x,style.item)
      continue
    }
    if(style.social&&s===(style.side??1)&&glass) {
      goblet(f,c,x,woman,s,style.celebrant)
      continue
    }
    if(arm.fingers!==undefined) {
      openHand(f,arm,c,x,s,woman)
      continue
    }
    f.loft([[.744,.021,.031,.006,x],[.766,.026,.046,.003,x],[.811,.029,.046,0,x],
      [.85,.028,.031,0,x],[.879,.031,.031,0,x]],style.social?tint(c.shade,c.skin,.517):c.shade,10)
    if (detail) {
      for (let i=0;i<4;i++) {
        const z = i*.019-.023, y = i===1?.676:.686+(i===3?.01:0)
        f.sweep([[x,.766,z,.012],[x,.735,z,.011],[x-s*.011,y+.014,z,.01],[x-s*.021,y,z+.005,.008]],.01,c.skin,6)
      }
      f.stroke([[x-s*.013,.82,.019,.018],[x-s*.033,.777,.048,.014],[x-s*.036,.747,.053,.011]],.014,c.skin,7)
      if(style.role==='sentinel'&&s<0) {
        const rosin=[x+.015,.676,.001]
        const end=[x+ember[0],.85+ember[1],ember[2]]
        const filter=[x+.004,.693,-.008],tip=[end[0]+.004,end[1]-.006,end[2]+.003]
        f.sweep([rosin,filter],.0048,0x835035,7)
        f.sweep([filter,tip],.0049,0xb4a495,7)
        f.sweep([tip,end],.0054,0xed4428,7)
        f.oval(...end,.0053,.0052,.0052,0xffb25a,7,4)
      }
      if (s===1 && glass) {
        f.stroke([[x-s*.035,.765,-.067],[x-s*.035,.765,.056]],.004,frost)
        f.sweep([[x-s*.035,.765,-.068],[x-s*.035,.765,-.072]],.036,c.trim)
        f.sweep([[x-s*.035,.765,.041,.009],[x-s*.035,.765,.055,.028],
          [x-s*.035,.765,.091,.041],[x-s*.035,.765,.126,.036]],.04,0x411423,12)
        f.sweep([[x-s*.035,.765,.123],[x-s*.035,.765,.126]],.038,frost,12)
      }
    } else f.oval(x,.729,.002,.026,.052,.034,c.shade,8,4)
  }
}

// Two different resting poses are fitted to the 1.10 metre marble counter.
export function barArms(f, rig, c, bartender) {
  f.at(rig.chest)
  const skin = (a,j) => tint(c.shade,c.skin,.245+.556*max(0,cos(a-1.1))**3)
  const fingers=tint(c.shade,c.skin,bartender?.544:.324)
  for (const s of legs) {
    let elbow, wrist, hand
    if (bartender) {
      if (s<0) {
        elbow = [-.197,1.191,.379]
        wrist = [-.113,1.434,.254]
        hand = [-.082,1.532,.166]
      } else {
        elbow = [.196,1.197,.388]
        wrist = [.262,1.231,.692]
        hand = [.269,1.242,.801]
      }
    } else if (s<0) {
      elbow = [-.336,1.211,-.075]
      wrist = [-.422,1.145,.138]
      hand = [-.493,1.14,.174]
    } else {
      elbow = [.219,1.132,-.014]
      wrist = [.229,.843,.026]
      hand = [.211,.754,.042]
    }
    const [x,y,z] = elbow
    const [a,b,d] = wrist
    const near = (v,t,r,h) => [mix(a,v[0],t),mix(b,v[1],t),mix(d,v[2],t),r,h]
    const shoulder=[s*.163,1.402,bartender?.024:-.003]
    const upper=(t,r,h=r)=>[mix(shoulder[0],x,t)+s*.006*sin(t*Math.PI),
      mix(shoulder[1],y,t),mix(shoulder[2],z,t),r,h]
    const fore=(t,r,h=r)=>[mix(x,a,t),mix(y,b,t),mix(z,d,t),r,h]
    const arm=contour([
      [s*.096,1.413,.001,.036,.044],[s*.131,1.419,.004,.052,.054],
      [...shoulder,.057,.059],upper(.129,.056,.062),upper(.29,.051,.056),upper(.58,.044,.047),
      upper(.864,.037,.039),upper(.973,.037,.038),[x,y,z,.038,.038],
      fore(.089,.038,.039),fore(.246,.04,.042),fore(.467,.037,.039),
      fore(.732,.03,.031),fore(.957,.024,.023),[a,b,d,.022,.021],
      near(hand,.31,.027,.018),near(hand,.63,.031,.018),near(hand,.89,.03,.014),near(hand,1.06,.022,.01)
    ],3)
    f.sweep(arm,.036,skin,18)
    f.sweep([[mix(x,a,.86),mix(y,b,.86),mix(z,d,.86)],
      [mix(x,a,.91),mix(y,b,.91),mix(z,d,.91)]],.033,frost,12)
    const [hx,hy,hz] = hand
    const resting=bartender?s>0:s<0
    const digit=(u,v,w,r)=>bartender?[hx+u,hy+v,hz+w,r]:[hx-w,hy+v,hz-u,r]
    if(resting)f.stroke([digit(-.023,0,-.044,.01),digit(-.042,0,-.016,.009),
      digit(-.048,-.004,.016,.007)],.009,fingers,7)
    for (let i=0;i<4;i++) {
      const u=(i-1.5)*.014
      if (resting) f.sweep([digit(u,0,0,.008),digit(u*1.25,.003,.037,.007),
        digit(u*1.6,-.012,.075-abs(u),.006)],.008,fingers,6)
      else if (bartender) f.sweep([[hx+u,hy,hz,.009],[hx+u,hy+.044,hz-.015,.009],
        [hx+u,hy+.075-i*.008,hz-.027,.007]],.008,fingers,6)
      else f.sweep([[hx+u,hy+.008,hz,.009],[hx+u,hy-.024,hz+.016,.009],
        [hx+u,hy-.043,hz+.047,.008],[hx+u,hy-.042,hz+.068,.007],
        [hx+u,hy-.027,hz+.073,.006]],.008,fingers,7)
    }
    if (!bartender && s>0) {
      f.sweep([[hx-.019,hy+.037,hz+.013,.013],[hx-.034,hy+.013,hz+.036,.011],
        [hx-.033,hy-.008,hz+.065,.009],[hx-.023,hy-.011,hz+.069,.008]],.01,fingers,8)
      f.stroke([[hx-.06,.647,.092],[hx-.046,.707,.102],[hx,.721,.11],[hx+.049,.704,.104],[hx+.062,.647,.091]],.006,onyx,6,12)
      f.loft([[.495,.081,.044,.089,hx],[.509,.092,.049,.089,hx],[.65,.087,.033,.089,hx],[.668,.074,.024,.089,hx]],0x151728,12)
      f.stroke([[hx-.071,.668,.087],[hx+.071,.668,.087]],.004,brass)
      f.oval(hx,.672,.092,.013,.014,.009,brass,8,4)
    }
  }
}

export function barberCape(f,rig,c) {
  // Width, front and back of the cloth. It hangs from the shoulders,
  // catches on the knees and curls back under its own bound hem.
  const rows=[
    [.465,.288,.61,.149],[.457,.298,.623,.138],[.461,.303,.629,.134],
    [.473,.304,.628,.134],[.48,.303,.627,.133],[.514,.302,.623,.129],
    [.572,.302,.619,.117],[.646,.311,.609,.058],[.727,.322,.598,-.04],
    [.814,.331,.591,-.11],[.898,.343,.577,-.148],[.954,.347,.557,-.167],
    [.993,.348,.528,-.173],[1.019,.344,.484,-.174],[1.041,.334,.416,-.171],
    [1.073,.322,.339,-.163],[1.118,.315,.281,-.158],[1.172,.31,.255,-.151],
    [1.225,.304,.238,-.146],[1.288,.302,.218,-.143],[1.333,.3,.199,-.143],
    [1.372,.298,.183,-.143],[1.406,.288,.171,-.142],[1.433,.271,.159,-.139],
    [1.452,.244,.147,-.132],[1.465,.202,.138,-.127],[1.476,.158,.122,-.115],
    [1.484,.128,.11,-.106],[1.498,.089,.084,-.083]
  ]
  // Let the shoulder turn beneath the towel while the lap stays on
  // the stool. The two silk cords follow the folds all the way down.
  f.at((x,y)=>[rig.hip,rig.chest,smooth((y-.991)/.366)])
  const drape=(a,j)=>{
    const [y,w,face,back]=rows[j]
    const side=sin(a),front=cos(a),knee=smooth((1.16-y)/.23)
    const neck=smooth((1.503-y)/.11)
    const bias=.28*sin(4*a+4.23*y)+.31*cos(3*a-5.9*y)
    const phase=11*a+1.39*y+.96*knee+bias
    const pleat=.55*cos(phase)+.25*cos(2*phase+.375)+.20*sin(18*a+6.17*y)
    const fold=neck*pleat*(.019+.012*knee+.008*smooth((y-1.26)/.167))
    const lap=max(0,front)**5*knee
    const x=(w+fold)*side
    const h=y+.112*max(0,-front)**2*smooth((.909-y)/.298)
      +.012*knee*sin(5*a+.42)+.0024*neck*sin(phase)
    const z=.5*(face+back)+front*(.5*(face-back)+fold)
      -.039*lap*Math.exp(-161*x*x)+.012*lap*cos(15*x+.38)
    return [x,h,z,undefined,pleat]
  }
  const n=88
  f.grid(n,rows.length-1,drape,(a,j,i,p)=>{
    const hem=[.02,.22,.63,.34,.07][j]??0
    const nap=.15+.124*p[4]+.162*max(0,cos(a-1.02))**3
    const stripe=(i%4===0?.063:0)*smooth((28-j)/6)
    return tint(0x101126,0x535c7b,hem+nap+stripe)
  })
  for(const side of legs) {
    const a=side*TAU*9/n
    const thread=rows.map((_,j)=>{
      const [x,y,z]=drape(a,j)
      return [x+.00092*sin(a),y,z+.00092*cos(a)]
    })
    f.stroke(thread,.00172,0x817688,5)
  }
  // The placeholder bib gives way to the fitted linen with the portrait.
  f.at(rig.chest)
  f.loft([[1.472,.129,.115,.004],[1.513,.084,.093,.001]],0xb6aeb4,22)
}

export function newspaper(f,rig,c,loosePages=false) {
  f.at(rig.chest)
  const leaf=(x,y,off=0)=>[x,y,.492-.24*abs(x)+.27*(y-1.334)+off]
  for(const s of legs) {
    f.sweep([[s*.191,1.419,0,.069],[s*.222,1.372,.036,.082],[s*.248,1.164,.106,.065],
      [s*.248,1.138,.139,.065],[s*.256,1.211,.239,.052],[s*.24,1.251,.345,.047]],.058,c.coat,12)
    f.sweep([[s*.24,1.251,.345],[s*.238,1.262,.36]],.042,c.shirt,12)
    if(!loosePages)newsprint(s)
    f.oval(s*.238,1.268,.388,.029,.054,.033,c.shade,10,6)
    for(let i=0;i<4;i++)f.sweep([[s*.25,1.248+i*.015,.398],[s*.234,1.257+i*.015,.433],
      [s*.203,1.241+i*.015,.442]],.008,c.skin,6)
  }
  function newsprint(s){
    f.patch([leaf(0,1.123),leaf(s*.245,1.123),leaf(s*.245,1.501),leaf(0,1.501)],0xbaac93,s<0)
    const line=(u,v,y,h,col=0x514342)=>{
      for(const edge of [-.0014,.0014])f.patch([leaf(u*s,y,edge),leaf(v*s,y,edge),leaf(v*s,y+h,edge),leaf(u*s,y+h,edge)],col,s<0)
    }
    line(.012,.229,1.452,.023)
    line(.012,.229,1.439,.004)
    if(s===1)line(.014,.142,1.336,.081,0x635752)
    for(let i=0;i<3;i++)for(let j=0;j<23;j++) {
      if(s===1&&i<2&&j>13)continue
      line(.014+i*.073,.065+.073*i+.013*cos(4.56*j+i),1.149+j*.0124,.0039)
    }
  }
}
