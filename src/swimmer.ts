// A swimmer has one frame in flight and at most one waiting. If a render
// takes longer than a display frame, keep only the latest pose.
export function swimmer<Pose extends object>(
  initial:HTMLCanvasElement, workerURL:URL, resolution:number,
  fallback:(canvas:HTMLCanvasElement)=>(pose:Pose)=>void,
  update:()=>void
){
  let canvas=initial, worker:Worker|undefined, draw:ReturnType<typeof fallback>|undefined
  let busy=false, ready=false, pending:Pose|undefined
  function recover(){
    worker?.terminate()
    worker=undefined
    const fresh=canvas.cloneNode(false) as HTMLCanvasElement
    canvas.replaceWith(fresh)
    canvas=fresh
    draw=fallback(canvas)
    busy=ready=false
    pending=undefined
    update()
  }
  function prepare(pose:Pose){
    if(worker || draw)return
    canvas.width=canvas.height=Math.min(resolution,Math.round(canvas.clientWidth*devicePixelRatio))
    if(typeof Worker!=='undefined' && canvas.transferControlToOffscreen){
      try{
        worker=new Worker(workerURL,{type:'module'})
        worker.onmessage=()=>{
          if(pending && !document.hidden)worker?.postMessage(pending)
          else busy=false
          pending=undefined
          if(!ready){ready=true;update()}
        }
        worker.onerror=recover
        const surface=canvas.transferControlToOffscreen()
        busy=true
        worker.postMessage({canvas:surface,...pose},[surface])
        return
      }catch{recover()}
    }
    draw??=fallback(canvas)
    draw(pose)
    ready=true
  }
  function hide(){
    pending=undefined
    canvas.style.opacity='0'
  }
  function show(pose:Pose,x:number,y:number,size:number,angle:number,opacity:number,mirror=false){
    if(!worker && !draw)prepare(pose)
    else if(worker){
      if(busy)pending=pose
      else{
        busy=true
        worker.postMessage(pose)
      }
    }else{
      draw?.(pose)
      ready=true
    }
    canvas.style.opacity=String(ready?opacity:0)
    const scale=size/canvas.clientWidth
    canvas.style.transform=`translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${mirror?-scale:scale},${scale})`
    if(ready)return {x,y,size,angle,opacity,mirror}
  }
  return {prepare,hide,show}
}
