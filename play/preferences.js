const storageKey='nocturne.settings.v1'
const defaults={quality:'Auto',limit:0,master:90,music:80,effects:100,mouse:100,stick:100,invert:false,
  deadzone:16,vibration:true,hints:true,motion:false}
const ranges={master:[0,100],music:[0,100],effects:[0,100],mouse:[25,200],stick:[25,200],deadzone:[5,35]}
export function normalise(saved={},reduce=false){
  const prefs={...defaults,motion:reduce}
  for(const key of Object.keys(prefs)){
    const value=saved?.[key]
    if(key==='quality'&&['Auto','Light','High','Ultra','Cinematic'].includes(value))prefs.quality=value
    if(key==='limit'&&[0,30,60,120].includes(value))prefs.limit=value
    if(typeof prefs[key]==='boolean'&&typeof value==='boolean')prefs[key]=value
    if(key in ranges&&Number.isFinite(value)){
      const [lo,hi]=ranges[key]
      prefs[key]=Math.max(lo,Math.min(hi,Math.round(value)))
    }
  }
  return prefs
}
export function readPreferences(){
  let saved
  try {saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
  return normalise(saved,matchMedia('(prefers-reduced-motion:reduce)').matches)
}
export function persist(prefs,key,value){
  if(!Object.hasOwn(defaults,key))return
  prefs[key]=normalise({[key]:value})[key]
  try {localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{}
}
