import * as THREE from 'three'
import { Channel, Triangles, packedBounds } from '../city/packed.js'

export const TAU = Math.PI * 2
export const { sin, cos, abs, max, min, atan2, sqrt } = Math
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = t => (t = clamp(t), t * t * (3 - 2 * t))
export const damp = (k, dt) => 1 - Math.exp(-k * dt)
export const angle = (a, b, t) => a + atan2(sin(b - a), cos(b - a)) * t

// At this range even the tallest street guest occupies ~100 pixels at
// 1080p. The close lens keeps fine embroidery, spokes and dashboard dials
// over a greater distance. Walking over a boundary never flips both ways.
export const detailRange = camera => clamp(9.46/Math.tan((camera?.fov??52)*Math.PI/360),19.1,29.8)

const palette = new Map()
function channels(value) {
  if (typeof value !== 'number') return value
  if (!palette.has(value)) palette.set(value, new THREE.Color(value).toArray())
  return palette.get(value)
}

// Work in linear light so a painted stroke fades naturally into the base cloth.
export function tint(value, other, t) {
  const a = channels(value), b = channels(other)
  t = clamp(t)
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
}

// Loft, sweep and appliqué are all written directly to a single indexed surface.
// The optional skin can be one bone or [first, second, influence of second].
export class Form {
  constructor(skinned = false) {
    // Tailoring edits the positions before packing. Retain full precision
    // for those edits and use the final channel widths everywhere else.
    this.points = new Channel(Float64Array)
    this.colors = new Channel()
    this.triangles = new Triangles()
    this.skin = skinned ? new Channel(Uint16Array) : null
    this.weights = skinned ? new Channel() : null
    this.bone = 0
    this.sections = []
  }

  get positions() { return this.points.view() }
  // Coach trim appends triangles and mirrored accessories reverse them.
  // Only these direct edits require a writable, growable list.
  get indices() {
    if (this.triangles instanceof Triangles) this.triangles = Array.from(this.triangles.view())
    return this.triangles
  }

  at(bone) {
    this.bone = bone
    return this
  }

  material(index) {
    this.sections.push({ start: this.triangles.length, material: index })
  }

  vertex(p, color, skin = this.bone) {
    const n = this.points.length / 3
    const c = channels(color)
    this.points.triple(p[0], p[1], p[2])
    this.colors.triple(c[0], c[1], c[2])
    if (this.skin) {
      if (typeof skin === 'function') skin = skin(...p)
      const dual = Array.isArray(skin)
      const w = dual ? clamp(skin[2]) : 0
      this.skin.quad(dual ? skin[0] : skin, dual ? skin[1] : 0, 0, 0)
      this.weights.quad(1 - w, w, 0, 0)
    }
    return n
  }

  grid(cols, rows, point, color, closed = true, caps = false) {
    const base = this.points.length / 3
    const width = closed ? cols : cols + 1
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < width; i++) {
        const a = TAU * i / cols
        const p = point(a, j, i)
        this.vertex(p, typeof color === 'function' ? color(a, j, i, p) : color, p[3])
      }
      if (j === 0) continue
      const s = base + width * (j - 1)
      for (let i = 0; i < cols; i++) {
        const a = s + i, b = s + (i + 1) % width
        this.triangles.push(a, b, a + width, b, b + width, a + width)
      }
    }
    if (caps) {
      const end = base + width * rows
      for (let i = 1; i < width - 1; i++) {
        this.triangles.push(base, base + i + 1, base + i, end, end + i, end + i + 1)
      }
    }
    return this
  }

  // Horizontal sections, in ascending y order. Row = [y, rx, rz, z, x, skin].
  loft(rows, color, n = 12, shape, caps = true) {
    return this.grid(n, rows.length - 1, (a, j, i) => {
      const [y, rx, rz = rx, z = 0, x = 0, skin] = rows[j]
      const p = [x + rx * sin(a), y, z + rz * cos(a), skin]
      return shape ? shape(p, a, j, i) || p : p
    }, color, true, caps)
  }

  oval(x, y, z, rx, ry, rz, color, n = 10, m = 6, shape) {
    const rows = []
    for (let i = 0; i <= m; i++) {
      const a = Math.PI * (i / m - 0.5)
      rows.push([y + ry * sin(a), rx * cos(a), rz * cos(a), z, x])
    }
    return this.loft(rows, color, n, shape, false)
  }

  // Carry a perpendicular frame down a 3D curve to avoid flips at a bend.
  // A point's fourth coordinate can override radius, and the fifth adds ovality.
  sweep(points, radius, color, n = 8, caps = true, axis = [1, 0, 0]) {
    const u = new THREE.Vector3(...axis)
    const v = new THREE.Vector3(), tangent = new THREE.Vector3()
    return this.grid(n, points.length - 1, (a, j, i) => {
      const p = points[j]
      if (!i) {
        const a0 = points[max(0, j - 1)], a1 = points[min(points.length - 1, j + 1)]
        tangent.set(a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]).normalize()
        if (abs(u.dot(tangent)) > .999) {
          if (abs(tangent.y) < .9) u.set(0, 1, 0)
          else u.set(0, 0, 1)
        }
        u.addScaledVector(tangent, -u.dot(tangent)).normalize()
        v.crossVectors(u, tangent)
      }
      const r = p[3] ?? radius, h = sin(a) * r, k = cos(a) * (p[4] ?? r)
      return [p[0] + u.x * h + v.x * k, p[1] + u.y * h + v.y * k, p[2] + u.z * h + v.z * k, p[5]]
    }, color, true, caps)
  }

  stroke(points, radius, color, n = 5, steps = 0) {
    if (steps) {
      const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
      points = path.getPoints(steps).map(v => v.toArray())
    }
    return this.sweep(points, radius, color, n)
  }

  // Polygon windings matter for the edge shader, even on double-sided cloth.
  patch(points, color, reverse = false) {
    const start = this.points.length / 3
    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      const c = typeof color === 'function' ? color(p, i) : color
      this.vertex(p, c, p[3])
      if (i > 1) {
        if (reverse) this.triangles.push(start, start + i, start + i - 1)
        else this.triangles.push(start, start + i - 1, start + i)
      }
    }
    return this
  }

  surface() {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', this.points.attribute(3))
    geo.setAttribute('color', this.colors.attribute(3))
    if (this.skin) {
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.skin.view(), 4))
      geo.setAttribute('skinWeight', this.weights.attribute(4))
    }
    geo.setIndex(this.triangles instanceof Triangles
      ? this.triangles.index(this.points.length / 3) : this.triangles)
    geo.computeVertexNormals()
    packedBounds(geo)
    for (let i = 0; i < this.sections.length; i++) {
      const { start, material } = this.sections[i]
      const end = this.sections[i + 1]?.start ?? this.triangles.length
      geo.addGroup(start, end - start, material)
    }
    return geo
  }
}
