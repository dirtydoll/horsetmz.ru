const nav=document.querySelector('.topbar nav');
document.querySelector('.burger').onclick=()=>nav.classList.toggle('open');
nav.querySelectorAll('a').forEach(a=>a.onclick=()=>nav.classList.remove('open'));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const gallery=document.querySelector('.gallery-strip');
document.querySelectorAll('[data-gallery]').forEach(button=>button.onclick=()=>{const distance=Math.min(680,innerWidth*.78);gallery.scrollBy({left:button.dataset.gallery==='next'?distance:-distance,behavior:'smooth'})});
document.querySelector('#form2').onsubmit=e=>{e.preventDefault();document.querySelector('.notice').classList.add('show');e.target.reset();setTimeout(()=>document.querySelector('.notice').classList.remove('show'),3500)};
