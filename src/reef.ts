import { Cloud, sin, cos, mix, tau, PI, type Vec } from './cloud.js'
import { Renderer } from './renderer.js'
import { jointCount } from './swim.js'

// The projected height of the reef is one unit. Compose the two outcrops
// from the edges inward to keep the blue channel open on narrow screens.
function garden(width:number){
  // Seed the colony so the same viewport always grows the same reef.
  const cloud=new Cloud(4163412797),{random:r,noise:n}=cloud
  const bindings:number[]=[]
  const ink:Vec=[4,14,23],teal:Vec=[83,98,86],ice:Vec=[142,173,169]
  const pearl:Vec=[193,181,145], clay:Vec=[104,76,71]
  const compact=width<3.45
  const scale=Math.min(.99,width*.39)
  let joint=0
  function point(x:number,y:number,z:number):Vec{
    const k=1-z/4.5
    return [x*k,(y-.47)*k,z]
  }
  function dot(x:number,y:number,z:number,s:number,c:Vec,opacity=.9,absorption=.98){
    cloud.add(point(x,y,z),s,c,opacity,absorption)
    bindings.push(joint)
  }
  function stroke(a:Vec,b:Vec,s:number,c:Vec,opacity=.95,absorb=.98){
    cloud.thread(point(...a),point(...b),s,c,opacity,absorb)
    bindings.push(joint)
  }

  // Cracked, encrusted rock faces with a narrow mineral shelf facing up.
  function rock(x:number,y:number,z:number,w:number,h:number,tone:Vec,detail:number){
    const phase=r()*tau
    for(let i=0;i<detail;i++){
      const a=r()*tau,u=Math.sqrt(r()),v=Math.sqrt(1-u*u)
      const k=1+.1*sin(6*a+phase)+.064*cos(13*a+phase)+.03*cos(29*a)
      const dx=cos(a)*u*k,dy=sin(a)*u*k
      const rim=Math.max(0,-dy*.84-Math.sign(x)*dx*.44+.23*v)
      const fault=sin(17*dx+5*dy+phase)*cos(8*dy)+.36*cos(37*dx-10*dy)
      const layer=sin(28*dy+fault+4*dx)
      const light=(rim+.31*fault+.17*layer+.36*n())*(.41+.58*u)
      const c=mix(ink,tone,.08+.87*light)
      const p:Vec=[x+w*dx,y+h*(dy+.038*fault),z+v*h*.58]
      if(i%4===0){
        dot(p[0],p[1],z-.03,Math.min(w,h)*.088,mix(ink,c,.63),.99)
      }else{
        const len=w*(.014+.09*r())
        stroke(p,[p[0]+len,p[1]+len*(.29*layer-.19),p[2]],len*.24,c,.92)
        const grit=Math.min(1,h*16)
        if(rim>.46)dot(...p,(.0014+r()*.0032)*grit,mix(c,ice,.22*r()),.76)
        if(z>-.3 && rim>.22){
          const patch=sin(dx*17+phase)+.7*cos(dy*25)+.38*layer
          const crust=patch>.87?mix([56,66,50],pearl,.38*rim):c
          const grain=(.0012+.003*Math.abs(sin(i*47)))*grit
          dot(p[0],p[1],p[2]+.01,grain,mix(crust,ink,.22+.26*sin(i*25)),.61)
        }
      }
    }
  }

  // A gorgonian grows in curved segments with asymmetric forks. A shaded
  // core, a thin sunward edge and clusters of polyps follow the same path.
  function branch(p:Vec,angle:number,len:number,level:number,hue:Vec,far=false){
    const turn=n()*.62,side=r()<.5?1:-1
    const count=far?4:9
    let prev=p
    for(let j=1;j<=count;j++){
      const t=j/count,a=angle+turn*t+.17*sin(5*t+p[0]*22)
      const q:Vec=[prev[0]+sin(a)*len/count,prev[1]-cos(a)*len/count,prev[2]+n()*.006]
      const s=(far?.0028:.00165)*(1+.105*(level+1-t)**2)*scale
      const col=mix(ink,hue,.95-.12*level+.09*t)
      stroke(prev,q,s,col)
      if(!far){
        const edge:Vec=[q[0]+cos(a)*s,q[1]+sin(a)*s,q[2]+s]
        dot(...edge,s*.44,mix(col,pearl,.26),.45)
        for(let l=0;l<3;l++)dot(q[0]+n()*s,q[1]+n()*s,q[2]+s,.0006+r()*.001,mix(col,pearl,r()*.3),.55)
      }
      prev=q
    }
    if(level>0){
      branch(prev,.78*angle+turn*.59+side*(.14+r()*.38),len*(.65+r()*.31),level-1,hue,far)
      branch(prev,.84*angle+turn*.48-side*(.25+r()*.48),len*(.52+r()*.31),level-1,hue,far)
    }else if(!far){
      dot(...prev,.0024*scale,mix(hue,pearl,.24),1)
    }
  }

  // Folded lettuce coral. Growth ribs radiate out from each cup, with
  // a crimped, translucent lip and softly shaded folds.
  function cup(x:number,y:number,z:number,size:number,base:Vec,tip:Vec,tilt:number){
    const phase=r()*tau, count=Math.round(85+size*470)
    function surface(t:number,a:number):Vec{
      const flute=sin(a*8+phase+.7*t)+.42*sin(a*17-2*t)+.18*cos(31*a+t)
      const d=size*t*(1+.1*sin(3*a+phase)+.066*flute*t)
      return [x+d*cos(a),y+d*(.36*sin(a)+tilt*cos(a)-.29*t+.08*flute*t*t),z+.46*d*sin(a)]
    }
    let rim=surface(1,0)
    for(let i=1;i<=count;i++){
      const a=i*tau/count
      let prev=surface(0,a)
      const pigment=.14*sin(23*a+phase)+.07*n()
      for(let j=1;j<=30;j++){
        const t=j/30,p=surface(t,a)
        const light=.43+.36*cos(a*8+phase+.68*t)+pigment-.19*sin(a)+.08*n()
        const color=mix(mix(ink,base,.29+light*.83),tip,.28*t**3+.13*light)
        stroke(prev,p,size*(.009+.011*t),color,.78)
        if(i%4===0)stroke(prev,p,.0008,tip,.22,.98)
        prev=p
      }
      stroke(rim,prev,.0013,tip,.54,.99)
      rim=prev
    }
  }

  // Interleave root/middle/tip chains so neighboring tentacles can
  // drift out of phase. Each chain bends relative to its crown's size.
  const chains:{height:number,phase:number,offset:number}[]=[]
  function crown(x:number,y:number,z:number,h:number,hue:Vec,tip:Vec,groups:number){
    // The column flares into a dark foot that grips the ledge. Keep it
    // on the static joint so only the tentacles above it flex.
    for(let i=0;i<92;i++){
      const a=i/92*tau
      let prev:Vec=[x,y-.08*h,z-.03]
      for(let j=1;j<=16;j++){
        const t=j/16
        const radius=h*(.12+.32*(t-.4)**2+.04*cos(5*a+t)+.012*sin(17*a))
        const p:Vec=[x+radius*cos(a),y+h*(.46*t-.085+.036*sin(a)),z+radius*sin(a)-.045]
        const light=.23+.095*cos(23*a)+.08*sin(a*7+t*4)
        stroke(prev,p,h*.019,mix(ink,hue,light*(1-t*t)),.87)
        prev=p
      }
    }
    const first=chains.length
    for(let i=0;i<groups;i++)chains.push({height:h,phase:x*3,offset:tau*i/groups})
    const count=Math.round(85+h*440)
    for(let i=0;i<count;i++){
      const angle=tau*r(),u=Math.sqrt(r()),dx=cos(angle)*u,dz=sin(angle)*u
      const phase=tau*r(),reach=.84+.26*r()-.32*u*u
      const endX=dx*(.62+.23*r()),curve=n()*.24
      const rad=h*(.003+.006*r())
      let prev:Vec=[x+dx*h*.16,y,z+dz*h*.15]
      for(let j=1;j<=26;j++){
        const t=j/26,bend=t*t
          const wave=.058*sin(t*9+phase)+.019*cos(t*18+phase)
        const p:Vec=[x+h*(.16*dx+endX*t+wave+curve*sin(PI*t)),y-h*(reach*t+wave*.39-.19*dz*bend),z+h*dz*(.15+.46*t)]
        joint=1+3*(first+i%groups)+2*t
        const c=mix(mix(ink,hue,t*.94+.12+.14*n()),tip,t**5*(.66+.26*cos(phase)))
        stroke(prev,p,rad*(1.26-.68*t),c,.94)
        stroke([prev[0]+rad*.69,prev[1],prev[2]+rad],[p[0]+rad*.69,p[1],p[2]+rad],rad*.31,tip,.59*t,.88)
        prev=p
      }
      dot(...prev,rad*1.12,tip,.96,.91)
    }
    joint=0
  }

  // Hollow sponges with porous, longitudinally ridged walls.
  function sponge(x:number,y:number,z:number,h:number,lean:number){
    const w=h*.13
    for(let i=0;i<3000;i++){
      const a=tau*r(),t=i<2380?r():1
      const d=w*(.71+.28*t+.11*sin(t*7)+.035*sin(a*22)+n()*.05)*(t===1?r():1)
      const p:Vec=[x+h*lean*t+d*cos(a),y-h*t+d*(.34*sin(a)+lean*cos(a)),z+d*sin(a)]
      const col=mix([24,24,29],clay,.22+.31*cos(a)+.16*sin(22*a+t*3)+.26*n()+.21*t)
      dot(...p,.0018+r()*.003,t<1?col:ink,.95)
      if(t===1 && d>w*.8)dot(p[0],p[1],z+w+.01,.0022,[121,102,78],.88)
    }
  }

  // Lace fans grow from a single holdfast. The outer ribs curve back into
  // the current, with irregular cross-links between neighbouring ribs.
  function fan(x:number,y:number,z:number,h:number,lean:number,tone:Vec){
    const phase=r()*tau
    const ribs=31
    let previous:Vec[]=[]
    for(let i=0;i<=ribs;i++){
      const f=2*i/ribs-1,reach=1-.23*f*f+.06*sin(i*1.7)+.035*n()
      const rib:Vec[]=[]
      let p:Vec=[x,y,z]
      for(let j=0;j<=42;j++){
        const t=j/42,a=phase+10*t+5*f
        const dx=f*t*(1.02-.37*t)+.06*t*sin(a)+lean*t+.012*n()
        const dy=reach*t+.03*t*cos(a+phase)+.012*n()
        const q:Vec=[x+h*dx,y-h*dy,z+h*(.12*sin(4*f)*t+.05*cos(a))]
        const c=mix(ink,tone,.25+.67*t+.16*cos(a)+.21*n())
        stroke(p,q,h*(i%4?.0029:.005)*(1.36-.61*t),c,.87)
        if(i&&j>7&&r()<.4)stroke(q,previous[j-1],h*.0023,c,.78)
        p=q
        rib.push(p)
      }
      previous=rib
    }
  }
  for(const side of [-1,1]){
    const edge=side*width*.5
    for(let i=0;i<(compact?3:6);i++){
      const x=edge*(.42+.59*r()),h=.16+.3*r()
      const shade:Vec=[9,44+i*3,63+i*4]
      rock(x,.81,-1.49,.12+h*.29,h,shade,410)
      branch([x,.88-h,-1.35],n()*.5,.1,4,shade,true)
    }
    const count=Math.ceil(width*.68)
    for(let i=0;i<count;i++){
      const f=i/count,x=edge*(.36+.66*f),h=.14+.26*f+.07*r()
      rock(x,.79,-1.22,.16+h*.6,h,[34,63,76],730)
      fan(x,.78-h*.64,-1.1,.19+.21*r(),.31*n(),[32,61,72])
    }
  }
  // A shallow bed of mixed shell grit and silt. Ripple contrast and
  // grain size increase towards the viewer, fading into the blue water.
  const span=Math.min(width*.51,1.05+width*.16)
  function bed(x:number,t:number){
    const wave=sin(7*x+6*t)+.47*sin(17*x-11*t)
    const y=.51+.57*t+.013*wave-.029*x*x
    const light=Math.max(0,1-(x/span)**2)
    const crest=sin(51*t+1.6*wave+.33*sin(28*x))
    const caustic=.09*cos(11*x+9*t)+.06*sin(21*x-13*t+.8*wave)
    const tone=mix([39,73,81],[144,139,112],.67*t+.12*wave)
    const base=mix(ink,tone,light*(.34+.46*sin(PI*t)+.074*crest+caustic+.16*n()))
    // Let a little filtered sunlight catch the raised sand, leaving
    // the hollows and the distant rock faces in blue shadow.
    const sun=light*sin(PI*t)*Math.max(0,.15+.12*crest+.56*caustic)
    const sand=mix(base,[117,183,177],sun)
    return {y,z:-.85+t*1.13,sand}
  }
  for(let i=0;i<29000;i++){
    const t=r(),x=(r()*2-1)*span
    const {y,z,sand}=bed(x,t)
    if(i<5800){
      stroke([x,y,z],[x+.038,y+.004*n(),z],.012+.006*t,sand,.84)
    }else{
      const k=.0007+(.001+.002*t)*r()**2
      const grain=mix(sand,r()<.52?ink:pearl,r()**2*(.16+.63*t))
      stroke([x,y,z+.09],[x+2*k,y+.001*n(),z+.09],k,grain,.79)
    }
  }
  // Irregular chips embedded in the sand, with a dark side and a
  // broken upper plane catching light from the surface.
  for(let i=0;i<830;i++){
    const t=.14+.75*r(),x=(2*r()-1)*span
    const {y,z,sand}=bed(x,t)
    const w=(.003+.025*r()**5)*t*(1+.55*Math.abs(x))
    const h=w*(.22+.43*r()),c=mix(sand,ink,.19+.64*r())
    stroke([x-w,y+h*.45,z+.11],[x+w*1.8,y+h*.45,z+.11],h,ink,.68)
    for(let j=0;j<8;j++){
      const u=2*r()-1
      dot(x+w*u,y-h*(1-u*u)+n()*h*.25,z+.13,h*.56,mix(c,pearl,.36*r()**3),.86)
    }
  }
  for(const side of [-1,1]){
    const edge=side*width*.5
    for(let i=0;i<19;i++){
      const f=i/18,x=edge*(1-.72*f)
      const y=.6+.43*f+.075*sin(f*11+side)
      rock(x,y,-.66+f*.42,.16+scale*r()*.23,.17+r()*.18,[50,75,78],420)
    }
    for(let i=0;i<12;i++){
      const f=r(),x=edge*(1-.67*f),h=.14+.25*r()
      rock(x,.8+.32*f,.06+f*.18,h*1.17,h,mix([49,73,81],[92,100,83],r()),620)
    }
  }

  const left=-width*.5,right=width*.5,s=scale
  const rust:Vec=[184,86,47],rose:Vec=[166,74,84]
  const kelp:Vec=[72,96,79],ochre:Vec=[154,126,83]
  // Discontinuous colonies of low sponges, fans and plate corals.
  // Leave the central sand channel and the animal's silhouette clear.
  sponge(left+.105*s,.65,-.14,.28*s,-.17)
  sponge(left+.19*s,.64,-.18,.34*s,.09)
  sponge(left+.26*s,.66,-.17,.23*s,.19)
  branch([left+.31*s,.7,.12],.16,.116*s,6,rust)
  branch([left+.29*s,.7,.14],-.43,.088*s,5,rose)
  rock(left+.19*s,.85,.18,.49*s,.31,[81,102,93],2100)
  cup(left+.165*s,.677,.51,.243*s,[54,107,94],[113,199,161],.16)
  cup(left+.245*s,.745,.58,.181*s,[53,89,82],[113,160,119],-.17)
  cup(left+.122*s,.818,.64,.208*s,[76,91,78],ochre,.06)
  if(!compact){
    const x=left+.91*s
    rock(x,.8,.36,.25*s,.17,[58,82,83],1100)
    crown(x,.67,.54,.167*s,rose,[244,147,123],2)
    cup(x-.23*s,.832,.65,.14*s,kelp,[129,144,106],-.07)
  }
  if(width>5){
    fan(-width*.22,.79,-.12,.41,-.14,[80,80,74])
    branch([-width*.205,.79,-.08],-.24,.105,5,clay)
    rock(width*.21,.82,.39,.29,.17,[69,83,85],1100)
    crown(width*.21,.68,.59,.19,rust,ochre,1)
    cup(width*.21+.21,.849,.69,.15,[95,64,52],ochre,.14)
  }

  const cx=right-(compact?.21:.434)*s
  branch([right-.18*s,.63,-.27],-.18,.137*s,5,[61,94,105])
  rock(cx,.8,.27,.39*s,.245,[84,89,80],2100)
  crown(cx,.599,.52,.217*s,[168,87,46],[247,184,100],3)
  crown(cx+.14*s,.632,.53,.129*s,[126,80,43],[221,155,83],1)
  cup(right-.135*s,.736,.88,.173*s,[84,63,59],[136,99,68],.16)
  cup(right-.287*s,.799,.96,.109*s,kelp,[107,184,151],-.12)
  if(!compact){
    fan(right-.936*s,.758,.24,.373,-.21,[124,79,59])
    branch([right-1.11*s,.78,.28],-.43,.094*s,5,[92,66,58])
    branch([right-1.1*s,.8,.26],.53,.103*s,4,clay)
    crown(right-.85*s,.82,.74,.1*s,[47,109,113],[132,203,195],2)
  }
  for(let i=0;i<64;i++){
    const x=(r()-.5)*width
    rock(x,1.08-.15*Math.abs(x)/width,.78,.06+r()*.15,.06+.157*r(),mix([68,72,69],teal,r()),180)
  }
  // Broken ridgelines at the base of each colony let the sand disappear
  // behind the nearer rocks. Keep the middle clear for the walking legs.
  for(const side of [-1,1]){
    const reach=width*.5-.51
    for(let i=0;i<Math.floor(reach*12);i++){
      const f=r(),x=side*(.51+reach*f),h=.027+.089*r()
      const y=.86-.11*f+.09*sin(x*8)+n()*.046
      rock(x,y,.31,h*1.6,h,mix([37,62,70],[92,100,83],r()),320)
    }
  }
  // Fine rubble breaks up the near edges and buries the bases of the
  // anemones. A few chips catch the same overhead light as the sand.
  for(let i=0;i<Math.round(105*scale);i++){
    const side=i%2?1:-1,d=r()**1.4
    const x=side*(width*.5-d*scale*(compact?.63:1.28))
    const y=.795+.21*r()+.028*sin(16*x)-.031*cos(9*x)
    const size=.018+.035*r()**3
    rock(x,y,.99,size*1.42,size,mix([63,85,87],[145,122,90],r()),65)
  }
  return {data:cloud.finish(),weights:new Float32Array(bindings),chains}
}

export function reef(canvas:HTMLCanvasElement|OffscreenCanvas){
  const renderer=new Renderer(canvas)
  const pose=new Float32Array(jointCount*16)
  let aspect=0
  let chains:ReturnType<typeof garden>['chains']=[]
  return (time:number,width:number,height:number)=>{
    if(width!==canvas.width||height!==canvas.height){
      canvas.width=width;canvas.height=height
    }
    if(Math.abs(aspect-width/height)>.005){
      aspect=width/height
      const scene=garden(aspect)
      chains=scene.chains
      pose.fill(0)
      for(let i=0;i<pose.length;i+=16)pose[i]=pose[i+5]=pose[i+10]=pose[i+15]=1
      renderer.load(scene.data,scene.weights)
    }
    chains.forEach(({height:h,phase,offset},i)=>{
      for(let j=1;j<=2;j++){
        const k=(1+i*3+j)*16, f=j*.5
        const current=time*1.03+phase-.85*f
        const ripple=time*2.7+phase+offset-1.6*f
        pose[k+12]=h*f*f*(.052*sin(current)+.026*sin(ripple))
        pose[k+13]=h*f*f*(.026*cos(current*1.4)+.029*cos(ripple))
        pose[k+14]=h*f*.027*sin(ripple+.8)
        pose[k+15]=1+.055*f*sin(current)
      }
    })
    renderer.draw({pose,yaw:0,pitch:0,zoom:1,scale:1,opacity:1,points:false},{width:1,height:1/.94})
  }
}

