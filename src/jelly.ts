import { Cloud, type Vec, PI, tau, sin, cos, exp, abs, mix } from './cloud.js'

// The swimming axis points up and away, exposing the underside of the bell.
const lean=.69, tilt=.49
export const lateral=cos(lean), rise=sin(lean)
export const swimAxis:Vec=[-rise*cos(tilt),lateral*cos(tilt),sin(tilt)]
export const bellCenter:Vec=[.435,-.435,0]
export const sweep=(y:number)=>-.04*y*y+.16*sin(4*y)*Math.min(y,1)

function pose(x:number,y:number,z:number):Vec{
  const v=y*cos(tilt)-z*sin(tilt)
  return [bellCenter[0]+lateral*x-rise*v,bellCenter[1]+rise*x+lateral*v,y*sin(tilt)+z*cos(tilt)]
}

export function jelly(){
  // Keep the original seed for the lower body independent of hood sampling.
  const cloud=new Cloud(432061036)
  const {random:r,noise:n}=cloud
  const wine:Vec=[132,33,58], rose:Vec=[246,116,146]
  const peach:Vec=[255,164,101], coral:Vec=[241,79,51], pearl:Vec=[255,232,224]
  const lilac:Vec=[178,134,241], ice:Vec=[69,218,255], indigo:Vec=[42,59,164]

  // The outer skirt hangs just past the ring where the tentacles attach.
  function bell(t:number,a:number,inset=0):Vec{
    const u=t*1.95, fringe=t**10
    const k=16*a+.17*sin(5*a)
    const radius=sin(u)*(.697+.009*sin(3*a)+.012*cos(5*a)-inset
      +fringe*(.015*cos(k)-.006*cos(2*k)))
    const y=-(.61-inset)*cos(u)+.095*t**3+fringe*(.023*cos(k)-.012*cos(2*k)+.018*sin(3*a))
    return pose(radius*cos(a),y,radius*sin(a))
  }

  const dusk:Vec=[48,27,60], apricot:Vec=[255,129,53], blush:Vec=[255,186,160]
  const shade:Vec=[35,11,36], garnet:Vec=[174,48,48]
  // Stagger the rings to keep the fine membrane smooth through a full turn.
  for(let j=1;j<=116;j++){
    const t=j/116, count=Math.ceil(466*sin(1.95*t))
    for(let i=0;i<count;i++){
      const a=tau*(i+(j*.618)%1)/count
      const light=.5+.3*sin(3*a+.9)+.2*cos(5*a-t*3)
      const glow=exp(-((t-.665)**2)*18)
      const lip=exp(-((t-1)**2)*44)
      const warm=mix(dusk,apricot,glow*(.72+.38*light))
      const color=mix(mix(warm,blush,(t-.67)*3.7),lilac,lip*.24)
      cloud.add(bell(t,a),.01,color,(.145+.094*glow)*(1-.92*lip),.99)
      if(i%4===0)cloud.add(bell(t,a,.038),.014,mix(peach,blush,t),.105*glow,.96)
    }
  }

  // Meridional pigment bands broaden over the shoulder, then taper to
  // fine wine-red tips before the transparent skirt.
  for(let i=0;i<24;i++){
    const base=i*tau/24+.018*sin(7*i)
    const end=.956+.036*sin(i*2.7)+.025*cos(5*i)
    let prev=bell(0,base)
    for(let j=1;j<=148;j++){
      const f=j/148,t=f*end
      const a=base+.024*sin(6*t+i*3)+.011*sin(14*t+i)
      const p=bell(t,a,-.006)
      const width=(.002+.010*sin(PI*f)**.76)*(.98+.14*sin(5*i))
      const color=mix(shade,garnet,f**2)
      cloud.thread(p,prev,width,color,.68*(1-f**7),1)
      prev=p
    }
  }

  // Translucent folded tissue is visible inside the open bell.
  for(let i=0;i<5500;i++){
    const a=tau*r(), t=r(), d=.088+.4*t+.033*sin(8*a)+.02*n()
    const y=-.2+.25*t*t+.06*sin(8*a+t*6)+.04*n()
    const tint=mix(mix(rose,peach,.53+.4*sin(4*a)),pearl,1-t+.2*n())
    cloud.add(pose(d*cos(a),y,d*sin(a)),.004+.013*r(),tint,.14,.95)
  }

  // Four pleated oral arms. A narrow central cord carries translucent
  // membranes whose free edges curl back on themselves at several scales.
  for(let j=0;j<4;j++){
    const base=j*PI/2+.24, length=[2.36,1.35,2.14,1.07][j]
    const phase=r()*tau, steps=Math.ceil(152*length)
    for(let l=0;l<=68;l++){
      const w=l/34-1, edge=abs(w)
      let prev:Vec|undefined
      for(let i=0;i<=steps;i++){
        const t=i/steps, y=t*length, k=base+1.94*y+.55*sin(5*y+phase)
        const spread=.145+.19*sin(PI*Math.min(1,y))**2+.067*sin(7*y+phase)
        const width=(.118+.127*sin(PI*t)**.6+.038*sin(10*y+phase))*(1-t**8)
        const wave=16*y+phase+1.9*sin(y*5+w)+w
        const lace=sin(53*y+1.2*sin(29*y+phase)+3*w)+.41*sin(144*y+phase+4*w)
        const fold=wave+edge**3*.33*lace
        const offset=width*w*(1+.16*sin(wave)+.054*lace*edge**3)
        const curl=width*w*(.44*sin(fold)+.32*cos(wave*.48))
        const dist=spread*(1-.59*t)+curl
        const x=dist*cos(k)-offset*sin(k)+sweep(y)
        const z=dist*sin(k)+offset*cos(k)+.067*sin(7*y+phase)
        const p=pose(x,y-.074+.044*edge*cos(fold)+.008*edge**3*lace,z)
        const light=.5+.5*sin(fold+1.5*w)
        const cold=.5+.5*cos(6*y+base+2*w)
        const center=mix(mix(rose,peach,light),ice,cold**2)
        const veil=mix(mix(indigo,lilac,light),center,.32+.44*light)
        const trim=mix(mix(wine,coral,light),peach,light**3)
        const color=edge>.88?mix(trim,pearl,edge>.98?.52:.04):
          mix(veil,mix(center,pearl,.34),exp(-w*w*19))
        const opacity=edge>.88?.54:.117+.21*exp(-w*w*33)
        if(prev)cloud.thread(p,prev,edge>.88?.0029:.0044,color,opacity*(1-t**12),.91)
        if(edge>.98){
          const cuff=.012*sin(123*y+phase+3*lace)
          cloud.add(p,.005+.004*r(),trim,.44*(1-t**8),.9)
          cloud.add([p[0]+cuff*cos(k),p[1]+.006*lace,p[2]+cuff*sin(k)],.0037,
            mix(peach,pearl,light),.65*(1-t**8),.88)
        }
        prev=p
      }
    }
  }

  // Sparse hairline tentacles hang from the inner rim.
  for(let j=0;j<15;j++){
    const a=tau*(j+.19*n())/15, phase=tau*r(), freq=5+4*r()
    const length=.53+1.65*r(), radius=.58+.08*r(), width=.0009+.0013*r()
    const tint=mix(rose,pearl,r()*.75)
    const k=16*a+.17*sin(5*a)
    const rim=sin(1.86)*(.68+.011*sin(3*a)+.017*cos(5*a)+(.028*cos(k)-.011*cos(2*k)))
    const y0=-.56*cos(1.86)+(.03*cos(k)-.014*cos(2*k)+.02*sin(3*a))
    const root=pose(rim*cos(a),y0,rim*sin(a))
    const start=pose(radius*cos(a),.16,radius*sin(a))
    let prev=root
    for(let i=1;i<=220;i++){
      const t=i/220, y=t*length, loop=phase+freq*y+.58*sin(6*y+phase)
      const k=a+.46*sin(4*y)*t
      const d=radius*(1-.62*t)+.115*sin(loop)*sin(PI*t)
      const p=pose(d*cos(k)+sweep(y)+.12*sin(7*y)*t,
        .16+y+.09*cos(loop)*sin(PI*t),d*sin(k)+.16*sin(y*4+phase)*t)
      const attach=exp(-y*12)
      for(let axis=0;axis<3;axis++)p[axis]+=(root[axis]-start[axis])*attach
      cloud.thread(p,prev,width,tint,.64*(1-t**3),.82)
      prev=p
    }
  }
  return cloud.finish()
}
