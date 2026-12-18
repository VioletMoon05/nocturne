import { abs, clamp, cos, max, min, mix, sin, smooth, TAU, tint } from './form.js'

import { eyes, lips } from './acting.js'
import { wavedHair } from './gala.js'

export const mouth = [0, 1.586, .139]

// The brim has a dipped front, a turned-up back and a rolled felt edge.
// The crown is indented down its central seam and pinched between the temples.
function fedora(f, c, hero=false) {
  const skew = (p, a, j) => {
    p[1] -= .091 * p[2] + .092 * p[0]
    if (j === 0 || j === 1) p[1] += .01 * sin(a) ** 2
  }
  const brim = [
    [1.701, .087, .102, .02], [1.71, .168, .185, .021],
    [1.714, .17, .186, .021], [1.719, .159, .176, .021], [1.724, .103, .119, .021]
  ]
  f.loft(brim, (a, j) => {
    if (j === 0) return 0x030714
    const stripe = smooth((cos(a - .48) - .33) * 1.8)
    return tint(c.hat, j === 2 ? c.edge : c.trim, stripe * (j === 1 ? .19 : .74))
  }, 32, (p, a, j) => {
    skew(p, a, 2)
    if (j && j < 4) p[1] += .012 * sin(a) ** 2 - .008 * cos(a)
  }, false)
  const crown = [
    [1.709, .101, .116, .021], [1.728, .104, .118, .021],
    [1.798, .106, .116, .019], [1.837, .102, .112, .016],
    [1.844, .093, .105, .016], [1.84, .079, .094, .016], [1.821, .047, .083, .016],
    [1.813, .006, .046, .016]
  ]
  f.loft(crown, (a, j) => {
    const key = max(0, cos(a - 2.4)) ** 6
    return tint(c.hat, c.edge, (j === 4 ? .33 : .042) * (.48 + key))
  }, 24, (p, a, j) => {
    skew(p, a, 2)
    if (j >= 2) {
      p[0] *= 1 - .5 * max(0, cos(a)) ** 3
      p[1] -= .009 * cos(a * 2)
    }
  })
  f.loft([[1.719, .105, .12, .021], [1.744, .106, .12, .02]], c.ribbon, 24, skew, false)
  if(hero) {
    const trim=[]
    for(let i=0;i<=36;i++) {
      const a=i*TAU/36,x=.169*sin(a),z=.021+.186*cos(a)
      trim.push([x,1.713-.091*z-.092*x+.012*sin(a)**2-.008*cos(a),z,.0019])
    }
    f.sweep(trim,.0019,(a,j)=>tint(0x273454,0x887061,max(0,cos(TAU*j/36+2.55))**9),5,false,[0,1,0])
    f.loft([[1.74,.107,.121,.02],[1.744,.107,.121,.02]],0x373452,24,skew,false)
    f.stroke([[.111,1.725,.019],[.116,1.752,-.014],[.112,1.781,-.047]],.0019,0x836844,5)
    f.oval(.114,1.78,-.047,.004,.005,.004,0xdb9c50,7,4)
  }
  f.patch([[.103,1.71,.048],[.111,1.705,.008],[.109,1.731,.008],[.102,1.737,.05]], c.trim)
  f.patch([[.107,1.705,.01],[.095,1.718,-.029],[.094,1.74,-.029],[.109,1.727,.01]], c.ribbon)
}

function marcel(f, c, detail, woman) {
  const hair = c.hair
  const shine = c.shine
  // Sweep the parting diagonally. The back curtain follows the nape.
  f.oval(0, 1.702, .007, .102, .119, .126, (a, j) => tint(hair, shine, j > 4 ? .1 : 0),
    detail ? 22 : 10, 8, (p, a, j) => {
      const mask = max(0, cos(a)) ** 1.3
      // Keep the pole closed at the nape. Shifting a zero-radius ring by
      // azimuth would pull a thin spike out behind a bowed head.
      if(j<6) {
        const depth=.126*sin(Math.PI*j/8)
        p[2]-=.031*max(0,1-j*.5)+min(1.76*depth,.084+.039*(1-j/6))*mask
      }
      p[0] -= .008 * j / 8
    })
  const coils = woman ? 6 : 4
  for (let i = 0; i < coils; i++) {
    const side = i < 2 ? 1 : -1
    const v = (i < 2 ? i : i - 2) / (i < 2 ? 2 : coils - 2)
    const p = [
      [.032, 1.774 + v * .025, .105 - v * .051, .014],
      [side * (.049 + v * .018), 1.778 + v * .038, .1 - v * .058, woman ? .037 : .022],
      [side * .077, 1.744 + v * .04, .06 - v * .041, .032],
      [side * .084, 1.72 + v * .038, -.003 - v * .047, .024],
      [side * .04, 1.665 + v * .018, -.07, .016]
    ]
    f.sweep(p, .023, (a, j) => tint(hair, shine,
      (j === 1 || j === 2 ? .33 : .09) * max(0, sin(a - .6)) ** 3), detail ? 10 : 6, true, [0, 1, 0])
    if (detail) f.stroke(p.slice(0, 4).map(([x, y, z]) => [x + .015 * side, y + .018, z + .015]), .0013, shine, 4, 12)
  }
  if (woman) {
    f.oval(0, 1.627, -.105, .085, .075, .073, hair, 12)
    if (detail) {
      for (let j = 0; j < 5; j++) {
        const path = []
        for (let i = 0; i <= 11; i++) {
          const a = i * .32 - 1.47
          path.push([.047 * sin(j * 1.22 + a * .67), 1.627 + (.064 + .006 * cos(j)) * sin(a),
            -.101 - .073 * cos(a), .014 + .004 * sin(a)])
        }
        f.sweep(path, .017, a => tint(hair, shine, .15 * max(0, sin(a - .7)) ** 4), 6)
      }
    }
  }
}

export function portrait(f, c, style, rig) {
  const { woman, detail, hat, sax } = style
  const skin = c.skin, shadow = c.shade
  const cheek = (a, j) => {
    const highlight = max(0, cos(a + .66)) ** 5
    const glow = (j === 4 || j === 5 || j === 8) ? .89 : .42
    const base=tint(shadow, skin, .35 * max(0, cos(a)) + glow * highlight * (sax ? .45 : 1))
    if(!style.dance)return base
    const blush=(j===4||j===5)?max(0,cos(abs(a)-.573))**17:0
    return tint(base,woman?0xde775e:0xa7634c,(woman?.215:.099)*blush)
  }
  const w = woman ? .93 : 1
  const rows = [
    [1.539, .025, .039, .068], [1.547, .044, .068, .054],
    [1.569, .061, .082, .039], [1.592, .075, .09, .032],
    [1.615, .084, .099, .022], [1.64, .089, .103, .02],
    [1.664, .086, .101, .017], [1.684, .087, .108, .016],
    [1.725, .087, .105, .016], [1.767, .069, .089, .012],
    [1.788, .054, .055, .011], [1.798, .018, .017, .003]
  ]
  f.loft(rows, cheek, style.dance ? 36 : detail ? 24 : 12, (p, a, j) => {
    p[0] *= w
    if (j < 4) p[1] += .025 * (1 - cos(a)) * (1 - j / 4)
    if (j === 5) p[2] += .004 * sin(a * 2) ** 2
  })
  const nose = woman ? .146 : .15
  f.loft([
    [1.606,.009,.009,.118], [1.611,.018,.013,.122], [1.617,.014,.01,nose-.01],
    [1.622,.011,.017,nose-.018], [1.66,.009,.01,.116], [1.684,.013,.012,.109]
  ], (a, j) => tint(shadow, skin, j === 1 ? .04 : .56 + .35 * cos(a + .87)), detail ? 10 : 6)
  for (const s of [-1, 1]) {
    f.oval(s * .086 * w, 1.633, .006, .015, .034, .023, skin, 8, 5)
    if (detail) {
      f.oval(s * .098 * w, 1.633, .007, .005, .022, .014, shadow, 8, 4)
      const mirrored = points => points.map(([x, a, z, r]) => [s * x * w, a, z, r])
      if(rig?.face?.iris)eyes(f,c,style,rig,s)
      else {
        const y = 1.655
        const eye = [[.016,y,.118],[.031,y + .004,.116],[.046,y + .005,.109],[.062,y + .006,.095],[.046,y - .003,.109]]
        if(rig?.face)f.at(rig.face.lids)
        f.patch(mirrored(eye), sax ? 0x060912 : tint(c.skin, 0xe3c0b8, .1), s > 0)
        if (!sax) {
          f.oval(s * .037 * w, y + .001, .114, .005, .0053, .004, 0x050612, 8, 4)
          f.oval(s * .037 * w - .001, y + .003, .118, .0015, .001, .001, 0xdcbfaf, 5, 3)
        }
        f.stroke(mirrored([[.015,y,.117,.001],[.031,y+.004,.118,.002],[.047,y+.005,.111,.003],
          [.065,y+.007,.096,.001],[.068,y+.009,.091,.0004]]), .002, 0x090813)
        if(rig?.face)f.at(rig.face.brow)
        f.stroke(mirrored([[.015,1.674,.123,.002],[.028,1.678,.121,.004],
          [.05,1.683,.107,.0035],[.067,1.677,.088,.001]]), .003, 0x100d19)
        if(rig?.face)f.at(rig.head)
      }
      f.stroke(mirrored([[.008,1.61,.131],[.015,1.611,.128],[.022,1.613,.121]]), .0016, shadow, 4)
      if (woman) {
        f.oval(s * .094, 1.608, .013, .007, .007, .007, 0xf0e1d7, 8, 4)
        f.loft([[1.561,.003,.003,.014,s*.101],[1.565,.008,.008,.014,s*.101],
          [1.576,.009,.009,.014,s*.1],[1.604,.002,.002,.013,s*.095]], a => tint(0x524971, 0xe2eaff, max(0, cos(a + .98)) ** 3), 8)
      }
    }
  }
  if (rig?.face?.smile!==undefined) lips(f,c,style,rig)
  else if (detail) {
    const upper = woman ? 0x741223 : tint(shadow, 0x532937, .12)
    f.loft([[1.576,.013,.005,.121],[1.582,.022,.008,.122],[1.586,.022,.006,.123],
      [1.59,.02,.008,.123],[1.594,.011,.005,.121]], (a, j) => j === 2 ? 0x090812 : j < 2 ? tint(upper, 0xca4854, woman ? .32 : .05) : upper, 14,
      (p, a, j) => {
        if(rig?.face && j<3)p[3]=[rig.head,rig.face.lip,(j===2?.47:1)*(1-.37*sin(a)**2)]
        p[1] += .004 * sin(a) ** 2
        if (j === 4) p[1] -= .002 * cos(a) ** 2
        p[2] -= .005 * sin(a) ** 2
      })
  }
  if (hat) {
    f.oval(0, 1.697, -.022, .091, .101, .082, c.hair, 12, 6)
    if(style.role==='usher') {
      const slope=(p,a)=>{p[1]-=.012*cos(a)+.092*p[0]}
      f.loft([[1.697,.097,.111,.017],[1.749,.099,.116,.018],[1.8,.117,.121,.022],
        [1.824,.115,.118,.021],[1.831,.093,.101,.021]],c.coat,24,slope)
      for(const y of [1.714,1.797])f.loft([[y,.105,.124,.017],[y+.007,.105,.124,.017]],0xc9935e,24,slope,false)
      f.loft([[1.704,.099,.087,.071],[1.711,.101,.088,.071]],0x0c0a15,20,slope)
      f.oval(0,1.746,.14,.017,.019,.008,0xcd9355,12,6)
    } else fedora(f,c,style.role==='hero'||style.role==='watch'||style.gala)
  } else if(style.gala&&woman)wavedHair(f,c)
  else marcel(f, c, detail, woman)
}
