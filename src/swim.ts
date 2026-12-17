import { sin, cos, stride } from './cloud.js'

// Each splat holds a fractional joint index. The integer part selects a
// transform and the fraction blends into its neighbour along a flexible part.
export const joints = {
  jaw: 0, body: 1, // 1..9, along the spine
  gill: 10, eye: 11,
  fin: 12, // 12..16, root to tip
  lower: 17,
  stalk: 18, // 18..23
  bulb: 24
}
// Each renderer has its own palette, including a spare for the shader's
// adjacent-joint interpolation.
export const jointCount = 60

// The loaded tip lags behind the flexing arch. Integrate in short steps so
// a slow render or a pause cannot turn the bounce into a growing oscillation.
export function lureSpring(){
  let x=0,y=0,vx=0,vy=0,lastTime:number|undefined,lastYaw=0,lastPitch=0
  return (time:number,yaw:number,pitch:number,gentle:boolean)=>{
    const elapsed=time-(lastTime??time)
    // Water drag opposes the head's angular velocity. A held angle
    // exerts no force, so the lure returns to its resting shape.
    const yawRate=elapsed>0?(yaw-lastYaw)/elapsed:0
    const pitchRate=elapsed>0?(pitch-lastPitch)/elapsed:0
    lastTime=time
    lastYaw=yaw
    lastPitch=pitch
    const strength=gentle?.76:1
    const driveX=-1.24*strength*Math.tanh(4*yawRate)
    const driveY=strength*(.85*Math.tanh(5*pitchRate)-.34*driveX*driveX)
    const dt=Math.min(.12,elapsed)
    const steps=Math.ceil(dt*120)
    for(let i=0;i<steps;i++){
      const h=dt/steps
      vy+=h*(78*(driveY-y)-6.3*vy)
      vx+=h*(48*(driveX-x)-4.2*vx-1.6*vy)
      x+=h*vx
      y+=h*vy
    }
    return {x,y}
  }
}

// Column-major affine transforms. The bottom row carries fade at index 3
// (zero keeps the original opacity) and radiance at index 15.
export function swimPose(t:number, lookX:number, lookY:number, pose:Float32Array, stroke:number, lureX:number, lureY:number){
  const beat = t*3.35+.31*sin(t*1.1)+stroke
  const breath = .5+.5*sin(t*2.2+.22*cos(t))
  const pulse = .5+.5*cos(t*3.1)
  function joint(id:number, px:number, py:number, roll:number, yaw:number,
                 x=0, y=0, z=0, light=1){
    const u=cos(roll), v=sin(roll), a=cos(yaw), b=sin(yaw)
    const i=id*16
    pose[i]=u*a; pose[i+1]=v*a; pose[i+2]=-b
    pose[i+4]=-v; pose[i+5]=u
    pose[i+8]=u*b; pose[i+9]=v*b; pose[i+10]=a
    pose[i+12]=px*(1-u*a)+py*v+x
    pose[i+13]=py*(1-u)-px*v*a+y
    pose[i+14]=px*b+z
    pose[i+15]=light
  }
  // Travelling body wave. The caudal fin trails the trunk and sweeps
  // into depth, shortening in projection at the extremes of the stroke.
  for(let i=0;i<=8;i++){
    const f=i/8, phase=beat-2.6*f
    const sweep=sin(phase)
    joint(joints.body+i,.29,0,.11*f*cos(phase),.4*f*sweep,
      -.064*f*f+.11*f*sin(.4*f*sweep), .03*f*cos(phase),-.055*f*sweep,1+.13*f*sin(phase+.8))
  }
  joint(joints.jaw,-.112,.239,.102*breath-.024,0)
  joint(joints.gill,0,0,0,0,.024*breath,0,.044*breath,.91+.27*breath)
  joint(joints.eye,0,0,0,0,.008*lookX,.008*lookY)
  for(let i=0;i<=4;i++){
    const f=i/4, phase=beat+.7-1.25*f
    const flap=sin(phase)
    joint(joints.fin+i,.03,.067,.31*flap,-.26*f*(1+cos(phase)),
      .1*f*(1+cos(phase)),.032*f*flap,.09*f*cos(phase),.98+.23*cos(phase))
  }
  joint(joints.lower,-.22,.36,.19*sin(beat-1.4),0)
  // Swing the arch about its attachment to the head, then swing the
  // pendant about the moving crest. These pivots lie at t=0 and t=.6
  // on the stalk in angler.ts. Ease the bend across the adjacent joints.
  const arch=.04-.26*Math.tanh(lureY)
  // As the arch dips, curl the tip back in gradually to clear the frame.
  const dip=.5*(Math.hypot(arch,.09)-arch)
  const swing=Math.tanh(lureX)
  const pendant=-.06-.39*swing-.76*dip*(1-Math.max(0,swing))
  const crestX=-.693,crestY=-.677
  const dx=crestX+.387,dy=crestY+.361
  const carryX=dx*(cos(arch)-1)-dy*sin(arch)
  const carryY=dx*sin(arch)+dy*(cos(arch)-1)
  for(let i=0;i<=6;i++){
    const f=Math.min(1,i/5)
    const bend=i<3?0:i===3?.5:1
    const angle=arch+(pendant-arch)*bend
    const depth=.09*f*f*swing
    const lift=(.071+.12*pendant*pendant)*f*f
    joint(joints.stalk+i,crestX,crestY,angle,0,carryX,carryY-lift,depth,
      i===6?.64+.69*pulse:1+.16*f*cos(3.1*t+2*f))
  }
  joint(25,0,0,0,0)
}

// The software renderer uses the same rig as the vertex shader.
export function skinSoftware(src:Float32Array, dst:Float32Array, weights:Float32Array, pose:Float32Array){
  for(let i=0,j=0;i<weights.length;i++,j+=stride){
    const k=Math.floor(weights[i]), f=weights[i]-k, at=k*16
    const x=src[j],y=src[j+1],z=src[j+2]
    const u=src[j+4],v=src[j+5],w=src[j+6]
    for(let d=0;d<3;d++){
      const m=at+d
      const a=pose[m]+(pose[m+16]-pose[m])*f
      const b=pose[m+4]+(pose[m+20]-pose[m+4])*f
      const c=pose[m+8]+(pose[m+24]-pose[m+8])*f
      dst[j+d]=a*x+b*y+c*z+pose[m+12]+(pose[m+28]-pose[m+12])*f
      dst[j+4+d]=a*u+b*v+c*w
    }
    const fade=pose[at+3]+(pose[at+19]-pose[at+3])*f
    dst[j+7]=src[j+7]*(1-fade)
    const brightness=pose[at+15]+(pose[at+31]-pose[at+15])*f
    for(let d=8;d<11;d++)dst[j+d]=src[j+d]*brightness
  }
}
