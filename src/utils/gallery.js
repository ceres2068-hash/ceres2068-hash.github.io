const gallery=document.querySelector('.gallery')
if (gallery) {
  const figures=[...gallery.querySelectorAll('figure')]
  const links=figures.map(f=>f.querySelector('a'))
  // Keep DOM order and visual reading order identical, even with captions.
  const layout=()=>{
    if (getComputedStyle(gallery).getPropertyValue('--columns').trim()!=='2') {
      gallery.classList.remove('packed')
      gallery.style.height=''
      return
    }
    gallery.classList.add('packed')
    const gap=parseFloat(getComputedStyle(gallery).columnGap)
    const heights=figures.map(f=>f.getBoundingClientRect().height)
    const bottom=[0,0]
    figures.forEach((f,i)=>{
      const col=bottom[0]<=bottom[1]?0:1
      f.style.left=col?'calc(50% + '+gap/2+'px)':'0'
      f.style.top=bottom[col]+'px'
      bottom[col]+=heights[i]+gap
    })
    gallery.style.height=(Math.max(...bottom)-gap)+'px'
  }
  layout()
  const observer=new ResizeObserver(layout)
  figures.forEach(f=>observer.observe(f))
  observer.observe(gallery)
  window.addEventListener('resize',layout)

  const dialog=document.querySelector('dialog')
  const stage=dialog.querySelector('.stage')
  const caption=dialog.querySelector('#caption')
  const counter=dialog.querySelector('#counter')
  const close=dialog.querySelector('#close-viewer')
  let index=0, opener, position=0, touch
  function show(i) {
    index=(i+links.length)%links.length
    const image=new Image()
    image.alt=links[index].querySelector('img').alt
    image.src=links[index].href
    stage.replaceChildren(image)
    caption.textContent=figures[index].querySelector('figcaption')?.textContent||''
    counter.textContent=(index+1)+' / '+links.length
  }
  links.forEach((a,i)=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!dialog.showModal) return
    e.preventDefault()
    opener=a
    position=window.scrollY
    show(i)
    dialog.showModal()
    close.focus({preventScroll:true})
  }))
  close.onclick=()=>dialog.close()
  dialog.querySelector('#previous')?.addEventListener('click',()=>show(index-1))
  dialog.querySelector('#next')?.addEventListener('click',()=>show(index+1))
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      show(index+(e.key==='ArrowRight'?1:-1))
    }
  })
  // Native modal dialog handles Escape and constrains tab focus.
  dialog.addEventListener('close',()=>{
    stage.replaceChildren()
    opener.focus({preventScroll:true})
    window.scrollTo(0,position)
  })
  stage.addEventListener('touchstart',e=>{
    touch=e.touches.length===1?e.touches[0]:null
  },{passive:true})
  stage.addEventListener('touchcancel',()=>{touch=null})
  stage.addEventListener('touchend',e=>{
    if(!touch || e.touches.length) return
    const dx=e.changedTouches[0].clientX-touch.clientX
    const dy=e.changedTouches[0].clientY-touch.clientY
    if(Math.abs(dx)>50 && Math.abs(dx)>1.5*Math.abs(dy)) show(index+(dx<0?1:-1))
    touch=null
  },{passive:true})
}
