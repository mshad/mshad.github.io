import { bloodBelly } from './blood-belly.js'

let draw:ReturnType<typeof bloodBelly>
self.onmessage=({data})=>{
  if(data.canvas)draw=bloodBelly(data.canvas)
  draw(data)
  self.postMessage('ready')
}
