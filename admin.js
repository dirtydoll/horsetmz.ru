const KEY='horseRidesContentV1';
const defaults={
  siteTitle:'Конные прогулки в Старых Туймазах',
  location:'Старые Туймазы · Башкортостан',
  heroTitle:'Почувствуйте<br>Башкортостан <em>верхом</em>',
  heroLead:'Неспешные конные прогулки среди полей и холмов. Спокойные лошади и инструктор рядом на всём маршруте.',
  footerLocation:'Старые Туймазы<br>Республика Башкортостан',
  phone:'',
  heroImage:'assets/hero.png',
  services:[
    {title:'Прокат по поводу',description:'Небольшое знакомство с лошадью на территории.',price:'350 ₽',unit:'за круг',image:''},
    {title:'Конная прогулка',description:'Неспешный маршрут шагом в сопровождении инструктора.',price:'1 200 ₽',unit:'1 час',image:''},
    {title:'Лошадь для фотосессии',description:'Аренда спокойной лошади для вашей съёмки.',price:'1 200 ₽',unit:'1 час',image:''},
    {title:'Услуги фотографа',description:'Профессиональные фотографии в природных локациях.',price:'2 500 ₽',unit:'1 час · лошадь отдельно',image:''},
  ],
};

let data;
try{data={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}
catch{data=JSON.parse(JSON.stringify(defaults))}

const form=document.querySelector('#editor');
const services=document.querySelector('#servicesEditor');
const uploads=document.querySelector('#serviceUploads');
const status=document.querySelector('#status');
const esc=(value='')=>String(value??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');

['siteTitle','location','heroTitle','heroLead','footerLocation','phone'].forEach(key=>form.elements[key].value=data[key]||'');

function renderEditor(){
  services.innerHTML=data.services.map((service,index)=>`
    <div class="service-editor" data-i="${index}">
      <span>0${index+1}</span>
      <label>Название<input data-field="title" value="${esc(service.title)}"></label>
      <label>Цена<input data-field="price" value="${esc(service.price)}"></label>
      <label>Единица<input data-field="unit" value="${esc(service.unit)}"></label>
      <label class="desc">Описание<textarea data-field="description">${esc(service.description)}</textarea></label>
    </div>`).join('');
  uploads.innerHTML=data.services.map((service,index)=>`
    <label class="upload">
      <b>Карточка 0${index+1}</b>
      <img src="${service.image||'assets/hero.png'}" alt="Превью">
      <input type="file" accept="image/*" data-image="service" data-i="${index}">
      <span>Выбрать фотографию</span>
    </label>`).join('');
  document.querySelector('#heroPreview').src=data.heroImage||'assets/hero.png';
}
renderEditor();

const bookingList=document.querySelector('#bookingList');
const bookingMessage=document.querySelector('#bookingMessage');
const bookingFilter=document.querySelector('#bookingFilter');
const bookingLabels={pending:'Ожидает',confirmed:'Подтверждена',cancelled:'Отменена'};
let bookings=[];

async function readJsonResponse(response){
  const text=await response.text();
  let result;
  try{result=text?JSON.parse(text):{}}
  catch{throw new Error(response.status===401?'Нужно заново войти в админку':`Сервер вернул некорректный ответ (${response.status})`)}
  if(!response.ok)throw new Error(result.error||`Ошибка сервера (${response.status})`);
  return result;
}

async function bookingRequest(options={}){
  const headers=options.body?{'Content-Type':'application/json',...options.headers}:options.headers;
  const response=await fetch('api/admin.php',{credentials:'same-origin',...options,headers});
  return readJsonResponse(response);
}

function formatBookingDate(value){
  const date=new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())?value:date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
}

function renderBookings(){
  const filter=bookingFilter.value;
  const visible=bookings.filter(item=>filter==='all'||(filter==='active'&&item.status!=='cancelled')||item.status===filter);
  document.querySelector('#pendingCount').textContent=bookings.filter(item=>item.status==='pending').length;
  document.querySelector('#confirmedCount').textContent=bookings.filter(item=>item.status==='confirmed').length;
  document.querySelector('#totalCount').textContent=bookings.length;

  if(!visible.length){
    bookingList.innerHTML='<div class="booking-empty">Заявок в этой категории пока нет.</div>';
    return;
  }

  bookingList.innerHTML=visible.map(item=>{
    const actions=item.status==='pending'
      ? `<button type="button" data-booking-id="${item.id}" data-status="confirmed">Подтвердить</button><button type="button" class="cancel" data-booking-id="${item.id}" data-status="cancelled">Отменить</button>`
      : item.status==='confirmed'
        ? `<button type="button" class="secondary" data-booking-id="${item.id}" data-status="pending">Вернуть в ожидание</button><button type="button" class="cancel" data-booking-id="${item.id}" data-status="cancelled">Отменить</button>`
        : `<button type="button" data-booking-id="${item.id}" data-status="pending">Восстановить</button>`;
    return `<article class="booking-item ${esc(item.status)}">
      <div class="booking-date"><b>${esc(formatBookingDate(item.booking_date))}</b><span>${esc(item.start_time)}</span></div>
      <div><span class="booking-badge">${esc(bookingLabels[item.status]||item.status)}</span></div>
      <div class="booking-customer"><b>${esc(item.customer_name)}</b><a href="tel:${esc(item.phone)}">${esc(item.phone)}</a></div>
      <div class="booking-service">${esc(item.service)}</div>
      <div class="booking-actions">${actions}</div>
    </article>`;
  }).join('');
}

async function loadBookings(){
  bookingMessage.textContent='Загружаем заявки…';
  document.querySelector('#refreshBookings').disabled=true;
  try{
    const result=await bookingRequest();
    bookings=Array.isArray(result.bookings)?result.bookings:[];
    renderBookings();
    bookingMessage.textContent=`Обновлено: ${new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}`;
  }catch(error){
    bookingMessage.textContent=error.message||'Не удалось загрузить заявки';
  }finally{
    document.querySelector('#refreshBookings').disabled=false;
  }
}

function activateTab(name,updateHash=true){
  const tab=document.querySelector(`.tab[data-tab="${name}"]`);
  const panel=document.querySelector(`[data-panel="${name}"]`);
  if(!tab||!panel)return;
  document.querySelectorAll('.tab,.panel').forEach(element=>element.classList.remove('active'));
  tab.classList.add('active');
  panel.classList.add('active');
  document.body.classList.toggle('bookings-active',name==='bookings');
  if(updateHash)history.replaceState(null,'',`#${name}`);
  if(name==='bookings')loadBookings();
}

document.querySelectorAll('.tab').forEach(button=>button.onclick=()=>activateTab(button.dataset.tab));
document.querySelector('#refreshBookings').onclick=loadBookings;
bookingFilter.onchange=renderBookings;
bookingList.onclick=async event=>{
  const button=event.target.closest('[data-booking-id]');
  if(!button)return;
  if(button.dataset.status==='cancelled'&&!confirm('Отменить эту заявку и освободить время?'))return;
  button.disabled=true;
  bookingMessage.textContent='Сохраняем статус…';
  try{
    await bookingRequest({method:'POST',body:JSON.stringify({id:Number(button.dataset.bookingId),status:button.dataset.status})});
    await loadBookings();
  }catch(error){
    bookingMessage.textContent=error.message||'Не удалось изменить статус';
    button.disabled=false;
  }
};

form.addEventListener('input',event=>{
  if(event.target.closest('[data-panel="bookings"]'))return;
  status.textContent='Есть несохранённые изменения';
});

document.addEventListener('change',event=>{
  if(!event.target.matches('input[type=file]')||!event.target.files[0])return;
  const file=event.target.files[0];
  if(file.size>1800000){
    alert('Файл слишком большой. Используйте изображение до 1,8 МБ.');
    event.target.value='';
    return;
  }
  const reader=new FileReader();
  reader.onload=()=>{
    if(event.target.dataset.image==='hero'){
      data.heroImage=reader.result;
      document.querySelector('#heroPreview').src=reader.result;
    }else{
      data.services[Number(event.target.dataset.i)].image=reader.result;
      event.target.closest('.upload').querySelector('img').src=reader.result;
    }
    status.textContent='Есть несохранённые изменения';
  };
  reader.readAsDataURL(file);
});

form.onsubmit=event=>{
  event.preventDefault();
  ['siteTitle','location','heroTitle','heroLead','footerLocation','phone'].forEach(key=>data[key]=form.elements[key].value);
  document.querySelectorAll('.service-editor').forEach(row=>row.querySelectorAll('[data-field]').forEach(element=>data.services[Number(row.dataset.i)][element.dataset.field]=element.value));
  try{
    localStorage.setItem(KEY,JSON.stringify(data));
    status.textContent='Сохранено';
    setTimeout(()=>status.textContent='Изменений нет',1800);
  }catch{
    alert('Не удалось сохранить: фотографии занимают слишком много места. Уменьшите их размер.');
  }
};

document.querySelector('#reset').onclick=()=>{
  if(confirm('Вернуть исходные тексты, цены и фотографии?')){
    localStorage.removeItem(KEY);
    location.reload();
  }
};

const requestedTab=location.hash.slice(1);
activateTab(document.querySelector(`[data-tab="${requestedTab}"]`)?requestedTab:'bookings',false);
