import { Cloud } from './cloud.js'
import { Renderer } from './renderer.js'
import { mantis, type CapturedPointer, type ShrimpTarget } from './shrimp.js'
import { jointCount } from './swim.js'

// Keep the black contour opaque even when the shrimp renders at low resolution.
function pointerSprite(){
  const rows=[
    '##',
    '###',
    '####',
    '##o##',
    '##oo##',
    '##ooo##',
    '##oooo##',
    '##ooooo##',
    '##oooooo##',
    '##ooooooo##',
    '##oooooooo##',
    '##ooooooooo##',
    '##oooooooooo##',
    '##ooooooooooo##',
    '##oooooo########',
    '##ooo##oo#######',
    '##oo###ooo##',
    '##o## ##oo##',
    '####  ##ooo##',
    '###    ##oo##',
    '##     ##ooo##',
    '        #####',
    '         ##'
  ]
  const sprite=document.createElement('canvas')
  sprite.width=16
  sprite.height=rows.length
  sprite.hidden=true
  sprite.setAttribute('aria-hidden','true')
  sprite.style.cssText='position:absolute;left:calc(50vw - var(--edge));bottom:0;translate:-50% 50%;image-rendering:pixelated;pointer-events:none'
  const ctx=sprite.getContext('2d')!
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
      if(row[x]===' ')continue
      ctx.fillStyle=row[x]==='#'?'#000':'#fff'
      ctx.fillRect(x,y,1,1)
    }
  })
  return sprite
}

// Pose and translate on every display frame, independently of the reef.
// Only software rasterization runs asynchronously, with one frame in flight.
export function shrimpView(canvas:HTMLCanvasElement,onCapture:(caught:boolean)=>void){
  const sprite=pointerSprite()
  canvas.after(sprite)
  let pointer:CapturedPointer|undefined
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false})
  const pose=new Float32Array(jointCount*16)
  let renderer=new Renderer(canvas)
  let worker:Worker|undefined,busy=false
  let aspect=0,animate:ReturnType<typeof mantis>
  canvas.addEventListener('webglcontextlost',event=>event.preventDefault())
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer=new Renderer(canvas)
    aspect=0
  })
  if(!gl && typeof Worker!=='undefined' && typeof OffscreenCanvas!=='undefined'){
    try{
      worker=new Worker(new URL('./shrimp-worker.js',import.meta.url),{type:'module'})
      worker.onmessage=({data:image}:{data:ImageBitmap})=>{
        busy=false
        const ctx=canvas.getContext('2d')!
        ctx.clearRect(0,0,canvas.width,canvas.height)
        ctx.drawImage(image,0,0,canvas.width,canvas.height)
        image.close()
      }
      worker.onerror=()=>{
        worker?.terminate()
        worker=undefined
        busy=false
        aspect=0
      }
    }catch{worker=undefined}
  }
  return (time:number,width:number,cssHeight:number,target?:ShrimpTarget,gentle=false)=>{
    if(Math.abs(aspect-width)>.005){
      aspect=width
      const cloud=new Cloud(4163412797),bindings:number[]=[]
      onCapture(false)
      animate=mantis(cloud,bindings,width,0,onCapture,p=>{pointer=p})
      const splats=cloud.finish(),weights=new Float32Array(bindings)
      if(worker)worker.postMessage({splats,weights},[splats.buffer,weights.buffer])
      else renderer.load(splats,weights)
    }
    pointer=undefined
    const offset=animate(pose,time,target,gentle)*cssHeight
    canvas.style.transform=`translate3d(calc(-50% + ${offset}px),0,0)`
    sprite.hidden=!pointer
    if(pointer){
      const {x,y,scale,tilt}=pointer
      sprite.style.transform=`translate(${offset+x*cssHeight}px,${(y-1)*cssHeight}px) rotate(${tilt}rad) scale(${scale*cssHeight})`
    }
    if(busy || gl?.isContextLost())return
    const h=Math.round(Math.min(gl?1024:320,cssHeight*Math.min(2,devicePixelRatio)))
    const w=Math.round(h*canvas.clientWidth/cssHeight)
    if(canvas.width!==w || canvas.height!==h){
      canvas.width=w
      canvas.height=h
    }
    const view={pose,yaw:0,pitch:0,zoom:1,scale:1,opacity:1,points:false}
    if(worker){
      busy=true
      worker.postMessage({view,w,h})
    }else renderer.draw(view,{width:1,height:1/.94})
  }
}
