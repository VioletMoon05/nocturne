import * as THREE from 'three'
import { art, saxOffset } from '../render/atelier.js'
import { origin, phrase, tempo } from './foxtrot.js'
import { hold } from './hold.js'
import { pair } from './social.js'
import { ember } from './tailor.js'

export function createCompany(cast,city,camera) {
  const {add}=cast
  const patrons=[]
  function guest(style,x,z,yaw) {
    const a=add(style,x,96,z,yaw)
    patrons.push(a)
    return a
  }
  guest({role:'sax'},-3,saxOffset-9,art?1.608:1.33)
  const observer=guest({role:'sentinel',hat:false,variant:0},
    art?5.179:6.103,art?-15.452:-15.86,art?2.374:3.01)
  observer.position.y=96.023
  const finger=new THREE.Vector3()
  function fingertip(out) {
    if(observer.figure?.ember)return observer.figure.ember.toArray(out)
    const hand=observer.bones[observer.rig.arms[-1].hand]
    hand.localToWorld(finger.set(...ember)).toArray(out)
  }
  const pianist=guest({role:'pianist',hat:false,variant:4},-6.505,-5.551,-Math.PI/2)
  if (art) {
    guest({role:'lady'},7.618,3.44,2.741)
    guest({role:'bartender',variant:1},8.83,3.79,-1.73)
    guest({role:'watch',hat:true,variant:2},-8.358,5.22,-1.51).position.y=96.304
  } else {
    guest({role:'lady'},7.594,3.405,2.741)
    guest({role:'bartender',variant:1},9.547,6.11,-1.73)
    guest({role:'watch',hat:true,variant:2},-11.077,5.17,-1.51)
  }
  pair(
    guest({role:'gent',glass:true,variant:1},-6.68,.41,-.927),
    guest({role:'gown',variant:2,blonde:true,glass:true,size:.952},-7.7,.79,2.272)
  )
  pair(
    guest({role:'gent',variant:3,hat:true,size:1.034},9.73,-9.37,1.872),
    guest({role:'gown',glass:true,variant:1,size:.947},10.71,-9.72,-1.42)
  )
  pair(
    guest({role:'gent',variant:2,glass:true,build:1.08},art?5.808:6.02,9.89,-.688),
    guest({role:'gown',variant:4,blonde:true,size:.978},art?5.119:5.291,10.689,2.466)
  )
  guest({role:'gent',hat:true,variant:5},-6.55,-9.16,Math.PI)
  guest({role:'gent',variant:4,glass:true},46.4,-9.35,Math.PI)
  pair(
    guest({role:'gown',variant:2,glass:true,size:.961},54,5,1.32),
    guest({role:'gent',variant:1,hat:true},54.91,5.45,-1.988)
  )
  guest({role:'ladyClock',variant:3,size:.95},53.5,43.5,-.622)
  guest({role:'watch',hat:true,variant:3},54.31,43.6,-.824)
  // A second, quieter couple on the lounge floor share the band's
  // rhythm. They keep to the small closed figures between the tables.
  const floorX=-5.81,floorZ=9.53
  const lead=guest({role:'partner',variant:4,club:true,dance:true},floorX,floorZ,0)
  const follow=guest({role:'dancer',variant:4,club:true,dance:true,blonde:true,size:.946},floorX,floorZ,Math.PI)
  let last=null
  function social(t) {
    const eye=camera.position
    const range=(eye.x-floorX)**2+(eye.z-floorZ)**2+(eye.y-97)**2
    lead.active=follow.active=range<31**2
    if(!lead.active){last=null;return}
    if(range>15**2&&last!==null&&t>=last&&t-last<.044)return
    const dt=last===null?0:Math.max(0,t-last)
    last=t
    const figure=phrase(t*tempo+13.37,Infinity,0)
    hold(lead,follow,figure,dt)
    for(const a of [lead,follow]) {
      a.position.x+=floorX-origin.x
      a.position.z+=floorZ-origin.z
      a.position.y=96
    }
  }
  function clear(x,y,z,r=.29) {
    if (y<95.5) return true
    if ((x-floorX)**2+(z-floorZ)**2 < (r+1.052)**2)return false
    for(const p of patrons) {
      if ((p.position.x-x)**2 + (p.position.z-z)**2 < (r+.245)**2) return false
    }
    return true
  }
  return {patrons,clear,fingertip,pianist,piano:pianist.scoreKeys,update:social}
}
