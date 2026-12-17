import { Cloud, sin, cos, tau, PI } from './cloud.js'

// Canvas illustrations, drawn on demand in a shared 960 × 840 coordinate space.
export function paint(target:HTMLCanvasElement|OffscreenCanvas,id:number,width:number){
  // Rasterize the one-off illustrations in system memory so thousands of
  // tiny arcs don't compete with the swimming animation for GPU time.
  const c=target.getContext('2d',{willReadFrequently:true}) as CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
  target.width=width;target.height=Math.round(width*840/960)
  c.scale(width/960,width/960)
  const { random:r,noise:n }=new Cloud()
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  const disk=(x:number,y:number,rad:number,color:string,ry=rad)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rad,ry,0,0,tau);c.fill()
  }
  const glow=(x:number,y:number,rad:number,col:string)=>{
    const gradient=c.createRadialGradient(x,y,0,x,y,rad)
    gradient.addColorStop(0,col);gradient.addColorStop(1,col.slice(0,7)+'00')
    c.fillStyle=gradient;c.fillRect(x-rad,y-rad,rad*2,rad*2)
  }
  function line(color:string,w:number,...points:number[]){
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    if(w===0){c.fillStyle=color;c.fill()}
    else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  }
  function sky(...colors:string[]){
    const g=c.createLinearGradient(0,0,0,840)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    c.fillStyle=g;c.fillRect(0,0,960,840)
  }
  function port(){
    sky('#131f52','#92527b','#ff9562','#ffdd8a','#ef7347','#1b335c')
    glow(350,412,300,'#ffb83c')
    disk(350,412,112,'#fff8c4')
    for(let i=0;i<210;i++)disk(r()*960,100+r()*350,15+75*r(),'#ffd3991b',.5+3*r())
    for(const [k,col] of ['#ad535b','#613651','#242441'].entries()){
      for(let j=0;j<90;j++){
        const x=r()*960,h=r()*62
        rect(x,517+k*18-h,6+50*r(),h+50,col)
        if(r()<.1)rect(x,440-h,5,109+h,col)
      }
    }
    const dark='#101c35'
    // Cantilever dock cranes with counterweights, trusses and hanging cables.
    function crane(x:number,y:number,s:number){
      c.save();c.translate(x,y);c.scale(s,s)
      line(dark,15,-52,0,-13,-179,40,-179,63,0)
      line(dark,9,-66,-44,70,-44,-2,-94,60,-155,-43,-155)
      line(dark,7,-46,-156,2,-321,67,-165,-244,-165,-244,-178,96,-178)
      line(dark,3,-237,-175,3,-319,112,-174,-140,-175,4,-319)
      for(let j=-232;j<85;j+=22)line(dark,3,j,-165,j+10,-178,j+22,-165)
      rect(53,-183,62,43,dark);rect(-42,-202,58,31,dark)
      for(const i of [0,18])rect(-147+i,-170,2,94,dark)
      rect(-152,-84,32,8,dark)
      disk(2,-321,3,'#ff5d43')
      for(let j=0;j<5;j++)rect(57+j*9,-178,5,9,'#ffab60')
      c.restore()
    }
    crane(589,548,.72);crane(744,559,1.14);crane(940,562,.91);crane(99,566,.67)
    line(dark,0,0,505,96,490,216,501,325,510,290,554,0,565)
    for(let i=0;i<16;i++)for(let j=0;j<3;j++)
      rect(i*29,504-13*j,28,12,['#322241','#572841','#a44738','#213659'][Math.floor(r()*4)])
    rect(81,428,60,67,dark);rect(72,428,82,13,dark);rect(104,394,5,36,dark)
    for(let i=0;i<6;i++)rect(76+i*12,431,7,5,'#ffcb71')
    for(let i=0;i<180;i++)disk(r()*960,526+21*r(),.8+1.6*r(),'#ffc36d')
    // Sample one frozen copy. Reading from the destination for each scanline
    // forces some mobile GPUs to make a full copy for every ripple.
    const reflection=typeof OffscreenCanvas==='undefined'?document.createElement('canvas'):new OffscreenCanvas(1,1)
    reflection.width=target.width;reflection.height=target.height
    const snapshot=reflection.getContext('2d') as CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
    snapshot.drawImage(target,0,0)
    for(let y=556;y<840;y+=2){
      const offset=(y-556)/274
      const x=n()*(8+offset*63)
      c.drawImage(reflection,0,(555-(y-556)*.82)*width/960,width,2,x,y,960,2.4)
      rect(0,y,960,2,'rgba(9,27,64,'+(.35+offset*.55)+')')
      for(let i=0;i<4;i++)rect(360+n()*263,y,2+r()*57,1.5,'#ffb45c80')
    }
    for(let i=0;i<21;i++){
      const x=125+r()*355,y=190+r()*106
      line(dark,2,x-9,y-4,x,y,x+7,y-6)
    }
  }

  function island(){
    sky('#146fa6','#86e3e1','#d1f6e2','#11c4ce','#026a98')
    for(let i=0;i<55;i++)disk(r()*960,190+86*r(),70,'#ffffff55',24*r())
    rect(0,390,960,450,'#26c6cb')
    for(let i=0;i<600;i++)rect(r()*960,396+r()*440,r()*65,1+r()*3,'#b3fff95e')
    for(let i=0;i<6;i++)disk(475,519,430-i*11,['#bdfffc77','#8ceae4','#fff4ba','#ffc570','#78ba38','#a6dc47'][i],153-i*7)
    line('#3f7672',0,175,427,322,158,459,406,565,253,774,456)
    line('#6ba48d',0,175,427,322,158,300,413)
    line('#d8fff0',0,270,254,322,158,373,251,328,231,309,255,301,228)
    line('#f5d477',0,290,625,389,554,566,516,604,428,635,431,612,545,448,578,398,632)
    function tree(x:number,y:number,s:number){
      disk(x+12*s,y,26*s,'#579237',8*s)
      rect(x-3*s,y-30*s,7*s,30*s,'#9b6442')
      for(let i=0;i<3;i++){
        const d=24-i*4, h=y-(16+i*18)*s
        line('#14786a',0,x-d*s,h,x,h-48*s,x+d*s,h)
        line('#5dc83c',0,x-d*s,h,x,h-48*s,x+3*s,h)
      }
    }
    for(let i=0;i<96;i++){
      const a=i/96*tau
      if(a>1&&a<2.1)continue
      tree(465+cos(a)*(272+r()*79),491+sin(a)*(68+26*r()),.55+.6*r())
    }
    line('#ffdca3',0,375,476,395,325,509,325,525,476)
    line('#d88055',0,474,476,465,325,509,325,525,476)
    line('#cd3934',0,364,333,447,244,532,333)
    rect(432,416,30,60,'#4d3447')
    for(let i=0;i<4;i++){
      c.save();c.translate(447,336);c.rotate(i*PI*.5+.43)
      rect(0,-4,128,8,'#533d36')
      rect(33,-22,96,18,'#fff4bf')
      for(let j=0;j<7;j++)rect(34+j*15,-22,2,18,'#ab7352')
      c.restore()
    }
    disk(447,336,13,'#fff6bb')
    for(let i=0;i<12;i++){
      const x=450+r()*440, y=373+99*sin((x-450)*.0069)
      line(['#ff6349','#ffe142','#edfaff'][i%3],0,x,y,x+28,y+4,x+12,y+31)
    }
    for(let i=0;i<5;i++){
      const x=640+200*r(),y=152+120*r()
      line('#904440',1,x,y,x,y+50);rect(x-5,y+47,10,9,'#9d573c')
      disk(x,y,22,i%2?'#ff4946':'#ffb63d',27);disk(x-4,y,8,'#ffffbc9c',26)
    }
  }

  function space(){
    sky('#100d29','#170d32','#501955','#020615')
    glow(700,300,530,'#ad4494')
    for(let i=0;i<26000;i++){
      const x=960*r(),y=513-.29*x+sin(x*.01)*55+n()*130
      disk(x,i%5?y:r()*840,.45+r()**4*1.6,i%4?'#b697ff49':'#ffedd7c9')
    }
    glow(518,482,393,'#ff8953')
    disk(518,482,270,'#ffcf92')
    disk(510,488,269,'#160d29')
    c.save();c.clip()
    glow(628,288,244,'#92316166')
    for(let i=0;i<900;i++)disk(r()*960,r()*840,10+r()*100,'#ad6fff08',r()*4)
    c.restore()
    glow(681,267,163,'#ff9545')
    glow(681,267,73,'#ffed93')
    line('#ffddae99',1,132,279,922,253)
    c.save();c.translate(464,436);c.rotate(-.27)
    for(let i=0;i<21000;i++){
      const a=r()*PI, d=290+r()*216
      disk(cos(a)*d,sin(a)*d*.19+n()*9,.45+r()**4*2.35,i%3?'#ffc9a77d':'#cc9aff50')
    }
    c.restore()
    disk(260,544,55,'#ac7397');disk(254,548,55,'#170e2f')
    for(let i=0;i<6;i++){
      const x=430+n()*314,y=325+n()*107
      line('#fdddd5',0,x,y,x-9,y+8,x-92,y+24)
      glow(x,y,12,'#ffc794')
    }
  }

  function study(){
    const hue=[0,0,0,205,186,265,350,195,26][id]
    const tone=(l:number)=>'hsl('+hue+',75%,'+l+'%)'
    sky(tone(12),tone(31),tone(6))
    c.save();c.translate(480,420)
    const bright=tone(83),mid=tone(58),dark=tone(11)
    if(id===3){
      // Headset and controllers
      c.rotate(-.18)
      for(let i=0;i<38;i++){
        c.beginPath();c.roundRect(-242,-142-i,484,258,94)
        c.fillStyle=tone(i===37?12:44-i*.58);c.fill()
      }
      for(const x of [-124,0,124]){
        c.beginPath();c.roundRect(x-16,-120,32,145,16);c.fillStyle=mid;c.fill()
        for(const y of [-96,1])disk(x,y,11,dark)
      }
      for(const x of [-292,292]){
        c.beginPath();c.roundRect(x-30,39,60,192,30);c.fillStyle=bright;c.fill()
        disk(x,42,72,bright);disk(x,42,55,dark);disk(x,42,21,mid)
      }
    }else if(id===4){
      for(let i=0;i<8;i++){
        const y=202-i*58,rad=i%3?150:230
        for(let j=0;j<22;j++)disk(0,y-j,rad,j===21?bright:tone(18+j*.8),rad*.27)
        disk(0,y-23,rad*.66,dark,rad*.18)
        for(let j=0;j<24;j++)disk(cos(j*tau/24)*rad*.87,y-23+sin(j*tau/24)*rad*.23,5,mid)
      }
    }else if(id===5){
      for(let i=0;i<2200;i++){
        const a=tau*r(),d=237*Math.sqrt(1-r()**2)
        const x=d*cos(a), y=d*sin(a)
        disk(x,y,r()*2.9,bright)
        if(i%11===0)line(mid,1,x,y,150*cos(a+.83),150*sin(a+.83))
      }
      for(let i=0;i<49;i++) disk(265*n(),215*n(),r()*5,'#ffffffad')
    }else if(id===6){
      c.rotate(.28)
      c.beginPath();c.roundRect(-149,-280,298,560,36);c.fillStyle=dark;c.fill()
      c.beginPath();c.roundRect(-136,-268,272,536,28);c.fillStyle='#fffbf6';c.fill()
      rect(-135,-230,270,79,mid);rect(-107,-208,214,24,'#ffffffba')
      for(let i=0;i<5;i++){
        const y=i*76-130
        disk(-82,y+21,24,mid);rect(-37,y+5,126,9,dark);rect(-37,y+23,83,7,'#c2b9bc')
      }
    }else if(id===7){
      c.rotate(-.22)
      for(const x of [-155,155]){
        c.strokeStyle=bright;c.lineWidth=15
        c.beginPath();c.roundRect(x-127,-93,254,190,67);c.stroke()
        line(mid,10,Math.sign(x)*275,-63,x*.59,-170,0,-150)
        for(let j=0;j<40;j++)line('#ffffff33',1,x-116+j,-10,x-33+j,-84)
      }
      line(bright,13,-30,-41,0,-54,30,-41)
    }else{
      for(let j=0;j<6000;j++){
        const x=r()*750-375
        const y=100-129*Math.sqrt(1-(x/380)**2)-101*Math.exp(-((x+44)**2)/21000)
        disk(x,y+r()**3*(106-y),.5+r()*1.8,bright)
        if(j%3===0)rect(x,126+r()*16,26,r(),mid)
      }
      for(const x of [-233,216]){
        disk(x,69,76,dark);disk(x,69,54,bright);disk(x,69,45,dark)
        for(let i=0;i<12;i++)line(mid,3,x,69,x+cos(tau*i/12)*49,69+sin(tau*i/12)*49)
      }
    }
    c.restore()
  }
  if(id===0)port()
  else if(id===1)island()
  else if(id===2)space()
  else study()
  if(width>400)for(let i=0;i<8500;i++)rect(r()*960,r()*840,1,1,'#ffffff20')
}
