import { Renderer } from './renderer.js'

const canvas=new OffscreenCanvas(1,1)
const renderer=new Renderer(canvas,true)
self.onmessage=({data})=>{
  if(data.splats){
    renderer.load(data.splats,data.weights)
    return
  }
  if(canvas.width!==data.w || canvas.height!==data.h){
    canvas.width=data.w
    canvas.height=data.h
  }
  renderer.draw(data.view,{width:1,height:1/.94})
  const image=canvas.transferToImageBitmap()
  self.postMessage(image,{transfer:[image]})
}
