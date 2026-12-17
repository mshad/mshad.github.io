import { Cloud, type Vec, sin, cos, tau, PI, mix, stride } from './cloud.js'
import { Renderer } from './renderer.js'
import { jointCount } from './swim.js'

const wine:Vec=[67,0,9],ruby:Vec=[228,0,18],coral:Vec=[255,18,32]
const ember:Vec=[255,34,2],gold:Vec=[255,139,32],pearl:Vec=[255,210,122]
const tissue=26
const slice=(y:number)=>tissue*Math.max(0,Math.min(1,(y+1.1)/2.2))

function anatomy(){
  const cloud=new Cloud(867),{random:r,noise:n}=cloud
  const bindings:number[]=[]
  function dot(p:Vec,size:number,c:Vec,alpha:number,absorb=.78){
    bindings.push(slice(p[1]))
    cloud.add(p,size,c,alpha,absorb)
  }
  function line(path:(t:number)=>Vec,count:number,size:number,c:Vec,alpha:number,absorb=.66){
    let prev=path(0)
    for(let i=1;i<=count;i++){
      const p=path(i/count)
      bindings.push(slice(p[1]))
      cloud.thread(p,prev,size,c,alpha,absorb)
      prev=p
    }
  }

  // Overlapping, staggered samples keep the clear skin continuous between
  // the finer vessels. Broader highlights follow the folds on each surface.
  function membrane(surface:(t:number,a:number)=>Vec,head:boolean){
    const rings=head?44:38,segments=head?80:48
    for(let i=0;i<rings;i++)for(let j=0;j<segments;j++){
      const t=(i+.5)/rings,a=tau*(j+.5*(i%2))/segments
      const p=surface(t,a)
      const facing=head?cos(a-.25):sin(a)
      const sheen=(.5+.5*cos(3*a+4*t+sin(7*t)))**4
      const glint=(.5+.5*sin(6*a-5*t+sin(10*t)))**9
      const light=.14+.25*sheen+.16*glint+.14*facing
      const tint=head?mix([159,0,17],[255,22,44],light):mix([109,4,50],[218,22,81],light)
      // Avoid piling up pigment where the rings converge.
      const density=head?.3+.7*sin(1.57*t):.45+.55*sin(PI*t)
      dot(p,head?.032:.026,tint,density*(head?.023+.008*sheen:.021+.005*sheen),.86)
    }
  }

  // The tracks and the translucent skin share the same off-axis crown.
  function bell(t:number,a:number,d=0):Vec{
    const arc=t*1.52
    const ribs=.044*cos(8*a+.32*sin(5*t))+.048*sin(3*a+4*t)+.026*cos(5*a-3*t)
    const radius=.735*sin(arc**.85)*(1-.078*t**5+ribs)+d
    const crown=.084*(1-t)**3+.023*sin(6*t)
    const fold=sin(PI*t)*(.058*cos(3*a+t)+.036*sin(5*a-3*t))
    return [radius*sin(a)-crown,-.99+1.16*(1-cos(arc))+fold+.111*t**4*cos(2*a),
      radius*cos(a)*.82]
  }
  membrane(bell,true)
  // A second, recessed layer of tissue fills the crown between the combs.
  // It thickens into a scalloped lip above the thin, trailing lobes.
  for(let i=0;i<42;i++)for(let j=0;j<88;j++){
    const t=.14+.85*(i+.5)/42,a=tau*(j+.5*(i%2))/88
    const ridge=.5+.5*cos(8*a+.4*sin(8*t))
    const lip=Math.exp(-((t-.936)**2)*460)
    const p=bell(t,a,-.085-.045*ridge+.041*lip)
    p[1]+=.04*(1-t)
    const shade=.18+.39*ridge+.13*cos(a+1.6)+.25*lip
    dot(p,.028,mix(wine,ruby,shade),(.027+.036*lip)*sin(1.57*t),.84)
  }
  for(let j=0;j<5;j++){
    line(f=>bell(.954+.008*j,tau*f,-.012),244,.005,coral,.062)
  }
  for(let i=0;i<11800;i++){
    const t=r(),a=tau*r(),rim=Math.abs(sin(a+.25))**9
    const p=bell(t,a,.007*n())
    const sheen=.16+.64*rim+.17*cos(8*a)+.1*sin(t*7+a*3)
    dot(p,.015,mix(wine,ruby,sheen),.012+.027*rim,.5)
    if(i%5===0)dot(p,.002+r()*.002,coral,.17*r())
  }
  // The stomach bulges to one side and narrows into an offset throat.
  // Folded tissue recedes behind a softer, mottled front wall.
  for(let i=0;i<5100;i++){
    const t=r(),a=tau*r(),grain=n()
    const f=Math.sqrt(4*t*(1-t))
    const fold=sin(3*a+5*t+1.3*sin(a+8*t))+.42*cos(5*a-11*t)
    const radius=f*(.21+.15*Math.exp(-32*(t-.62)**2)+.038*fold+.058*grain)
    const x=sin(a)*radius+.073*sin(6*t)-.035
    const y=.28-1.08*t+.045*fold*f
    const z=cos(a)*radius*.84+.065*sin(8*t)
    dot([x,y,z],.018+.004*grain,mix([47,0,10],ruby,.28+.21*fold+.19*grain+.21*z),.043,.8)
  }
  // Unequal clusters of soft red tissue break up the surface without
  // drawing long strands that converge at a common pole.
  const tissueNoise=new Cloud(149).noise
  for(let i=0;i<23;i++){
    const t=.1+.78*r(),offset=.17*n()
    const x=.073*sin(6*t)-.035+offset,y=.28-1.08*t
    const z=.14+.065*sin(8*t)+.063*tissueNoise()
    const tint=mix(wine,coral,.58+.32*tissueNoise())
    for(let j=0;j<55;j++){
      const u=tissueNoise(),v=tissueNoise()
      dot([x+.068*u+.022*v,y+.088*v+.028*u*u,z+.041*tissueNoise()],
        .009+.006*Math.abs(u),tint,.056,.65)
    }
  }

  // Two hollow, folded lobes. The bright meandering canals sit just inside
  // the skin so the more distant branches show through the near membrane.
  for(const side of [-1,1]){
    function lobe(t:number,a:number):Vec{
      const k=t*1.92
      const f=Math.sqrt(Math.max(0,1-t**4))
      const w=(.193+.085*sin(k)+.014*sin(14*t+3*a))*f
      const x=.398+.28*sin(k)+.033*side*t+w*cos(a)
      const z=(.34+.054*cos(3*a+5*t))*sin(a)*f+.058*sin(6*t+side)
      const p:Vec=[side*x,-.23+1.1*t+.05*t*side-.106*cos(a)*f,z]
      // Grow each root directly out of the mantle, sharing its skin and bend.
      if(t>=.38)return p
      const root=bell(.86-.085*cos(a),side*(PI/2-.65*sin(a)))
      const u=t/.38
      return mix(root,p,u*u*(3-2*u))
    }
    membrane(lobe,false)
    for(let i=0;i<5600;i++){
      const t=r(),a=tau*r(),p=lobe(t,a)
      const rim=cos(a)**14+t**18
      dot(p,.015,mix([74,1,29],[198,6,56],.44+.32*rim+.17*sin(5*a+4*t)),.009+.008*rim,.48)
      if(i%7===0)dot(p,.003,coral,r()*.12)
    }
    for(let j=0;j<28;j++){
      const a=j*tau/28
      line(t=>lobe(.23+.75*t,a+.068*sin(9*t+2*a)),70,.0024,[255,36,55],.026+.015*cos(5*a))
    }
    for(const a of [0,PI]){
      line(t=>lobe(t,a),120,.0045,[224,30,73],.065)
      line(t=>lobe(t,a+.16*sin(8*t)),100,.01,ruby,.018)
      // Grazing light picks out the folds of the thin membrane.
      const rim=(t:number)=>a+side*(.21+.12*sin(7*t+side))
      line(t=>lobe(t,rim(t)),120,.006,[240,39,88],.055,.2)
      for(const start of [.18,.62,.9]){
        line(t=>lobe(start+.085*t,rim(start+.085*t)),24,.0028,[215,192,209],.14,.2)
      }
    }
    for(let j=0;j<12;j++){
      const a=j*tau/12,b=r()*tau
      line(t=>lobe(.04+.94*t+.021*sin(t*31+b)+.011*sin(t*67+a),
        a+.52*t+.15*sin(t*16+b)+.074*sin(t*42+a)+.043*sin(t*91+b)),
        152,.0021+r()*.0013,mix(ruby,coral,r()),.115+.105*r(),.36)
    }
    for(let j=0;j<4;j++){
      const a=r()*tau
      line(t=>lobe(.12+.84*t+.054*sin(28*t+a),a+2.7*t+.13*sin(58*t)),
        140,.0027,coral,.27,.38)
    }
    // Smaller curved oral flaps between the large lobes.
    for(const face of [-1,1]){
      const flap=(t:number,a:number):Vec=>[
        side*(.238-.139*sin(PI*t)+.122*cos(a)*sin(PI*t)**.45),
        .035+.46*t+.038*sin(PI*t)*cos(a),
        face*(.26+.2*cos(PI*t)+.096*sin(a)*sin(PI*t))]
      for(let i=0;i<680;i++)dot(flap(r(),tau*r()),.012,mix(wine,ruby,r()),.067)
      for(const a of [0,PI])line(t=>flap(t,a),64,.0038,coral,.51)
    }
  }

  const bands=[]
  for(let j=0;j<8;j++){
    const angle=(j+.5)*PI/4
    const track=(t:number)=>angle+.052*sin(4*t+angle*2)
    const length=.88+.105*Math.abs(sin(angle))
    line(t=>bell(t*length,track(t*length),.006),126,.014,ruby,.13,.22)
    for(const side of [-1,1]){
      line(t=>bell(t*length,track(t*length)+side*.041,.012),120,.003,coral,.36)
    }
    // Keep each plate's core, glints and halo together in the cloud.
    const plates=[bindings.length]
    const count=Math.round(39*length)
    for(let i=1;i<=count;i++){
      const f=i/count,t=length*f**.94,a=track(t)
      const width=.056+.013*sin(9*t+j)
      const p=bell(t,a,.025),l=bell(t,a-width,.025),h=bell(t,a+width,.025)
      const binding=slice(p[1])
      const light=(size:number,c:Vec,alpha:number,at=p,axis:Vec=[0,0,0])=>{
        bindings.push(binding)
        cloud.add(at,size,c,alpha,.18,axis)
      }
      const strength=(.86+.14*r())*(.36+.64*Math.max(0,cos(a-.25)))*(1-.42*f**10)
      light(.033,ember,.12*strength)
      light(.013,ember,.52*strength)
      const axis:Vec=[(h[0]-l[0])*.42,(h[1]-l[1])*.42,(h[2]-l[2])*.42]
      light(.0055,mix(ember,gold,.69+.26*sin(6*t+j)),1.15*strength,p,axis)
      for(const end of [l,h])light(.0049,pearl,1.26*strength,end)
      plates.push(bindings.length)
    }
    bands.push({plates,offset:(j*3%8)/8,period:2.45+.19*sin(j*2.4)})
  }
  return {data:cloud.finish(),bindings:new Float32Array(bindings),bands}
}

export function bloodBelly(canvas:HTMLCanvasElement|OffscreenCanvas){
  const {data,bindings,bands}=anatomy()
  const first=bands[0].plates[0]
  const base=data.slice(first*stride)
  const renderer=new Renderer(canvas,false,{first,end:bindings.length})
  renderer.load(data,bindings)
  const pose=new Float32Array(jointCount*16)
  return ({time,gentle}:{time:number,gentle:boolean})=>{
    const idle=time*.75
    const motion=gentle?.42:1,beat=idle*1.84
    const roll=.43+motion*.13*sin(idle*.98)
    const c=cos(roll),s=sin(roll)
    // The mantle contracts first. The soft tips follow with a delayed
    // opening and a twist, while the central mass rocks in the water.
    function bend(i:number,y:number){
      const k=i*16,tip=Math.max(0,y+.15)
      const stroke=motion*sin(beat-1.9*y)
      const width=1+(.055+.115*tip)*stroke
      const yaw=.25+motion*(.22*sin(idle*.84)+.21*tip*cos(beat-y*2.7))
      const u=cos(yaw),v=sin(yaw)
      const pitch=.14+motion*.079*cos(idle*1.09)
      const a=cos(pitch),b=sin(pitch)
      pose[k]=width*(c*u-s*b*v)
      pose[k+1]=width*(-s*u-c*b*v)
      pose[k+2]=-width*a*v
      pose[k+4]=s*a
      pose[k+5]=c*a
      pose[k+6]=-b
      pose[k+8]=width*(c*v+s*b*u)
      pose[k+9]=width*(-s*v+c*b*u)
      pose[k+10]=width*a*u
      const flex=motion*.089*tip*tip*cos(beat-2.6*y)
      pose[k+12]=-.1+c*flex+motion*.073*sin(idle*.86)-.026*y*stroke
      pose[k+13]=.04-s*flex+motion*.092*cos(idle*1.19)-.048*y*stroke
      pose[k+15]=1
    }
    for(let i=0;i<=tissue;i++)bend(i,2.2*i/tissue-1.1)
    // Stagger the eight crests and let their timing drift independently.
    for(const {plates,offset,period} of bands){
      const phase=time/period-offset
      for(let i=1;i<plates.length;i++){
        const depth=i/(plates.length-1)
        // A narrow white-gold crest leads a longer amber afterglow.
        // Keep the unlit plates dim so the wave reads even at phone size.
        const angle=tau*(phase-depth*.79)
        const crest=(.5+.5*cos(angle))**24
        const wake=(.5+.5*cos(angle-.48))**9
        const intensity=gentle?.52:.76
        const gain=.23+intensity*(3.8*crest+1.25*wake)
        for(let j=plates[i-1];j<plates[i];j++){
          const k=j*stride+8,b=k-first*stride
          if(j===plates[i-1])data[k-5]=base[b-5]*(1+.46*crest*intensity)
          data[k]=base[b]*gain
          data[k+1]=base[b+1]*gain*(1+.85*crest)
          data[k+2]=base[b+2]*gain+base[b]*.28*crest*intensity
        }
      }
    }
    renderer.draw({pose,sortPose:true,yaw:0,pitch:0,zoom:1,scale:1,opacity:1,points:false},
      {width:.39,height:.42})
  }
}
