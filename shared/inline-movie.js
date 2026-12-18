// In the portable build a movie starts as an inline string. A blob provides
// the browser with a seekable backing store, without duplicating a long
// data URL on every scrub. Hosted media keeps its regular range requests.
// These URLs belong to the document, including Back/Forward cache restores.
const header='data:video/mp4;base64,'
export function movieSource(url){
  if(!url.startsWith(header))return url
  const data=url.slice(header.length)
  const pieces=[]
  if(typeof Uint8Array.fromBase64==='function'){
    pieces.push(Uint8Array.fromBase64(data))
  }else{
    // Stay on complete base64 quartets; bound temporary strings on mobile.
    const step=4*32768
    for(let i=0;i<data.length;i+=step){
      const raw=atob(data.slice(i,i+step))
      const bytes=new Uint8Array(raw.length)
      for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j)
      pieces.push(bytes)
    }
  }
  return URL.createObjectURL(new Blob(pieces,{type:'video/mp4'}))
}
