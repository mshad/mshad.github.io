import { reef } from './reef.js'

let draw:ReturnType<typeof reef>
self.onmessage=({data})=>{
  if(data.canvas)draw=reef(data.canvas)
  draw(data.time,data.width,data.height)
  self.postMessage('ready')
}
