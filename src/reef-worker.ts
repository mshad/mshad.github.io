import { seabedScene } from './seabed.js'

let draw:ReturnType<typeof seabedScene>
self.onmessage=({data})=>{
  if(data.canvas)draw=seabedScene(data.canvas,data.life)
  draw(data.time,data.width,data.height,data.gentle)
  self.postMessage('ready')
}
