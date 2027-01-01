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
 const offerButton=buttons.find(b=>b.getAttribute('aria-controls')==='haveQuote');
 const onOffer=()=>location.hash==='#haveQuote';
 switchTo((onOffer()&&offerButton)||buttons[0]);
 buttons.forEach(b=>b.addEventListener('click',()=>{
   switchTo(b);
   if(onOffer()&&b!==offerButton){
     try{history.replaceState(history.state,'','#services')}catch{}
   }
 }));
 // Сначала показываем цель ссылки. За прокрутку и возврат отвечает браузер.
 if(offerButton){
   const offerLink=document.querySelector('#cargo-import a[href="#haveQuote"]');
   offerLink?.addEventListener('click',e=>{
     if(!e.defaultPrevented&&!e.button&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)switchTo(offerButton);
   });
   window.addEventListener('hashchange',e=>{
     if(onOffer())switchTo(offerButton);
     // При возврате к вопросу курсор не должен оставаться в карточке выше экрана.
     if(location.hash==='#cargo-import'&&new URL(e.oldURL).hash==='#haveQuote'&&
        document.activeElement===$('haveQuote'))offerLink?.focus({preventScroll:true});
   });
 }
 const prompts={"equipment":["Что должна выпускать линия и сколько единиц в час? Укажите город установки и что нужно проверить в комплекте.","Нужна одна упаковочная линия для коробок в Туле. Сравните комплектации с подающим конвейером, организуйте закупку и ввоз с документами."],"search":["Если фабрики ещё нет, опишите товар, материал и требования к образцу. Ссылка на похожий товар необязательна.","Нужны 500 рюкзаков из плотной ткани с моим логотипом. Подберите фабрику, согласуйте образец и привезите в Казань с документами."],"offer":["Что предложила фабрика? Если уже платили, уточните, за что. Ссылку можно добавить позже в чате.","Оплатили образец рюкзака. После замены молнии покажите его нам. Когда утвердим, закупите 300 чёрных и 200 синих рюкзаков и привезите в Волгоград с документами."],"again":["Что повторить по прошлой партии, а что нужно изменить? Уточните дату, к которой товар нужен на складе.","Повторяем заказ 400 сумок с новой упаковкой. Проверьте образец и организуйте поставку в Самару к 20 марта."],"set":["Укажите количество полных наборов и разбивку по размерам. Если цифры фабрики не сходятся, напишите, где возникла разница.","Нужны 60 наборов в Омске. У 12 подушек не совпал размер чехла. Сверьте заказ с фабрикой и организуйте закупку с ввозом."],"pack":["Уточните, что продаёте поштучно или набором и какую упаковку проверить у фабрики.","Нужны 500 наборов полотенец в Туле. Сравните две упаковки на образце и организуйте закупку и ввоз."],"date":["Сколько штук фабрика готова передать в каждую дату? Укажите, когда вся партия нужна на вашем складе.","Нужны 200 рюкзаков в Казани к 30 марта. Фабрика отдаст 120 штук 5 марта и 80 штук 12 марта. Проверьте срок всей поставки и организуйте закупку с ввозом."],"wb":["Напишите, что проверить в упаковке новой партии. Замеры из калькулятора сюда не переносятся.","До запуска партии согласуйте с фабрикой размеры набора в упаковке. Закупите 500 наборов и привезите их на склад в Волгограде с документами."],"guide":["Опишите, как должна быть упакована следующая партия. Уточните, кто собирает наборы и когда сможете принять товар.","Нужны 300 комплектов в Уфе. Проверьте упаковку по образцу до отгрузки и организуйте закупку с ввозом."]};
 const nextText={"set":"В спецификации не сходятся количества? Сверю с фабрикой артикулы и состав каждого набора до закупки.","pack":"Есть два варианта упаковки? Уточню размеры и вес у фабрики и сравню, как они повлияют на всю поставку.","date":"Фабрика готова отгрузить товар по частям? Проверю, когда вся партия сможет попасть на ваш склад."};
 const box=$('taskFactory'), sample=$('topicExample'), initial=box.textContent;
 const query=new URLSearchParams(location.search);
 let entrance=query.get('entry');
 if(!['wb','guide'].includes(entrance))entrance='';
 const basics=$('taskBasics'), ordinary=basics.textContent;
 const tips=document.createElement('div');
 tips.id='kindP';
 tips.hidden=true;
 tips.setAttribute('role','group');
 tips.setAttribute('aria-label','Подсказка для закупки');
 let partTip=query.get('scenario')==='equipment'&&query.get('part')==='1'&&!entrance&&!query.has('code'), activeTip='';
 const tipNav=window.navigation, tipSteps=new Map();
 function noteTip(){
   const key=tipNav?.currentEntry?.key;
   if(key&&location.hash==='#request')tipSteps.set(key,[activeTip,partTip]);
 }
 const picks=['Линия','Комплектующая'].map((label,i)=>{
   const button=document.createElement('button');
   button.type='button';
   button.textContent=label;
   button.addEventListener('click',()=>{
     partTip=i===1;
     contextual('equipment');
     noteTip();
   });
   tips.append(button);
   return button;
 });
 box.before(tips);
 const showPackingHelp=(()=>{
   const area=$('taskBasics'),normal=area.textContent;
   const question='Что купить и куда привезти? Сколько штук или наборов?';
   const tipsBySource={
     wb:['Замеры не переносятся. Как упаковать товар?','Нужны 200 наборов по три салфетки в Калуге. Согласуйте с фабрикой общую упаковку набора, закупите и ввезите партию с документами.'],
     guide:['Кто упакует товар и что проверить до отгрузки?','Для Калуги нужны 600 салфеток в отдельных пакетах. Соберём 200 наборов сами. Проверьте упаковку до отгрузки, организуйте закупку и ввоз с документами.']
   };
   const extra=document.createElement('details');
   extra.id='wbExample';extra.hidden=true;extra.style.margin='0';
   const title=document.createElement('summary'),note=document.createElement('p'),timingNote=document.createElement('p');
   title.textContent='Пример сообщения';
   title.style.cssText='min-height:44px;padding:7px 0;cursor:pointer;color:#155a59;font-weight:650';
   note.style.marginTop='10px';
   timingNote.textContent='Если есть варианты, уточните количество каждого. Добавьте срок, если он важен.';
   extra.append(title,note,timingNote);
   task.after(extra);
   const expanded=new Set();
   let shown='';
   return value=>{
     const help=value==='wb'||value==='guide'?tipsBySource[value]:null;
     if(shown){
       if(extra.open)expanded.add(shown);
       else expanded.delete(shown);
     }
     shown=help?value:'';
     extra.hidden=!help;
     extra.open=!!help&&expanded.has(shown);
     note.textContent=help?help[1]:'';
     if(!help){
       if(area.textContent===question)area.textContent=normal;
       return;
     }
     area.textContent=question;
     box.textContent=help[0];
     sample.textContent='';
     sample.hidden=true;
     $('reqForm').classList.add('topicSelected');
   };
 })();
 const contextual=(value)=>{
   activeTip=value;
   const equipmentTip=value==='equipment'&&!query.has('code');
   tips.hidden=!equipmentTip;
   basics.textContent=equipmentTip?'Что планируете купить?':ordinary;
   if(equipmentTip)picks.forEach((btn,i)=>{
     const on=(i===1)===partTip;
     btn.setAttribute('aria-pressed',String(on));
   });
   const data=Object.prototype.hasOwnProperty.call(prompts,value)?prompts[value]:null;
   const forPart=equipmentTip&&partTip;
   const hasDraft=!!task.value.trim();
   box.textContent=forPart?'Укажите деталь, количество и город. Если знаете маркировку или модель станка, добавьте её. Чертёж можно обсудить позже.':data?data[0]:initial;
   sample.textContent=data&&!hasDraft&&!task.hasAttribute('data-has-order-items')?'Пример. «'+(forPart?'Нужны 12 роликов для конвейера, маркировка R-17. Сверьте размеры с фабрикой, организуйте закупку и ввоз в Тулу с документами.':data[1])+'»':'';
   sample.hidden=!sample.textContent;
   $('reqForm').classList.toggle('topicSelected',!sample.hidden);
   if(task.hasAttribute('data-order-topic')!==!!data){
     task.toggleAttribute('data-order-topic',!!data);
     task.dispatchEvent(new Event('order-topic-change'));
   }
   showPackingHelp(task.hasAttribute('data-has-order-items')?'':value);
 };
 task.addEventListener('order-items-change',()=>{
   if(activeTip)contextual(activeTip);
 });
 const scenario=query.get('scenario');
 if(location.hash==='#request'&&!query.has('code')&&!entrance&&['equipment','pack','date','offer','search'].includes(scenario)){
   contextual(scenario);
   if(document.referrer.startsWith(location.origin+'/'))signal('ved_request_'+scenario);
 }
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
   if(!tips.hidden&&!task.value.trim()){contextual('equipment');return}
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
 noteTip();
 tipNav?.addEventListener('currententrychange',event=>{
   if(event.navigationType==='push'){
     const liveKeys=new Set(tipNav.entries().map(item=>item.key));
     for(const key of tipSteps.keys())if(!liveKeys.has(key))tipSteps.delete(key);
   }
   if(location.hash!=='#request')return;
   if(event.navigationType!=='traverse'){noteTip();return}
   const savedTip=tipSteps.get(tipNav.currentEntry?.key);
   if(!savedTip)return;
   partTip=savedTip[1];
   contextual(savedTip[0]);
 });
 // До загрузки справочника Chrome может на время вернуть к #request,
 // хотя перед открытием письма покупатель прокрутил страницу к инструментам.
 if(window.navigation&&entrance&&location.hash==='#request'){
   const link=$('home-factory'),historyNav=window.navigation;
   let origin;
   const watch=e=>{
     if(!e.destination.sameDocument||window.BOOK)return;
     if(link&&e.navigationType==='push'&&e.sourceElement===link&&location.hash==='#request'){
       origin={key:historyNav.currentEntry.key,y:scrollY};
     }else if(origin&&e.navigationType==='traverse'&&e.destination.key===origin.key){
       const {key,y}=origin;
       origin=null;
       const restore=()=>{
         window.removeEventListener('scroll',restore);
         window.removeEventListener('hashchange',restore);
         if(!window.BOOK&&historyNav.currentEntry.key===key&&location.hash==='#request'){
           window.scrollTo({top:y,behavior:'instant'});
         }
       };
       window.addEventListener('scroll',restore,{once:true});
       window.addEventListener('hashchange',restore,{once:true});
     }
   };
   historyNav.addEventListener('navigate',watch);
   document.addEventListener('DOMContentLoaded',()=>historyNav.removeEventListener('navigate',watch),{once:true});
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
