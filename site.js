const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=one('.menu'),drawer=one('#drawer'),lang=one('.lang')
const narrow=matchMedia('(max-width:1024px)')
function toggle(open){
 for(const b of [menu,one('.dockmenu')])b.setAttribute('aria-expanded',String(open))
 if(open)lang.open=false
}
function locate(){
 for(const a of drawer.querySelectorAll('a')){
  const current=a.pathname===location.pathname&&(!a.hash||a.hash===location.hash)
  a.classList.toggle('current',current)
  current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')
 }
 const target=document.getElementById(location.hash.slice(1))
 if(target?.tagName==='DETAILS')target.open=true
}
locate()
addEventListener('hashchange',locate)
const resetMenu=()=>toggle(!narrow.matches&&document.body.classList.contains('inner'))
resetMenu()
narrow.addEventListener('change',resetMenu)
for(const b of [menu,one('.dockmenu')])b.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
one('#veil').onclick=()=>toggle(false)
drawer.onclick=e=>{if(e.target.closest('a')&&narrow.matches)toggle(false)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!one('dialog[open]')&&!lang.open)toggle(false)})
for(const section of all('.providers')){
 const rail=section.querySelector('.rail'),expand=section.querySelector('.expand'),label=expand.textContent
 const arrows=section.querySelectorAll('.right,.left')
 const check=()=>{const full=rail.classList.contains('full'),fits=rail.scrollWidth<=rail.clientWidth+1
  expand.hidden=!full&&fits
  arrows.forEach(b=>b.hidden=full||fits)
 }
 new ResizeObserver(check).observe(rail)
 arrows.forEach(b=>b.onclick=()=>{
  const dir=b.classList.contains('right')?1:-1
  let pos=rail.scrollLeft+dir*rail.clientWidth
  if(dir>0&&rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1)pos=0
  if(dir<0&&rail.scrollLeft<1)pos=rail.scrollWidth
  rail.scrollTo({left:pos,behavior:reducedMotion.matches?'instant':'smooth'})
 })
 expand.onclick=()=>{
  const full=rail.classList.toggle('full')
  expand.textContent=full?expand.dataset.less:label
  expand.setAttribute('aria-expanded',full)
  check()
 }
}
all('dialog').forEach(d=>d.onclick=e=>{if(e.target.closest('a,button')||e.target===d)d.close()})
all('[data-info]').forEach(b=>b.onclick=()=>all('.info')[b.dataset.info].showModal())
document.addEventListener('click',e=>{if(!lang.contains(e.target))lang.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')lang.open=false})
all('.lang a').forEach(a=>a.onclick=()=>a.hash=location.hash)
const hero=one('.hero')
if(hero){
 const slides=all('.slide'),dots=all('[data-index]')
 let current=0,start=0
 function show(i){
   hero.style.setProperty('--offset',i<current?'-22px':'22px')
   current=(i+slides.length)%slides.length
   slides.forEach((s,j)=>{s.hidden=current!==j;dots[j].setAttribute('aria-pressed',current===j)})
 }
 one('.prev').onclick=()=>show(current-1)
 one('.next').onclick=()=>show(current+1)
 dots.forEach((b,i)=>b.onclick=()=>show(i))
 hero.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
 hero.ontouchstart=e=>start=e.touches[0].clientX
 hero.ontouchend=e=>{let dx=start-e.changedTouches[0].clientX;if(Math.abs(dx)>55)show(current+Math.sign(dx))}
 let category='-1'
 const search=one('input')
 function filter(){
  const q=search.value.trim().toLowerCase()
  all('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===category))
  all('[data-group]').forEach(a=>a.hidden=(category!=='-1'&&a.dataset.group!==category)||!a.textContent.toLowerCase().includes(q))
  one('#empty').hidden=!!one('[data-group]:not([hidden])')
 }
 search.oninput=filter
 all('[data-cat]').forEach(b=>b.onclick=()=>{category=b.dataset.cat;filter()})
}
const dock=all('.dock a'),sections=all('main section[id],footer [id]')
function scrollState(){
 one('.up').classList.toggle('show',scrollY>450)
 let id=hero?'home':'categories'
 for(const s of sections)if(s.getBoundingClientRect().top<160)id=s.id
 dock.forEach((a,i)=>a.classList.toggle('current',i===0?id==='home':a.hash?a.hash==='#'+id:a.pathname===location.pathname))
}
addEventListener('scroll',scrollState,{passive:true})
scrollState()

requestAnimationFrame(()=>requestAnimationFrame(()=>{
 document.documentElement.classList.add('motion-ready')
}))
// Animate once on entry. Content stays visible without JavaScript or observer support.
if(!reducedMotion.matches && 'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   observer.unobserve(entry.target)
   if(!reducedMotion.matches)entry.target.classList.add('arrived')
  }
 })
 for(const block of all('main > section:not(.hero),main > article,main > .pair')){
  if(block.getBoundingClientRect().top>=innerHeight)observer.observe(block)
 }
}
