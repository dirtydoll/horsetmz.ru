const STORAGE_KEY = 'horseRidesContentV1';
const defaults = {location:'Старые Туймазы · Башкортостан',heroTitle:'Почувствуйте<br>Башкортостан <em>верхом</em>',heroLead:'Неспешные конные прогулки среди полей и холмов. Спокойные лошади и инструктор рядом на всём маршруте.',footerLocation:'Старые Туймазы<br>Республика Башкортостан',phone:'Укажите телефон<br>в админ-панели',heroImage:'assets/hero.png',services:[{title:'Прокат по поводу',description:'Небольшое знакомство с лошадью на территории.',price:'350 ₽',unit:'за круг',image:''},{title:'Конная прогулка',description:'Неспешный маршрут шагом в сопровождении инструктора.',price:'1 200 ₽',unit:'1 час',image:''},{title:'Лошадь для фотосессии',description:'Аренда спокойной лошади для вашей съёмки.',price:'1 200 ₽',unit:'1 час',image:''},{title:'Услуги фотографа',description:'Профессиональные фотографии в природных локациях.',price:'2 500 ₽',unit:'1 час · лошадь отдельно',image:''}]};
function loadContent(){try{return {...defaults,...JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')}}catch{return defaults}}
function applyContent(){const data=loadContent();document.querySelectorAll('[data-content]').forEach(el=>{if(data[el.dataset.content]!=null)el.innerHTML=data[el.dataset.content]});document.querySelector('.hero-bg').style.backgroundImage=`linear-gradient(90deg,#071610e8 0%,#0d1c16b3 34%,transparent 66%),linear-gradient(0deg,#10251e 0%,transparent 27%),url("${data.heroImage||defaults.heroImage}")`;document.querySelectorAll('[data-service]').forEach(card=>{const s=data.services?.[+card.dataset.service];if(!s)return;card.querySelector('h3').textContent=s.title;card.querySelector('.service-copy>p').textContent=s.description;card.querySelector('b').textContent=s.price;card.querySelector('small').textContent=s.unit;if(s.image)card.querySelector('.service-image').style.backgroundImage=`url("${s.image}")`});document.title=data.siteTitle||'Конные прогулки в Старых Туймазах'}
applyContent();
const menu = document.querySelector('.menu');
const nav = document.querySelector('.nav-links');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  menu.classList.toggle('open');
  nav.classList.toggle('mobile');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('mobile')));

const form = document.querySelector('#bookingForm');
const toast = document.querySelector('.toast');
form.addEventListener('submit', event => {
  event.preventDefault();
  toast.classList.add('show');
  form.reset();
  setTimeout(() => toast.classList.remove('show'), 4200);
});

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) entry.target.classList.add('visible');
}), {threshold: .12});
document.querySelectorAll('.service-card, .story-copy, .steps-row > div').forEach(el => {
  el.style.opacity = '0'; el.style.transform = 'translateY(18px)'; el.style.transition = 'opacity .6s ease, transform .6s ease'; observer.observe(el);
});
document.head.insertAdjacentHTML('beforeend','<style>.visible{opacity:1!important;transform:none!important}</style>');
