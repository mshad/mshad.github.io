import { Cloud, sin, cos, mix, PI, type Vec } from './cloud.js'

// Local coordinates are relative to the space between the eyes. Depth
// increases toward the viewer, from the tail fan to the folded forelegs.
type Spot = [x:number,y:number]
type Paint = (t:number,u:number)=>Vec
export type ShrimpTarget={x:number,y:number,press?:number,resting?:boolean}
export type CapturedPointer={x:number,y:number,scale:number,tilt:number}

export function mantis(cloud:Cloud, bindings:number[], width:number, firstJoint:number,
  onCapture?:(caught:boolean)=>void,onPointer?:(pointer:CapturedPointer)=>void){
  const {random,noise}=cloud
  const size=Math.min(.00275,width*.00176)
  const base=width<2.4?.754:.765
  const dark:Vec=[5,15,23],navy:Vec=[9,12,56],blue:Vec=[24,68,198]
  const white:Vec=[202,231,227],amber:Vec=[189,113,35],red:Vec=[246,12,40]
  const gold:Vec=[207,171,89],plum:Vec=[79,8,53],ivory:Vec=[233,218,180]
  const pearl:Vec=[245,248,255],silver:Vec=[147,184,232],olive:Vec=[95,106,38]
  const slate:Vec=[61,84,124],deepSlate:Vec=[21,30,50]
  // Keep the rig in local space until posing. Preserve the painter's order
  // in the source depths, with the folded clubs in front of the mouthparts.
  const depth=.69,unit=size*(1-depth/4.5)
  function point(x:number,y:number,z:number):Vec{
    return [x*unit,(y-90)*unit,depth+(z-70)*unit*.68]
  }
  const body=firstJoint,shadow=body+1,eyes=body+2,feelers=body+4
  const walkingPairs=3,feedingPairs=4
  const legs=body+6,mouth=legs+4*walkingPairs,paddles=mouth+2*feedingPairs,arms=paddles+2
  const morsel=arms+6,burst=morsel+1,tips=burst+1
  const flash=tips+2*feedingPairs,wave=flash+1,bubbles=wave+1
  const contacts=bubbles+3
  const feet:{hip:Spot,knee:Spot,toe:Spot,side:number,index:number,id:number}[]=[]
  const maxillipeds:{root:Spot,fold:Spot,tip:Spot,side:number,index:number,id:number}[]=[]
  let joint=shadow
  function mark(a:Vec,b:Vec,s:number,c:Vec,opacity=.96){
    cloud.thread(point(...a),point(...b),s*size*.8,c,opacity,.98)
    bindings.push(joint)
  }

  // Sweep a convex cross-section along a quadratic spine. Its normal
  // controls the overhead light, grazing reflection and glossy stripe.
  function shell(a:Spot,b:Spot,c:Spot,z:number,radius:number,paint:Vec|Paint, taper=.55){
    const steps=Math.max(Math.ceil(radius*1.6),Math.ceil((Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(b[0]-c[0],b[1]-c[1]))/3)+2)
    const bands=Math.max(6,Math.ceil(radius*1.12))
    for(let i=0;i<=bands;i++){
      const u=i/bands*2-1,v=Math.sqrt(1-u*u)
      let last:Vec=[...a,z]
      for(let j=0;j<=steps;j++){
        // Denser samples at both caps keep rounded eyes and joints smooth.
        const t=.5-.5*cos(PI*j/steps),f=1-t
        const dx=(b[0]-a[0])*f+(c[0]-b[0])*t,dy=(b[1]-a[1])*f+(c[1]-b[1])*t
        const l=Math.hypot(dx,dy)||1
        const w=radius*Math.pow(Math.sin(PI*t),taper)
        const p:Vec=[a[0]*f*f+2*b[0]*t*f+c[0]*t*t-u*w*dy/l,
          a[1]*f*f+2*b[1]*t*f+c[1]*t*t+u*w*dx/l,z+w*v*.65]
        const pigment=typeof paint==='function'?paint(t,u):paint
        const nx=-u*dy/l,ny=u*dx/l
        const direct=.76*v-.36*nx-.55*ny
        const light=.19+.67*Math.max(0,direct)+.13*noise()+.06*cos(t*PI)
        const shine=Math.max(0,.92*v-.2*nx-.33*ny)**38
        const col=mix(mix(dark,pigment,light),white,shine*(.13+.25*random())+.032*(1-v)**3)
        if(j)mark(p,last,.47+w/bands*.83,col)
        if(radius>7 && random()<.26){
          const fleck:Vec=[p[0]+noise(),p[1]+noise(),p[2]+1.4]
          mark(fleck,p,.26+.44*random(),mix(col,white,.04+random()*.26),.64)
        }
        last=p
      }
    }
  }

  // An uneven contact shadow under the belly and the spread of the feet.
  for(let i=0;i<140;i++){
    const x=20+noise()*152,y=188+noise()*13-x*.068
    mark([x,y,-60],[x+52,y,-60],3+random()*6,[3,10,16],.074)
  }
  joint=body
  // The telson and paired uropods flatten into a short, splayed fan.
  for(let i=-2;i<=2;i++){
    const ex=217-5*i*i,ey=151+i*11
    shell([137,127],[176,125+i*10],[ex,ey],-33-i*i,9,(t,u)=>{
      const patch=((t-.7)/.24)**2+(u/.68)**2
      if(patch<1)return navy
      if(patch<1.24)return blue
      return mix(mix(silver,olive,.3+.35*cos(9*u)),red,(t-.44)*6)
    },.37)
    for(let j=0;j<13;j++){
      const y=ey+j*.7-4
      mark([ex-5,y,-27],[ex+3+noise(),y+i*1.5,-27],.32,red,.79)
    }
  }
  // Overlapping saddle-shaped plates. The upper, lit surface curves
  // into a dark flank, with patches of pigment at the carapace edges.
  for(let i=0;i<6;i++){
    const f=i/5,x=154-98*f,y=135-49*f,h=22+19*f
    const phase=random()*6
    function plate(u:number,t:number):Vec{
      const rib=Math.sqrt(1-u*u)
      const bow=(1-u*u)*(10+4*f)
      return [x+bow+30*(t-.5)-u*(8+9*f),y+h*u+8*t,
        -15+6*i+rib*(22+4*f+5*sin(PI*t))]
    }
    for(let j=0;j<60;j++){
      const u=j/30-.99
      let last=plate(u,0)
      for(let k=1;k<=23;k++){
        const t=k/23,p=plate(u,t)
        const patch=sin(14*t+phase+5*u)*cos(16*u+sin(7*t))
        const fleck=sin(37*u+phase+2*t)*sin(11*t+u)
        const enamel=mix(silver,[242,228,208],.4+.22*patch+.13*fleck-.26*u)
        const pigment=mix(enamel,[48,91,178],.58*u+.09*fleck)
        const seam=mix(navy,amber,.38+.32*cos(7*u+phase))
        const spot=((t-.63)/.15)**2+((u-.09-.04*sin(phase))/.16)**2
        const tone=t>.91?seam:spot<1?mix(navy,olive,spot):mix(pigment,pearl,.36*sin(PI*t))
        const light=.56-.3*u+.2*sin(PI*t)+.12*noise()
        const c=mix(mix(dark,tone,light),white,.13*Math.exp(-62*(u+.62)**2)*(.5+.5*patch))
        mark(p,last,.98,c,.96)
        if(random()<.18)mark([p[0],p[1],p[2]+1.5],p,.45,mix(c,gold,random()*.42),.63)
        last=p
      }
    }
  }
  shell([-43,59],[29,-8],[85,119],24,41,(t,u)=>{
    const spots=sin(t*39+u*5)*cos(14*u+sin(t*20))
    const shellColor=mix(pearl,olive,.12+.53*t+.12*cos(t*21))
    return spots>.46?mix([56,23,16],amber,spots-.45):spots>.19?pearl:shellColor
  })
  shell([0,31],[0,111],[23,154],51,38,(t,u)=>mix(navy,plum,.52+.34*cos(41*t-5*u*u)+.19*u))
  shell([0,48],[0,59],[0,73],89,10,(t,u)=>Math.abs(u)>.77?plum:dark)

  // The visible pleopods fold back under the abdomen, behind the legs.
  for(let i=0;i<5;i++){
    const x=58+19*i,y=116+i*6
    joint=paddles+i/4
    shell([x,y],[x+5,y+20],[x+30,y+14],20-i*2,8,
      (t,u)=>mix(navy,red,.06+.44*t+.19*cos(u*18)))
  }

  for(const s of [-1,1]){
    const side=s<0?0:1
    // Only the three pairs of pereiopods bear weight.
    for(let i=0;i<walkingPairs;i++){
      const x=s>0?32+i*34:-36+i*24,y=120+i*6
      const knee:Spot=[x+s*(29+i*2),y+6+6*sin(2*i+s)]
      const ankle:Spot=[x+s*(48-7*i),171-i*5]
      const toe:Spot=[ankle[0]+s*(25-i*4),190-i*4]
      const depth=52-i*11
      joint=contacts+side*walkingPairs+i
      mark([toe[0]-s*16,toe[1],depth-4],[toe[0]+s*4,toe[1],depth-4],2.2,dark,.77)
      mark([toe[0]-s*36,toe[1],depth-4],[toe[0],toe[1],depth-4],4,dark,.34)
      joint=legs+2*(side*walkingPairs+i)
      feet.push({hip:[x,y],knee,toe,side:s,index:i,id:joint})
      shell([x,y], [x+s*17,y-5],knee,depth,5.6,t=>mix(pearl,plum,(t-.31)*2.1),.31)
      joint++
      shell(knee,[ankle[0],y+22],ankle,depth,3.2,(t,u)=>
        mix(mix(navy,plum,.7),red,.11+.57*t+.17*cos(t*16)+.28*u*u),.23)
      shell(ankle,[ankle[0]+s*7,toe[1]-2],toe,depth,2.3,t=>mix(red,plum,t**3),.38)
      for(const [px,py] of [knee,ankle]){
        shell([px-2,py-2],[px,py],[px+2,py+2],depth+2,2.4,t=>mix(red,plum,t))
        mark([px-1,py,depth+5],[px,py-2,depth+5],.52,amber,.67)
      }
      for(let j=0;j<12;j++){
        const t=random(),px=ankle[0]+(toe[0]-ankle[0])*t,py=ankle[1]+(toe[1]-ankle[1])*t
        mark([px,py,depth+4],[px+s*(3+noise()*3),py-3,depth+5],.24,amber,.53)
      }
    }
    // Four short feeding pairs curl inward beneath the face. The second
    // maxilliped pair is the much larger, independently posed club below.
    for(let i=0;i<feedingPairs;i++){
      const y=53+i*15+2*sin(3*i+s),z=108-i*3
      const root:Spot=[s*(14+i*2),y]
      const fold:Spot=[s*(9+i*2),y+14+3*cos(i+s)]
      const tip:Spot=[s*(2+i),y+6+i*2]
      joint=mouth+side*feedingPairs+i
      maxillipeds.push({root,fold,tip,side:s,index:i,id:joint})
      shell(root,[s*(22+i*2),y+12],fold,z,4+i*.35,t=>
        t<.34||t>.71?pearl:mix(olive,plum,.35+.55*t))
      joint=tips+joint-mouth
      shell(fold,[s*4,y+16],tip,z+5,3.2,t=>mix(red,i<2?pearl:plum,t))
      for(let j=0;j<5;j++){
        mark([s*(3+j),y+10+j,z+7],[s*(1+j),y+5+j+noise()*3,z+8],.28,gold,.53)
      }
    }
    // The red forearm folds back along the merus. Its rounded heel is
    // the striking surface, tucked just outside the feeding limbs.
    joint=arms+side*3
    shell([s*28,62],[s*61,77],[s*50,128],119,11.8,(t,u)=>
      Math.abs(u)>.78?red:cos(17*t+u*2)>.65?pearl:mix(navy,olive,.5+.36*cos(u*5)),.39)
    joint++
    shell([s*50,119],[s*50,128],[s*50,137],124,9,t=>mix(pearl,red,t))
    shell([s*50,128],[s*32,110],[s*34,80],130,10,(t,u)=>
      Math.abs(u)>.72?red:mix(plum,red,.3+.58*t+.22*cos(6*u)),.32)
    joint++
    shell([s*33,65],[s*34,80],[s*36,96],146,11.5,(t,u)=>{
      const spots=sin(14*t+u*5)*cos(8*u-6*t)
      return spots>.32?mix(olive,navy,spots):mix(pearl,silver,.18+.48*u*u)
    },.41)
    mark([s*30,70,156],[s*26,76,156],.7,white,.64)
    joint=body

    // Green antennal scales with indigo tips, a pale seam and scarlet fringe.
    const paddle=(t:number,u:number):Vec=>{
      const w=18.5*Math.pow(sin(PI*t),.51)*(.7+.5*t)
      const dx=47-34*t,dy=6+48*t,l=Math.hypot(dx,dy)
      return [s*(26+94*t-34*t*t+w*u*dy/l),35+12*t+48*t*t-w*u*dx/l,
        107+12*sin(PI*t)*(1-u*u)]
    }
    for(let i=0;i<=48;i++){
      const u=i/24-1
      let last=paddle(0,u)
      for(let j=1;j<=38;j++){
        const t=j/38,p=paddle(t,u)
        const f=t+.045*u+.024*noise()
        const hue=mix([10,99,34],[125,232,42],.92-7*(f-.37)**2-.42*u*u+.29*noise())
        const c=Math.abs(u)>.91?red:Math.abs(u)>.82?pearl:mix(hue,navy,(f-.5+.13*u*u)*7)
        const sheen=.16*Math.max(0,cos(u*3-.6))**9*(1-t)
        const shade=.79+.11*u+.16*noise()+.06*cos(33*u+f*6)
        mark(p,last,.8,mix(mix(dark,c,shade),white,sheen+(.18-f)*3),.82)
        if(random()<.33)mark([p[0],p[1],p[2]+2],p,.31,random()<.63?dark:gold,.37)
        last=p
      }
    }
    // Sample the perimeter more densely around the rounded end of the fan.
    for(const u of [-1,1])for(let i=1;i<76;i++){
      const t=.5-.5*cos(PI*i/76),p=paddle(t,u)
      const next=paddle(t+.0001,u),dx=next[0]-p[0],dy=next[1]-p[1]
      const length=(u<0?9:5)*t**.55+noise()*1.7
      const h=length*u*s/Math.hypot(dx,dy)
      const hair:Vec=[p[0]+h*dy,p[1]-h*dx,106]
      const mid:Vec=[(p[0]+hair[0])/2,(p[1]+hair[1])/2,106]
      mark(p,mid,.71,mix(plum,red,.65+.35*random()),.94)
      mark(hair,mid,.33,red,.91)
    }
    shell([0,39],[s*26,24],[s*40,37],116,5.5,t=>cos(25*t)>.25?navy:pearl)

    // Each eye and each forked feeler rotates around its own root.
    joint=eyes+side
    const ex=s*17,ey=s<0?1:-4
    shell([0,32],[s*7,16],[ex,ey],125,8.5,t=>mix(slate,deepSlate,t))
    shell([ex,ey-6],[s*14,ey+5],[s*12,ey+19],131,12,
      (t,u)=>mix(deepSlate,slate,.9+.35*s*u-t*.6),.42)
    // Sample a smooth dome so the pale midband follows the curvature of
    // the eye. Keep the two small dark spots separate from the band.
    for(let i=-12;i<=12;i++){
      const u=i/12.5,v=Math.sqrt(1-u*u)
      for(let j=-12;j<=12;j++){
        const w=v*j/12.5,h=Math.sqrt(1-u*u-w*w)
        const p:Vec=[ex+13.5*u,ey+11.8*w,138+13*h]
        const light=.12+.77*h-.18*u-.16*w+.068*noise()
        const dome=mix(navy,[213,223,255],light)
        const sheen=.37*Math.max(0,h+.23*u-.22*w)**30
        mark(p,p,1.02,mix(dome,pearl,sheen),.96)
      }
    }
    for(let j=-2;j<=2;j++){
      let prev:Vec|undefined
      for(let i=-15;i<=15;i++){
        const u=.93*i/15,w=-s*.32*u+.13*(1-u*u)+j*.086
        const h=Math.sqrt(Math.max(0,1-u*u-w*w))
        const p:Vec=[ex+13.5*u,ey+11.8*w,139+13*h]
        if(prev)mark(p,prev,.39,j%2?navy:silver,.89)
        prev=p
      }
    }
    for(const y of [-5,5]){
      const p:Vec=[ex-s*5,ey+y+2,153]
      mark(p,p,.71,[37,20,20])
    }
    mark([ex+4,ey-6,152],[ex+7,ey-8,152],.68,pearl,.88)
    joint=feelers+side
    shell([s*7,34],[s*40,16],[s*79,-7],127,2.9,t=>
      cos(t*25)>.28?pearl:mix(blue,olive,(t-.3)*7),.2)
    // Fine sensory threads sweep past the outer edge of each scale.
    for(let i=0;i<2;i++){
      let prev:Vec=[s*33,33,128]
      for(let j=1;j<=48;j++){
        const t=j/48
        const p:Vec=[s*(33+104*t-5*t*t),33+30*t+(38+i*9+s*6)*t*t,128-9*t]
        mark(prev,p,.45-.29*t,j<8?ivory:mix(red,plum,t),.72)
        prev=p
      }
    }
    for(const i of [-1,1]){
      let last:Vec=[s*76,-6,127]
      for(let j=1;j<=44;j++){
        const t=j/44
        const reach=width<1.6 && s<0?61:86
        const p:Vec=[s*(76+(reach+i*3)*t),-6-(32+s*4)*t-5*sin(t*PI)+i*6*t*t,127+t*4]
        mark(p,last,1.05-.71*t,mix(red,[113,34,27],t),.98)
        last=p
      }
    }
    joint=body
  }
  shell([0,16],[-1,39],[0,55],136,7.5,mix(slate,deepSlate,.4))
  // A brief flash, a turbulent pocket of water and a trail of bubbles.
  const fxDepth=164,ice:Vec=[120,187,198]
  function radial(a:number,r:number):Vec{
    return [r*cos(a),90+r*sin(a),fxDepth]
  }
  joint=flash
  const origin=radial(0,0)
  mark(origin,origin,36,ice,.34)
  mark(origin,origin,17,white,.66)
  mark(origin,origin,8,ivory,.93)
  for(let i=0;i<26;i++){
    const a=PI*i/13+.21*noise(),r=8+random()*29
    mark(radial(a,r),radial(a,r+6+random()*8),2.5,white,.29)
  }
  joint=burst
  for(let i=0;i<115;i++){
    const a=2*PI*random(),r=16+random()**2*71
    const tip=radial(a,r+random()*9)
    mark(radial(a,r),tip,.55+random(),i%4?white:ice,.54)
    mark(tip,tip,.45+random(),white,.71)
  }
  joint=wave
  for(let i=0;i<215;i++){
    const a=2*PI*i/215,r=74+5*sin(5*a)+3*sin(13*a)+noise()*6
    const p=radial(a,r),strength=.18+.12*cos(5*a)
    mark(p,p,1.4,white,strength)
    if(i%3===0)mark(p,p,5,ice,.36*strength)
  }
  for(let i=0;i<48;i++){
    joint=bubbles+i%3
    const [x,y]=radial(i*2.4,21+random()*76),r=.95+random()**3*4.2
    const p:Vec=[x,y,fxDepth]
    mark(p,p,r,ice,.18)
    for(let j=0;j<10;j++){
      const a=PI*j/5
      const rim:Vec=[x+r*cos(a),y+r*sin(a),fxDepth]
      mark(rim,rim,.63,white,.44-.38*sin(a+.45))
    }
  }
  // Travel in model units so stride length and reach scale with the reef.
  // Reserve a foot's reach on either side of the sandy channel.
  const limit=Math.min(width*.26/size,width*.30/size-120)
  const clamp=(n:number)=>Math.max(0,Math.min(1,n))
  function ease(t:number){
    const f=clamp(t)
    return f*f*(3-2*f)
  }
  let startTime:number|undefined,tick=0,wait=.85,goal=0,x=0,speed=0,yaw=0
  let gaze=0,alertness=0
  let strike:ShrimpTarget|undefined,started=-3,arm=1
  // Stretch the feeding sequence after contact, keeping the strike at full speed.
  const captureAt=.35,feedingDurationScale=1.6
  const recoveryAt=captureAt+(1.55-captureAt)*feedingDurationScale
  let armed=true,lastPress=0,feeding=false
  // Match the reef camera, including the narrower portrait projection.
  const scale=Math.min(width,width<1?.84/.94:1)
  const cy=width<1?.44:.47
  const floor=base-100*size
  const pace=178,hz=120,dt=1/hz
  const follow=(rate:number)=>1-Math.exp(-rate*dt)
  const feedingAge=(t:number)=>t<=captureAt?t:captureAt+(t-captureAt)/feedingDurationScale
  const eatingAt=(age:number)=>ease((age-.44)/.21)*(1-ease((age-1.28)/.24))
  function advance(clock:number,target?:ShrimpTarget,cursor?:ShrimpTarget){
    const dx=cursor?cursor.x-x:0
    const aware=cursor && !target?.resting && Math.abs(cursor.y)<210 && Math.abs(dx)<420
    // Measure reach from the turned chest. The clubs can swing above
    // the eyes and out to either side, but stop short of the seabed.
    const reach=cursor?Math.hypot((dx-50*sin(yaw))/130,cursor.y/(cursor.y<0?137:83)):Infinity
    // One strike per approach. A fresh press or a retreat past the reach
    // boundary re-arms it without repeatedly catching a held finger.
    if(reach>1.2 || (target?.press??0)!==lastPress)armed=true
    lastPress=target?.press??0
    if(armed && reach<=1 && clock-started>recoveryAt){
      started=clock
      arm=Math.abs(dx)<9?-arm:Math.sign(dx)
      armed=false
    }
    const age=feedingAge(clock-started)
    // Track through the wind-up, then finish the action even after a tap ends.
    if(age<.2 && reach<1.06)strike=cursor
    if(age>=1.55)strike=undefined
    // Attention changes the destination, never the cruising speed. Finish
    // each crossing before starting the idle timer.
    if(strike || aware){
      goal=aware && !strike && reach>1?Math.max(-limit,Math.min(limit,cursor.x)):x
      wait=1.1
    }else if(x===goal){
      wait-=dt
      if(wait<=0){
        goal=(x>0?-1:1)*limit*.9
        wait=1.1
      }
    }
    const acceleration=1400,remaining=goal-x
    // Include this frame's travel in the stopping distance.
    const change=acceleration*dt
    const brakingSpeed=Math.sqrt(2*acceleration*Math.abs(remaining)+change*change)-change
    const desired=Math.sign(remaining)*Math.min(pace,brakingSpeed)
    speed+=Math.max(-change,Math.min(change,desired-speed))
    if(Math.abs(remaining)<.1 || (Math.abs(speed*dt)>=Math.abs(remaining) && speed*remaining>=0)){
      x=goal
      speed=0
    }else x=Math.max(-limit,Math.min(limit,x+speed*dt))
    const walking=clamp(Math.abs(speed)/pace)

    // The eyes acquire a target gradually. The longer antennae settle
    // more slowly, even when a pointer leaves the reef between frames.
    const focus=strike??(aware?cursor:undefined)
    const look=focus?Math.tanh((focus.x-x)/110)*(1-eatingAt(age)):0
    gaze+=(look-gaze)*follow(6)
    alertness+=((aware?1:0)-alertness)*follow(4)
    const turn=focus ? .34*look : .32*Math.tanh(speed/62)+.035*(1-walking)*sin(clock*1.72)
    yaw+=(turn-yaw)*follow(6)
  }
  return (pose:Float32Array,time:number,target?:ShrimpTarget,gentle=false)=>{
    const cursor=target && {
      x:target.x/scale/size+37,
      y:((target.y-cy)/scale+ .47-floor)/size
    }
    startTime??=time
    const clock=time-startTime
    // Integrate braking and turns at a fixed rate, posing the limbs only once.
    const end=Math.floor(clock*hz+1e-8)
    tick=Math.max(tick,end-4*hz)
    while(tick<end)advance(++tick/hz,target,cursor)
    const walking=clamp(Math.abs(speed)/pace)
    const elapsed=clock-started,impact=elapsed-.26
    const age=feedingAge(elapsed)
    // Load slowly, accelerate into contact, then hold the club on target
    // for 85 ms while the recoil travels through the body and antennae.
    const wind=ease(age/.2)
    const punch=clamp(1+impact/.06)**2*(1-ease((impact-.085)/.16))
    const recoil=impact>0 && impact<.4 && !gentle?sin(54*impact)*Math.exp(-11*impact):0
    const crouch=wind*(1-ease((age-.2)/.08))
    const brace=wind*(1-ease((age-1.24)/.31))
    const eat=eatingAt(age)
    const chew=eat*sin((age-.62)*PI*10)
    const c=cos(yaw),s=sin(yaw)
    const lean=.21*s+arm*(.055*punch-.038*crouch-.053*recoil)
    const strideLength=52,stride=x/strideLength
    const bob=(1-walking)*1.9*sin(clock*3.3)+walking*1.55*cos(stride*4*PI)
      +9*crouch-10*punch+10*recoil+1.6*chew
    // Keep the pose local. The compositor carries the canvas across the reef.
    const centerX=-37*size,centerY=floor-.47

    // Compose each limb's local affine transform with the body's yaw.
    // Translate in projected space so a turn never pulls the feet off course.
    function bind(id:number,from:Spot,to:Spot,a=1,b=0,d=0,e=1,advance=0){
      const k=id*16
      // Lean from ground level so planted feet stay put as the head leads.
      const tilt=id===shadow?0:lean
      a-=tilt*b
      d-=tilt*e
      const tx=unit*(to[0]+tilt*(190-to[1])-a*from[0]-d*(from[1]-90))
      const ty=unit*(to[1]-90-b*from[0]-e*(from[1]-90))
      const u=id===shadow?1:c,v=id===shadow?0:s
      const hx=u+centerX*v/4.5,hy=centerY*v/4.5
      pose[k]=hx*a;pose[k+1]=b+hy*a;pose[k+2]=-v*a
      pose[k+4]=hx*d;pose[k+5]=e+hy*d;pose[k+6]=-v*d
      pose[k+8]=v-centerX*u/4.5;pose[k+9]=-centerY*u/4.5;pose[k+10]=u
      pose[k+12]=hx*tx+centerX*(1-depth/4.5)-pose[k+8]*(depth-advance*unit)
      pose[k+13]=ty+hy*tx+centerY*(1-depth/4.5)-pose[k+9]*(depth-advance*unit)
      pose[k+14]=depth*(1-u)-v*tx+u*advance*unit
      pose[k+15]=1+.09*v
    }
    bind(body,[0,0],[0,bob])
    bind(shadow,[0,0],[0,0])
    function pivot(id:number,root:Spot,angle:number){
      bind(id,root,[root[0],root[1]+bob],cos(angle),sin(angle),-sin(angle),cos(angle))
    }
    // Map both endpoints of a limb while preserving its transverse width.
    function bone(id:number,p:Spot,q:Spot,start:Spot,end:Spot,advance=0){
      const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)
      const u=dx/l,v=dy/l
      const ax=(end[0]-start[0])/l,ay=(end[1]-start[1])/l
      const length=Math.hypot(ax,ay)||1
      bind(id,p,start,ax*u+ay*v/length,ay*u-ax*v/length,
        ax*v-ay*u/length,ay*v+ax*u/length)
      // Ramp the forearm's depth from zero at the elbow to the club's reach.
      if(advance){
        const k=id*16
        for(let j=k;j<k+3;j++){
          const shift=pose[j+8]*advance/l
          pose[j]+=shift*u
          pose[j+4]+=shift*v
          pose[j+12]-=shift*unit*(p[0]*u+(p[1]-90)*v)
        }
      }
    }
    // Stagger the three pairs evenly and alternate left and right.
    for(const {hip,knee,toe,side,index,id} of feet){
      const phase=stride-index/walkingPairs+(side<0?.5:0)
      const t=phase-Math.floor(phase),swing=clamp((t-.62)/.38)
      const sweep=(.31-t+ease(swing))*strideLength*walking/c
      const lift=14*sin(PI*swing)**2*walking
      const bend:Spot=[knee[0]+sweep*.42+side*lift*.31,knee[1]+bob-lift*.54]
      bone(id,hip,knee,[hip[0],hip[1]+bob],bend)
      bone(id+1,knee,toe,bend,[toe[0]+sweep,toe[1]-lift])
      // The contact patch follows the planted foot and fades as it lifts.
      const contactJoint=contacts+(id-legs)/2
      bind(contactJoint,toe,[toe[0]+sweep,toe[1]])
      pose[contactJoint*16+3]=clamp(lift/8)
    }
    // The lower feeding limbs scoop first, passing the morsel to the
    // pair above. The upper pairs keep working as the mouth closes.
    for(const {root,fold,tip,side,index,id} of maxillipeds){
      const groom=.5+.5*sin(clock*1.7-index)
      const stroke=age-.43-(3-index)*.092
      const scoop=ease(stroke/.16)*(1-ease((stroke-.16)/.23))
      const lift=ease((stroke-.12)/.15)*(1-ease((stroke-.27)/.17))
      const flutter=eat*sin((age-.62)*PI*10+side*.75+index*.8)
      const sway=(.5+groom)*sin(clock*5.2-index*.8+side*.4)
      const bend:Spot=[fold[0]+side*(sway+5*scoop-3*lift+2*flutter),
        fold[1]+bob+6*scoop-10*lift+2*flutter]
      const end:Spot=[tip[0]+side*(5*scoop+2*eat+2.5*flutter),
        tip[1]+bob+sway+12*scoop-12*lift+4*flutter]
      bone(id,root,fold,[root[0],root[1]+bob],bend)
      bone(tips+id-mouth,fold,tip,bend,end)
    }
    pivot(paddles,[58,116],.08*sin(clock*3.1))
    pivot(paddles+1,[134,140],.08*sin(clock*3.1-1.6))

    // Invert yaw, lean and projection at each depth so impact stays on
    // the same screen pixel while the body recoils underneath it.
    function contact(z:number):Spot{
      const offset=(strike?.x??x)-x
      const rx=(offset*(1-size*c*z/4.5)-s*z)/(c-offset*size*s/4.5)
      const y=90+(strike?.y??0)*(1-size*(c*z-s*rx)/4.5)
      return [rx-lean*(190-y),y]
    }
    const extension=84
    const hit=contact((154-70)*.68+extension)
    for(let i=0;i<2;i++){
      const side=i?1:-1
      pivot(eyes+i,[0,29],.11*sin(clock*1.64+side*2+.73*sin(clock*2.9))+.29*gaze-side*.07*eat)
      pivot(feelers+i,[side*7,34],.07*sin(clock*1.33+side)+.03*sin(clock*3.1-side)+
        alertness*side*(.06+.065*sin(clock*4.2))+side*(.07*crouch-.21*punch+.17*recoil))
      const id=arms+i*3
      const reach=side===arm?punch:0
      const load=side===arm?wind*(1-ease((age-.23)/.2)):0
      const rest=34+2*sin(clock*2.6+i)+10*brace+13*load
      const wrist:Spot=[side*rest*(1-reach)+hit[0]*reach,
        (80+bob+20*load)*(1-reach)+hit[1]*reach-12*sin(PI*reach)]
      const shoulder:Spot=[side*28,62+bob]
      const vx=wrist[0]-shoulder[0],vy=wrist[1]-shoulder[1]
      const bend=Math.sqrt(Math.max(0,58**2-(vx*vx+vy*vy)/4))
      const angle=Math.atan2(Math.abs(vy),Math.abs(vx)+12)
      const elbow:Spot=[
        (1-reach)*side*(50+10*brace)+reach*(shoulder[0]+vx*.5+side*bend*sin(angle)),
        (1-reach)*(128+bob)+reach*(shoulder[1]+vy*.5+bend*cos(angle))]
      bone(id,[side*28,62],[side*50,128],shoulder,elbow)
      bone(id+1,[side*50,128],[side*34,80],elbow,wrist,extension*reach)
      const angleClub=side*(.55*load*(1-reach)-.72*reach)
      const scaleClub=1+.74*reach-.15*load*(1-reach)
      const a=scaleClub*cos(angleClub),b=scaleClub*sin(angleClub)
      bind(id+2,[side*34,80],wrist,a,b,-b,a,extension*reach)
      pose[(id+2)*16+15]+=.23*reach
    }
    function effect(id:number,duration:number,start:number,end:number,rise=0){
      const t=impact/duration
      if(t<0 || t>=1){
        pose[id*16+12]=100
        return
      }
      const center=contact((fxDepth-70)*.68)
      const radius=(start+(end-start)*(1-(1-t)**3))*(gentle?.58:1)
      center[1]-=rise*t*t
      bind(id,[0,90],center,radius,0,0,radius)
      pose[id*16+3]=gentle?.68+.32*t:ease((t-.1)/.9)
    }
    effect(flash,.115,.68,1.08)
    effect(burst,.22,.21,1.2)
    effect(wave,.32,.18,1.44)
    for(let i=0;i<3;i++)effect(bubbles+i,.46+i*.1,.16,1.22-i*.17,30+i*22)

    // Pull a copy of the pointer into the lower mouthparts and take
    // three progressively smaller bites.
    const eating=age>=captureAt && age<1.38
    if(eating!==feeding){
      feeding=eating
      // Only replace the cursor if it was still under the club at pickup.
      onCapture?.(!!(eating && cursor && strike && Math.hypot(cursor.x-strike.x,cursor.y-strike.y)<14))
    }
    if(eating){
      const start=contact((169-70)*.68)
      const pull=ease((age-.36)/.3),lift=ease((age-.63)/.35)
      const bite=ease((age-.88)/.13)+ease((age-1.08)/.12)+ease((age-1.26)/.12)
      const point:Spot=[start[0]*(1-pull)+2*chew,
        start[1]*(1-pull)+(113+bob-52*lift)*pull+9*sin(PI*pull)+2*chew]
      const radius=1.12*(1-bite/3)
      const tilt=-arm*.24*pull+.15*chew
      const a=radius*cos(tilt),b=radius*sin(tilt)
      bind(morsel,[0,0],point,a,b,-b,a)
      // Project the feeding joint into reef coordinates for the crisp sprite.
      const k=morsel*16
      const z=depth+(169-70)*unit*.68
      const axis=(i:number)=>pose[k+12+i]-90*unit*pose[k+4+i]+z*pose[k+8+i]
      const projection=scale/(1-axis(2)/4.5)
      onPointer?.({x:axis(0)*projection,y:cy+axis(1)*projection,scale:radius*unit*projection,tilt})
    }else pose[morsel*16+12]=100
    return x*size*scale
  }
}
