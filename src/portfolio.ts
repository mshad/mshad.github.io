import { jobs, projects, skills } from './content.js'

const get=(id:string)=>document.getElementById(id)!
const arrow='<svg class="up-right"><use href="#arrow"/></svg>'

export function portfolio(){
  const features=get('features')
  projects.forEach((p,i)=>{
    const article=document.createElement('article')
    article.className='feature'
    article.innerHTML=`<div class="art"></div>
      <div class="description"><div class="meta">${p.role}</div>
      <h3>${p.name}</h3><p>${p.intro} ${p.detail}</p>
      <div class="tags">${p.tech.map(s=>'<span>'+s+'</span>').join('')}</div>
      ${p.link?'<a class="text-link" target="_blank" rel="noopener" href="'+p.link+'">'+(i===4?'App Store':'Read the case')+' '+arrow+'</a>':''}</div>`
    const gallery=article.querySelector('.art')!
    p.images.forEach(([file,alt])=>{
      const img=new Image()
      img.loading='lazy'
      img.decoding='async'
      img.alt=alt
      img.onload=()=>img.classList.add('loaded')
      img.onerror=()=>{
        img.remove()
        if(!gallery.childElementCount)gallery.remove()
      }
      img.src=file
      gallery.append(img)
    })
    features.append(article)
  })
  get('career').innerHTML=jobs.map(([date,place,title,city,detail])=>
    `<li><span class="meta">${date}</span><h3>${place}</h3>
      <div>${title} · ${city}</div><p>${detail}</p></li>`).join('')
  get('tools').innerHTML=skills.map(([group,list])=>`<article><h3>${group}</h3><p>${list}</p></article>`).join('')
}
