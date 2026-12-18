import { Cloud, sin, cos, mix, tau, type Vec } from './cloud.js'
import { Renderer } from './renderer.js'
import { jointCount } from './swim.js'
import { terrain, fieldEdge } from './terrain.js'

type Canvas=HTMLCanvasElement|OffscreenCanvas
// Each group uses a fixed root, a bending middle and a trailing tip.
const stalkGroups=Math.floor((jointCount-2)/3)

function meadow(width:number){
  const cloud=new Cloud(9423),{random:r,noise:n}=cloud
  const bindings:number[]=[]
  const center=width<1?.44:.47
  const water:Vec=[6,27,48],plum:Vec=[89,30,61],rose:Vec=[215,113,147]
  const pearl:Vec=[255,243,235],lilac:Vec=[160,166,224]
  let joint=0
  // Work in the same projected coordinates as the sand, with depth used
  // to sort overlapping stalks, and their curled lobes.
  function point(x:number,y:number,z:number):Vec{
    const k=1-z/4.5
    return [(x-width*.5)*k,(y-center)*k,z]
  }
  function dot(x:number,y:number,z:number,size:number,color:Vec,opacity=.96,absorb=.98){
    cloud.add(point(x,y,z),size*(1-z/4.5),color,opacity,absorb)
    bindings.push(joint)
  }
  function line(x:number,y:number,bx:number,by:number,z:number,size:number,c:Vec,opacity=.95){
    const k=1-z/4.5
    cloud.add(point((x+bx)/2,(y+by)/2,z),size*k,c,opacity,.98,[(bx-x)*k*.4,(by-y)*k*.4,0])
    bindings.push(joint)
  }
  const scale=Math.min(1,Math.sqrt(width*.65))
  const count=Math.round(156*width/scale)
  // Neighbours share the current, with a little variation at the boundaries.
  const groupAt=(x:number,phase:number)=>{
    const band=Math.floor(x/width*stalkGroups+sin(phase)*.72)
    return 1+3*Math.max(0,Math.min(stalkGroups-1,band))
  }
  // Backlit specks resolve into individual heads towards the near edge.
  const distant=new Cloud(711).random
  for(let i=0;i<count*2;i++){
    const x=distant()*width,t=distant()
    const y=.537-.105*t+.037*sin(x*6)+.015*cos(x*14)
    const s=(.0015+.003*distant())*scale
    const group=groupAt(x,t*tau)
    for(let j=0;j<4;j++){
      const u=j/4,v=(j+1)/4
      joint=group+.48*((u+v)*.5)**2
      line(x+.012*t*(1-u),.58+(y-.58)*u,x+.012*t*(1-v),.58+(y-.58)*v,-1.89,s*.39,plum,.24)
    }
    joint=group+.48
    dot(x,y,-1.87,s,lilac,.11+.27*distant())
  }
  for(let i=0;i<count;i++){
    const x=r()*width,edge=Math.abs(2*x/width-1)
    // Small distant heads span the horizon. Larger drifts rise along
    // both shoulders, stopping short of the animal's path.
    const bank=Math.min(1,Math.max(0,(edge-.27)*1.62))
    const depth=r()**1.74*(.29+.71*bank)
    const y=.574+depth*(fieldEdge-.574)+.023*n()*(1-depth)
    const size=(.19+.93*depth)*scale
    const length=Math.max(.046,.102+.42*depth+.092*n()+.028*cos(11*x))*(.63+.37*scale)
    const bend=(.19*n()+.14*sin(7*x))*length
    const hook=(r()<.5?-1:1)*(.055+.215*r())*length
    const phase=tau*r(),z=-1.52+depth*1.25
    const radius=.0021*size
    const group=groupAt(x,phase)
    const flex=2*Math.min(1,.17+length*1.74)
    const tint=.19+.81*depth**.66
    const steps=depth<.24?14:32
    joint=0
    line(x-radius,y,x+radius*3,y,z,radius*.7,[3,10,19],.22)
    let px=x,py=y
    for(let j=1;j<=steps;j++){
      const t=j/steps
      const qx=x+bend*t*t+hook*t**5+.05*length*sin(t*7+phase)*t
      const qy=y-length*(t-.159*t**12)
      joint=group+flex*((j-.5)/steps)**1.65
      const c=mix(water,mix(plum,rose,.07+.61*t),tint)
      line(qx,qy,px,py,z,radius,c,.96)
      if(depth>.34)line(qx-radius,qy,px-radius,py,z+.001,radius*.37,mix(c,pearl,.36),.71)
      px=qx;py=qy
    }
    joint=group+flex
    const s=(.011+.012*r())*size
    const light=mix(water,mix(lilac,pearl,.39+.6*r()),tint)
    dot(px,py,z,s*2.15,lilac,.073*tint,.09)
    if(depth<.27){
      dot(px,py-s*.5,z,s*.66,light,.87)
      dot(px+s*.61,py-s*.37,z,s*.39,light,.91)
      continue
    }
    // Paired translucent feeding lobes curl back towards a red mouth.
    const tilt=1.1*n()
    for(const side of [-1,1]){
      const angle=tilt+side*(.19+.77*r()),a=cos(angle),b=sin(angle)
      const l=s*(.6+.77*r())
      for(let j=0;j<=16;j++){
        const t=j/16
        const u=.39*side*sin(t*4.85),v=.54-.67*cos(t*4.85)
        const qx=px+l*(a*u+b*v),qy=py+l*(b*u-a*v)
        const c=mix(mix(plum,lilac,.59),light,.16+.84*sin(t*2.75))
        dot(qx,qy,z+.005+t*.004,l*(.105+.182*sin(t*3)),c,.97)
        dot(qx-l*.09,qy-l*.16,z+.011,l*.107,light,.87)
      }
    }
    dot(px,py,z+.013,s*.214,plum)
    for(let j=0;j<9;j++){
      const a=n()*1.7,l=s*(.52+.63*r())
      line(px,py,px+sin(a)*l,py+cos(a)*l,z+.014,s*.046,rose,.72)
    }
  }

  return {data:cloud.finish(),weights:new Float32Array(bindings)}
}

export function seabedScene(bed:Canvas,life:Canvas){
  const renderer=new Renderer(life)
  const pose=new Float32Array(16*jointCount)
  for(let k=0;k<pose.length;k+=16)pose[k]=pose[k+5]=pose[k+10]=pose[k+15]=1
  let aspect=0
  return (time:number,width:number,height:number,gentle=false)=>{
    if(!aspect||width!==bed.width||height!==bed.height){
      life.width=width;life.height=height
      aspect=width/height
      terrain(bed,width,height)
      const scene=meadow(aspect)
      renderer.load(scene.data,scene.weights)
    }
    // A broad travelling wave and a shorter ripple bend the stems.
    // The tips follow the middle with a delay and dip at maximum lean.
    const strength=gentle?.32:1
    for(let i=0;i<stalkGroups;i++){
      for(let j=1;j<=2;j++){
        const k=16*(1+3*i+j)
        const t=time-.32*(j-1)
        const drift=sin(t*1.24-i*.39)+.26*sin(t*1.94-i*.83)
        const swing=strength*(j===1?.027:.061)*drift
        pose[k+12]=swing
        pose[k+13]=swing*swing*1.55
      }
    }
    renderer.draw({pose,yaw:0,pitch:0,zoom:1,scale:1,opacity:1,points:false},
      {width:Math.max(1,1/aspect),height:1/(aspect<1?.84:.94)})
  }
}
