import { stride } from './cloud.js'
import type { Camera, View } from './renderer.js'

// Precompute the falloff for the same 2.8-sigma footprint as the fragment shader.
const weights = Float32Array.from({ length: 785 }, (_,i) => Math.exp(-.005*i))

// For browsers with GPU acceleration disabled. Invert the projected 2x2 covariance
// to evaluate each ellipse directly in screen coordinates, without a quad.
export function drawSoftware(canvas: HTMLCanvasElement|OffscreenCanvas, data: Float32Array, camera: Camera, view: View) {
  const { width, height } = canvas
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
  const image = ctx.createImageData(width,height)
  const dst = image.data
  const { rotation:m, focal, centerY } = camera
  const { scale, opacity, points, cameraX=0, cameraY=0 } = view
  for (let i=0; i<data.length; i+=stride) {
    const x=data[i], y=data[i+1], z=data[i+2], size=data[i+3]
    if (points && size>.009) continue
    const depth = Math.max(.2,4.5-(m[2]*x+m[5]*y+m[8]*z))
    const project = focal/depth
    const sx=(m[0]*x+m[6]*z-cameraX)/depth, sy=(m[1]*x+m[4]*y+m[7]*z-cameraY)/depth
    const cx=width*.5+sx*focal-.5, cy=centerY+sy*focal-.5

    let xx:number, xy:number, yy:number, alpha:number
    if (points) {
      xx = yy = (Math.max(.52,project*.00135)*scale)**2
      xy = 0
      alpha = .88*opacity
    } else {
      const u=data[i+4], v=data[i+5], w=data[i+6]
      const az=m[2]*u+m[5]*v+m[8]*w
      const ax=(m[0]*u+m[6]*w+sx*az)*project*scale
      const ay=(m[1]*u+m[4]*v+m[7]*w+sy*az)*project*scale
      const s2=(size*project*scale)**2
      xx=s2*(1+sx*sx)+ax*ax
      yy=s2*(1+sy*sy)+ay*ay
      xy=s2*sx*sy+ax*ay
      const area2=xx*yy-xy*xy
      xx+=.2
      yy+=.2
      alpha = data[i+7]*opacity*Math.sqrt(area2/(xx*yy-xy*xy))
    }
    const halfWidth=2.8*Math.sqrt(xx), halfHeight=2.8*Math.sqrt(yy)
    const left=Math.max(0,Math.ceil(cx-halfWidth)), right=Math.min(width-1,Math.floor(cx+halfWidth))
    const top=Math.max(0,Math.ceil(cy-halfHeight)), bottom=Math.min(height-1,Math.floor(cy+halfHeight))
    if (right<left || bottom<top) continue
    const factor=100/(xx*yy-xy*xy)
    const red=data[i+8]*255, green=data[i+9]*255, blue=data[i+10]*255, absorption=data[i+11]
    for (let py=top;py<=bottom;py++){
      const dy=py-cy
      for (let px=left;px<=right;px++){
        const dx=px-cx
        const d=(yy*dx*dx + xx*dy*dy - 2*xy*dx*dy)*factor
        if(d>784) continue
        const a=alpha*weights[d|0], keep=1-a*absorption
        const index=(py*width+px)*4
        dst[index]=red*a+dst[index]*keep
        dst[index+1]=green*a+dst[index+1]*keep
        dst[index+2]=blue*a+dst[index+2]*keep
        dst[index+3]=255*(1-keep)+dst[index+3]*keep
      }
    }
  }
  // ImageData uses straight alpha, unlike the premultiplied WebGL canvas.
  for(let i=0;i<dst.length;i+=4){
    const a=Math.max(dst[i],dst[i+1],dst[i+2],dst[i+3])
    if(a===0) continue
    dst[i]*=255/a
    dst[i+1]*=255/a
    dst[i+2]*=255/a
    dst[i+3]=a
  }
  ctx.putImageData(image,0,0)
}
