import { doorstep } from '../people/doorstep.js'
import { clockPose } from '../city/chime.js'
import { rivergate } from '../city/river.js'
import { art } from '../render/atelier.js'

// Keep the plate's illustrations separate from the paving stones where a
// visitor arrives. In particular, the Sounding is out in the river.
const catalogue = [
  ['Star Avenue', [
    ['hotel', 2,14, 'tower', 'Hotel Nocturne', 'Star Avenue', 'The glass lift runs from the pavement to the Opal Room.'],
    ['street', -3.81,16.26, 'lamp', 'Star Avenue', 'Hotel Nocturne', 'Step out under the canopy and follow the tram bells east.'],
    ['avenue', 7.09,15.82, 'street', 'The crossing', 'Star & Park', 'Watch for a gap in the traffic between the hotel and the cafés.'],
    ['rail', 15,16, 'street', 'Brass View', 'Star & Park', 'Take a running start at the brass rail to vault it.'],
    ['royallights', 48,48, 'mask', 'The Royale', 'Star Avenue', 'Cross the tracks beneath the bronze mask for the late show.'],
    ['cinema', 48,49.2, 'film', 'The Royale auditorium', 'Star Avenue', 'Slip inside the theatre for a seat by the screen.'],
    ['mercer', 96,48, 'arcade', 'Mercer Arcade', 'Star Avenue & Mercer', 'Follow the glass arcade to the clockwork North Star.'],
    ['carlton', 77,25, 'tower', 'The Carlton', 'Star Avenue East', 'A portrait turns above the corner under the elevated line.'],
    ['starlight', 61,12, 'music', 'Starlight', 'Park & Star', 'Look for the band in the windows beneath the brass saxophone.'],
    ['arcadia', 48,0, 'book', 'Arcadia Books', 'Park & Crown', 'Watch the stars climb the rose window above the open atlas.'],
    ['violetta', 14,43, 'flower', 'Violetta', 'Park & Belmont', 'Walk between the flower boxes as the first deliveries arrive.'],
    ['aster', -13,52, 'dome', 'Aster Court', 'Lexington to Park', 'Take the west arch to see the brass swifts circle the sun.'],
    ['lantern', -5,-7, 'lamp', 'Lantern Passage', 'Behind the hotel', 'Climb the stairs to look down on a tiny clockwork city.'],
    ['gramophone', -48,48, 'music', 'Recital Row', 'Star Avenue West', 'Head east past the record shops to the copper arch.'],
    ['underpass', -48,0, 'bridge', 'Under the El', 'Lexington & Star', 'Stand beneath the ironwork as the train rattles overhead.'],
    ['monarch', -48,11.87, 'motor', 'Monarch showroom', 'Star Avenue West', 'Step inside for a closer look at the polished coachwork.'],
    ['herald', -96,0, 'book', 'The Herald', 'Star Avenue West', 'Step past the ticker and watch the late edition go to press.'],
  ]],
  ['Rooftops', [
    ['rooftop', -1.29,-5.08, 'moon', 'Roof garden', 'Hotel Nocturne', 'Listen to the saxophone on the terrace above the avenue.'],
    ['lounge', 5.73,4.23, 'glass', 'The Opal Room', 'Hotel Nocturne', 'Take a place at the bar beneath the pendant lights.'],
    ['piano', -5.32,-4.64, 'piano', 'Grand piano', 'The Opal Room', 'Sit in with the pianist and play a few bars.'],
    ['window', -7.56,5.51, 'arcade', 'West window', 'The Opal Room', 'Look out over Lexington through the tall glass arches.'],
    ['skyline', 4.75,-11.87, 'tower', 'Skyline', 'Hotel Nocturne', 'The northern terrace looks out over the city lights.'],
    ['dock', -17.66,-11.68, 'balloon', 'West berth', 'Hotel Nocturne', 'The balloon moors just beyond the rooftop rail.'],
    ['lift', .26,14.94, 'lift', 'Glass elevator', 'Hotel Nocturne', 'Ride the lift down to the lights of Star Avenue.'],
    ['bridge', 13.54,-6, 'bridge', 'Sky bridge', 'Hotel Nocturne', 'Walk east across the glass span to Meridian garden.'],
    ['meridian', 39.51,-4.87, 'flower', 'Meridian garden', 'Across the sky bridge', 'Go north for the ballroom or south for the clock tower.'],
    ['ballroom', 52.41,-48, 'music', 'The ballroom', 'North of Meridian', 'Take the floor with the orchestra and turn to the beat.'],
    ['clock', 48,43, 'clock', 'Clock tower', 'South of Meridian', 'Cross the narrow gallery to see the great dial up close.'],
    ['midnight', 85.43,1.36, 'moon', 'Strike midnight', 'The observatory', 'Wind the clock and watch the city light up.'],
  ]],
  ['Rides', [
    ['tram', 0,17.62, 'tram', 'Line 24', 'Opal Room stop', 'Take the streetcar along Star Avenue. Request a stop to get off.'],
    ['elevated', -28.2,-48, 'tram', 'The Lark', 'Lexington', 'Ride the elevated train between Larkspur and South Foundry.'],
    ['roadster', 7.92,16.54, 'motor', 'Opal parking bay', 'Star Avenue', 'Look for the open roadster by the hotel. Take the wheel.'],
    ['balloon', -17.66,-11.68, 'balloon', 'Balloon flight', 'West berth', 'Board at the rooftop gate for a flight above the towers.'],
    ['pier', 24,176.35, 'wheel', 'Empress gate', 'Riverside', 'Call a car at the middle gate for a turn on the wheel.'],
    ['boat', 222.72,46.72, 'ship', 'The Vesper', 'Rivergate pier', 'Take the helm and steer between the bridges.'],
  ]],
  ['Crown & Orchard', [
    ['lane', 0,-48, 'lamp', 'Brindle Lane', 'Crown to Orchard', 'Follow the passage to the gramophone in the Ruby’s back court.'],
    ['larkspur', -48,-48, 'tram', 'Larkspur', 'Lexington & Crown', 'Climb the station stairs for the train to South Foundry.'],
    ['heron', 95,-48, 'clock', 'The Heron', 'Mercer & Crown', 'Look for the waiters crossing between the towers behind the clock.'],
    ['jade', 48,-96, 'lamp', 'Jade Dragon', 'Park & Orchard', 'Follow the silk shops under the lanterns to the pearl fountain.'],
    ['morrow', 0,-96, 'clock', 'Morrow & Sons', 'Orchard Street', 'Watch the planets turn inside the clockmaker’s hall.'],
    ['argent', 96,-96, 'bank', 'Argent Exchange', 'Orchard & Mercer', 'Beneath the bronze bull, the clearing desks are still open.'],
    ['winter', -96,-144, 'flower', 'Winter Garden', 'Vander & Grand', 'Wait by the pool under the glass dome for the moon orchid to open.'],
    ['nacre', 144,-96, 'waves', 'Nacre Baths', 'Vander & Montrose', 'Follow the fish through the steam to the far end of the pool.'],
  ]],
  ['North Quay', [
    ['terminal', -72,-177, 'tram', 'Grand Central', 'North Quay', 'Pass beneath the fan clock for the night mail on Platform 1.'],
    ['exchange', -120,-177, 'bank', 'The Exchange', 'Madison & North Quay', 'The evening quotations run beneath the scales of Justice.'],
    ['palmcourt', -24,-177, 'glass', 'Palm Court', 'Lexington & North Quay', 'Follow the palms to the terrace with its brass menu cases.'],
    ['westernwire', 24,-177, 'tower', 'Western Wire', 'Park & North Quay', 'Watch for the travelling mail car by the sorting gallery.'],
    ['caravan', 72,-177, 'tram', 'Caravan', 'Mercer & North Quay', 'Night parcels wait behind the grille below the freight coach.'],
    ['coastal', 120,-177, 'ship', 'Coastal Line', 'Montrose & North Quay', 'The flying boat marks the booking office by the lighthouse.'],
    ['beacon', 177,-168, 'lamp', 'East Quay Light', 'North Quay', 'The lamp above the shops sweeps the street in long arcs.'],
  ]],
  ['West Quay', [
    ['weststation', -144,0, 'tram', 'West Station', 'West Quay', 'Meet under the sunburst clock for Line 24 across town.'],
    ['aurore', -132,-48, 'flower', 'Maison Aurore', 'Madison & Crown', 'Walk beneath the feathers to see the gowns in the windows.'],
    ['savoy', -157,-144, 'dome', 'Savoy', 'West Quay', 'Follow the curve of the leaded dome to the side street.'],
    ['vander', -158,-120, 'arcade', 'Peacock Gallery', 'Vander', 'A peacock guards the glass gallery between the towers.'],
    ['radiohall', -143,73, 'music', 'Radio Hall', 'Madison & Belmont', 'At the window the needle keeps time with the band.'],
    ['mayfair', -119,87, 'flower', 'Mayfair', 'Madison & Monroe', 'A camellia hangs above the canopy on the way to the market.'],
    ['peacock', -177,120, 'flower', 'Peacock Market', 'West Quay & Monroe', 'Catch the evening flower delivery under the peacock’s fan.'],
    ['madison', -144,144, 'tower', 'Madison Row', 'Madison & Monroe', 'Climb the brownstone steps to see the parlour windows.'],
  ]],
  ['East Quay', [
    ['eastgate', 140,0, 'tram', 'East Gate', 'East Quay', 'The last eastbound tram turns here for the return journey.'],
    ['liner', 177,-120, 'ship', 'Ocean Revue', 'East Quay & Vander', 'Look through the round windows in the prow of the Palace.'],
    ['nautilus', 177,-72, 'waves', 'The Shell Baths', 'East Quay & Orchard', 'A nautilus of carved ribs and glowing glass marks the baths.'],
    ['freighter', 163,83, 'ship', 'Marine Works', 'East Quay & Monroe', 'Watch the shipyard crane turn a bronze screw over the quay.'],
    ['clipper', 145,120, 'ship', 'South Wharf', 'Monroe & East Quay', 'Look beneath the clipper for the brass compass roses.'],
  ]],
  ['Riverside', [
    ['empress', 24,177, 'wheel', 'The Empress', 'Park & Riverside', 'Walk between the seahorse and the fox towards the wheel.'],
    ['foundry', -48,96, 'tram', 'South Foundry', 'Lexington & Monroe', 'Watch the brass owl spread its wings above the street.'],
    ['casting', -48,109, 'bank', 'Casting Hall', 'Lexington & Monroe', 'The night shift pours molten metal behind the guard rail.'],
    ['helmsman', 120,157, 'waves', 'Deep Sea', 'Montrose & Riverside', 'Follow the arches under the bronze diving helmet to the harbour.'],
  ]],
  ['Rivergate', [
    ['marina', 222.72,46.72, 'ship', 'Rivergate pier', 'Rivergate', 'Walk out along the landing to board the Vesper.'],
    ['nightmarket', 211,25, 'fish', 'Lanternfish Market', 'Rivergate', 'Head north to watch the night’s catch come ashore.'],
    ['bridgewalk', 215,-99, 'bridge', 'Blackwater Bridge', 'North embankment', 'Look for the tide clerk at work by the stairs under the iron arch.'],
    ['sounding', 239.23,16.47, 'fish', 'The Sounding', 'Vesper Reach', 'Listen for the bell as a copper sturgeon rises from the water.'],
    ['quay', 215,71, 'ship', 'North Star', 'Rivergate', 'Listen for the steam whistle beneath the three red funnels.'],
    ['southpoint', 216,150, 'bridge', 'South Point', 'South wharf', 'Wait for a train to cross the suspension bridge.'],
  ]],
]

const clock = [clockPose.x - .984*Math.cos(clockPose.angle) + 1.112*Math.sin(clockPose.angle),
  clockPose.z + .984*Math.sin(clockPose.angle) + 1.112*Math.cos(clockPose.angle)]

// The walking route leads to an accessible door, platform or promenade.
// A fast visit still starts at the original camera angle in people.teleport.
const onFoot = {
  hotel:[0,17.65], royallights:[48,34], mercer:doorstep.mercer, carlton:[79.5,30.5],
  starlight:[62,12.5], arcadia:doorstep.arcadia, gramophone:doorstep.recital,
  underpass:[-24,16], herald:[-96,14], lane:doorstep.lane, lantern:doorstep.lantern,
  violetta:doorstep.violetta, aster:doorstep.aster, larkspur:doorstep.larkspur,
  heron:[82,-48], jade:doorstep.pearl, morrow:[-.5,-91], argent:doorstep.clearing,
  winter:[-93.5,-141], nacre:[135,-97.5], weststation:doorstep.weststation,
  aurore:[-130,-48], savoy:[-158,-144], vander:[-156,-113], radiohall:[-142,79],
  mayfair:[-113,87.5], madison:[-130,145], eastgate:doorstep.eastgate,
  freighter:[161,83], clipper:[145,127], empress:doorstep.pier, foundry:[-47,103],
  casting:doorstep.casting, helmsman:[127,158], sounding:doorstep.sounding,
  quay:[211,71], southpoint:doorstep.southpoint, midnight:clock
}

export const places = catalogue.flatMap(([section, rows]) => rows.map(([id,x,z,icon,title,address,text]) => {
  const level = section === 'Rooftops' || id === 'balloon' ? 'roof' : id === 'elevated' ? 'platform' : 'street'
  const [u,v] = onFoot[id] || [x,z]
  return {id,title,address,text,x,z,icon,level,section,entrance:{x:u,z:v,level}}
})).filter(p => (rivergate || p.x < 178) && (art || !doorstep[p.id]))

export const byId = new Map(places.map(place => [place.id,place]))

export function directory(city) {
  const all = places.filter(p => p.id !== 'elevated' || city.elevated?.available)
  const first = ['royallights','hotel','mercer','terminal','winter','weststation','empress','bridgewalk','nightmarket']
  const name = p => p.title.replace(/^The /,'')
  return [
    {title:'Highlights',rows:first.map(id => byId.get(id)).filter(Boolean)},
    ...catalogue.map(([title]) => ({title,rows:all.filter(p => p.section === title)})),
    {title:'All places',rows:all.slice().sort((a,b) => name(a).localeCompare(name(b),'en'))}
  ].filter(section => section.rows.length)
}

// Single-weight miniature engravings. Keep each silhouette readable in the
// 16-pixel centre of a pin as well as at the head of a directory entry.
export const icons = {
  tower:'M3 21h18M5 21V10h4V5h3V2m0 3h3v5h4v11M9 10v10m6-10v10m-3-12v4m0 3v3',
  lamp:'M12 21v-7M8 21h8M9 14 6 6h12l-3 8ZM6 6l6-4 6 4m-6 3v2',
  street:'M3 21 9 3m12 18L15 3M12 4v2m0 4v3m0 4v4',
  mask:'M3 4Q12 8 21 4C21 15 17 21 12 21S3 15 3 4ZM6.5 9l3 1m5 0 3-1m-9 6q3.5 4 7 0',
  film:'M2 5h20v14H2zM3 9h18M3 15h18M7 6v3m5-3v3m5-3v3M7 15v3m5-3v3m5-3v3',
  arcade:'M3 21V10a9 8 0 0 1 18 0v11m-14 0V10a5 4 0 0 1 10 0v11M2 12h6m8 0h6M12 2v4',
  music:'M8.5 16.5A3.5 2.5 0 1 1 5 14h3.5V6L20 3v11a3.5 2.5 0 1 1-3.5-2.5H20m-11.5-2L20 6.5',
  book:'M12 7Q7 4 2 5v13q5-1 10 2 5-3 10-2V5q-5-1-10 2v13',
  flower:'M12 21v-8C5 13 5 7 12 2c7 5 7 11 0 11ZM2 9q0 9 10 9M22 9q0 9-10 9',
  dome:'M2 21h20M4 21V11a8 8 0 0 1 16 0v10M2 12h20M12 3Q7 8 8 12m4-9q5 5 4 9m-6 9v-5h4v5',
  bridge:'M1 18h22M5 21V4m14 17V4M1 13l4-7q7 12 14 0l4 7M9 11v7m6-7v7',
  motor:'M3 17h18v-6l-3-6H6l-3 6ZM3 11h18M6 14h1m10 0h1M5 17v3m14-3v3',
  moon:'M13 2A10 10 0 1 0 22 15 9 9 0 0 1 13 2ZM18 3v6m-3-3h6',
  glass:'M3 4h18l-9 10ZM12 14v7m-5 0h10M6 8h12',
  piano:'M2 5h20v14H2ZM7 5v14m5-14v14m5-14v14M6 6v6h2V6m3 0v6h2V6m3 0v6h2V6',
  balloon:'M10 17Q5 13 5 9a7 7 0 0 1 14 0q0 4-5 8ZM12 2q-6 8 0 15 6-7 0-15ZM10 20h4v2h-4z',
  lift:'M3 21V3h18v18zM8 16V8l-2 2m2-2 2 2m6-2v8l-2-2m2 2 2-2',
  clock:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM12 6v6l4 2',
  tram:'M5 5h14v12H5ZM5 12h14M12 5v7M9 2h6m-3 0v3M8 17l-4 5m12-5 4 5M8 15h.4m7.2 0h.4',
  wheel:'M12 2a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM3 11h18M12 2v9L6 22m6-11 6 11M6 5l6 6 6-6',
  ship:'M2 13l10-3 10 3-4 6H6ZM6 12V6h12v6M10 6V3h4v3M12 10v8M4 22h16',
  bank:'M2 8l10-6 10 6ZM6 11v7m6-7v7m6-7v7M2 21h20',
  waves:'M2 7q2.5-4 5 0t5 0 5 0 5 0M2 13q2.5-4 5 0t5 0 5 0 5 0M2 19q2.5-4 5 0t5 0 5 0 5 0',
  fish:'M2 12Q8 2 17 12L22 7v10l-5-5Q8 22 2 12ZM7 11h.4',
}

export function placeIcon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`
}
