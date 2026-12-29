import { Cloud, sin, cos, tau } from './cloud.js'

export function ocean(){
  const beams=document.querySelector<HTMLCanvasElement>('#rays')!
  const snow=document.querySelector<HTMLCanvasElement>('#snow')!
  const surface=document.createElement('canvas')
  const water=surface.getContext('2d')!, light=beams.getContext('2d')!, ctx=snow.getContext('2d')!
  const shafts:{x:number,spread:number,alpha:number,phase:number}[]=[]
  let rayFade:CanvasGradient
  let w=0,h=0,lastShafts=-Infinity
  const { random:r }=new Cloud()
  const specks=Array.from({length:1150},()=>({
    x:r(), y:r(), phase:tau*r(), speed:.65+r()*.7, depth:r()**3, lift:r()<.18?-.5:1
  }))
  const shoal=Array.from({length:66},(_,i)=>({
    left:i<38, x:r()+r()-1, y:r()+r()-1, phase:tau*r(), scale:.28+r()*.62
  }))
  // Reuse a soft particle sprite instead of building a gradient per mote.
  const mote=document.createElement('canvas')
  mote.width=mote.height=48
  const sprite=mote.getContext('2d')!
  const halo=sprite.createRadialGradient(24,24,0,24,24,24)
  halo.addColorStop(0,'#eaffff')
  halo.addColorStop(.15,'#bcf7fff0')
  halo.addColorStop(.3,'#7ad9ef53')
  halo.addColorStop(1,'#57d6ff00')
  sprite.fillStyle=halo;sprite.fillRect(0,0,48,48)
  function size(){
    w=innerWidth;h=innerHeight
    lastShafts=-Infinity
    for(const canvas of [surface,beams,snow]){
      // Fine specks need subpixel coverage even on wide displays. Keep the
      // broad, translucent shafts at their cheaper resolution.
      const limit=canvas===snow?Math.sqrt(5_000_000/(w*h)):Math.min(.5,1000/w)
      const scale=Math.min(1.5,devicePixelRatio,limit)
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
      canvas.getContext('2d')!.scale(canvas.width/w,canvas.height/h)
    }
    const {random:rand,noise:n}=new Cloud()
    const source=w*.73
    const glow=water.createRadialGradient(source,-.19*h,0,source,-.19*h,h*1.16)
    glow.addColorStop(0,'#1e8999bf')
    glow.addColorStop(.5,'#08608036')
    glow.addColorStop(1,'#09617200')
    water.fillStyle=glow;water.fillRect(0,0,w,h)
    water.globalCompositeOperation='lighter'
    rayFade=light.createLinearGradient(0,0,0,h)
    rayFade.addColorStop(0,'#fff')
    rayFade.addColorStop(.88,'#fff0')
    shafts.length=0
    for(let i=0;i<150;i++){
      const x=source+w*n()*.26
      const spread=rand()**3*.07+.002
      shafts.push({x,spread:w*spread,alpha:.008+rand()*.035,phase:x/w*25+i*.12})
    }
    // Broad, soft glints on the underside of the water.
    const glint=water.createRadialGradient(0,0,0,0,0,1)
    glint.addColorStop(0,'#68e5ee')
    glint.addColorStop(1,'#68e5ee00')
    water.fillStyle=glint
    for(let i=0;i<1250;i++){
      const x=source+w*n()*.38,y=rand()**3
      water.save()
      water.translate(x,y*h*.14)
      water.rotate(n()*.12)
      water.scale(w*(.008+rand()*.027),2+rand()*3)
      water.globalAlpha=rand()*.11*(1-y)**3
      water.fillRect(-1,-1,2,2)
      water.restore()
    }
    water.globalCompositeOperation='source-over'
  }
  function drawShafts(time:number){
    light.clearRect(0,0,w,h)
    light.globalCompositeOperation='lighter'
    light.fillStyle='#39a9bd'
    for(const {x,spread,alpha,phase} of shafts){
      const swell=sin(time*.61+phase)
      const ripple=cos(time*1.07+phase*1.7)
      const start=x+w*.004*swell
      const end=(x-w*.73)*2.8+w*(.47+.028*swell+.009*ripple)
      light.globalAlpha=alpha*(1+.19*ripple+.09*swell)
      light.beginPath()
      light.moveTo(start,0)
      light.lineTo(start-spread,0)
      light.lineTo(end-3*spread,h)
      light.lineTo(end,h)
      light.fill()
    }
    // Fade the combined shafts once to avoid accumulating rounding
    // errors from dozens of overlapping low-opacity gradients.
    light.globalAlpha=1
    light.globalCompositeOperation='destination-in'
    light.fillStyle=rayFade
    light.fillRect(0,0,w,h)
    light.globalCompositeOperation='lighter'
    light.drawImage(surface,0,0,w,h)
  }
  function draw(time:number,offset:number,dx:number,dy:number,gentle:boolean){
    ctx.clearRect(0,0,w,h)
    if(offset<=h && time-lastShafts>=.029){
      drawShafts(time)
      lastShafts=time
    }
    if(offset<h){
      ctx.fillStyle='#010d18'
      for(const p of shoal){
        const distance=w*1.35
        // Keep the crossing time independent of viewport width.
        const pace=distance/(p.left?162:108)
        const center=((p.left?.38:.88)*w+distance*.13-time*pace%distance+distance)%distance-distance*.13
        const wave=sin(time*1.4+p.phase)
        const x=center+p.x*w*.11+wave*5
        const y=(p.left?.83:.25)*h+p.y*h*.078-p.x*w*.017+sin(.52*time+p.x)*12+4*wave-offset*.19
        const tail=3+sin(time*8+p.phase)*2
        ctx.save();ctx.translate(x,y);ctx.rotate(.12+.2*wave);ctx.scale(p.scale,p.scale)
        ctx.globalAlpha=(1-offset/h)*(.28+p.scale*.45)
        ctx.beginPath();ctx.moveTo(-10,0);ctx.quadraticCurveTo(-4,-5,7,0)
        ctx.lineTo(13,-tail);ctx.lineTo(13,tail);ctx.lineTo(7,0);ctx.quadraticCurveTo(-3,4,-10,0);ctx.fill()
        ctx.restore()
      }
    }
    // Anchor parallax to the page so even a short scroll or reversal moves
    // the particles immediately. Their own drift continues at rest.
    const scroll=offset*(gentle?.2:1)
    const total=Math.min(specks.length,Math.max(260,w*h/1120))
    for(let i=0;i<total;i++){
      const p=specks[i]
      const d=p.depth, speed=(5+25*d)*p.speed, phase=time*.68*p.speed+p.phase
      const current=sin(phase)+.42*cos(.38*phase+p.phase)
      const u=p.x*w-time*speed*.59+current*(6+18*d)-dx*46*d
      const v=p.y*h-time*speed*p.lift+cos(phase)*10-scroll*(.16+.54*d)-dy*39*d
      const x=((u+16)%(w+32)+w+32)%(w+32)-16
      const y=((v+16)%(h+32)+h+32)%(h+32)-16
      const shimmer=.76+.12*sin(phase*1.3)+.04*cos(phase*2.1+p.phase)
      ctx.globalAlpha=(.23+.55*d)*shimmer
      if(d>.34){
        const radius=2+5.5*d+(i%7===0?5:0)
        ctx.drawImage(mote,x-radius,y-radius,radius*2,radius*2)
      }else{
        ctx.fillStyle=i%8?'#96e9f4':'#f6ffcf'
        const size=.83+d*2.7
        ctx.fillRect(x,y,size,size)
      }
    }
    ctx.globalAlpha=1
  }
  // The swimmers fade for text legibility. Even with the snow canvas
  // behind them, bright motes can otherwise shine through the fade.
  // Feather the particle layer in local swimmer coordinates, without
  // reading back the animated WebGL canvases on the main thread.
  const mask=ctx.createRadialGradient(0,0,0,0,0,1)
  mask.addColorStop(0,'black')
  mask.addColorStop(.81,'black')
  mask.addColorStop(1,'transparent')
  function shade(x:number,y:number,rx:number,ry:number,tilt=0){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(tilt)
    ctx.scale(rx,ry)
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  function occlude(p:{x:number,y:number,size:number,angle:number,opacity:number,mirror:boolean},animal:'jelly'|'barreleye'){
    ctx.save()
    ctx.translate(p.x,p.y)
    ctx.rotate(p.angle*Math.PI/180)
    ctx.scale(p.mirror?-p.size:p.size,p.size)
    ctx.globalCompositeOperation='destination-out'
    ctx.globalAlpha=Math.min(1,p.opacity*3)
    ctx.fillStyle=mask
    if(animal==='jelly'){
      shade(.14,-.17,.35,.27,.68)
      shade(-.085,.087,.32,.49,.68)
    }else{
      shade(-.082,-.022,.45,.27)
      shade(.214,-.025,.28,.298)
    }
    ctx.restore()
  }
  size()
  return {size,draw,beams,occlude}
}
