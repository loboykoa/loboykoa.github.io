'use strict';
(()=>{
const id=k=>document.getElementById(k);
const live=location.hostname==='loboykoa.github.io';
if(live){
  // В открытой ленте t.me/s разделители меток иногда экранируются дважды.
  const query=location.search;
  if (/(?:^\?|&)utm_source=telegram(?:&|$)/.test(query)) {
    const fixed=query.replace(/&amp;(?=utm_(?:medium|campaign|content|term)=)/g,'&');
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
const form=id('reqForm'),msg=id('task');
if(!form)return;
const contactText=()=>{
 const lines=['Александр, хочу обсудить закупку из Китая под ключ.',msg.value.trim()];
 if(id('customer').value.trim())lines.push('Имя — '+id('customer').value.trim());
 if(id('contact').value.trim())lines.push('Связаться со мной — '+id('contact').value.trim());
 return lines.join('\n');
};
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 if(!msg.value.trim()){msg.focus();id('reqErr').textContent='Укажите товар и объём партии.';return}
 const url='https://t.me/loboyko_china?text='+encodeURIComponent(contactText());
 window.open(url,'_blank','noopener,noreferrer');
 event('request');
 id('reqErr').textContent='Для отправки подтвердите сообщение в Telegram. Если чат не открылся, скопируйте текст и напишите @loboyko_china.';
});
id('copyBtn').addEventListener('click',async()=>{
 if(!msg.value.trim()){msg.focus();id('reqErr').textContent='Напишите, какой товар нужен.';return}
 const text=contactText();
 try{await navigator.clipboard.writeText(text);id('reqErr').textContent='Текст скопирован. Вставьте его в чат с @loboyko_china.'}
 catch{msg.focus();msg.select();id('reqErr').textContent='Скопируйте выделенное описание и отправьте его в чат с @loboyko_china.'}
});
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
