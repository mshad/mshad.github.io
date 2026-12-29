// Only visible time counts. A slow render can skip poses, but it must
// never stretch the period of a swim cycle.
export function animationClock(){
  let previous:number|undefined,time=0
  function tick(now:number,gentle:boolean){
    const dt=Math.max(0,now-(previous??now))/1000
    previous=now
    const elapsed=dt*(gentle?.68:1)
    time+=elapsed
    return {time,dt,elapsed}
  }
  return {tick,pause(){previous=undefined}}
}

// The single-column layout gives the animals more of the screen.
// Limit their excursion to the same fraction of the viewport as in
// the two-column layout, without changing their size or frequency.
export function motionScale(size:number,viewportWidth:number,animal:'angler'|'slug'){
  const share=animal==='angler'?.51:.58
  return size>0?Math.min(1,viewportWidth*share/size):1
}
