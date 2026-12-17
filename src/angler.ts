import { Cloud, sin, cos, abs, exp, sqrt, mix, PI, tau, type Vec } from './cloud.js'
import { joints } from './swim.js'

// The halo in the page uses the same center as the animated bulb.
export const lure:Vec=[94,284,164]
export const eyeCenter:Vec=[333,315,242]
export function fishPoint(x:number,y:number,z:number):Vec{
  const f=(1-z/2250)/500
  return [(x-500)*f,(y-470)*f,z/500]
}

// Build the animal in a 1000-unit square. Each curve carries a depth in addition
// to its profile, so that the jaws, fins and brow ridges occlude one another.
export function angler(compact:boolean) {
  const c = new Cloud(), { random:r, noise:n } = c
  const ink:Vec=[4,8,15], slate:Vec=[45,62,73], silver:Vec=[156,197,196]
  const mint:Vec=[164,254,246], ivory:Vec=[255,241,199], amber:Vec=[255,165,65]
  const rust:Vec=[120,47,26], midnight:Vec=[2,4,10]
  const density = compact ? .54 : 1
  const bindings:number[]=[]
  const unit=(t:number)=>Math.max(0,Math.min(1,t))
  const spine=(x:number)=>joints.body+8*unit((x-546)/421)
  const head=()=>joints.body
  let bind:(x:number,y:number,z:number)=>number=spine
  const point=fishPoint
  function dot(x:number,y:number,z:number,s:number,col:Vec,a:number,k=1) {
    bindings.push(bind(x,y,z))
    c.add(point(x,y,z),s/500,col,a,k)
  }
  function curve(t:number,a:number,b:number,d:number,e:number){
    const u=1-t
    return u*u*u*a+3*u*u*t*b+3*u*t*t*d+t*t*t*e
  }
  type Path=(t:number)=>Vec
  function strand(path:Path, count:number, width:(t:number)=>number, color:(t:number)=>Vec, opacity:number, absorb=.9){
    let prev=point(...path(0))
    for(let i=1;i<=count;i++){
      const t=i/count, pos=path(t), p=point(...pos)
      bindings.push(bind(...pos))
      c.thread(p,prev,width(t)/500,color(t),opacity,absorb)
      prev=p
    }
  }

  // Fine corrugations across translucent webbing. The leading rays catch
  // blue overhead light, with warmer pigment close to each fin's root.
  function fin(path:(u:number,t:number)=>Vec, rays:number, strength:number){
    const cols=compact?5:9
    for(let i=0;i<=rays*cols;i++){
      const u=i/(rays*cols),rib=i%cols===0
      const length=1-.055*abs(sin(u*PI*rays))+.021*sin(31*u)+.018*n()
      const line:Path=t=>path(u,t*length)
      const fold=.5+.5*cos(u*rays*tau+.25)
      const shine=strength*(.74+.12*n()+.16*cos(u*18))
      strand(line,32,t=>(rib?2.45-1.42*t:1.55+t*.74),t=>{
        const pale=mix(silver,ivory,.46+.28*sin(u*13+t*3))
        const base=mix(ink,[93,51,40],.32+.52*sin(u*10+t*3))
        const grain=.075*sin(181*u+3*t)+.07*sin(57*t+u*198)+.065*n()
        return mix(base,pale,shine*(.014+1.22*t**1.6)*(.92-.58*fold+grain))
      },rib?.95:.47)
      if(rib){
        strand(t=>{
          const [x,y,z]=line(t)
          return [x,y-1.4,z+3]
        },33,t=>1.15-.62*t,t=>mix(ink,mint,.09+t*.66),.68,.88)
      }
    }
  }
  // Caudal fan, high dorsal sail and trailing anal fin.
  fin((u,t)=>[738+t*(171+48*sin(u*PI)),438+71*u+t*((u-.5)*245-26*sin(PI*t)), 30+20*sin(u*4+t*2)],17,.98)
  fin((u,t)=>[445+250*u+t*(28+131*sin(u*PI*.82)),263+150*u-t*(151+136*sin(u*PI)) +48*t*t*u,14+31*cos(PI*u)],16,1.05)
  fin((u,t)=>[470+227*u+t*(112+57*sin(PI*u)),663-99*u+t*(153+48*sin(PI*u)-107*u),4],14,.65)

  const upper:Path=t=>[curve(t,166,244,381,438),curve(t,361,323,486,603),184+41*t]
  const lower:Path=t=>[curve(t,123,136,331,438),curve(t,669,722,683,603),184+41*t]
  const top=(t:number)=>curve(t,355,61,163,431)
  const bottom=(t:number)=>curve(t,704,964,561,509)
  const skin=(t:number,u:number):Vec=>{
    const front=169-26*u+125*sin(PI*u)
    const depth=7+191*sqrt(Math.max(0,4*u*(1-u)))*sin(PI*t**.8)**.68
    // Round the skull into the lip line at the front of the profile.
    const muzzle=exp(-t*7)*(1-.68*sin(PI*u))
    return [
      169+618*t+(front-169)*(1-t)**4,
      top(t)+(bottom(t)-top(t))*u,
      depth+(166-depth)*muzzle
    ]
  }
  // Diffuse charcoal hide, broken by fine wrinkles and a grazing key light.
  for(let i=0;i<69000*density;i++){
    const t=r(),u=r(),[x,y,z]=skin(t,u)
    const rim=exp(-u*21)+.36*exp((u-1)*23)
    const folds=sin(.043*x+1.6*sin(.041*y))+sin(y*.19+.088*x+cos(x*.056)*1.6)
    const grain=.23*n()+.048*folds+.09*sin(x*.31)*sin(y*.34)
    const value=.12+rim*.81+.57*(1-u)**3+.16*cos(t*25+sin(u*9))**6+grain
    const hide=mix(mix(ink,slate,value*1.52),silver,(value-.57)*.88)
    const bounce=exp(-(((x-196)/160)**2+((y-345)/127)**2))
    const color=mix(hide,[135,178,174],bounce*.25)
    if(i%4===0)dot(x,y,z,compact?8:6.4,color,.78)
    else dot(x,y,z+6,.6+2.25*r(),color,.88)
    if(i%7===0)dot(x,y,z+10,.68+r()**3*1.45,mix(slate,silver,r()),unit(value)*r(),.93)
  }
  for(const u of [0,1]){
    strand(t=>skin(t,u),214,t=>1.7+.66*sin(t*49),t=>mix(slate,mint,(1-u*.68)*(.59+.19*cos(t*25))),.79)
  }
  // Raised dermal nodules, with a crescent of light over a dark base.
  function bump(x:number,y:number,z:number,s:number){
    dot(x+1,y+2,z,s*1.32,ink,.91)
    dot(x,y,z+2,s*.8,slate,.98)
    dot(x-s*.32,y-s*.57,z+3,s*.47,silver,.58)
    dot(x-s*.41,y-s*.7,z+4,s*.21,mint,.59)
  }
  for(let i=0;i<330*density;i++){
    const t=.045+r()*.86,u=r()**1.5*.85,[x,y,z]=skin(t,u)
    if(x>390||y<310)bump(x,y,z+14,1.6+7.5*r()**5)
  }
  // Gill slits follow the cheek. Fine pleats radiate from the lower orbit.
  bind=()=>joints.gill
  for(let j=0;j<4;j++){
    const arc:Path=t=>[485+j*23+73*sin(t*PI*.94)+9*t,296+j*11+t*(296-20*j),193-j*4]
    strand(arc,66,t=>2+7*sin(t*PI),()=>midnight,.87)
    strand(t=>{const [x,y,z]=arc(t);return [x-6,y,z+6]},66,t=>.5+3*sin(t*PI),t=>mix(ink,silver,.73*(1-t)**2+.08),.94)
  }
  bind=head
  for(let i=0;i<31;i++){
    const f=i/30,k=n()
    const crease:Path=t=>[315+t*(192-33*f)+7*sin(PI*t),345+40*f+t*(21+153*f)+14*sin(PI*t+f*2)+k*5,204-9*t]
    strand(crease,44,t=>.58+1.44*sin(PI*t),t=>mix(ink,silver,(.18+.16*k)*(1-t*.54)),.74)
  }
  function ridge(path:Path,size:number){
    strand(path,88,t=>size*(.35+.65*sin(PI*t)),()=>ink,.99)
    for(let j=0;j<12;j++){
      const f=j/11
      strand(t=>{
        const [x,y,z]=path(t)
        return [x,y-size*(.91-f)*(.24+.76*sin(PI*t))+n(),z+3]
      },72,t=>1.2+1.4*sin(PI*t),t=>mix(ink,silver,(1-f)**3*(.55+.24*cos(7*t)+n()*.14)),.67)
    }
  }
  ridge(t=>[curve(t,258,375,471,549),curve(t,305,240,204,315),211],14)
  ridge(t=>[curve(t,370,428,486,527),curve(t,313,310,380,453),211],11)
  for(const [x,y,s] of [[292,279,9],[389,245,8],[420,239,10],[447,337,7],[472,362,6],[246,325,7],[266,338,4]]){
    bump(x,y,217,s)
  }
  // Keep the entire pectoral fin in front of the nearest gill ridge (z = 199).
  bind=x=>joints.fin+4*unit((x-524)/204)
  fin((u,t)=>[521+12*u+curve(t,0,61,125,133+65*sin(u*PI)),483+57*u+t*(-55+216*u)-23*sin(t*PI),201+10*t],23,.99)
  bind=()=>joints.lower
  fin((u,t)=>[364+94*u+t*(39+29*u),696-16*u+t*(140-38*u)+28*t*sin(PI*u),172+15*t],11,.78)

  // A concave far cheek leaves open water between the front fangs.
  // Blend at the same rate as the lower jaw so the lining follows each breath.
  function throat(t:number,u:number):Vec{
    const [x,y]=mix(upper(t),lower(t),u)
    const hollow=sin(PI*u)*(1-t)**2
    return [x+75*hollow,y,178+32*t-67*hollow]
  }
  // Only the front folds catch the diffuse blue-green light from the lure.
  const lining:Vec=[7,13,24], reflected=mix([37,115,148],mint,.28)
  const enamel:Vec=[243,233,202]
  const lipHighlight=mix([223,232,240],mint,.28)
  for(let i=0;i<16500*density;i++){
    const t=r(),u=r(),p=throat(t,u)
    bind=()=>joints.body-u
    const fold=cos(32*t+2.6*sin(5*u)+.7*cos(12*u))**8
    const light=(1-t)**1.6*(1-.55*u)
    const color=mix(mix(midnight,lining,1-t),reflected,light*(.17+.24*fold+.06*n()))
    dot(...p,i%3===0?(compact?9:6):1.8,color,.91)
  }
  bind=()=>joints.jaw
  for(let j=0;j<57;j++){
    const u=j/56
    strand(t=>{
      const [x,y,z]=lower(t)
      return [x+24*(1-t),y-(12+69*(1-u))*sin(t*PI),z+1+u*6]
    },75,()=>2,t=>mix(lining,reflected,(1-u)**2*(1-t)*(.53+.09*n())),.88)
  }

  for(const jaw of [upper,lower]){
    const up=jaw===upper,dir=up?1:-1
    bind=up?head:()=>joints.jaw
    const lip:Path=t=>{
      const [x,y,z]=jaw(t)
      return [x,y-dir*9,z+8]
    }
    // Let the rim light fall off toward the hinge.
    strand(lip,115,t=>13+7*sin(t*PI),()=>ink,1)
    for(let i=0;i<24;i++){
      const f=i/23
      strand(t=>{
        const [x,y,z]=lip(t)
        return [x-7*(1-f),y+dir*((f-.5)*27+n()*2),z+8]
      },114,()=>1.8,t=>{
        const l=.49+.47*(1-t)+.13*n()
        const skin=mix(ink,up?silver:[94,116,132],(.18+.58*cos(PI*f)**6)*l)
        return mix(skin,reflected,f**8*l*.65)
      },.86)
    }
    const count=up?15:13
    for(let j=0;j<count;j++){
      const t=(j+.28+n()*.18)/count,[x,y,z]=jaw(t)
      const h=(up?134:117)*(.55+.55*r())*(1-t**1.25)
      const lean=(up?-.33:-.26)+.55*t+.15*n()
      const width=(5+4*r())*(1-.65*t)
      const tooth:Path=u=>[x+h*(lean*u-.089*sin(PI*u)),y+dir*h*u,z+23+9*sin(PI*u)]
      const ramp=(u:number)=>mix(mix(slate,reflected,unit(2.6*u)),enamel,.22+.76*Math.sqrt(u))
      strand(tooth,22,u=>.34+width*(1-u)**1.45,ramp,.99)
      strand(u=>{const [a,b,d]=tooth(u);return [a-width*.42*(1-u),b,d+4]},
        20,u=>.45+1.45*(1-u),()=>enamel,.76,.95)
      dot(x,y,z+22,width*1.14,slate,.62)
    }
    for(let j=0;j<1100*density;j++){
      const t=r(),[x,y,z]=lip(t)
      dot(x+n()*5,y+n()*16,z+19,.5+r()*1.32,mix(slate,lipHighlight,r()),r()*.48)
    }
  }
  // Wispy sensory filaments on the underside of the chin.
  bind=()=>joints.jaw
  for(let i=0;i<24;i++){
    const x=171+r()*166,h=26+95*r()**3
    strand(t=>[x+t*42+6*sin(5*t+i),711+.19*(x-170)+h*t,118],26,
      t=>1.9*(1-t)+.33,t=>mix(ink,slate,.85*t),.77)
  }

  // A small glossy eye beneath the knotted brow.
  bind=head
  const [ex,ey,ez]=eyeCenter
  const eye=(a:number,d:number,z:number):Vec=>[ex+d*cos(a),ey+d*sin(a),z]
  for(let i=0;i<3100*density;i++){
    const a=tau*r(),d=30+25*r()
    const value=(.52-.43*sin(a+.7))*(.32+.41*cos(d*.36))+.18*n()
    dot(...eye(a,d,217),3.7,mix(ink,silver,value),.88)
  }
  dot(...eye(0,0,220),24,midnight,1)
  // Keep the globe and corneal reflection fixed in the socket. The
  // dark pupil moves across the radially streaked amber iris.
  for(let j=0;j<144;j++){
    const a=tau*j/144
    const color=mix(rust,amber,.32+r()*.56)
    strand(t=>eye(a,2+27*t,ez-3),10,()=>1.55,
      t=>mix(ink,color,(.73+.24*sin(a))*(1-.82*t**8)),.89)
  }
  bind=()=>joints.eye
  for(let i=0;i<1300;i++){
    const a=r()*tau,d=14.5*sqrt(r())
    dot(...eye(a,d,ez),1.35,midnight,.98)
  }
  bind=head
  dot(ex-5,ey-14,ez+5,9,silver,.27)
  dot(ex-9,ey-13,ez+6,3.8,mint,.92)
  dot(ex,ey-14,ez+7,1.8,ivory,.94)

  // A tapered arch and translucent lure carried by the existing flexible rig.
  bind=(_x,_y,z)=>joints.stalk+5*unit((z-136)/(lure[2]-136))
  const stalk:Path=t=>[curve(t,294,193,78,lure[0]),curve(t,278,15,54,lure[1]),136+(lure[2]-136)*t]
  strand(stalk,156,t=>2.3+11*(1-t)**4+4*t**12,t=>mix([68,28,21],slate,t),1)
  strand(t=>{
    const [x,y,z]=stalk(t)
    return [x+2-4*t,y-8*(1-t)**4,z+.4]
  },154,t=>.84+2.7*(1-t)**3,t=>mix(ivory,silver,t),.91)
  bind=()=>joints.bulb
  const [lx,ly,lz]=lure
  for(let i=0;i<930;i++){
    const a=r()*tau,d=sqrt(r())*18
    dot(lx+cos(a)*d,ly+sin(a)*d*1.36,lz+2,1.4+r()*2,mix(ivory,mint,r()),.8,.85)
  }
  for(const s of [75,42,21])dot(lx,ly,lz+4,s,mint,.22,.21)
  dot(lx,ly,lz+6,12,ivory,1,.45)
  return {splats:c.finish(),weights:new Float32Array(bindings)}
}

