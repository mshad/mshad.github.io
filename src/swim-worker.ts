import { angler } from './angler.js'
import { Renderer, type View } from './renderer.js'

// Keep CPU splat rasterization off the scroll and plankton animation thread.
const canvas=new OffscreenCanvas(1,1)
const renderer=new Renderer(canvas,true)
const {splats,weights}=angler(true)
renderer.load(splats,weights)
self.onmessage=({data}:{data:{camera:View,size:number}})=>{
  if(canvas.width!==data.size)canvas.width=canvas.height=data.size
  renderer.draw(data.camera,{width:.5,height:.532})
  const image=canvas.transferToImageBitmap()
  self.postMessage(image,{transfer:[image]})
}
