import { jelly, bellCenter, lateral, rise, swimAxis, sweep } from './jelly.js'
import { stride, sin, cos } from './cloud.js'
import { Renderer } from './renderer.js'
import { jointCount } from './swim.js'

// One stroke drives both the 3D bell and its travel through the water.
// The bell closes quickly, then refills while the animal loses buoyancy.
const period=2.85
function smooth(t:number){
  return t*t*(3-2*t)
}
function pulse(t:number,peak:number){
  const phase=t-Math.floor(t)
  return smooth(phase<peak?phase/peak:(1-phase)/(1-peak))
}
export function jellyStroke(time:number){
  const cycle=time/period
  const phase=cycle-Math.floor(cycle)
  // Keep the lift centered on the target. Most of the twist happens on
  // the power stroke, with a little momentum left as the bell refills.
  const push=smooth(Math.max(0,Math.min(1,(phase-.04)/.41)))
  const spin=.13*cycle+.94*(Math.floor(cycle)+push)
  return {lift:pulse(cycle-.06,.34)-.5,thrust:pulse(cycle,.23),spin}
}

const [ax,ay,az]=swimAxis
const [cx,cy]=bellCenter
const crownOffset=.64,lastJoint=37

// Use the procedural jellyfish cloud. Bind slices along its tilted swimming axis
// so the bell contracts first and the impulse follows down the tentacles.
export function moonJelly(canvas:HTMLCanvasElement|OffscreenCanvas){
  const renderer=new Renderer(canvas)
  const data=jelly(), weights=new Float32Array(data.length/stride)
  for(let i=0;i<weights.length;i++){
    const j=i*stride
    const vertical=ax*(data[j]-cx)+ay*(data[j+1]-cy)+az*data[j+2]
    weights[i]=Math.max(0,Math.min(lastJoint,(vertical+crownOffset)*11))
  }
  renderer.load(data,weights)
  const pose=new Float32Array(jointCount*16)
  let lastSpin=Infinity,lastYaw=0,lastPitch=0
  return (time:number,turn:number,spin=jellyStroke(time).spin)=>{
    for(let i=0;i<=lastJoint;i++){
      const y=i/11-crownOffset, k=i*16
      const cycle=time/period-y*.38
      const phase=cycle*Math.PI*2
      const tail=Math.max(0,y)
      const contraction=pulse(cycle,.23)
      const squeeze=.32*(contraction-.5)*Math.exp(-y*y*8)
      // Rotate and contract in the bell's radial plane. The trailing
      // arms twist about their swept centerline so the wake stays behind.
      const angle=spin-tail*(.19+.13*sin(phase))
      const c=(1-squeeze)*cos(angle),s=(1-squeeze)*sin(angle)
      const d=1+.48*squeeze-c
      pose[k]=c+d*ax*ax;   pose[k+4]=d*ax*ay-s*az; pose[k+8]=d*ax*az+s*ay
      pose[k+1]=d*ay*ax+s*az; pose[k+5]=c+d*ay*ay; pose[k+9]=d*ay*az-s*ax
      pose[k+2]=d*az*ax-s*ay; pose[k+6]=d*az*ay+s*ax; pose[k+10]=c+d*az*az
      const wake=sweep(tail),px=cx+lateral*wake,py=cy+rise*wake
      pose[k+12]=px-pose[k]*px-pose[k+4]*py+.066*tail*sin(phase)
      pose[k+13]=py-pose[k+1]*px-pose[k+5]*py+.074*tail*(contraction-.5)
      pose[k+14]=-pose[k+2]*px-pose[k+6]*py+.074*tail*sin(phase+.8)-.25*tail*tail
      pose[k+15]=1+.08*(contraction-.5)
    }
    const yaw=turn*.44+.13*sin(time*.34),pitch=.13*cos(time*.41)
    // Reuse the depth order until the viewing angle has changed visibly.
    const sortPose=Math.abs(spin-lastSpin)+Math.abs(yaw-lastYaw)+Math.abs(pitch-lastPitch)>.12
    if(sortPose){lastSpin=spin;lastYaw=yaw;lastPitch=pitch}
    renderer.draw({pose,yaw,pitch,sortPose,
      zoom:.67,scale:1,opacity:1,points:false},{width:.5,height:.51})
  }
}
