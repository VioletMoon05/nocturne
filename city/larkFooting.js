import { geometry as rail } from './lark.js'
import { CENTRAL as station, STAIRS as shaft } from './terminalPlan.js'
import { steps as tide, mid, sill, tread as lockTread, rise as lockRise } from './lockPlan.js'

// Flights face uphill. At a switchback the approach of the next flight
// overlaps the run-out of the last, both on the same horizontal ironwork.
const {stops,first,second,base,middle,half,low,high,steps,tread,rise,flight,landing}=rail
const elevated=stops.map(stop=>{
  const flights=[]
  for(const k of [0,1]){
    const up=k===0?-1:1,heel=stop.z+(k===0?high:low)
    for(const j of [0,1]){
      flights.push({x:k===0?first:second,z:heel+j*up*(flight+landing),
        base:(k===0?base:middle)+j*steps*rise,u:0,v:up,
        half,tread,steps,riser:rise,len:flight})
    }
  }
  return flights
})
const subway=[{
  x:station.x+shaft.x,z:station.z-shaft.end,base:station.lower,
  u:0,v:1,half:shaft.half,steps:shaft.steps,
  len:shaft.end-shaft.start,tread:(shaft.end-shaft.start)/shaft.steps,
  riser:(station.hall-station.lower)/shaft.steps,
  // Half-height first and last risers reduce the step off at either end.
  inset:.5
}]
const quay=[{
  x:tide.start,z:mid,base:sill,u:1,v:0,half:(tide.right-tide.left)*.5,
  steps:tide.n,len:tide.end-tide.start,tread:lockTread,riser:lockRise,rail:1.386
}]
export function railFlights(p) {
  if(p.x>tide.start-1.2&&p.x<tide.end+1.2&&p.z>tide.left&&p.z<tide.right)return quay
  if(p.x>first-half-.03 && p.x<second+half+.03 && p.y>-.08 && p.y<13.21) {
    const index=p.z<24?0:1
    if(Math.abs(p.z-stops[index].z)<12)return elevated[index]
  } else if(p.z<station.z-shaft.start+1.2 && p.z>station.z-shaft.end-1.2 &&
    Math.abs(p.x-station.x-shaft.x)<shaft.half+.03 && p.y<=station.hall+.18)
    return subway
}
