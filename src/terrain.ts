import { Cloud, sin } from './cloud.js'

// Repeatable value noise for stone surfaces and scattered grit.
const {random}=new Cloud(273)
const field=Float32Array.from({length:65536},()=>random()*2-1)
function noise(x:number,y:number){
  const i=Math.floor(x),j=Math.floor(y)
  const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
  let u=x-i,v=y-j
  u*=u*(3-2*u)
  v*=v*(3-2*v)
  return (1-v)*(field[c+a]*(1-u)+field[c+b]*u)+v*(field[d+a]*(1-u)+field[d+b]*u)
}
const clamp=(t:number)=>Math.max(0,Math.min(1,t))

// Keep a strip of exposed sand between the roots and the stone silhouettes.
export const fieldEdge=.695

function stones(pixels:Uint8ClampedArray,w:number,h:number){
  const scale=Math.min(h,w*.47)
  // Centre across the screen, ground line, width and height radii, tilt.
  const layout=[
    [.158,.773,.046,.026,-.21],
    [.827,.781,.037,.023,.24],
    [.046,.817,.069,.046,.16],
    [.101,.822,.034,.02,-.26],
    [.96,.781,.062,.032,-.19],
    [.883,.858,.139,.074,-.14],
    [.186,.864,.029,.017,.24],
    [.137,.886,.054,.032,-.27],
    [.804,.892,.026,.015,.07],
    [.932,.91,.048,.025,.32]
  ]
  const {random:r,noise:grain}=new Cloud(481)
  for(const [x,y,rx,ry,tilt] of layout){
    const cx=x*w,cy=y*h,a=rx*scale,b=ry*scale
    const lightSide=x<.5?1:-1
    const seed=r()*80,flat=.22+.46*r(),depth=.62+.24*r()
    const left=Math.max(0,Math.floor(cx-2*a)),right=Math.min(w,Math.ceil(cx+2*a))
    const top=Math.max(Math.floor(cy-2*b),Math.ceil(h*(fieldEdge+.022)))
    const bottom=Math.min(h,Math.ceil(cy+b))

    // Project the front half of an eroded ellipsoid. The sloping top
    // and chipped planes also affect the normals used for lighting.
    function surface(u:number,v:number){
      const warp=noise(seed+u*2,v*1.6)+.34*noise(u*5,v*4+seed)
      const dx=u+.065*warp,dy=v+.55-tilt*u+.091*warp
      const d=1-dx*dx*(1-flat+flat*Math.abs(dx))-dy*dy
      if(d<=0)return 0
      const z=Math.sqrt(d)
      const facet=Math.min(z,1.27+.54*dy+.21*dx,1.36-.61*dx+.15*dy)
      return depth*facet+.039*warp+.012*noise(u*10+seed,v*8)
    }
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
      const u=(i+.5-cx)/a,v=(j+.5-cy)/b,k=(j*w+i)*4
      // The soft cast shadow falls away from the open water. The
      // tighter contact shadow runs around the buried underside.
      const cast=.56*Math.exp(-1.65*(u+.49*lightSide)**2-6*(v+.07)**2)
      const contact=.95*Math.exp(-1.35*u**4-18*v*v)
      for(let c=0;c<3;c++)pixels[k+c]*=(1-cast)*(1-contact)
      const z=surface(u,v)
      if(z<=0)continue
      const grit=noise(u*34+seed,v*23)+.55*noise(u*71,v*47+seed)
      // View the sand plane from slightly above. The belly meets it
      // along a curved line which recedes on either side of the stone.
      const elevation=.46*z-v-.16+.021*grit
      if(elevation<=0)continue
      const step=.035
      const nx=(surface(u-step,v)-surface(u+step,v))/(2*step)
      const ny=(surface(u,v-step)-surface(u,v+step))*a/(2*step*b)
      const nz=1/Math.sqrt(1+nx*nx+ny*ny)
      const sun=clamp((.55*lightSide*nx-.812*ny+.19)*nz)
      const rim=(1-nz)**2*clamp(-ny*nz+.32)
      const vein=Math.abs(noise(u*3+seed,v*2+z)+.065*grit)
      const fleck=grain()
      const albedo=.79+.16*grit+.13*fleck+.21*noise(u*5+seed,v*4)
      const seam=clamp(1-vein*19)*(.36+.24*fleck)+Math.max(0,fleck-.83)
      const ambient=clamp(elevation*3)
      const upward=clamp(-ny*nz)
      const diffuse=ambient*(.14+.77*sun*(1-.39*upward))*albedo
      const glint=ambient*(1-.78*upward)*(.39*rim+.26*sun**9+.72*sun*seam)
      pixels[k]=4+diffuse*55+glint*119
      pixels[k+1]=8+diffuse*83+glint*168
      pixels[k+2]=17+diffuse*109+glint*187
      pixels[k+3]=255
    }
  }
}

// Shallow banks taper into the level walking lane. Heights are measured
// in fractions of the canvas height, before projecting onto the sand.
function relief(x:number,y:number){
  const u=x+.018*noise(x*7,y*5)
  const v=y+.012*noise(x*9+17,y*8)
  function rise(cx:number,cy:number,rx:number,ry:number,tilt:number){
    const dx=(u-cx)/rx,dy=(v-cy)/ry-tilt*dx
    return Math.max(0,1-dx*dx-dy*dy)**3
  }
  return .044*rise(.19,.686,.27,.12,-.36)
    +.024*rise(.48,.603,.22,.094,.24)
    +.037*rise(.79,.73,.32,.113,.48)
    +.032*rise(.34,.938,.29,.12,.43)
    +.027*rise(.91,.947,.24,.135,-.64)
}

// The seabed is static and only needs painting on resize.
export function terrain(canvas:HTMLCanvasElement|OffscreenCanvas,w:number,h:number){
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d') as CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
  const image=ctx.createImageData(w,h),pixels=image.data
  const {random:r,noise:grain}=new Cloud(409)
  // Sample broad slopes on a coarse grid, then interpolate across each
  // scanline. Light catches the back of a rise and falls off in front.
  const cols=128
  const heights=new Float32Array(cols+1),slopes=new Float32Array(cols+1)
  // The light falls off across the frame by the same amount on every row.
  const light=Float64Array.from({length:w},(_,i)=>1-((i/w-.5)*2)**4)
  for(let j=Math.floor(h*.51);j<h;j++){
    const y=j/h
    for(let i=0;i<=cols;i++){
      const x=i/cols
      heights[i]=relief(x,y)
      slopes[i]=(relief(x,y+.005)-relief(x,y-.005))*100
    }
    for(let i=0;i<w;i++){
      const u=i/w*cols,p=Math.floor(u),f=u-p
      const lift=heights[p]*(1-f)+heights[p+1]*f
      const slope=slopes[p]*(1-f)+slopes[p+1]*f
      const t=clamp((y+lift-.56)*2.1)
      const brightness=.22+.64*sin(t*3.1)+.31*slope+1.6*lift
      const sand=(brightness+(.035+.055*t)*grain())*light[i]
      const k=(j*w+i)*4
      pixels[k]=4+42*sand
      pixels[k+1]=12+76*sand
      pixels[k+2]=27+85*sand
      pixels[k+3]=255*clamp((y+lift-.56)*16)
    }
  }
  // Shell grit collects in patches, with quieter stretches in between.
  for(let i=0;i<w*2.7;i++){
    const x=r()*w,y=(.63+.37*r())*h,size=(.001+.008*r()**5)*h*(y/h)**3
    if(r()>.3+.5*noise(x/h*5,y/h*13))continue
    const light=24+68*r()
    for(let j=Math.floor(y-size);j<y+size;j++)for(let u=Math.floor(x-size);u<x+size;u++){
      const dx=(u-x)/size,dy=(j-y)/size
      if(dx*dx+dy*dy*5>1||u<0||u>=w)continue
      const k=(j*w+u)*4,c=light*(.42-dy-dx*.15)
      pixels[k]=pixels[k]*.48+c*.72*.52
      pixels[k+1]=pixels[k+1]*.48+c*.52
      pixels[k+2]=pixels[k+2]*.48+(c+13)*.52
    }
  }

  stones(pixels,w,h)
  ctx.putImageData(image,0,0)
}
