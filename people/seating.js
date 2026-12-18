
import * as THREE from 'three'
import { fares } from './towncar.js'

// One seating plan for the boarding view, the street and the line of sight.
// Coordinates are metres in the vehicle frame, facing down the positive Z axis.
export const tramSeats=[
  {x:.295,z:4.217,eye:2.115,turn:0,look:-.034,tilt:.019},
  {x:-.731,z:2.706,eye:2.104,turn:1.932,look:.176,tilt:.179},
  {x:.731,z:2.587,eye:2.065,turn:-1.836,look:-.391,tilt:-.056},
  {x:-.406,z:-1.576,eye:2.298,turn:0,look:-.636,tilt:.082},
  {x:.727,z:-2.493,eye:2.123,turn:-1.119,look:.392,tilt:.051},
  {x:-.742,z:-.728,eye:2.057,turn:1.284,look:.234,tilt:.086},
  {x:.736,z:.074,eye:2.103,turn:-1.261,look:.196,tilt:.372}
]
export const benchRise=.138
export const carSeats=[0,1,2,3].map(v=>{
  const seats=[{x:.329,z:-.035,eye:1.304,turn:0}]
  if(fares[v])seats.push({...fares[v],eye:1.276,turn:0})
  return seats
})

export const busSeats=[
  {x:.5,z:1.647,eye:1.922,turn:0},
  {x:-.757,z:-1.87,eye:1.899,turn:Math.PI/2},
  {x:-.757,z:-.126,eye:1.899,turn:Math.PI/2},
  {x:.757,z:-1.025,eye:1.899,turn:-Math.PI/2},
  {x:.757,z:.739,eye:1.899,turn:-Math.PI/2},
  {x:.26,z:-2.862,eye:2.113,turn:-Math.PI/2}
]

// Blending a separate lift and settling motion keeps the head and coat from
// rotating in lockstep. Both ride the local seat frame as the vehicle brakes.
export function seatPose(vehicle,id) {
  return vehicle?.cabin?.seats[id]
}

// Reuse a single vehicle-local mark during a reaction, updated by the actual
// rendered rig. A subsequent shot can follow a ducking head between seats.
export function headMark(pose) {
  pose.measured=pose.age
  return pose.head??=new THREE.Vector3()
}

// A livery fixes a driver's uniform. Fares keep their portrait when the
// same registration passes from scheduled service to a parked coach.
export const driverPortrait=[7,8,1,0]
export const fareLook=[2,4,3,7,6,4,5,4,2,4,6,7,5]
