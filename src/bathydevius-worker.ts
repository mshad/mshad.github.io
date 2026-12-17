import { bathydevius } from './bathydevius.js'

let draw:ReturnType<typeof bathydevius>
self.onmessage=({data})=>{
  if(data.canvas)draw=bathydevius(data.canvas)
  draw(data.time,data.progress,data.gentle)
  self.postMessage('ready')
}
