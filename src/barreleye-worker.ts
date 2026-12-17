import { barreleye } from './barreleye.js'

let draw:ReturnType<typeof barreleye>
self.onmessage=({data})=>{
  if(data.canvas)draw=barreleye(data.canvas)
  draw(data.time,data.progress,data.escape)
  self.postMessage('ready')
}
