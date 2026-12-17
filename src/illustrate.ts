import { paint } from './art.js'
import { Renderer } from './renderer.js'
import { jelly } from './jelly.js'

export function illustrate(canvas:HTMLCanvasElement|OffscreenCanvas,id:number,width:number){
  if(id>=0) return paint(canvas,id,width)
  canvas.width=canvas.height=width
  const renderer=new Renderer(canvas)
  renderer.load(jelly())
  renderer.draw({yaw:.25,pitch:.1,zoom:1,scale:1,opacity:1,points:false},{width:.5,height:.49})
}
