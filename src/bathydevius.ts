import {Cloud, type Vec, PI, tau, sin, cos, mix} from './cloud.js'
import {Renderer} from './renderer.js'
import {jointCount} from './swim.js'

const mist:Vec=[177,196,192],pearl:Vec=[236,235,217],slate:Vec=[49,72,77]
const smoke:Vec=[103,124,126],ivory:Vec=[246,232,197]
const clamp=(t:number)=>Math.max(0,Math.min(1,t))
const spine=(x:number)=>32*clamp((x+1.25)/2.5)
const wing=(side:number)=>side<0?34:46

function anatomy(){
  const cloud=new Cloud(812),{random:r,noise:n}=cloud
  const weights:number[]=[]
  function dot(p:Vec,size:number,color:Vec,alpha:number,joint=spine(p[0]),absorb=.84){
    weights.push(joint)
    cloud.add(p,size,color,alpha,absorb)
  }
  function thread(path:(t:number)=>Vec,count:number,size:number,color:Vec,alpha:number,
                  binding?:(t:number)=>number){
    let prev=path(0)
    for(let i=1;i<=count;i++){
      const t=i/count,p=path(t)
      weights.push(binding?binding(t):spine(p[0]))
      cloud.thread(p,prev,size,color,alpha,.84)
      prev=p
    }
  }
  // The hood is a hollow, flared cup with a thicker, scalloped lip.
  function hood(t:number,a:number,offset=0):Vec{
    const u=cos(a),v=sin(a),edge=(1-t)**5
    const ripple=.03*sin(5*a+3*t)+.018*cos(9*a-2*t)+.008*sin(17*a)
    const radius=(.537+.063*sin(PI*t))*Math.sqrt(1-.97*t**2.5)+edge*ripple+offset
    return [-.903+.998*t-(.16*u+.022*sin(6*a))*(1-t),
      -.132+.251*t*t-radius*u,.85*radius*v]
  }
  for(let i=0;i<19600;i++){
    const t=r(),a=tau*r(),p=hood(t,a,.002*n())
    const sheen=.5+.4*cos(a)+.11*cos(5*a+3*t)
    const band=Math.exp(-((t-.086)**2)*560)
    dot(p,.016,mix(slate,mist,.13+.47*sheen+.23*band),.019+.009*sheen+.021*band)
    if(i%9===0)dot(p,.0025+.002*r(),mist,.13*r())
  }
  for(let j=0;j<20;j++){
    const f=j/19
    thread(t=>hood(.1*f,t*tau,.018*sin(f*PI)),240,.005,
      mix(smoke,pearl,.17+.36*cos(PI*f)**6),.042+.117*cos(f*PI)**6)
  }
  for(let j=0;j<64;j++){
    const a=tau*r()
    thread(t=>hood(.012+.73*t,a+.032*sin(7*t+a),.004),54,.0017+.001*r(),mist,.02+.039*r())
  }
  // Soft tissue at the base of the hood, with a bright internal channel.
  for(let i=0;i<3900;i++){
    const a=tau*r(),t=2*r()-1,d=Math.sqrt(1-t*t)
    dot([.104+.264*t,.178-.065*t+.21*d*cos(a),.196*d*sin(a)],
      .013,mix(slate,mist,.57-.28*cos(a)),.029)
  }
  for(let i=0;i<36;i++){
    const z=.064*n(),dy=.049*n(),start=-.55+.21*n()
    thread(t=>[start+(.1-start)*t,-.35+.53*t*t+dy,z+.032*sin(5*t)],36,.009,pearl,.016)
  }
  // Rounded lobes wrap a slanted gland with darker tissue underneath.
  const wine:Vec=[22,5,11],brick:Vec=[143,36,32],salmon:Vec=[228,124,99]
  for(let j=0;j<114;j++){
    const h=(j+.5)/57-1,d=Math.sqrt(1-h*h),a=j*2.39996
    const u=d*cos(a),v=d*sin(a)
    const x=.035+.138*u-.031*h,y=.183+.091*h+.063*u,z=.088+.078*v
    const radius=.022+.006*n()
    const light=clamp(.47-.73*h-.26*u+.11*n())
    const base=mix(wine,brick,light)
    dot([x,y,z],radius*.91,wine,.99,spine(x),1)
    for(let i=0;i<32;i++){
      const b=tau*r(),dy=2*r()-1,ring=Math.sqrt(1-dy*dy)
      const dx=ring*cos(b),dz=ring*sin(b)
      const shine=clamp(.22-.68*dy-.32*dx+.3*dz)
      const color=mix(base,salmon,light*shine**3)
      dot([x+radius*dx,y+radius*dy,z+radius*dz],radius*.32,color,.92,spine(x),1)
    }
  }
  // Pale tissue behind the gland catches warm transmitted light.
  for(let i=0;i<880;i++){
    const x=.166+.113*n(),y=.137+.087*n()-.33*(x-.166)
    dot([x,y,.052+.1*n()],.016,mix(smoke,ivory,.64+.16*n()),.048)
  }
  dot([.185,.12,.08],.107,ivory,.094,spine(.185),.52)

  for(const side of [-1,1]){
    // Paired translucent folds spread laterally from the foot. The
    // unsupported edge lags the base of the flap during each stroke.
    const bind=(t:number)=>wing(side)+10*t
    function flap(t:number,u:number):Vec{
      const edge=sin(PI*u),span=.23+.35*t
      const f=u+.05*t**4*cos(PI*u)
      return [.01+.19*t+span*(f-.5)-.282*t*t,
        .204+t*(.328+.196*edge-.146*u)+.019*sin(8*u+5*t)*t,
        side*(.073+t*(.34+.076*edge)+.044*sin(t*PI*1.6+u*3))]
    }
    for(let i=0;i<4900;i++){
      const t=r(),u=r(),p=flap(t,u)
      const light=.5+.32*cos(7*u+4*t)+.16*sin(17*u)
      dot(p,.011,mix(slate,pearl,light),.031+.037*t**4,bind(t))
    }
    thread(u=>flap(1,u),76,.004,mist,.37,()=>bind(1))
    for(let j=0;j<=32;j++){
      const u=j/32
      thread(t=>flap(t,u),46,j%32?.002:.004,mist,j%32?.085:.39,bind)
    }
    // Short, paired sensory projections tucked beside the hood.
    thread(t=>[-.029-.096*t,.039-.094*t+.043*t*t,side*(.14+.082*t)],28,.01,mist,.12)
  }
  // A continuous paddle tapers into separate, curled tail fingers.
  function paddle(t:number,u:number):Vec{
    const f=2*u-1
    return [.17+.435*t+.039*f*t,.16-.091*t+.135*f*t+.03*sin(5*t+u*2),
      (.12+.123*sin(t*PI))*f+.043*sin(PI*t+5*u)]
  }
  for(let i=0;i<6200;i++){
    const t=r(),u=r(),p=paddle(t,u)
    p[1]+=.092*(1-t)*n()
    dot(p,.011,mix(slate,mist,.38+.24*cos(7*u+5*t)),.042)
  }
  for(let j=0;j<9;j++){
    const u=j/8,length=.296+.239*sin(PI*u)+.063*cos(j*4)
    const [x,y,z]=paddle(1,u)
    function finger(t:number,a:number):Vec{
      const radius=.062*(1-t)**.94*(1+.14*sin(4*a+5*t))
      return [x+length*t,y+.084*t-(.159+.085*cos(5*j))*t*t+radius*cos(a),
        z+.105*(2*u-1)*t+.036*sin(PI*t)*cos(j*3)+.61*radius*sin(a)]
    }
    for(let i=0;i<610;i++){
      const t=r(),a=tau*r()
      dot(finger(t,a),.009-.004*t,mix(slate,mist,.27-.26*cos(a)),.099-.046*t)
    }
    for(let k=0;k<6;k++){
      const a=k*tau/6
      thread(t=>finger(t,a),40,.002,mist,.11)
    }
    thread(t=>paddle(t,u),40,.004,mist,.13)
  }
  return {data:cloud.finish(),weights:new Float32Array(weights)}
}

export function bathydevius(canvas:HTMLCanvasElement|OffscreenCanvas){
  const renderer=new Renderer(canvas,false,{first:0,end:0})
  const {data,weights}=anatomy()
  renderer.load(data,weights)
  const pose=new Float32Array(jointCount*16)
  for(let k=0;k<pose.length;k+=16)pose[k]=pose[k+5]=pose[k+10]=pose[k+15]=1
  return (time:number,progress:number,gentle:boolean)=>{
    const phase=time*1.94,amount=gentle?.42:1
    // A travelling wave rotates each slice around the tangent of the
    // spine. The tail follows the hood, with more flex at its tip.
    function bend(id:number,x:number){
      const k=id*16,wave=phase-3.1*x
      const amplitude=amount*(.06+.052*Math.max(0,x)**2)
      const tilt=-3.1*amplitude*cos(wave)
      const c=cos(tilt),s=sin(tilt)
      const aperture=1+amount*.109*clamp(-x)*sin(phase+2.6)
      pose[k]=c;pose[k+1]=s;pose[k+4]=-s*aperture
      pose[k+5]=c*aperture;pose[k+10]=aperture
      pose[k+12]=x*(1-c);pose[k+13]=amplitude*sin(wave)-x*s
      pose[k+15]=1+.123*cos(wave)
    }
    for(let i=0;i<=32;i++)bend(i,2.5*i/32-1.25)
    for(const side of [-1,1])for(let i=0;i<=10;i++){
      const f=i/10,id=wing(side)+i,k=id*16
      bend(id,.1)
      const angle=side*amount*f*.72*sin(phase-.54-1.52*f)
      const c=cos(angle),s=sin(angle),u=pose[k+4],v=pose[k+5]
      pose[k+4]=u*c;pose[k+5]=v*c;pose[k+6]=s
      pose[k+8]=-u*s;pose[k+9]=-v*s;pose[k+10]=c
      pose[k+12]+=u*.2*(1-c);pose[k+13]+=v*.2*(1-c);pose[k+14]=-.2*s
    }
    renderer.draw({pose,sortPose:true,yaw:.33+amount*(.28*sin(PI*progress)+.135*sin(.47*time)),
      pitch:-.24+.148*amount*sin(.7*time),zoom:.714,scale:1,opacity:1,points:false},
      {width:.5,height:.51})
  }
}
