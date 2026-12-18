import {galleryArc} from './galleryArch.js'

// Star Avenue. Two curved transfer galleries take the corners over the two
// approaches. They meet the towers square to the wall, above the marquees.
// The narrow inspection bridge overhead runs across the void at a skew.
export function expressGallery(ctx,d,tools){
  const arcs=galleryArc(ctx,d,tools)
  arcs({
    type:'works',bays:16,half:1.92,rise:2.459,
    route:[
      [[92.044,12.42],[92.044,23.431],[79.74,16.733],[79.74,24.828]],
      [[79.74,24.828],[79.74,30.255],[86.332,29.092],[86.332,35.59]]
    ],
    start:16.445,end:14.641,camber:.42
  })
  arcs({
    type:'office',bays:18,half:2.246,rise:2.726,
    route:[
      [[53.822,12.367],[53.822,19.451],[39.125,12.783],[39.125,23.565]],
      [[39.125,23.565],[39.125,32.3],[48.14,28.288],[48.14,35.649]]
    ],
    start:21.993,end:19.111,camber:.67
  })
  arcs({
    type:'skew',bays:16,half:1.34,rise:2.416,
    route:[
      [[97.1,12.365],[97.1,21.141],[78.431,21.512],[70.038,26.358]],
      [[70.038,26.358],[63.77,29.977],[53.632,31.297],[53.632,35.644]]
    ],
    start:30.528,end:31.762,camber:.621
  })
}
