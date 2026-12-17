import { illustrate } from './illustrate.js'

self.onmessage=({data:{id,width}})=>{
  const canvas=new OffscreenCanvas(width,width)
  illustrate(canvas,id,width)
  const bitmap=canvas.transferToImageBitmap()
  self.postMessage({id,bitmap},{transfer:[bitmap]})
}
