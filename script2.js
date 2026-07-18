const nav=document.querySelector('.topbar nav');
document.querySelector('.burger').onclick=()=>nav.classList.toggle('open');
nav.querySelectorAll('a').forEach(a=>a.onclick=()=>nav.classList.remove('open'));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const gallery=document.querySelector('.gallery-strip');
document.querySelectorAll('[data-gallery]').forEach(button=>button.onclick=()=>{const distance=Math.min(680,innerWidth*.78);gallery.scrollBy({left:button.dataset.gallery==='next'?distance:-distance,behavior:'smooth'})});
const calendarDays=document.querySelector('#calendarDays');
const monthTitle=document.querySelector('#monthTitle');
const dateInput=document.querySelector('#bookingDate');
const timeInput=document.querySelector('#bookingTime');
const timeSlots=document.querySelector('#timeSlots');
const bookingStatus=document.querySelector('#bookingStatus');
const monthNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
let viewMonth=new Date();viewMonth.setDate(1);viewMonth.setHours(12,0,0,0);
let availability={busy:{},slots:['10:00','12:00','14:00','16:00','18:00']};
const localDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
async function readApiResponse(response){
  const text=await response.text();
  let result;
  try{result=text?JSON.parse(text):{}}
  catch{throw new Error(response.ok?'Сервер вернул некорректный ответ':`Ошибка сервера (${response.status})`)}
  if(!response.ok)throw new Error(result.error||`Ошибка сервера (${response.status})`);
  return result;
}
async function loadAvailability(){
  const month=`${viewMonth.getFullYear()}-${String(viewMonth.getMonth()+1).padStart(2,'0')}`;
  try{const response=await fetch(`api/availability.php?month=${month}`);availability=await readApiResponse(response);bookingStatus.textContent=''}
  catch(error){console.error(error);availability={busy:{},slots:['10:00','12:00','14:00','16:00','18:00']};bookingStatus.textContent=location.protocol==='file:'?'Для общей синхронизации откройте сайт через PHP-сервер.':'Календарь временно недоступен'}
  renderCalendar();
}
function renderCalendar(){
  monthTitle.textContent=`${monthNames[viewMonth.getMonth()]} ${viewMonth.getFullYear()}`;
  calendarDays.innerHTML='';dateInput.value='';timeInput.value='';timeSlots.innerHTML='<p>Сначала выберите дату</p>';
  const firstDay=(viewMonth.getDay()+6)%7;
  const count=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+1,0).getDate();
  const now=new Date();
  const today=new Date(now);today.setHours(0,0,0,0);
  for(let i=0;i<firstDay;i++)calendarDays.insertAdjacentHTML('beforeend','<span></span>');
  for(let day=1;day<=count;day++){
    const date=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),day,12);
    const key=localDate(date),busy=availability.busy[key]||[],past=date<today;
    const full=availability.slots.every(time=>busy.includes(time)||new Date(`${key}T${time}:00`)<=now);
    const button=document.createElement('button');button.type='button';button.textContent=day;button.disabled=past||full;button.className=full?'full':'';
    button.setAttribute('aria-label',full?`${day}, занято`:`Выбрать ${day}`);
    button.onclick=()=>selectDate(key,button);
    calendarDays.append(button);
  }
}
function selectDate(key,button){
  calendarDays.querySelectorAll('button').forEach(b=>b.classList.remove('selected'));button.classList.add('selected');dateInput.value=key;timeInput.value='';
  const busy=availability.busy[key]||[];timeSlots.innerHTML='';
  availability.slots.forEach(time=>{const b=document.createElement('button');b.type='button';b.textContent=time;b.disabled=busy.includes(time)||new Date(`${key}T${time}:00`)<=new Date();if(b.disabled)b.title='Время недоступно';b.onclick=()=>{timeSlots.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');timeInput.value=time};timeSlots.append(b)});
}
document.querySelector('#monthPrev').onclick=()=>{const now=new Date();now.setDate(1);now.setHours(0,0,0,0);viewMonth.setMonth(viewMonth.getMonth()-1);if(viewMonth<now)viewMonth=now;loadAvailability()};
document.querySelector('#monthNext').onclick=()=>{viewMonth.setMonth(viewMonth.getMonth()+1);loadAvailability()};
document.querySelector('#form2').onsubmit=async e=>{
  e.preventDefault();if(!dateInput.value||!timeInput.value){bookingStatus.textContent='Выберите свободную дату и время';return}
  const submit=e.target.querySelector('[type=submit]');submit.disabled=true;bookingStatus.textContent='Отправляем заявку…';
  const payload=Object.fromEntries(new FormData(e.target));
  try{const response=await fetch('api/book.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});await readApiResponse(response);document.querySelector('.notice').classList.add('show');e.target.reset();await loadAvailability();bookingStatus.textContent='Заявка принята! Мы свяжемся с вами.';setTimeout(()=>document.querySelector('.notice').classList.remove('show'),3500)}
  catch(error){bookingStatus.textContent=error.message||'Не удалось отправить заявку'}finally{submit.disabled=false}
};
loadAvailability();
