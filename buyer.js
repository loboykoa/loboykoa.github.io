'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const navButton=$('openNav'),nav=$('mobileLinks');
 if (navButton && nav) {
   navButton.hidden=false;
   const toggle=on=>{nav.hidden=!on;navButton.setAttribute('aria-expanded',String(on));};
   navButton.addEventListener('click',()=>toggle(nav.hidden));
   document.addEventListener('click',e=>{if(!navButton.contains(e.target))toggle(false)});
   document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!navButton.contains(e.target))toggle(false)});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){toggle(false);navButton.focus()}});
 }
 const activeSite = location.hostname==='loboykoa.github.io';
 const signal = key => {
   if(activeSite && typeof window.ym==='function')window.ym(113824831,'reachGoal',key);
 };
 // Только названия действий. Не передаём значения формы, ссылку или содержимое буфера.
 document.addEventListener('click',e=>{
   const link=e.target.closest('a');
   if(!link)return;
   if(link.hostname==='t.me'&&link.id!=='discuss'){
     if(link.pathname==='/kitai_po_vzroslomu')signal('ved_channel');
     if(link.pathname==='/loboyko_china')signal('ved_chat');
   }
   if(link.id==='transfer')signal('ved_from_calc');
   else if(link.hash==='#request')signal('ved_to_request');
 });
 const task=$('task');
 if(!task)return;
 const choices=document.querySelector('.sourcingChoices');
 const buttons=Array.from(choices.querySelectorAll('button'));
 choices.hidden=false;
 const switchTo=btn=>{
   buttons.forEach(b=>{
     const target=$(b.getAttribute('aria-controls'));
     b.setAttribute('aria-pressed',String(b===btn));
     target.hidden=b!==btn;
   });
 };
 buttons.forEach(b=>b.addEventListener('click',()=>switchTo(b)));
 switchTo(buttons[0]);
 const prompts={"search":["Если фабрики ещё нет, опишите товар, материал и требования к образцу. Ссылка на похожий товар необязательна.","Нужны 500 рюкзаков из плотной ткани с моим логотипом. Подберите фабрику, согласуйте образец и привезите в Казань с документами."],"offer":["Укажите, что уже предложила фабрика и что нужно проверить до аванса. Ссылку можно добавить позже в чате.","Фабрика предложила 600 органайзеров. Проверьте комплектацию и рассчитайте закупку с доставкой до Перми."],"again":["Что повторить по прошлой партии, а что нужно изменить? Уточните дату, к которой товар нужен на складе.","Повторяем заказ 400 сумок с новой упаковкой. Проверьте образец и организуйте поставку в Самару к 20 марта."],"set":["Укажите количество полных наборов и разбивку по размерам. Если цифры фабрики не сходятся, напишите, где возникла разница.","Нужны 60 наборов в Омске. У 12 подушек не совпал размер чехла. Сверьте заказ с фабрикой и организуйте закупку с ввозом."],"pack":["Уточните, что продаёте поштучно или набором и какую упаковку проверить у фабрики.","Нужны 500 наборов полотенец в Туле. Сравните две упаковки на образце и организуйте закупку и ввоз."],"date":["Сколько штук фабрика готова передать в каждую дату? Укажите, когда вся партия нужна на вашем складе.","Нужны 200 рюкзаков в Казани к 30 марта. Фабрика отдаст 120 штук 5 марта и 80 штук 12 марта. Проверьте срок всей поставки и организуйте закупку с ввозом."],"wb":["Напишите, что проверить в упаковке новой партии. Замеры из калькулятора сюда не переносятся.","До запуска партии согласуйте с фабрикой размеры набора в упаковке. Закупите 500 наборов и привезите их на склад в Волгограде с документами."],"guide":["Опишите, как должна быть упакована следующая партия. Уточните, кто собирает наборы и когда сможете принять товар.","Нужны 300 комплектов в Уфе. Проверьте упаковку по образцу до отгрузки и организуйте закупку с ввозом."]};
 const nextText={"set":"В спецификации не сходятся количества? Сверю с фабрикой артикулы и состав каждого набора до закупки.","pack":"Есть два варианта упаковки? Уточню размеры и вес у фабрики и сравню, как они повлияют на всю поставку.","date":"Фабрика готова отгрузить товар по частям? Проверю, когда вся партия сможет попасть на ваш склад."};
 const box=$('taskFactory'), sample=$('topicExample'), initial=box.textContent;
 const query=new URLSearchParams(location.search);
 let entrance=query.get('entry');
 if(!['wb','guide'].includes(entrance))entrance='';
 const contextual=(value)=>{
   const data=Object.prototype.hasOwnProperty.call(prompts,value)?prompts[value]:null;
   const hasDraft=!!task.value.trim();
   box.textContent=data?data[0]:initial;
   sample.textContent=data&&!hasDraft?'Пример. «'+data[1]+'»':'';
   sample.hidden=!sample.textContent;
   $('reqForm').classList.toggle('topicSelected',!sample.hidden);
 };
 const factory=document.querySelector('.factoryNext');
 function updatePrompt(){
   const tab=document.querySelector('.factoryChoices button[aria-selected="true"]');
   const k=tab?tab.id.slice(6):'set';
   factory.querySelector('p').textContent=nextText[k];
   factory.querySelector('a').dataset.topic=k;
 }
 updatePrompt();
 document.querySelector('.factoryChoices').addEventListener('click',updatePrompt);
 document.querySelector('.factoryChoices').addEventListener('keydown',updatePrompt);
 window.addEventListener('hashchange',updatePrompt);
 document.addEventListener('click',e=>{
   const link=e.target.closest('a');
   if(!link||link.hash!=='#request'||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   contextual(link.dataset.topic||'');
 });
 task.addEventListener('input',()=>{
   if(!sample.hidden){sample.hidden=true;sample.textContent='';$('reqForm').classList.remove('topicSelected')}
 });
 if(entrance&&location.hash==='#request'&&!query.has('code')){
   contextual(entrance);
   // При первом открытии из WB покажем форму, пока загружается справочник.
   const direct=performance.getEntriesByType('navigation')[0]?.type==='navigate';
   if(direct&&scrollY===0&&document.activeElement===document.body){
     $('request')?.scrollIntoView({block:'start',behavior:'instant'});
   }
 }
 const timeline=$('how');
 if(timeline && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion:reduce)').matches){
   // При чтении с телефона последний номер может появиться на экране позже первых.
   const marks=timeline.querySelectorAll('.routeArt span');
   let left=marks.length, nextStart=0;
   const watch=new IntersectionObserver(entries=>{
     const now=performance.now();
     for(const row of entries){
       if(!row.isIntersecting||row.intersectionRatio<.85)continue;
       const step=row.target.closest('li');
       if(step.classList.contains('passed'))continue;
       const delay=Math.max(0,nextStart-now);
       nextStart=now+delay+750;
       step.style.setProperty('--delay',delay+'ms');
       timeline.classList.add('traveled');
       step.classList.add('passed');
       watch.unobserve(row.target);
       if(--left===0)watch.disconnect();
     }
   },{threshold:.85});
   marks.forEach(mark=>watch.observe(mark));
 }
})();