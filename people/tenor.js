import * as THREE from 'three'
import { cos, max, mix, sin, TAU, tint } from './form.js'
import { mouth } from './portrait.js'

const midnight = 0x100f1c, copper = 0x592c29, gold = 0xc78555, bright = 0xffdf9d
const line = (a, j) => {
  const high = max(0, cos(a + 1.04))
  const back = max(0, cos(a - 2.27))
  const body = tint(0x1a1827, copper, .13 + .11 * cos(a * 3) + .04 * sin(j * .49))
  return tint(tint(body, 0x705278, .4 * back ** 10), gold, .72 * high ** 24)
}

// Interpolate the section radii separately. This keeps the bell's lip sharp
// while the curved bow and crook of the horn read as a single drawn contour.
function bend(points, steps = 3) {
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
  const result = []
  for (let i = 0; i < points.length - 1; i++) {
    for (let j = 0; j < steps; j++) {
      const t = j / steps
      const p = path.getPoint((i + t) / (points.length - 1))
      const section=[...p.toArray(),mix(points[i][3],points[i+1][3],t)]
      if(points[i][4])section.push(mix(points[i][4],points[i+1][4],t))
      result.push(section)
    }
  }
  result.push(points.at(-1))
  return result
}

function ring(f, x, y, z, radius, wire, slope = 0, color = gold, n = 16) {
  const path = []
  for (let i = 0; i <= n; i++) {
    const a = TAU * i / n
    path.push([x + sin(a) * radius, y - cos(a) * radius * sin(slope), z + cos(a) * radius * cos(slope)])
  }
  f.sweep(path, wire, color, 6, false, [0, 1, 0])
}

const keyPos = y => .335 + (y - 1.49) * .102
const bore = y => .018 + (1.49 - y) * .036

export function tenor(f, bone) {
  f.at(bone)
  const crook = [
    [0,1.565,.201,.012], [0,1.56,.225,.012], [0,1.57,.273,.013],
    [0,1.564,.316,.014], [0,1.543,.334,.015], [0,1.49,.335,.017]
  ]
  f.sweep([[0,mouth[1],mouth[2]-.017,.007,.005],[0,1.582,.151,.012,.009],
    [0,1.573,.183,.014,.013],[0,1.566,.206,.013]], .01, 0x090a13, 12)
  f.sweep([[0,1.576,.173],[0,1.574,.178]], .0143, gold, 14)
  f.sweep(bend(crook, 4), .013, line, 18)
  f.stroke([[-.004,1.581,.235],[-.005,1.587,.28],[-.006,1.58,.318],[-.006,1.561,.342],[-.007,1.537,.353]], .0017, gold, 6, 15)
  f.stroke([[-.001,1.57,.276],[-.006,1.589,.276]], .0028, bright)
  f.sweep([[0,1.503,keyPos(1.503),.018],[0,1.38,keyPos(1.38),bore(1.38)],
    [0,1.01,keyPos(1.01),bore(1.01)],[0,.942,keyPos(.942),bore(.942)]], .02, line, 24)
  const bow = [
    [0,.95,keyPos(.95),.0375],[0,.911,.281,.039],[-.004,.872,.296,.04],
    [-.011,.851,.333,.041],[-.02,.854,.376,.043],[-.025,.878,.403,.045],
    [-.03,.917,.419,.046],[-.034,1.01,.426,.048],[-.038,1.072,.441,.053],
    [-.042,1.113,.46,.066],[-.045,1.135,.477,.081],[-.047,1.147,.488,.096]
  ]
  f.sweep(bend(bow), .04, line, 28, false)
  const bell = [
    [-.047,1.147,.488,.096],[-.046,1.14,.482,.082],[-.043,1.124,.468,.067],
    [-.04,1.094,.45,.052],[-.038,1.067,.441,.048],[-.033,1.01,.429,.042]
  ]
  f.sweep(bell, .07, (a, j) => tint(0x080917, 0x9d5136, max(0, cos(a + .88)) ** 4 * (.61 / (1 + j * j))), 28, false)
  f.oval(-.034,1.016,.43,.043,.04,.042, 0x070916, 16)
  ring(f, -.047, 1.147, .488, .096, .0039, .736, (a, j) => tint(0x98533b, bright, .4 + .4 * cos(.59 * j)), 32)
  for (const y of [1.498, 1.481, 1.426, 1.229, 1.198, 1.021, .957, .94]) {
    ring(f, 0, y, keyPos(y), bore(y) + .001, .0025, .102, y === 1.498 ? bright : 0xa05e41)
  }
  // Key cups, posts and pivot rods. The pearl touches sit just outside the bore.
  for (const s of [-1,1]) {
    for (const k of [0,1]) {
      const z = k ? .014 : -.01
      f.sweep([[s * .03,1.475,keyPos(1.475)+z],[s*.044,.971,keyPos(.971)+z]], .0025, k ? 0xa77253 : 0x513333, 6)
    }
    for (let i = 0; i < 9; i++) {
      const y = 1.448 - i * .057, z = keyPos(y)
      f.stroke([[s*bore(y)*.78,y,z],[s*(bore(y)+.012),y,z+.001],[s*(bore(y)+.013),y-.008,z+.014]], .0033, gold, 6)
    }
  }
  for (let i = 0; i < 12; i++) {
    const y = 1.451 - i * .04, z = keyPos(y), r = bore(y) + .006
    const s = i < 6 ? 1 : -1
    f.sweep([[0,y,z+r-.014],[0,y,z+r]], .016, copper, 12)
    f.sweep([[0,y,z+r],[0,y,z+r+.003]], .017, gold, 12)
    f.stroke([[s*(r+.008),y,z-.004],[s*(r+.008),y,z+.018],[s*.009,y,z+r+.007],[0,y,z+r+.008]], .0031, gold, 6)
    f.oval(s*.007, y, z+r+.008, .009, .009, .005, i===5 || i===11 ? gold : 0xb5a695, 8, 4)
  }
  for (let i = 0; i < 2; i++) {
    const y = 1.007 - i * .063
    f.sweep([[-.07,y,.427],[-.086,y,.427]], .025, midnight, 14)
    f.sweep([[-.085,y,.427],[-.088,y,.427]], .022, copper, 14)
    f.oval(-.089,y,.427,.006,.013,.013,gold,10,5)
  }
  f.stroke([[-.041,1.052,.393],[-.093,1.022,.386],[-.097,.949,.391],[-.077,.906,.421],[-.046,.895,.45]], .0038, gold, 6, 18)
  f.stroke([[-.033,1.012,.292],[-.05,1.028,.358],[-.06,1.01,.389]], .006, copper, 8)
  f.stroke([[-.036,.904,.257],[-.058,.863,.276],[-.066,.837,.323],[-.061,.846,.391],[-.062,.86,.405]], .0031, gold, 6, 16)
}

export function playingArms(f, rig, c) {
  for (const s of [-1, 1]) {
    const left = s === 1
    const y = left ? 1.351 : 1.087
    const z = keyPos(y)
    const cuff = [s*.112, y - .031, z - .066]
    const elbow = left ? [.238,1.154,.093] : [-.268,1.104,.005]
    const sleeve = [
      [s*.144,1.424,-.003,.061,.087],[s*.214,1.401,-.006,.074,.081],
      [s*.236,1.344,.004,.069,.074],[s*.248,1.217,.018,.057,.065],
      [s*.259,1.154,.008,.061,.066],[...elbow,.062,.066],
      [s*.244,elbow[1]-.016,elbow[2]+.046,.066,.062],
      [s*.207,elbow[1]-.02,elbow[2]+.091,.061,.059],
      [s*.144,mix(elbow[1],cuff[1],.7),cuff[2]-.036,.053,.052],[...cuff,.05,.048]
    ]
    f.at(rig.chest)
    f.sweep(bend(sleeve, 3), .07, (a, j) => tint(c.coat, c.trim,
      .17 * max(0, cos(a + .5)) ** 5 + (j === 3 ? .12 : 0)), 16)
    const knuckle = [s*.044, y + .013, z + .009]
    f.sweep([[...cuff,.047],[s*.094,y-.028,z-.047,.046]], .047, c.shirt, 14)
    f.sweep([[s*.091,y-.039,z-.044,.031],[s*.066,y-.011,z-.021,.048,.027],[...knuckle,.041,.021]],
      .03, a => tint(c.shade,c.skin,max(0,cos(a-.7))**3), 12, true, [0,1,0])
    f.stroke([[s*.071,y-.018,z-.029,.016],[s*.047,y+.02,z-.039,.014],[s*.014,y+.033,z-.036,.012],
      [-s*.008,y+.044,z-.031,.009]], .012, c.skin, 8)
    for (let i = 0; i < 4; i++) {
      f.at(rig.keys[(left ? 4 : 0) + i])
      const yy = y + .035 - i * .022, reach = i === 3 ? .012 : .002
      f.sweep([[s*.056,yy-.013,z-.002,.013],[s*.049,yy+.002,z+.023,.012],
        [s*.032,yy+.008,z+.041,.011],[s*(.014+reach),yy,z+.048,.009],
        [s*reach,yy-.009,z+.04,.007]], .011, (a, j) => tint(c.shade,c.skin,j===2?.94:.55), 8)
    }
  }
}
