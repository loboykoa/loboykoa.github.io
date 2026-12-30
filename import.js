'use strict';
(()=>{
const id=k=>document.getElementById(k);
const live=location.hostname==='loboykoa.github.io';
if(location.protocol==='file:'){
  // При открытии локальной копии браузеру нужен файл внутри каталога.
  for(const link of document.querySelectorAll('a[href]')){
    const url=new URL(link.href);
    if(url.protocol==='file:' && url.pathname.endsWith('/') && !link.getAttribute('href').startsWith('#')){
      url.pathname+='index.html';
      link.href=url.href;
    }
  }
}
function openBuyerQuestion(){
  const panel=location.hash==='#compare'?document.querySelector('#compare details')
    :location.hash==='#cargo-import'?id('cargo-import'):null;
  if(panel)panel.open=true;
}
openBuyerQuestion();
window.addEventListener('hashchange',openBuyerQuestion);
if(live){
  // В открытой ленте t.me/s разделители меток иногда экранируются несколько раз.
  const query=location.search;
  if (/(?:^\?|&)utm_source=telegram(?:&|$)/.test(query)) {
    // Если есть оба варианта метки, оставляем исходное имя и значение.
    const plain=new URLSearchParams(query);
    const fixed=query.replace(/&(?:amp;)+(utm_(?:medium|campaign|content|term))=([^&]*)/g,
      (_,key,value)=>plain.has(key)?'':'&'+key+'='+value);
    if (fixed!==query) {
      try { history.replaceState(history.state,'',fixed+location.hash); }
      catch { /* Запрет на изменение адреса не мешает работе справочника. */ }
    }
  }
  // Сохраняется счётчик действующего сайта. Содержимое полей расчёта и заявки исключено из записи.
  window.METRIKA_ID=113824831;
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};
  window.ym.l=Date.now();
  const tag=document.createElement('script');tag.src='https://mc.yandex.ru/metrika/tag.js?id=113824831';tag.async=true;
  document.head.append(tag);
  window.ym(113824831,'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:'dataLayer',accurateTrackBounce:true,trackLinks:true});
}
const event=k=>{if(live&&typeof window.ym==='function')window.ym(113824831,'reachGoal',k)};
// Переход из карточки прямо к ответу. Не прокручиваем заново при восстановлении страницы.
function boxAnchor(){
 const box=location.hash==='#box-check'?id('box-check'):null;
 if(!box){document.documentElement.style.removeProperty('scroll-behavior');return}
 document.documentElement.style.scrollBehavior='auto';
 const details=box.closest('details');
 if(details)details.open=true;
}
boxAnchor();
window.addEventListener('hashchange',boxAnchor);
// В заявке — лишь добровольная отметка выпуска. Не переносим текст адреса, UTM, поля и идентификаторы людей.
function publicationHint(){
 const p=new URLSearchParams(location.search.replace(/&(?:amp;)+(?=utm_)/g,'&'));
 const one=k=>p.getAll(k).length===1?p.get(k):'';
 const old=one('via');
 const valid=v=>v==='wbmp189'||v==='wbmp189d'||/^p20\d{2}(0[1-9]|1[012])(0[1-9]|[12]\d|3[01])_\d\d[dw]$/.test(v);
 if(p.has('via'))return valid(old)?old:'';
 const kind=one('utm_content');
 if(one('utm_campaign')!=='ved'||!['referral','social'].includes(one('utm_medium'))||
    !one('utm_source')||!['duty','dimensions'].includes(kind))return '';
 const key=one('utm_term');
 if(!p.has('utm_term')&&one('utm_source')==='wildberries_chat_mp'&&one('utm_medium')==='referral')
   return kind==='duty'?'wbmp189d':'wbmp189';
 return valid(key+(kind==='duty'?'d':'w'))?key+(kind==='duty'?'d':'w'):'';
}
const issue=publicationHint();
if(issue && location.pathname.startsWith('/tnved/')){
 // Сохраняем выбранный вход и при уточнении товара в справочнике.
 const promote=el=>{
   if(!el||!el.matches('a[href]'))return;
   const u=new URL(el.href,location.href);
   if(u.origin!==location.origin||u.searchParams.has('via'))return;
   const order=u.pathname==='/'&&u.hash==='#request';
   const guide=!u.search&&!u.hash&&[
     '/tnved/','/tnved/4819100000/','/tnved/3923100000/','/tnved/8507600000/'
   ].includes(u.pathname);
   if(!order&&!guide)return;
   u.searchParams.set('via',issue);
   el.href=u.href;
 };
 document.querySelectorAll('a[href]').forEach(promote);
 new MutationObserver(events=>{
   for(const e of events){
     if(e.type==='attributes'){promote(e.target);continue;}
     for(const node of e.addedNodes){
       if(node.nodeType!==1)continue;
       promote(node);node.querySelectorAll('a[href]').forEach(promote);
     }
   }
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
}
const form=id('reqForm'),msg=id('task');
if(!form)return;
const status=id('reqErr'),copyBtn=id('copyBtn');
const initialLabel=copyBtn.textContent;
// Помним только факт копирования. Не читаем буфер и не храним старую заявку.
let hasCopy=false;
const sourceOpt=document.createElement('input');
sourceOpt.type='checkbox';
sourceOpt.id='mentionSource';
sourceOpt.autocomplete='off';
if(issue){
 const row=document.createElement('label'),caption=document.createElement('span');
 row.className='choice';
 caption.textContent='Добавить в копию строку «Код публикации '+issue+'». Это поможет понять, где вы нас нашли.';
 row.append(sourceOpt,caption);
 const consent=id('consent');
 if(consent && consent.closest('label'))consent.closest('label').before(row);
 sourceOpt.addEventListener('change',markEdited);
}
const optionalSource=()=>issue && sourceOpt.checked?'\nКод публикации '+issue:'';

function markEdited(){
 if(!hasCopy){status.textContent='';return}
 copyBtn.textContent='1. Скопировать заново';
 status.textContent='Вы изменили заявку. Скопируйте её заново и замените прежний текст в Telegram.';
}
// Только после ручной правки. Текст не сохраняем и не передаём.
function warnDraft(e){
 e.preventDefault();
 e.returnValue=true;
}
function guardDraft(on){
 if(on)window.addEventListener('beforeunload',warnDraft);
 else window.removeEventListener('beforeunload',warnDraft);
}
if(msg.value.trim())guardDraft(true);
msg.addEventListener('input',()=>{
 guardDraft(!!msg.value.trim());
 markEdited();
});
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const description=msg.value.trim();
 if(!description){msg.focus();status.textContent='Укажите товар и опишите задачу.';return}
 const sourceSuffix=optionalSource();
 copyBtn.disabled=true;
 try{
   await navigator.clipboard.writeText('Александр, здравствуйте!\n'+description+sourceSuffix);
   hasCopy=true;
   if(msg.value.trim()!==description||sourceSuffix!==optionalSource()){markEdited();return}
   guardDraft(false);
   copyBtn.textContent=initialLabel;
   status.textContent='Текст скопирован. Откройте Telegram и вставьте его в чат с @loboyko_china.';
 }catch{
   msg.after(status);
   status.textContent=hasCopy
    ?'В буфере может остаться прежний текст. Скопируйте выделенное вручную и сверьте количество перед отправкой.'
    :'Скопируйте выделенный текст вручную и вставьте его в чат с @loboyko_china.';
   if(issue && sourceOpt.checked){
     status.textContent+=' Выделен только ваш текст. Если хотите, после вставки добавьте отдельной строкой «Код публикации '+issue+'».';
   }
   msg.focus();msg.select();
   requestAnimationFrame(()=>{
    if(document.activeElement!==msg)return;
    const rect=status.getBoundingClientRect(),view=window.visualViewport;
    const top=view?.offsetTop||0;
    if(rect.top<top||rect.bottom>top+(view?.height||innerHeight))status.scrollIntoView({block:'nearest'});
   });
 }finally{copyBtn.disabled=false}
});
// Событие фиксирует нажатие на ссылку, получение сообщения проверяется в переписке.
id('discuss').addEventListener('click',()=>event('request'));
const phoneLink=id('phoneLink'),box=id('yaForm');
function embed(){
 if(!box.hidden)return;
 box.hidden=false;
 const script=document.createElement('script');script.src='https://forms.yandex.ru/_static/embed.js';
 const frame=document.createElement('iframe');frame.title='Заявка с телефоном';
 frame.src='https://forms.yandex.ru/u/6ae08751c45c072e670f462d?iframe=1';frame.name='ya-form-6ae08751c45c072e670f462d';
 phoneLink.textContent='Открыть форму в новой вкладке ↗';
 box.append(script,frame);
}
document.querySelectorAll('.nophone-link').forEach(a=>a.addEventListener('click',e=>{
 event('phone_form');
 if(a===phoneLink&&box.hidden){e.preventDefault();embed();location.hash='phone';id('phone').scrollIntoView({block:'start'})}
 else if(a!==phoneLink)embed();
}));
if(location.hash==='#phone')embed();
})();
