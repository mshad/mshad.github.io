import { angler, eyeCenter, fishPoint, lure } from './angler.js'
import { ocean } from './ocean.js'
import { Renderer, type View } from './renderer.js'
import { portfolio } from './portfolio.js'
import { anglerMotion, jointCount, joints, swimPose } from './swim.js'
import { animationClock, motionScale } from './motion.js'
import { jellyStroke, moonJelly } from './medusa.js'
import { barreleye, escapeMotion, type Escape } from './barreleye.js'
import { bathydevius } from './bathydevius.js'
import { bloodBelly } from './blood-belly.js'
import { swimmer } from './swimmer.js'
import { seabedScene } from './seabed.js'
import { shrimpView } from './shrimp-view.js'

const get = (id:string)=>document.getElementById(id)!
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const narrow=matchMedia('(max-aspect-ratio:4/5), (max-width:760px)')
const phoneLandscape=matchMedia('(pointer:coarse) and (orientation:landscape) and (max-height:550px)')
const clamp=(t:number)=>Math.max(0,Math.min(1,t))
const menu=get('menu'), nav=get('nav')
const header=document.querySelector('header')!
function updateHeader(y:number){
  document.body.classList.toggle('scrolled',y>35)
  header.classList.toggle('away',y>0)
}
function expand(open:boolean){
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
}
menu.onclick=()=>expand(!nav.classList.contains('open'))
document.addEventListener('click',e=>{ if(!menu.contains(e.target as Node)) expand(false) })
document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)})
const water=ocean()

const fish=get('fish') as HTMLCanvasElement
const specimen=get('specimen')
const pose=new Float32Array(jointCount*16)
const bulbCenter=fishPoint(...lure)
const socket=fishPoint(...eyeCenter)
const camera:View={yaw:0,pitch:0,zoom:1,scale:1,opacity:1,points:false,pose}
const gpu=fish.getContext('webgl2',{alpha:true,antialias:false,depth:false})
let renderer:Renderer
let worker:Worker|undefined
let rendering=false
const compact=narrow.matches || !gpu
let fence:WebGLSync|null=null
let time=0,dx=0,dy=0,stroke=0,turn=0
let cursor:{x:number,y:number}|undefined
let fishX=0,fishY=0,fishSize=0,fishTilt=0
let gazeX=0,gazeY=0,lastGaze=0
const moveFish=anglerMotion()
let head=moveFish(0,0,0,reduced.matches,motionScale(specimen.offsetWidth,innerWidth,'angler'))
function drawFish(){
  camera.yaw=head.yaw
  camera.pitch=head.pitch
  camera.zoom=head.zoom
  const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw)
  const a=Math.cos(camera.pitch),b=Math.sin(camera.pitch)
  function project(x:number,y:number,z:number){
    const depth=c*z-s*x
    const scale=2.25*camera.zoom/(4.5-a*depth-b*y)
    return {x:.5+scale*(c*x+s*z),y:.47+scale*(a*y-b*depth)}
  }
  // Account for perspective when aiming the eye.
  function aim([x,y,z]:typeof socket){
    if(!cursor || !fishSize)return {x:0,y:0}
    // Undo the nose-down tilt before aiming in the fish's local frame.
    const px=(cursor.x-fishX)/fishSize,py=(cursor.y-fishY)/fishSize
    const u=px*Math.cos(fishTilt)+py*Math.sin(fishTilt)
    const v=py*Math.cos(fishTilt)-px*Math.sin(fishTilt)
    const center=project(x,y,z),right=project(x+.021,y,z),down=project(x,y+.021,z)
    const rx=.5+u-center.x,ry=.5+v-center.y
    const xx=right.x-center.x,xy=right.y-center.y
    const yx=down.x-center.x,yy=down.y-center.y
    const det=xx*yy-xy*yx
    const horizontal=(rx*yy-ry*yx)/det,vertical=(ry*xx-rx*xy)/det
    const range=Math.hypot(horizontal,vertical,10)
    return {x:horizontal/range,y:vertical/range}
  }
  const elapsed=time-lastGaze
  lastGaze=time
  const eye=aim(socket)
  const follow=1-Math.exp(-9*elapsed)
  gazeX+=(eye.x-gazeX)*follow
  gazeY+=(eye.y-gazeY)*follow
  swimPose(time*.69,gazeX,gazeY,pose,stroke,head.x,head.y)
  if(worker){
    if(rendering)return
    rendering=true
    worker.postMessage({camera,size:fish.width})
  }else renderer.draw(camera,{width:.5,height:.532})
  const bulb=joints.bulb*16
  // Follow the moving esca with the soft halo outside the canvas edge.
  const axis=(i:number)=>pose[bulb+12+i]+bulbCenter[0]*pose[bulb+i]+bulbCenter[1]*pose[bulb+4+i]+bulbCenter[2]*pose[bulb+8+i]
  const bulbPos=project(axis(0),axis(1),axis(2))
  specimen.style.setProperty('--light-x',((bulbPos.x-.09)*100/.46)+'%')
  specimen.style.setProperty('--light-y',((bulbPos.y-.22)*100/.46)+'%')
  specimen.style.setProperty('--glow',String(.14+.62*pose[bulb+15]))
}
function loadFish(){
  renderer=new Renderer(fish)
  const {splats,weights}=angler(compact)
  renderer.load(splats,weights)
  sizeFish()
}
function sizeFish(){
  const target=Math.min(gpu?(compact?650:1024):400,fish.clientWidth*Math.min(devicePixelRatio,1.65))
  fish.width=fish.height=Math.round(target)
  drawFish()
}
fish.addEventListener('webglcontextlost',e=>{e.preventDefault();fence=null})
fish.addEventListener('webglcontextrestored',loadFish)
if(!gpu && typeof OffscreenCanvas!=='undefined' && typeof Worker!=='undefined'){
  try{
    worker=new Worker(new URL('./swim-worker.js',import.meta.url),{type:'module'})
    worker.onmessage=({data:image}:{data:ImageBitmap})=>{
      rendering=false
      const ctx=fish.getContext('2d')!
      ctx.clearRect(0,0,fish.width,fish.height)
      ctx.drawImage(image,0,0,fish.width,fish.height)
      image.close()
    }
    worker.onerror=()=>{
      worker?.terminate()
      worker=undefined
      rendering=false
      loadFish()
    }
  }catch{worker=undefined}
}
if(worker)sizeFish()
else loadFish()

const jelly=swimmer<{time:number,turn:number,spin:number}>(
  get('jelly') as HTMLCanvasElement,new URL('./medusa-worker.js',import.meta.url),compact?580:900,
  canvas=>{
    const draw=moonJelly(canvas)
    return pose=>draw(pose.time,pose.turn,pose.spin)
  },update)
const barrel=swimmer<{time:number,progress:number,escape?:Escape}>(
  get('barreleye') as HTMLCanvasElement,new URL('./barreleye-worker.js',import.meta.url),gpu?(compact?540:810):350,
  canvas=>{
    const draw=barreleye(canvas)
    return pose=>draw(pose.time,pose.progress,pose.escape)
  },update)

const comb=swimmer<{time:number,gentle:boolean}>(
  get('blood-belly') as HTMLCanvasElement,new URL('./blood-belly-worker.js',import.meta.url),
  gpu?780:300,bloodBelly,update)
let combVisible=false,lastComb=-Infinity
new IntersectionObserver(([entry])=>{
  combVisible=entry.isIntersecting
  if(combVisible)update()
},{rootMargin:'80px'}).observe(get('about'))

const slugStage=get('slug-stage')
const slug=swimmer<{time:number,progress:number,amount:number}>(
  get('bathydevius') as HTMLCanvasElement,new URL('./bathydevius-worker.js',import.meta.url),gpu?(compact?560:800):360,
  canvas=>{
    const draw=bathydevius(canvas)
    return pose=>draw(pose.time,pose.progress,pose.amount)
  },update)

portfolio()
const links=[...nav.querySelectorAll('a')]
const chapters=links.map(a=>get(a.hash.slice(1)))
const chapterThreshold=.44
let positions:number[]=[], height=0, end=0, dirty=true
const clock=animationClock()
let frame=0,lastFish=0
let frameCost=0
let activeChapter=-2
let pointerX=0,pointerY=0,turnTarget=0
let scrollPosition=scrollY,scrollSpeed=0
let restX=0,restY=0
let seabed=get('reef') as HTMLCanvasElement
let meadow=get('meadow') as HTMLCanvasElement
const shrimp=get('shrimp') as HTMLCanvasElement
let renderShrimp:ReturnType<typeof shrimpView>|undefined
let shrimpTime=0
let renderBed:ReturnType<typeof seabedScene>|undefined,lastBed=-Infinity
let reefWorker:Worker|undefined,reefBusy=false
let canRenderReefOffscreen=typeof Worker!=='undefined' && typeof seabed.transferControlToOffscreen==='function'
let stimulus:{x:number,y:number,until:number,press:number,touch:boolean,mouse:boolean}|undefined
let caughtAt:typeof stimulus
function captureCursor(caught:boolean){
  caughtAt=caught && stimulus?.mouse ? stimulus : undefined
  document.body.classList.toggle('cursor-eaten',!!caughtAt)
}
function releaseCursor(){
  if(caughtAt)captureCursor(false)
}
function clearStimulus(){
  stimulus=undefined
  releaseCursor()
}
let press=0
function interestShrimp(e:PointerEvent){
  if(caughtAt && (e.type==='pointerdown' || Math.hypot(e.clientX-caughtAt.x,e.clientY-caughtAt.y)>5))releaseCursor()
  if(!e.isPrimary || end-scrollY>height*.42)return
  if(e.type==='pointerdown')press++
  // Keep brief taps alive across worker frames without capturing scroll gestures.
  const touch=e.pointerType==='touch'
  stimulus={x:e.clientX,y:e.clientY,until:time+(touch?1.5:2.4),press,touch,mouse:e.pointerType==='mouse'}
}
window.addEventListener('pointerdown',interestShrimp,{passive:true})
window.addEventListener('pointermove',interestShrimp,{passive:true})
window.addEventListener('pointercancel',clearStimulus)
window.addEventListener('blur',clearStimulus)
window.addEventListener('scroll',releaseCursor,{passive:true})
document.addEventListener('visibilitychange',releaseCursor)
document.documentElement.addEventListener('pointerleave',e=>{
  if(e.pointerType!=='touch')clearStimulus()
})
function drawShrimp(){
  // The reef spans the viewport, but the animal has its own shorter stage.
  const {left,width}=seabed.getBoundingClientRect()
  const {top,height}=shrimp.getBoundingClientRect()
  if(!width || !height)return
  const aspect=width/height
  // After a mouse stops moving, let the shrimp resume wandering. It can
  // still encounter the stationary pointer as it crosses the seabed.
  const target=stimulus && (!stimulus.touch || time<stimulus.until) ? {
    x:(stimulus.x-left-width/2)/height,
    y:(stimulus.y-top)/height,
    press:stimulus.press,
    resting:time>=stimulus.until
  }:undefined
  renderShrimp??=shrimpView(shrimp,captureCursor)
  renderShrimp(shrimpTime,aspect,height,target,reduced.matches)
}
function drawSeabed(now:number){
  if(reefBusy||now-lastBed<33)return
  const area=seabed.clientWidth*seabed.clientHeight
  const ratio=Math.min(2,devicePixelRatio,3600/seabed.clientWidth,Math.sqrt(3_000_000/area))
  const width=Math.round(seabed.clientWidth*ratio),height=Math.round(seabed.clientHeight*ratio)
  if(!width||!height)return
  lastBed=now
  const view={time,width,height,gentle:reduced.matches}
  if(!renderBed && !reefWorker && canRenderReefOffscreen){
    const fallback=()=>{
      reefWorker?.terminate()
      reefWorker=undefined
      function replace(canvas:HTMLCanvasElement){
        const fresh=canvas.cloneNode(false) as HTMLCanvasElement
        canvas.replaceWith(fresh)
        return fresh
      }
      seabed=replace(seabed)
      meadow=replace(meadow)
      reefBusy=false
      canRenderReefOffscreen=false
      update()
    }
    try{
      reefWorker=new Worker(new URL('./reef-worker.js',import.meta.url),{type:'module'})
      reefWorker.onmessage=()=>{reefBusy=false}
      reefWorker.onerror=fallback
      const canvas=seabed.transferControlToOffscreen()
      const life=meadow.transferControlToOffscreen()
      reefBusy=true
      reefWorker.postMessage({canvas,life,...view},[canvas,life])
      return
    }catch{fallback();return}
  }
  if(reefWorker){
    reefBusy=true
    reefWorker.postMessage(view)
  }else{
    renderBed??=seabedScene(seabed,meadow)
    renderBed(time,width,height,view.gentle)
  }
}
function measure(){
  positions=chapters.map(s=>s.offsetTop)
  height=get('surface').offsetHeight
  end=Math.max(1,document.documentElement.scrollHeight-innerHeight)
  restX=specimen.offsetLeft
  restY=specimen.offsetTop
  dirty=true
}
function ease(value:number){
  const t=clamp(value)
  return t*t*(3-2*t)
}
let jellyLevel=0
function floatJelly(y:number,dt:number,gentle:boolean){
  const [work,about]=positions
  // Use the same chapter boundaries as the navigation. A jump to a later
  // section must hide the jelly even while the scroll spring catches up.
  const enter=ease((scrollY-work+height*.44)/(height*.35))
  const exit=ease((scrollY-about+height)/(height*.56))
  if(!enter || exit===1){
    jelly.hide()
    jellyLevel=enter?1:0
    return
  }
  const w=innerWidth,h=innerHeight
  const small=narrow.matches || phoneLandscape.matches
  const progress=clamp(((small?scrollY:y)-work)/Math.max(1,about-work-height))
  const {lift,thrust,spin}=jellyStroke(time)
  // Follow the scroll target fastest during propulsion. The bounded lift
  // keeps cycling at rest without accumulating drift over many strokes.
  const rate=progress>jellyLevel?2+6*thrust:4.5
  jellyLevel+=(progress-jellyLevel)*(1-Math.exp(-rate*dt))
  const arc=Math.sin(Math.PI*jellyLevel)
  const drift=gentle?.55:1
  const twist=drift*(spin+3.6*jellyLevel)
  const size=small?Math.min(w*1.12,h*(w>h?.87:.64)):Math.min(w*.45,h*.55)*1.4
  const strokeHeight=Math.min(size*.25,h*.11)*drift
  // Rise to the header, drift into the lower half, then climb
  // again. Keep the bell stroke separate so it still pulses at each turn.
  const top=.41*size+Math.min(76,h*.09)+strokeHeight*.35
  const entry=small?h+size*.04:h*.77
  const dip=Math.min(h*.71,h-size*.41-strokeHeight*.5)
  const rise=ease(jellyLevel/.30)
  const sink=ease((jellyLevel-.30)/.34)
  const climb=ease((jellyLevel-.64)/.36)
  const level=entry+(top-entry)*rise+(dip-top)*(sink-climb)
  const across=(small?.37+.16*jellyLevel:.21+.58*jellyLevel)+.08*(enter-1+exit)
  const x=w*across+size*(.024*Math.sin(time*.58)+.03*lift)*drift
  const swim=level+(1-enter)*(h+size*.53-entry)-strokeHeight*lift
  const v=swim-(swim+size*.6)*exit
  const angle=(small?-16:0)+drift*(4*Math.sin(time*.52)+3*lift)
  const opacity=small?.74-.33*arc:.85-.44*arc
  return jelly.show({time,turn,spin:twist},x,v,size,angle,enter*opacity*(1-exit*exit))
}

const refuge={x:0,y:0,goalX:0,goalY:0,dirX:0,dirY:0,lastDash:-Infinity,travel:0}
let lastThreat:{x:number,y:number}|undefined
let previousEscape:Escape|undefined
let arrivedAt:number|undefined
let approach:{x:number,y:number,at:number}|undefined
function approachBarreleye(e:PointerEvent){
  // A swipe starts with the same pointerdown as a tap. Native scrolling
  // cancels the pointer, so only a completed touch should start a dash.
  if((e.pointerType==='touch')!==(e.type==='pointerup'))return
  if(e.isPrimary && arrivedAt!==undefined)approach={x:e.clientX,y:e.clientY,at:time}
}
// Retain quick taps until the next frame, without interfering with scrolling.
window.addEventListener('pointerdown',approachBarreleye,{passive:true})
window.addEventListener('pointermove',approachBarreleye,{passive:true})
window.addEventListener('pointerup',approachBarreleye,{passive:true})
window.addEventListener('blur',()=>{approach=undefined})

// Keep one set of limits for swimming, fleeing and settling. Offsets are in
// canvas units, relative to the scroll anchor rather than the idle sway.
function refugeAxis(anchor:number,size:number,start:number,end:number,sway:number){
  start=Math.min(start,end)
  const origin=Math.min(end,Math.max(start,anchor))
  const min=Math.max(-.4,(start-origin)/size)
  const max=Math.min(.4,(end-origin)/size)
  const limit=(offset:number)=>Math.max(min,Math.min(max,offset))
  function position(offset:number){
    // Keep a little room for the idle stroke even in the corners.
    const inset=Math.min(.015,(max-min)*.05)
    const center=Math.max(min+inset,Math.min(max-inset,offset))
    const room=Math.min(center-min,max-center)
    return origin+size*(center+sway*clamp(room/.1))
  }
  const nearEdge=(offset:number)=>Math.min(offset-min,max-offset)<=(max-min)*.16
  const inward=(offset:number)=>offset<(min+max)/2?1:-1
  return {min,max,limit,position,nearEdge,inward}
}

type RefugeAxis=ReturnType<typeof refugeAxis>
// Trigger only when the pointer reaches the body.
function evadePointer(x:RefugeAxis,y:RefugeAxis,size:number,gentle:boolean){
  const age=time-refuge.lastDash
  // Keep the latest pointer sample through the initial coil.
  if(!approach || age<(gentle?.2:.09))return
  const {x:clientX,y:clientY,at}=approach
  approach=undefined
  if(time-at>.35)return
  const awayX=(x.position(refuge.x)-clientX)/size
  const awayY=(y.position(refuge.y)-clientY)/size
  if(Math.hypot(awayX/.43,awayY/.29)>1)return
  const cornered=x.nearEdge(refuge.x) && y.nearEdge(refuge.y)
  const fleeing=age<(gentle?1.1:1.8)
  const horizontal=cornered?x.inward(refuge.x):Math.abs(awayX)>.025?Math.sign(awayX):
    fleeing && refuge.dirX?Math.sign(refuge.dirX):x.inward(refuge.x)
  const vertical=cornered?y.inward(refuge.y):Math.abs(awayY)>.04?Math.sign(awayY):
    fleeing && refuge.dirY?Math.sign(refuge.dirY):y.inward(refuge.y)
  // Reverse as soon as the pointer crosses the fish. A chase from the
  // same side gets another stroke once the current kick has carried it away.
  if(fleeing && lastThreat){
    const crossed=horizontal*refuge.dirX<0 || vertical*refuge.dirY<0
    const moved=Math.hypot(clientX-lastThreat.x,clientY-lastThreat.y)
    if(moved<size*.035 && (!crossed || cornered))return
    if(!crossed && age<(gentle?.6:.32)){
      approach={x:clientX,y:clientY,at}
      return
    }
  }
  // In a corner, use the whole diagonal instead of clipping a short stroke.
  const stride=gentle?.06:narrow.matches?.08:.1
  const u=cornered?(horizontal>0?x.max:x.min):
    x.limit(refuge.x+horizontal*innerWidth*stride/size)
  // On tall screens a viewport-height step would make the same stroke
  // twice as steep as on desktop. Limit travel relative to the fish.
  const verticalStep=Math.min(innerHeight/size,1.4)*stride
  const v=cornered?(vertical>0?y.max:y.min):
    y.limit(refuge.y+vertical*verticalStep)
  const dx=u-refuge.x,dy=v-refuge.y
  const travel=Math.hypot(dx,dy)
  if(!travel)return
  lastThreat={x:clientX,y:clientY}
  refuge.goalX=u
  refuge.goalY=v
  refuge.dirX=dx/travel
  refuge.dirY=dy/travel
  refuge.lastDash=time
  refuge.travel=0
}
function swimBarreleye(y:number,dt:number,gentle:boolean){
  const [,,experience,skills]=positions
  const h=innerHeight,w=innerWidth,small=narrow.matches
  // Use the navigation's section boundaries even when the swim lags a fast scroll.
  const start=experience-h*chapterThreshold,end=skills-h*chapterThreshold
  const span=Math.max(1,end-start)
  const crossingDistance=Math.min(h*.32,span*.25)
  if(scrollY<=start || scrollY>=end){
    arrivedAt=undefined
    refuge.x=refuge.y=refuge.goalX=refuge.goalY=0
    refuge.lastDash=-Infinity
    lastThreat=previousEscape=undefined
    approach=undefined
    barrel.hide()
    if(scrollY>start-h && scrollY<=start && typeof Worker!=='undefined'){
      barrel.prepare({time,progress:0})
    }
    return
  }
  // Hold station in the open water below the timeline heading. Only
  // scroll moves the anchor, so a long pause can't carry it offscreen.
  const at=Math.max(scrollY-h*.22,Math.min(scrollY+h*.22,y))
  const depth=clamp((at-start)/span)
  const crossing=ease((at-start)/crossingDistance)
  const timeline=ease((at-start-crossingDistance)/(span-crossingDistance))
  const drift=gentle?.46:1
  const size=small ? Math.min(w*1.14,h*.94) : Math.min(w*.5,h*.78)
  const stroke=Math.sin(time*4.26+.5*Math.sin(time*1.7))
  const anchor=w*(small?.5:.268+.055*timeline)
  // Start the swim when the first rendered frame is visible, even if
  // scrolling stops partway through the section transition.
  const glide=gentle?1:ease((time-(arrivedAt??time))/1.65)
  const right=small?w:get('career').getBoundingClientRect().left
  const top=small?0:get('experience').querySelector('h2')!.getBoundingClientRect().bottom
  const x=refugeAxis(anchor,size,size*.39,right-size*.36,
    drift*(.085*Math.sin(time*.77)-.005*stroke))
  const depthY=h*(.782-.104*crossing-.143*timeline-.18*depth**3)
  const range=small?size*.15:Infinity
  const v=refugeAxis(depthY,size,Math.max(top+size*.24,depthY-range),Math.min(h-size*.23,depthY+range),
    drift*(.058*Math.cos(time*.95)-.005*stroke))
  refuge.x=x.limit(refuge.x)
  refuge.y=v.limit(refuge.y)
  if(approach && glide===1)evadePointer(x,v,size,gentle)
  // Coil before accelerating, then let the fins brake as the fish settles.
  const age=time-refuge.lastDash
  const escape=age<(gentle?.82:1.8)?escapeMotion(age,refuge.dirX,refuge.dirY,gentle,small):undefined
  // Blend the pose across changes of direction without delaying travel.
  if(escape && previousEscape && age<.14 && !gentle){
    const blend=1-Math.exp(-dt*30)
    for(const key of ['heading','turn','bank','dive','kick','curl'] as const){
      escape[key]=previousEscape[key]+(escape[key]-previousEscape[key])*blend
    }
  }
  previousEscape=escape
  // Apply just this frame's share of the remaining distance. The destination
  // can still move as the user scrolls past the sticky heading.
  let follow=1-Math.exp(-dt*5)
  if(escape && refuge.travel<1){
    follow=(escape.travel-refuge.travel)/(1-refuge.travel)
    refuge.travel=escape.travel
  }
  refuge.x+=(x.limit(refuge.goalX)-refuge.x)*follow
  refuge.y+=(v.limit(refuge.goalY)-refuge.y)*follow
  const tilt=-7+drift*(5*Math.sin(time*.85)+1.4*stroke)+(escape?.bank??0)
  const entryX=-size*.55
  const centerX=entryX*(1-glide)+x.position(refuge.x)*glide
  // Carry the fish past the viewport edges without changing its opacity.
  const centerY=v.position(refuge.y)
  const enter=ease((scrollY-start)/crossingDistance)
  const exit=ease(1+(scrollY-end)/crossingDistance)
  const swimY=centerY+(h+size*.5-centerY)*(1-enter)-(centerY+size*.5)*exit
  // In the single-column layout the fish swims behind the timeline text.
  const opacity=small ? .53 : 1
  const pose=barrel.show({time,progress:depth,escape},centerX,swimY,size,tilt,opacity,true)
  if(pose)arrivedAt??=time
  return pose
}
function swimSlug(y:number,gentle:boolean){
  const [,,,skills,contact]=positions
  const h=innerHeight,start=skills-h*chapterThreshold,end=contact-h*chapterThreshold
  const span=Math.max(1,end-start)
  // The slug follows the heading on desktop and the list on mobile. Keep the rotated canvas
  // visible, including the part that extends beyond the stage.
  const rect=slugStage.getBoundingClientRect()
  const size=Math.min(rect.width*1.3,rect.height*1.62)
  const center=rect.top+rect.height*.56
  const distance=Math.max(-center,center-h)-size*.8
  if(distance>h){
    slug.hide()
    return
  }
  const amount=motionScale(size,innerWidth,'slug')
  const pose={time,progress:clamp((y-start)/span),amount:amount*(gentle?.42:1)}
  if(distance>0){
    slug.hide()
    if(typeof Worker!=='undefined')slug.prepare(pose)
    return
  }
  const {progress}=pose
  const drift=amount*(gentle?.32:1)
  const x=size*drift*(.044*Math.cos(time*.47)-.075*(progress-.5))
  const v=rect.height*.06+size*drift*(.025*Math.sin(time*.97)-.035*Math.sin(Math.PI*progress))
  const angle=drift*(5*Math.cos(time*.58)+7*(progress-.5))
  slug.show(pose,x,v,size,angle,narrow.matches ? .48 : 1)
}
function animate(now:number){
  frame=0
  if(document.hidden)return
  const gentle=reduced.matches
  const tick=clock.tick(now,gentle)
  const {dt,elapsed}=tick
  time=tick.time
  const y=scrollY, depth=clamp(y/end)
  const descent=clamp(y/height)
  if(dirty){
    if(innerWidth>1000)get('meters').textContent=Math.round(depth*1519).toLocaleString('en-US')+' m'
    const active=positions.filter(p=>p<=y+innerHeight*chapterThreshold).length-1
    if(active!==activeChapter){
      links.forEach((link,i)=>{
        if(i===active)link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
      activeChapter=active
    }
    water.beams.style.opacity=String(1-descent)
    get('ocean').style.setProperty('--depth',String(depth*.68))
  }
  const smooth=1-Math.exp(-dt*3.4)
  dx+=(pointerX-dx)*smooth
  dy+=(pointerY-dy)*smooth
  turn+=(turnTarget-turn)*(1-Math.exp(-dt*3.6))
  // A critically damped spring carries momentum past the last wheel event.
  const gap=scrollPosition-y
  const decay=Math.exp(-6*dt)
  const travel=(scrollSpeed+6*gap)*dt
  scrollPosition=y+(gap+travel)*decay
  scrollSpeed=(scrollSpeed-6*travel)*decay
  // On phones the intro carries the fish with it during native scrolling.
  // Only the fixed desktop fish dives and quickens its tail stroke.
  const anchored=narrow.matches || phoneLandscape.matches
  if(!anchored)stroke+=dt*1.25*Math.abs(Math.tanh(scrollSpeed/height))
  const progress=anchored?0:clamp(scrollPosition/(height*.79))
  const leave=ease(progress)
  const size=specimen.offsetWidth
  const medusa=floatJelly(scrollPosition,dt,gentle)
  if(combVisible && now-lastComb>=33){
    comb.show({time,gentle},0,0,get('blood-belly').clientWidth,0,narrow.matches ? .48 : 1)
    lastComb=now
  }
  const barreleyePose=swimBarreleye(scrollPosition,dt,gentle)
  swimSlug(scrollPosition,gentle)
  const remaining=end-y
  const reefVisible=remaining<height*.52
  const nearReef=remaining<height*1.35
  // Paint one frame in the worker at startup, then pause until the reef enters view.
  // Keep the main-thread fallback and shrimp setup out of the initial page load.
  if(reefVisible || (!reefWorker && !renderBed && (canRenderReefOffscreen || nearReef)))drawSeabed(now)
  if(reefVisible)shrimpTime+=elapsed
  if(reefVisible || (nearReef && !renderShrimp))drawShrimp()
  // Let the turn lead a gentle rightward drift as the fish sinks.
  const scale=1-.22*leave
  const amount=motionScale(size,innerWidth,'angler')
  const sway=(dx*.014+.0112*Math.cos(time*.49))*scale*amount
  const dip=ease(progress/.68)
  fishTilt=-(gentle?.08:.44)*dip
  head=moveFish(time,turn+(gentle?.052:.2015)*dip,dy*.18,gentle,amount)
  fishX=restX+size*(gentle?.5:1)*(sway+.095*ease(progress/.8))
  // Clear the rotated canvas below the viewport at the end of the dive.
  const drop=(innerHeight-restY+size*.54)*leave
  fishY=restY+drop-(anchored?y:0)
  fishSize=size*scale
  specimen.style.transform=`translate3d(${fishX-restX}px,${drop}px,0) rotate(${fishTilt}rad) scale(${scale})`
  water.draw(time,y,dx,dy,gentle)
  if(medusa)water.occlude(medusa,'jelly')
  if(barreleyePose)water.occlude(barreleyePose,'barreleye')
  // Only submit a new pose once the previous GPU work has finished.
  // A slow frame delays the next update, but can never stop animation.
  const interval=Math.max(gpu?32:60, Math.min(140,frameCost*1.6))
  const fishVisible=anchored?fishY+size*.5>0:progress<1
  if(fishVisible && !rendering && now-lastFish>=interval && !gpu?.isContextLost()){
    if(!gpu || !fence || gpu.clientWaitSync(fence,0,0)!==gpu.TIMEOUT_EXPIRED){
      if(fence)gpu?.deleteSync(fence)
      const start=performance.now()
      drawFish()
      frameCost=frameCost*.8+(performance.now()-start)*.2
      fence=gpu?.fenceSync(gpu.SYNC_GPU_COMMANDS_COMPLETE,0)??null
      gpu?.flush()
      lastFish=now
    }
  }
  dirty=false
  frame=requestAnimationFrame(animate)
}
function update(){
  dirty=true
  if(!frame)frame=requestAnimationFrame(animate)
}
measure()
update()
// Warm the incoming cloud after the hero settles, before the first scroll.
window.setTimeout(()=>{
  if(scrollY<positions[1] && typeof Worker!=='undefined' && typeof OffscreenCanvas!=='undefined'){
    jelly.prepare({time,turn,spin:jellyStroke(time).spin*(reduced.matches?.55:1)})
  }
},900)
updateHeader(scrollY)
window.addEventListener('scroll',()=>{
  updateHeader(scrollY)
  update()
},{passive:true})
function lookAt(clientX:number,clientY:number){
  cursor={x:clientX,y:clientY}
  const horizontal=clamp(clientX/innerWidth)*2-1
  turnTarget=horizontal*(reduced.matches?.29:.56)
}
function releaseLook(){
  cursor=undefined
  turnTarget=pointerX=pointerY=0
}
window.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return
  lookAt(e.clientX,e.clientY)
  if(!reduced.matches){
    pointerX=e.clientX/innerWidth-.5
    pointerY=e.clientY/innerHeight-.5
  }
},{passive:true})
// Passive touch events continue during native vertical scrolling, even when
// the browser has cancelled the corresponding pointer gesture.
function followTouch(e:TouchEvent){
  if(e.touches.length===1)lookAt(e.touches[0].clientX,e.touches[0].clientY)
  else releaseLook()
}
for(const name of ['touchstart','touchmove','touchend','touchcancel'] as const){
  window.addEventListener(name,followTouch,{passive:true})
}
document.documentElement.addEventListener('pointerleave',e=>{
  if(e.pointerType!=='touch')releaseLook()
})
window.addEventListener('blur',releaseLook)
document.addEventListener('visibilitychange',()=>{
  clock.pause()
  update()
})
reduced.addEventListener('change',update)
new ResizeObserver(()=>{measure();update()}).observe(document.querySelector('main')!)
let debounce=0
window.addEventListener('resize',()=>{
  clearTimeout(debounce)
  debounce=window.setTimeout(()=>{
    water.size()
    sizeFish()
    measure()
    update()
  },150)
})
