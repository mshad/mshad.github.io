import { moonJelly } from './medusa.js'

let draw:ReturnType<typeof moonJelly>
self.onmessage=({data})=>{
  if(data.canvas)draw=moonJelly(data.canvas)
  draw(data.time,data.turn,data.spin)
  self.postMessage('ready')
}
