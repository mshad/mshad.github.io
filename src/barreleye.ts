import {Cloud, type Vec, sin, cos, tau, PI, mix, stride} from './cloud.js'
import {Renderer} from './renderer.js'
import {jointCount} from './swim.js'

const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const spine=(x:number)=>10*clamp(x/1.49)
const lenses=11, gill=12, halo=13, fins=14
const haloScale=.76
export type Escape=ReturnType<typeof escapeMotion>

// One clock for the body's bend, heading and the distance covered by each stroke.
export function escapeMotion(age:number,x:number,y:number,gentle:boolean,compact=false){
  const ramp=(start:number,end:number)=>{
    const t=clamp((age-start)/(end-start))
    return t*t*(3-2*t)
  }
  const travel=gentle?ramp(0,.82):compact?ramp(.04,.66):
    .8*ramp(.075,.34)+.16*ramp(.26,.55)+.04*ramp(.49,.81)
  const curl=ramp(0,.075)*(1-ramp(.095,.23))
  const kick=ramp(.055,.16)*(1-ramp(.49,1.15))
  const turn=ramp(.035,.19)*(1-ramp(.71,1.5))
  const cycle=(age-.08)*(23-6.5*age)
  const side=y<0?-1:1
  const left=x<-.25
  // On a phone the fish fills most of the width. Let it sidestep with
  // a shallow bank instead of turning through a full reverse profile.
  if(compact){
    return {age,travel,cycle:cycle*.76,side,heading:left?1.02:.42,
      bank:gentle?0:10*y*turn+side*3*curl,
      dive:y*.45,turn:gentle?0:turn*.62,curl:curl*(gentle?.1:.24),kick:gentle?0:kick*.34}
  }
  const bank=gentle?0:side*22*curl+turn*(left?-1:1)*y*49
    +kick*8*sin(cycle)-side*8*ramp(.86,1.1)*(1-ramp(1.1,1.5))
  return {age,travel,bank,cycle,side,heading:left?PI-.38:.38,
    dive:y,turn:gentle?0:turn,curl:gentle?.24*curl:curl,kick:gentle?0:kick}
}
const water:Vec=[50,121,174], frost:Vec=[165,226,250], pearl:Vec=[231,248,255]
const ink:Vec=[7,12,22], slate:Vec=[65,83,98], bronze:Vec=[72,65,58]

function anatomy(){
  const cloud=new Cloud(44693),{random:r,noise:n}=cloud
  const bindings:number[]=[],glass:number[]=[]
  function dot(p:Vec,size:number,color:Vec,alpha=1,joint=0,absorb=1){
    bindings.push(joint)
    cloud.add(p,size,color,alpha,absorb)
  }
  function line(path:(t:number)=>Vec,count:number,width:number,color:Vec,alpha:number,joint:(t:number)=>number=()=>0){
    let prev=path(0)
    for(let i=1;i<=count;i++){
      const t=i/count,p=path(t)
      bindings.push(joint(t))
      cloud.thread(p,prev,width,color,alpha,.96)
      prev=p
    }
  }

  // A continuous contour from the shoulder to the tail peduncle.
  const back=-.09
  function trunk(t:number,a:number,offset=0):Vec{
    const h=.448-.352*t*t*(3-2*t)+.019*sin(t*tau)+offset
    return [back+1.158*t,-.074*t-h*cos(a),.86*h*sin(a)]
  }
  const umber:Vec=[7,7,9], charcoal:Vec=[85,79,73]
  function scaleColor(t:number,a:number){
    const u=cos(a)
    const light=.052+.52*Math.max(0,u)**4+.049*cos(4*a+t*7)+.055*(1-t)
    return mix(umber,charcoal,light+.098*n())
  }
  for(let i=0;i<14800;i++){
    const t=1-Math.sqrt(r()),a=tau*r(),p=trunk(t,a,.003*n())
    dot(p,.013,scaleColor(t,a),.95,spine(p[0]))
  }
  // Stagger the rows and overlap the convex edge of each scale over
  // the next. The spacing contracts as the body narrows.
  for(let row=0;row<32;row++){
    const center=row*tau/32
    for(let j=0;j<20;j++){
      const t=(j+.5*(row%2)+.055*n())/20
      const color=scaleColor(t,center)
      const glint=mix(color,[185,176,154],(.026+.14*r()**4)*(.65+.35*cos(center))*(1-.62*t**4))
      const w=.026-.011*t
      const edge=(u:number,h:number)=>{
        const f=2*u-1
        return trunk(t+w*(1-f*f),center+f*.102,h)
      }
      const p=trunk(t,center,.008)
      dot(p,.022-.012*t,color,.88,spine(p[0]))
      line(u=>edge(u,.013),7,.0048,umber,.87,u=>spine(edge(u,0)[0]))
      line(u=>edge(u,.021),7,.0034,glint,.95,u=>spine(edge(u,0)[0]))
    }
  }

  // The crown stays low over the lenses, then turns steeply down
  // to the nasal bridge. The chin follows a separate, shallower arc.
  const snout=.895
  function dome(t:number,a:number,offset=0):Vec{
    const u=cos(a),v=sin(a)
    const fold=sin(4*a+5*t)*.009+.006*cos(7*a-4*t)+.004*sin(14*t+3*a)
    const brow=.5+.5*Math.tanh(10*(t-.878))
    const bridge=.037*Math.exp(-((t-.964)**2)*1200)
    const top=-.448+.139*t*t+.045*t**4+.293*brow+.113*t**18-bridge
    const chin=.448-.33*t**3.6
    const h=(chin-top)*.5+fold*sin(t*PI)
    const w=.385*Math.sqrt(1-t**2.6)*(1-.22*t**4)+.044*t**9
    return [back-snout*t,(chin+top)*.5-(h+offset)*u,(w+offset)*v]
  }
  // A deep, curved back to the chamber, with soft tissue around the
  // lens stalks. The transparent area blends into the jaw and shoulder.
  for(let i=0;i<3600;i++){
    const a=tau*r(),d=Math.sqrt(r())
    dot([back-.206*(1-d*d),-.443*d*cos(a),.38*d*sin(a)],.015,
      mix(umber,slate,.18+.26*cos(a)+.21*n()),.94)
  }
  for(let i=0;i<26800;i++){
    const t=r(),a=tau*r(),v=cos(a)
    const p=dome(t,a,.002*n())
    const fold=.021*sin(13*t+3*a)+.012*sin(25*t-8*a)+.019*n()
    const rim=.057-.096*(t-.48)**2+fold
    const jaw=clamp(.5+(p[1]-rim)/.14)
    const shoulder=clamp((.165+.059*sin(3*a)+fold-t)/.16)
    const opaque=Math.max(jaw,shoulder,clamp((t-.848+.42*fold)/.137))
    if(opaque>0){
      const ridge=Math.exp(-((p[1]-.092+.029*sin(4*t))**2)*170)
      const key=clamp(.36+.51*v+.23*t+.1*n()+fold*2+.25*ridge-.44*t**12)
      const face=mix([9,8,11],[103,98,91],key)
      const skin=mix(face,scaleColor(0,a),clamp(shoulder+.35-t))
      dot(p,.008+.005*r(),skin,opaque**2*.91)
      if(i%5===0)dot(dome(t,a,.006),.003,mix(slate,frost,r()*.63),opaque*.24*(1-t**6))
    }
    if(opaque<1){
      // Cross the longitudinal and circumferential tangents for the
      // actual surface normal, including the folds at the temples.
      const q=dome(t,a),x=dome(t+.001,a),y=dome(t,a+.001)
      const dx=x[1]-q[1],dz=x[2]-q[2],dy=y[1]-q[1],dw=y[2]-q[2]
      const nx=dz*dy-dx*dw,ny=(x[0]-q[0])*dw,nz=-(x[0]-q[0])*dy
      const inv=1/Math.hypot(nx,ny,nz)
      glass.push(bindings.length*stride,nx*inv,ny*inv,nz*inv,1-opaque,.96+.15*n()+2*fold)
      dot(p,.0125,water,0,0,.84)
      if(i%8===0)dot(dome(t,a,-.01-.03*r()),.001+.003*r(),mix(water,pearl,r()),.29*r(),0,.55)
    }
  }
  for(let i=0;i<2300;i++){
    const t=.14+.78*r(),w=.31*Math.sqrt(1-t**3)
    dot([back-snout*t,.068+.038*n()+.024*sin(11*t),w*n()*.74],
      .017,mix(ink,slate,r()*.86),.19)
  }
  for(const side of [-1,1]){
    for(let j=0;j<19;j++){
      const start=.02+.21*r(),a=.22+r()*1.8,bend=.3+.68*r()
      line(u=>dome(start+.14*u,side*(a+bend*u+.05*sin(u*8)),.001),
        18,.0014+.002*r(),mix(bronze,pearl,r()),.06+.13*r(),()=>gill)
    }
    // Scattered pigment below the clear shield and along the jaw.
    for(let j=0;j<67;j++){
      const t=.1+.78*r(),a=side*(1.34+1.26*r())
      dot(dome(t,a,.014),.002+.0036*r(),ink,.14+.39*r())
    }
  }

  for(const side of [-1,1]){
    // The pair of tubular eyes sits inside the dome. Each has a dark
    // barrel, a luminous green lens and a fine specular crescent.
    const cx=-.533,cy=-.149,cz=side*.144
    const sea:Vec=[14,136,97],mint:Vec=[110,255,162],deep:Vec=[6,36,37]
    for(let i=0;i<2250;i++){
      const a=tau*r(),t=r(),d=.117*(1-.38*t)
      dot([cx+d*cos(a)+.045*t,cy+.226*t,cz+d*sin(a)],.0078,
        mix(ink,sea,.11+.44*cos(a*3)**6+.12*n()),.88,lenses)
    }
    // Curve forward from beneath each lens into the tissue behind the
    // corresponding front lobe. Keep the bundle inside the clear dome.
    const [ex,ey,ez]=dome(.928,side*1.07)
    const startX=cx-.042,startY=cy+.091
    const run=ex+.044-startX,rise=ey+.008-startY
    function tract(t:number,angle:number,offset=0):Vec{
      const bend=sin(PI*t),a=angle+.52*bend
      const slope=(rise-.012*PI*cos(PI*t))/run
      const radius=.033+.024*(1-t)**2+.002*cos(9*angle)+offset
      const across=radius*cos(a)/Math.hypot(1,slope)
      return [
        startX+run*t+slope*across,
        startY+rise*t-.012*bend-across,
        cz+(ez-cz)*t+side*(.023*bend+radius*sin(a))
      ]
    }
    const pine:Vec=[2,13,11],jade:Vec=[21,89,52]
    for(let j=0;j<52;j++){
      const angle=tau*j/52
      const light=.29+.26*cos(angle)+.12*sin(9*angle)+.08*cos(17*angle)
      line(t=>tract(t,angle),32,.008,mix(pine,jade,light),.69)
      if(j%4===0)line(t=>tract(t,angle,.007),32,.0025,jade,.29)
    }
    for(let i=0;i<4700;i++){
      const a=tau*r(),h=2*r()-1,d=Math.sqrt(1-h*h)
      const x=d*cos(a),z=d*sin(a)
      const p:Vec=[cx+.124*x,cy-.108*h,cz+.121*z]
      const face=clamp(.41+.71*h-.34*x)
      const cap=h-.48*x
      const ring=Math.exp(-((cap-.6)**2)*155)
      const hue=mix(mix(deep,sea,face),mint,clamp(1.32*face-.44+.09*n()))
      dot(p,.0045+.0018*r(),mix(hue,[208,255,183],.41*ring+.61*clamp((cap-.55)*2)),.91,lenses,.97)
    }
    const hot:Vec=[cx-.057,cy-.101,cz+.056*side]
    dot(hot,.011,pearl,.88,lenses,.25)
    dot(hot,.031,mint,.32,lenses,.11)
    const glow:Vec=[cx-.04,cy-.062,cz]
    dot(glow,.29*haloScale,[8,221,132],.173,halo,.08)
    dot(glow,.169*haloScale,[17,238,106],.13,halo,.09)
    dot(glow,.083*haloScale,mint,.12,halo,.12)
    line(t=>[cx+.103-.065*t,cy+.038+.022*sin(PI*t),cz+side*(.07+.047*t)],28,.003,pearl,.77,()=>lenses)
    // Fine reflective folds fan out above the eye towards the crown.
    for(let j=0;j<12;j++){
      const start=.2+.014*j
      line(t=>dome(start+.136*t+.026*sin(PI*t),side*(.21+.84*t+.028*sin(6*t+j)),.002),
        24,.002+.002*(j%3),pearl,.056+.045*cos(3*j))
    }

    // Round translucent lobes set into the front of the snout. Filling
    // the volume keeps the edges soft even when seen from the side.
    const radius=.0696
    for(let i=0;i<850;i++){
      const a=tau*r(),h=2*r()-1,d=radius*Math.cbrt((i+.5)/850)
      const ring=d*Math.sqrt(1-h*h)
      if(i%3===0)dot([ex+.046+1.5*ring*cos(a),ey+.014+1.48*d*h,ez-side*.019+1.24*ring*sin(a)],
        .018,[73,81,80],.15)
      dot([ex+ring*cos(a),ey+d*h,ez+ring*sin(a)],.014,ink,side<0?.025:.017)
    }
    const reflection:Vec=[ex-.67*radius,ey-.4*radius,ez+.62*radius]
    dot(reflection,.012,frost,.12)
    dot(reflection,.005,pearl,.36)
    line(t=>dome(.082+.147*t,side*(1.23+1.12*t)),64,.006,umber,.57,()=>gill)
    line(t=>dome(.09+.147*t,side*(1.23+1.12*t),.007),64,.003,bronze,.54,()=>gill)
  }

  // The upper jaw tapers to a small overhang. Its dark crease wraps
  // around a shorter lower lip that catches light along the wet edge.
  function mouth(t:number,depth:number,dy:number):Vec{
    const u=2*t-1
    const seam=.152+.044*u*u-.028*u**4
    return [-1.057+.175*u*u+depth,seam+dy,.153*u]
  }
  for(let i=0;i<2800;i++){
    const t=r(),a=PI*.5*r(),lower=i%2===0
    const u=2*t-1,width=Math.sqrt(1-u*u)
    const depth=lower?.013+.163*(1-cos(a)):.179*(1-cos(a))+.027*sin(2*a)
    const height=width*(.009+(lower?.06:.14)*sin(a))
    const ridge=.042*cos(44*u+2*a)+.027*sin(81*u-3*a)
    const light=lower?.085+.12*cos(2*a):.39+.22*sin(1.8*a)+.28*width**8*cos(a)
    const color=mix([7,9,13],[108,119,117],light+ridge+.14*n())
    const p=mouth(t,depth*width*width,lower?height:-height)
    dot(p,.009,color,.86*width**3*(1-.83*sin(a)**6))
    if(lower && a<.55){
      const shine=Math.exp(-13*u*u-12*(a-.23)**2)
      dot([p[0]-.01,p[1],p[2]],.007,mix(slate,pearl,.8+.17*cos(36*u)),.96*shine)
    }
  }
  line(t=>mouth(.13+.74*t,.002,.003),60,.007,[4,6,9],.96)
  line(t=>mouth(.32+.36*t,-.002,-.009),28,.0035,[154,191,197],.27)

  // Dense dark fin webs with warm, uneven radial striations.
  function fin(path:(u:number,t:number)=>Vec,binding:(u:number,t:number)=>number,rays:number){
    for(let j=0;j<=rays*5;j++){
      const u=j/(rays*5),ray=j%5===0
      const color=ray?mix(bronze,[150,147,133],r()*.67):mix(umber,bronze,.06+.21*r()+.08*cos(14*u))
      const length=1+.014*sin(73*u)+.009*n()
      line(t=>path(u,t*length),46,ray?.0039:.009,color,ray?.91:.94,t=>binding(u,t))
    }
    line(t=>path(t,1),90,.0045,bronze,.65,t=>binding(t,1))
  }
  fin((u,t)=>{
    const f=2*u-1
    return [1+.405*t*(1+.127*f*f-.14*f**8),-.072+f*(.081+.309*t),.023*t*sin(PI*u)]
  },(u,t)=>spine(1+.405*t),16)
  for(const side of [-1,1]){
    fin((u,t)=>{
      const f=.5-.5*cos(PI*u)
      const x=.3+.3*f+.158*t+(side===1?.13:0)
      return [x,-.055+side*(.1-.06*f+t*(.24+.275*sin(PI*u))),.01*sin(u*PI)]
    },(u,t)=>spine(.3+.15*(1-cos(PI*u))+.158*t+(side===1?.13:0)),11)
    fin((u,t)=>{
      const f=2*u-1,h=1-.21*f*f-.17*f**8
      return [.042+t*(.411+.16*f)*h,.087+.043*f+t*(.209-.255*f)*h,side*(.345+t*(.415+.077*f)*h)]
    },(u,t)=>fins+(side+1)*4+6*t,19)
  }
  return {data:cloud.finish(),weights:new Float32Array(bindings),glass:new Float32Array(glass)}
}

export function barreleye(canvas:HTMLCanvasElement|OffscreenCanvas){
  const {data,weights,glass}=anatomy()
  const renderer=new Renderer(canvas,false,{
    first:glass[0]/stride,end:glass[glass.length-6]/stride+1
  })
  const pose=new Float32Array(jointCount*16)
  for(let i=0;i<pose.length;i+=16)pose[i]=pose[i+5]=pose[i+10]=pose[i+15]=1
  renderer.load(data,weights)
  return (time:number,progress:number,escape?:Escape)=>{
    const beat=4.26*time+.5*sin(time*1.7)
    const {curl,kick,cycle,turn,side:direction,heading,dive}=escape??escapeMotion(0,0,0,false)
    const idleYaw=.47+.407*sin(PI*progress)**2+.194*sin(.53*time)+.034*sin(beat)
    const yaw=idleYaw+(heading-idleYaw)*turn+.29*curl+.24*kick*sin(cycle)
    const pitch=-.098+.079*sin(time*.89)-.21*dive*turn+.13*kick*cos(cycle)
    // The fins and tail change depth even at constant yaw. Sort every
    // pose and light the transparent surfaces from that same direction.
    const x=-sin(yaw)*cos(pitch),y=sin(pitch),z=cos(yaw)*cos(pitch)
    const inv=1/Math.hypot(x-.41,y-.8,z+.44)
    for(let j=0;j<glass.length;j+=6){
      const i=glass[j],nx=glass[j+1],ny=glass[j+2],nz=glass[j+3]
      const incidence=x*nx+y*ny+z*nz
      const grazing=(1-Math.abs(incidence))**4
      const spec=clamp(((x-.41)*nx+(y-.8)*ny+(z+.44)*nz)*inv)
      const light=clamp(.19-.47*ny-.15*nx+.29*grazing)
      const s4=spec**4,s16=s4*s4*s4*s4,s64=s16*s16*s16*s16
      const glint=s64*s64*.042
      const shine=glass[j+5]
      const facing=.35+.65*clamp(.5+incidence*6)
      data[i+7]=(.036+.06*grazing+glint)*glass[j+4]*facing
      data[i+8]=(.144+.49*light+glint*13)*shine
      data[i+9]=(.165+.51*light+glint*12)*shine
      data[i+10]=(.26+.58*light+glint*10)*shine
    }
    // Integrate the tangent from shoulder to tail. Rotate each joint
    // about its own center so the scales follow the curve without stretching.
    let sx=0,sy=0,sz=0
    for(let i=0;i<=10;i++){
      const f=i/10,k=i*16,phase=beat-3.27*f
      // Fold the tail towards the nose, then unroll from the shoulders.
      // The bank exposes the lateral strokes in the plane of the screen.
      const wave=cycle-3.2*f
      const bend=f*(.64*curl+1.48*kick*sin(wave))
      const lift=f*direction*(1.96*curl+.94*kick*cos(wave))
      const c=cos(bend),s=sin(bend),a=cos(lift),b=sin(lift)
      pose[k]=c*a;pose[k+1]=b;pose[k+2]=s*a
      pose[k+4]=-c*b;pose[k+5]=a;pose[k+6]=-s*b
      pose[k+8]=-s;pose[k+10]=c
      if(i){
        sx+=.149*.5*(pose[k-16]+pose[k])
        sy+=.149*.5*(pose[k-15]+pose[k+1])
        sz+=.149*.5*(pose[k-14]+pose[k+2])
      }
      const rest=(1-kick)*(1-curl)*f*f
      pose[k+12]=sx-1.49*f*pose[k]-.054*rest*sin(phase)**2
      pose[k+13]=sy-1.49*f*b+.026*rest*cos(phase)
      pose[k+14]=sz-1.49*f*pose[k+2]+.36*rest*sin(phase)
      pose[k+15]=1+.13*f*cos(phase)
    }
    // Move the halos along their camera rays so they composite in
    // front of the entire fish while staying centered on each lens.
    const cameraX=.177*cos(yaw),k=halo*16
    pose[k]=pose[k+5]=pose[k+10]=haloScale
    pose[k+12]=(1-haloScale)*(4.5*x+cameraX*cos(yaw))
    pose[k+13]=(1-haloScale)*4.5*y
    pose[k+14]=(1-haloScale)*(4.5*z+cameraX*sin(yaw))
    pose[k+15]=pose[lenses*16+15]=1.06+.095*sin(time*1.68)
    pose[gill*16+12]=.009*sin(time*2.7)+.018*(kick+curl)
    for(const side of [-1,1])for(let i=0;i<=6;i++){
      const f=i/6,k=(fins+(side+1)*4+i)*16
      const phase=time*3.35+.24*side-1.42*f
      const paddle=kick*f*sin(cycle-1.7*f+.42*side)
      pose[k+12]=.11*f*sin(phase)+.23*paddle
      pose[k+13]=.113*f*cos(phase)+.18*kick*f*cos(cycle-1.7*f)
      pose[k+14]=-.13*side*f*sin(phase)-.21*side*paddle+.19*side*f*curl
      pose[k+15]=1+.19*f*sin(phase)
    }
    renderer.draw({pose,yaw,pitch,sortPose:true,cameraX,zoom:.69-.065*kick,
      scale:1,opacity:1,points:false},{width:.5,height:.51})
  }
}
