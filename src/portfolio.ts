import { jobs, projects, skills } from './content.js'
import { illustrate } from './illustrate.js'

const get=(id:string)=>document.getElementById(id)!
const arrow='<svg class="up-right"><use href="#arrow"/></svg>'

export function portfolio(){
  const features=get('features')
  const pending=new Map<number,{canvas:HTMLCanvasElement,width:number}>()
  let worker:Worker|undefined
  if(typeof OffscreenCanvas!=='undefined' && typeof Worker!=='undefined'){
    try {
      worker=new Worker(new URL('./illustration-worker.js',import.meta.url),{type:'module'})
      worker.onmessage=({data:{id,bitmap}})=>{
        const job=pending.get(id)
        if(job){
          const { canvas }=job
          canvas.width=bitmap.width;canvas.height=bitmap.height
          canvas.getContext('2d')!.drawImage(bitmap,0,0)
          pending.delete(id)
        }
        bitmap.close()
      }
      worker.onerror=()=>{
        worker?.terminate()
        worker=undefined
        pending.forEach(({canvas,width},id)=>illustrate(canvas,id,width))
        pending.clear()
      }
    }catch{worker=undefined}
  }
  const nearby=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      const gallery=entry.target
      nearby.unobserve(gallery)
      setTimeout(()=>{
        if(!gallery.querySelector('.loaded,canvas')){
          gallery.dispatchEvent(new Event('fallback'))
        }
      },1800)
    }
  },{rootMargin:'500px'})
  projects.forEach((p,i)=>{
    const article=document.createElement('article')
    article.className='feature'
    article.innerHTML=`<div class="art"></div>
      <div class="description"><div class="meta">${p.role}</div>
      <h3>${p.name}</h3><p>${p.intro} ${p.detail}</p>
      <div class="tags">${p.tech.map(s=>'<span>'+s+'</span>').join('')}</div>
      ${p.link?'<a class="text-link" target="_blank" rel="noopener" href="'+p.link+'">'+(i===4?'App Store':'Read the case')+' '+arrow+'</a>':''}</div>`
    const gallery=article.querySelector('.art')!
    gallery.addEventListener('fallback',()=>{
      if(p.fallback===null)return
      const canvas=document.createElement('canvas')
      canvas.setAttribute('aria-hidden','true')
      gallery.prepend(canvas)
      const id=p.fallback,width=innerWidth<700?760:1100
      if(worker){
        pending.set(id,{canvas,width})
        worker.postMessage({id,width})
      }else illustrate(canvas,id,width)
    },{once:true})
    nearby.observe(gallery)
    p.images.forEach(([file,alt],index)=>{
      const img=new Image()
      img.loading='lazy'
      img.decoding='async'
      img.alt=alt
      img.onload=()=>{
        img.classList.add('loaded')
        gallery.querySelector('canvas')?.remove()
      }
      img.onerror=()=>{
        img.remove()
        if(!index && !gallery.querySelector('.loaded'))gallery.dispatchEvent(new Event('fallback'))
      }
      img.src=file.startsWith('./')?file:'https://mshad.github.io/images/'+file
      gallery.append(img)
    })
    features.append(article)
  })
  get('career').innerHTML=jobs.map(([date,place,title,city,detail])=>
    `<li><span class="meta">${date}</span><h3>${place}</h3>
      <div>${title} · ${city}</div><p>${detail}</p></li>`).join('')
  get('tools').innerHTML=skills.map(([group,list])=>`<article><h3>${group}</h3><p>${list}</p></article>`).join('')
}
