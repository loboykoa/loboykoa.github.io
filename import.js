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
    const fixed=query.replace(/&(?:amp;)+(?=utm_(?:medium|campaign|content|term)=)/g,'&');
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
const form=id('reqForm'),msg=id('task');
if(!form)return;
const status=id('reqErr'),copyBtn=id('copyBtn');
const initialLabel=copyBtn.textContent;
// Помним только факт копирования. Не читаем буфер и не храним старую заявку.
let hasCopy=false;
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
 copyBtn.disabled=true;
 try{
   await navigator.clipboard.writeText('Александр, здравствуйте!\n'+description);
   hasCopy=true;
   if(msg.value.trim()!==description){markEdited();return}
   guardDraft(false);
   copyBtn.textContent=initialLabel;
   status.textContent='Текст скопирован. Откройте Telegram и вставьте его в чат с @loboyko_china.';
 }catch{
   msg.after(status);
   status.textContent=hasCopy
    ?'В буфере может остаться прежний текст. Скопируйте выделенное вручную и сверьте количество перед отправкой.'
    :'Скопируйте выделенный текст вручную и вставьте его в чат с @loboyko_china.';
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
