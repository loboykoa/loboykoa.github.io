'use strict';
(function startCalculator(keepDraft=false){
const $=s=>document.getElementById(s);
const search=$('q'), list=$('matches'), money=$('price'), qty=$('qty'), form=$('duty');
const book=window.BOOK, root=document.body.dataset.root||'';
const directoryIndex=location.protocol==='file:'?'index.html':'';
const task=$('task'),transfer=$('transfer');
if(!book&&$('bookWait')&&document.currentScript){
 const src=new URL('book.js',document.currentScript.src).href;
 const note=$('bookWait'),message=document.createElement('span');
 const other=task&&new URLSearchParams(location.search).has('code')?document.createElement('p'):null;
 const controls=[...form.querySelectorAll('button:enabled')],retry=[];
 const links=task?[...document.querySelectorAll('a[href="#request"]')]:[];
 const label=transfer.textContent,plain=document.createElement('a');
 const mark=()=>{search.dataset.typed='1'};
 const stop=e=>e.preventDefault();
 let busy=false,manual=!!task?.value;
 const edited=()=>{manual=true};
 const noCode=new URL(root+directoryIndex+'#request',location.href);
 if(task){
  const here=new URL(location.href);
  here.searchParams.delete('code');
  noCode.href=here.href;
  noCode.hash='request';
 }
 function describe(e){
  if(e.currentTarget.target==='_blank'||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  manual=true;
  // Убираем прежний код при явном переходе. Обычная ссылка сохраняет подсказку выбранной задачи.
  if(location.search!==noCode.search){
   try{history.replaceState(history.state,'',noCode.pathname+noCode.search+location.hash)}
   catch{e.preventDefault();$('request').scrollIntoView({block:'start'})}
  }
 }
 function button(target){
  const b=document.createElement('button');
  b.type='button';
  b.className='rowLink';
  b.style.minHeight='44px';
  b.textContent='Повторить загрузку';
  b.addEventListener('click',()=>loadBook(b,target));
  retry.push(b);
  return b;
 }
 function pending(active){
  busy=active;
  for(const b of retry){
   b.setAttribute('aria-disabled',String(active));
   b.textContent=active?'Загружаем…':'Повторить загрузку';
  }
 }
 function loadBook(button,target){
  if(busy)return;
  pending(true);
  const s=document.createElement('script');
  s.src=src;
  s.onload=s.onerror=()=>{
   s.remove();
   if(!window.BOOK){
    message.textContent='Справочник снова не загрузился. Попробуйте позже или опишите закупку без кода.';
    if(other)other.firstChild.textContent='Повторная загрузка не удалась. Опишите партию вручную или попробуйте позже. ';
    pending(false);
    return;
   }
   if(document.activeElement===button)target.focus({preventScroll:true});
   controls.forEach(b=>b.disabled=false);
   form.removeEventListener('submit',stop);
   search.removeEventListener('input',mark);
   task?.removeEventListener('input',edited);
   for(const a of links){a.setAttribute('href','#request');a.removeEventListener('click',describe)}
   transfer.textContent=label;
   other?.remove();
   startCalculator(manual);
  };
  document.head.append(s);
 }
 form.addEventListener('submit',stop);
 controls.forEach(b=>b.disabled=true);
 search.addEventListener('input',mark);
 task?.addEventListener('input',edited);
 transfer.textContent=plain.textContent='Описать закупку без кода';
 plain.className='textLink';
 plain.style.cssText='display:inline-flex;align-items:center;min-height:44px;max-width:100%;';
 plain.href=noCode.href;
 if(task)for(const a of [...links,plain]){a.href=noCode.href;a.addEventListener('click',describe)}
 message.textContent='Справочник не загрузился. Расчёт пока недоступен.';
 note.replaceChildren(message,document.createElement('br'),button(search),' ',plain);
 if(other){
  other.className='contextHelp';
  other.setAttribute('role','status');
  other.append('Справочник не загрузился. Товар по коду не добавлен. Опишите партию вручную или повторите загрузку. ',button(task));
  task.before(other);
 }
 return;
}
$('bookWait')?.remove();
// Встроенная форма получает строки напрямую. Из справочника в адрес уходит только один код.
// После примеров посетитель может продолжить с выбранным товаром или начать без кода.
const purchase=task?null:document.querySelector('section.mini > a.btn[href$="#request"]');
const purchaseLabel=purchase?.textContent;
const purchaseNote=document.createElement('p'),newOrder=document.createElement('p');
if(purchase){
 purchaseNote.id='purchaseNote';
 purchaseNote.style.overflowWrap='anywhere';
 const link=document.createElement('a');
 link.className='textLink';
 link.href=root+directoryIndex+'#request';
 link.textContent='Описать закупку без кода ↗';
 newOrder.append(link);
 purchaseNote.hidden=newOrder.hidden=true;
 purchase.before(purchaseNote);
 purchase.after(newOrder);
}
const transferHint=document.createElement('p');
if(transfer){
 const group=document.createElement('div');
 group.className='transferGroup';
 transferHint.id='transferHint';
 transferHint.className='contextHelp';
 transferHint.hidden=true;
 transfer.before(group);
 group.append(transferHint,transfer);
}
const boxUnits=document.createElement('p');
boxUnits.className='contextHelp';
boxUnits.id='boxUnits';
boxUnits.hidden=true;
boxUnits.textContent='Считайте пустые коробки поштучно. Одна связка из 24 коробок или две по 12 — укажите 24 и таможенную стоимость всех 24 коробок вместе.';
qty.closest('.numberline').after(boxUnits);
const cardLink=$('morecode'),compact=matchMedia('(max-width:800px)');
function positionCardLink(){
 const focused=document.activeElement===cardLink;
 if(compact.matches)list.after(cardLink);
 else $('sources').append(cardLink);
 if(focused)cardLink.focus({preventScroll:true});
}
positionCardLink();
compact.addEventListener('change',positionCardLink);
const modelHelp=document.createElement('p'),modelContact=document.createElement('a');
modelHelp.id='modelHelp';
modelHelp.className='contextHelp';
modelHelp.hidden=true;
modelContact.href=task?'#request':root+directoryIndex+'#request';
modelContact.textContent='Описать закупку без кода';
modelHelp.append('По одной модели код определить нельзя. Попробуйте название и назначение товара без артикула. ',modelContact);
list.before(modelHelp);
const chooseHelp=document.createElement('p');
chooseHelp.id='chooseHelp';
chooseHelp.className='contextHelp';
chooseHelp.hidden=true;
chooseHelp.setAttribute('role','status');
list.before(chooseHelp);
// Если по названию нет вариантов, сообщение и выход к закупке находятся вне списка.
const emptyNote=document.createElement('div'),emptyNext=document.createElement('div');
const noChoiceLink=document.createElement('a');
emptyNote.id='noChoiceStatus';
emptyNote.style.cssText='font-size:15px;line-height:1.35';
emptyNote.setAttribute('role','status');
emptyNote.setAttribute('aria-atomic','true');
emptyNext.hidden=true;
emptyNext.className='contextHelp';
emptyNext.style.marginTop='0';
noChoiceLink.id='noChoiceLink';
noChoiceLink.className='textLink';
noChoiceLink.style.cssText='display:inline-flex;align-items:center;min-height:44px';
noChoiceLink.setAttribute('href',task?'#request':root+directoryIndex+'#request');
noChoiceLink.textContent='Описать закупку без кода';
emptyNext.append(noChoiceLink);
if(!task){
 noChoiceLink.target='_blank';
 noChoiceLink.rel='noopener';
 noChoiceLink.textContent+=' ↗';
 const note=document.createElement('span');
 note.id='noChoiceHint';
 note.textContent='В новой вкладке откроется пустая форма.';
 noChoiceLink.setAttribute('aria-describedby',note.id);
 emptyNext.append(document.createElement('br'),note);
}
list.before(emptyNote,emptyNext);
let noHit='';
function advise(text=''){
 noHit=text;
 // Не повторять одно и то же сообщение при вводе каждой буквы.
 queueMicrotask(()=>{
  if(noHit!==text||emptyNote.textContent===text)return;
  emptyNote.textContent=text;
  emptyNote.style.paddingTop=text?'12px':'';
  emptyNext.hidden=!text;
 });
}
function showModelHelp(show){
 modelHelp.hidden=!show;
 const ids=(search.getAttribute('aria-describedby')||'').split(/\s+/).filter(v=>v&&v!==modelHelp.id);
 if(show)ids.push(modelHelp.id);
 if(ids.length)search.setAttribute('aria-describedby',ids.join(' '));
 else search.removeAttribute('aria-describedby');
}
function syncProductDetails(){
 showModelHelp(false);
 chooseHelp.hidden=true;
 chooseHelp.textContent='';
 const boxes=current?.[0]==='4819100000';
 boxUnits.hidden=!boxes;
 for(const field of [qty,money]){
  if(boxes)field.setAttribute('aria-describedby',boxUnits.id);
  else field.removeAttribute('aria-describedby');
 }
 syncTransfer();
}
// Вход с кодом. Обновляем адрес после reset и fill, когда выбор уже окончательный.
let directoryNotice=null;
const cameWithCode=!!task&&new URLSearchParams(location.search).has('code');
let syncPending=false,localFallback=false;
const requestLinks=task?[...document.querySelectorAll('a[href="#request"]')]:[];
const hint=$('taskHint');
const repeatOrder=task&&new URLSearchParams(location.search).get('utm_content')==='plan_fact';
const basicHint=hint?.textContent;
const originalOrderLabel=transfer?.textContent;
const manualOrderLabel=noChoiceLink.textContent;
const hasOrderItems=()=>lines.length>1&&lines.some(d=>d.code);
function describeOrderLink(){
 if(!task||!transfer)return;
 const multi=lines.length>1, filled=!!task.value.trim();
 let label=originalOrderLabel, manual=manualOrderLabel, text='';
 if(multi){
  label=filled?'Сверить состав заявки ↘':'Обсудить закупку партии ↘';
  if(filled){
   manual='Вернуться к описанию закупки';
   text='В форме уже есть текст. Сверьте количества и допишите недостающие товары вручную.';
  }else if(!hasOrderItems()){
   text='Коды не выбраны. В пустой форме перечислите товары и количество каждого.';
  }else{
   manual='Заполнить форму без переноса списка';
   text=lines.some(d=>!d.code)
    ?'Откройте форму в этой вкладке. Вместо слова «уточнить» впишите название каждого товара без кода.'
    :'Чтобы перенести все товары, откройте заявку в этой вкладке.';
  }
 }else if(current&&cameWithCode){
  text='В новой вкладке откроется только выбранный товар. Количество укажите заново.';
 }
 if(localFallback)text=('В адресе мог остаться прежний код. Сверьтесь с расчётом. '+text).trim();
 if(transfer.textContent!==label)transfer.textContent=label;
 if(noChoiceLink.textContent!==manual)noChoiceLink.textContent=manual;
 if(transferHint.textContent!==text)transferHint.textContent=text;
 transferHint.hidden=!text;
 if(text)transfer.setAttribute('aria-describedby',transferHint.id);
 else transfer.removeAttribute('aria-describedby');
}
function syncTaskHint(){
 describeOrderLink();
 if(!hint)return;
 hint.hidden=!!task.value.trim();
 const ids=(task.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!=='taskHint'&&id!=='taskBasics');
 const intro=hint.hidden?'taskBasics':'taskHint';
 if($(intro))ids.splice(ids[0]==='changedOrder'?1:0,0,intro);
 // В пустом сообщении без выбранного товара общая подсказка нужна ещё до ввода.
 if(!hint.hidden&&!current&&lines.length===1&&!repeatOrder&&$('taskBasics'))ids.splice(ids.indexOf('taskHint'),0,'taskBasics');
 task.setAttribute('aria-describedby',ids.join(' '));
 if(hint.hidden)return;
 // Не подменяем выбранный товар примером из рекламной ссылки.
 if(current||lines.length>1){
  hint.textContent=repeatOrder
   ?'Укажите количество и город. Что повторить по образцу прошлой партии, а что согласовать с фабрикой до оплаты?'
   :'Укажите количество по каждому товару, город и желаемую дату получения. Что проверить на фабрике до отправки?';
 }else if(repeatOrder)hint.textContent='Например, «Закупите 500 рюкзаков в Китае и привезите в Волгоград с документами. Когда я получу товар?» Для повторного заказа уточните, что сохранить и что изменить. Например, «Модель та же, теперь по 4 штуки в коробе».';
 else hint.textContent=basicHint;
}
if(task)task.addEventListener('input',syncTaskHint);

function syncCodeAddress(){
 syncPending=false;
 const single=lines.length===1;
 const code=single&&current?current[0]:'';
 const url=new URL(location.href);
 const values=url.searchParams.getAll('code');
 localFallback=false;
 if((cameWithCode||directoryNotice)&&(values.length!==(code?1:0)||code&&values[0]!==code)){
  if(code)url.searchParams.set('code',code);
  else url.searchParams.delete('code');
  try{history.replaceState(history.state,'',url.href)}
  catch{localFallback=true}
 }
 if(directoryNotice){directoryNotice.hidden=!localFallback;return}
 // Если браузер не дал заменить адрес, новая вкладка всё равно получает актуальную ссылку.
 url.hash='request';
 for(const link of requestLinks)link.setAttribute('href',localFallback?url.href:'#request');
 if(task)syncTaskHint();
}
// Несколько строк можно перенести целиком только на главной, где форма на той же странице.
const menuOrder=task?null:document.querySelector('#mobileLinks a[href*="#request"]');
const transferLabel=transfer?.textContent,menuLabel=menuOrder?.textContent;
function keepOrderLines(keep){
 for(const a of [transfer,purchase,menuOrder]){
  if(!a||keep===(a.target==='_blank'))continue;
  if(keep){a.target='_blank';a.rel='noopener'}
  else{a.removeAttribute('target');a.removeAttribute('rel')}
  if(a===transfer)a.textContent=keep?'Обсудить закупку (новая вкладка) ↗':transferLabel;
  if(a===menuOrder)a.textContent=keep?'Пустая форма закупки (новая вкладка) ↗':menuLabel;
 }
}
function syncTransfer(){
 if(!transfer)return;
 if((task||directoryNotice)&&!syncPending){syncPending=true;queueMicrotask(syncCodeAddress)}
 if(task)return;
 // В адрес попадает только текущий код справочника, в том числе при открытии в новой вкладке.
 const param=current?'?code='+current[0]:'';
 transfer.href=root+directoryIndex+param+'#request';
 const single=lines.length===1;
 keepOrderLines(!single);
 transferHint.hidden=single&&(!current||!parse(qty.value,true));
 if(!transferHint.hidden){
  transferHint.textContent=single
   ?'В форму перейдут название и код товара. Укажите количество заново.'
   :current
   ?'Расчёт останется здесь. В форму перейдут название и код товара '+(active+1)+'. Допишите остальные товары и количество каждого.'
   :'Расчёт останется здесь. Форма откроется пустой. Перечислите товары и укажите количество каждого.';
 }
 if(purchase){
   const code=single&&current?current[0]:'';
   const empty=root+directoryIndex+'#request';
   purchase.href=code?transfer.href:empty;
   purchase.textContent=!single?'Описать закупку (новая вкладка) ↗':code?'Обсудить этот товар ↗':purchaseLabel;
   newOrder.hidden=!code;
   purchaseNote.hidden=single&&!code;
   if(code){
     const name=title(current);
     const label=name.length>90?name.slice(0,87).trimEnd()+'…':name;
     purchaseNote.textContent='В форму перейдут «'+label+'» и код '+codeText(code).replace(/ /g,'\u00a0')+'.'+
       (parse(qty.value,true)?' Количество укажите заново.':'');
   }else purchaseNote.textContent=single?'':'Расчёт останется здесь. В пустой форме перечислите товары и укажите количество каждого.';
   const ids=[$('returnCheck'),purchaseNote].filter(n=>n&&!n.hidden).map(n=>n.id);
   if(ids.length)purchase.setAttribute('aria-describedby',ids.join(' '));
   else purchase.removeAttribute('aria-describedby');
 }
 const descriptions=[$('returnCheck'),transferHint].filter(el=>el&&!el.hidden).map(el=>el.id);
 if(descriptions.length)transfer.setAttribute('aria-describedby',descriptions.join(' '));
 else transfer.removeAttribute('aria-describedby');
}
const numberFormat=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}),fmt=n=>numberFormat.format(n);
const codeText=s=>s.slice(0,4)+' '+s.slice(4,6)+' '+s.slice(6,9)+' '+s.slice(9);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[ё]/g,'е').replace(/[-–—/\\.,()+]/g,' ').replace(/\s+/g,' ').trim();
const specials={
 '4819100000':['Коробки из гофрокартона','Этот пример для пустых гофрокоробок, которые ввозят как товар. Обычную разовую упаковку, как правило, классифицируют вместе с содержимым. Не вводите сюда стоимость содержимого. Запасные коробки укажите отдельно. Для многооборотной тары проверьте условия.','гофрокоробки гофрокартон картонная упаковка'],
 '4819200000':['Складные коробки из негофрированного картона','Для проверки нужны материал, фото развёртки и способ складывания коробки.','картонная упаковка'],
 '3923100000':['Пластмассовые коробки и ящики для упаковки','Уточните назначение. Упаковочная тара и бытовой органайзер могут классифицироваться по-разному.','пластиковые коробки тара ящики пластик'],
 '3923301090':['Прочие пластиковые флаконы и бутылки до 2 л включительно','Нужны материал и объём. Для преформ и ёмкостей более двух литров предусмотрены другие позиции.','пластиковые бутылки тара флаконы пластик'],
 '8507600000':['Литий-ионные аккумуляторы','Проверьте состав, назначение и комплектность. Для прибора со встроенной батареей код самой батареи может не подойти.','литий ионный литиевые аккумуляторы батареи'],
 '8482109008':['Подшипники шариковые, прочие','Для ряда подшипников из Китая действует отдельная антидемпинговая мера. Проверьте вид подшипника и производителя. Показан только базовый тариф.','подшипники качения шариковые'],
 '8517130000':['Смартфоны','Сверьте функции устройства и комплектацию поставки. Нулевая пошлина не отменяет остальные проверки и платежи.','смартфон телефоны мобильные']
};
// Синонимы помогают найти описание. Решение по составу и назначению остаётся за пользователем.
const aliases={'8206000000':'набор ручных инструментов набор инструментов','8507500000':'никель металлгидридный аккумулятор'};
let current=null, options=[], picked=-1;
const records=book?book.rows.map(r=>({r:r, own:normalize(r[1]+' '+(aliases[r[0]]||'')+' '+(specials[r[0]]?.[0]||'')+' '+((specials[r[0]]||[])[2]||'')),main:normalize(book.parents[r[0].slice(0,4)]||''),group:normalize(book.groups[r[0].slice(0,2)][1])})):[];
const rowMap=new Map(records.map(d=>[d.r[0],d.r]));
// Короткие строки ЕЭК читаются вместе с промежуточными заголовками на стр. 4–5 группы 42.
// Это подсказки к выбору. Расчёт и выбор записи по цифрам не меняются.
const bagContexts={
 '4202210000':['Дамские и мужские сумки','из натуральной или композиционной кожи'],
 '4202221000':['Дамские и мужские сумки','из листов пластмассы'],
 '4202229000':['Дамские и мужские сумки','из текстильных материалов'],
 '4202290000':['Дамские и мужские сумки','прочие'],
 '4202911000':['Дорожные и спортивные сумки, рюкзаки и косметички','из натуральной или композиционной кожи'],
 '4202921100':['Дорожные и спортивные сумки, рюкзаки и косметички','из листов пластмассы'],
 '4202929100':['Дорожные и спортивные сумки, рюкзаки и косметички','из текстильных материалов']
};
const bagName=code=>{
 const pair=bagContexts[code];
 return pair?pair[0]+' · '+(code==='4202290000'?'прочие':'лицевая поверхность '+pair[1]):'';
};
const bagHint='Примеры для сверки. Уточните назначение сумки и материал лицевой поверхности.';
function bagHelp(input,items){
 if(items.length)return bagHint;
 if(/подклад|подкладочн/.test(input))return 'Материал подкладки не описывает лицевую поверхность. Что видно снаружи?';
 if(input.includes('хозяйственн'))return 'Хозяйственные сумки упомянуты в заголовке 4202. Сверьте назначение и материал с полным описанием позиции.';
 return 'Как используется сумка и из чего сделана её наружная сторона?';
}
const bagRows=records.filter(d=>bagContexts[d.r[0]]||/(^| )сумки( |$)/.test(d.own))
 .map(d=>({...d,terms:normalize(bagName(d.r[0])+' '+d.own)}))
 .sort((a,b)=>Number(!!bagContexts[b.r[0]])-Number(!!bagContexts[a.r[0]]));
function bagMatches(input){
 const noun=/^(?:сумк(?:а|и|у|ой|ами|ах)|сумок)$/;
 const words=input.split(' ');
 if(!words.some(w=>noun.test(w))||/\d/.test(input))return null;
 // Уточнённое назначение важнее пола. Не выкидываем незнакомые признаки.
 const specific=words.some(w=>/^(спорт|дорожн|школьн|санитарн)/.test(w));
 const keys=[];
 for(const w of words){
  if(noun.test(w)||['из','для','с','и'].includes(w))continue;
  if(/^(?:женск|дамск|мужск)(?:ая|ие|ой|их|ую|ий)$/.test(w)){
   if(!specific)keys.push(w.startsWith('муж')?'мужск':'дамск');
   continue;
  }
  if(w==='кожа'||/^кожан(?:ая|ые|ой|ых|ую)$/.test(w)){keys.push('кож');continue}
  if(/^текстил(?:ь|я|ьн(?:ая|ые|ой|ых|ую))$/.test(w)){keys.push('текстил');continue}
  if(w==='спорта'){keys.push('спортивн');continue}
  keys.push(w.length>=6?w.replace(/(ые|ие|ая|ое|ов|ый|ой|ых|ую|ью)$/,''):w);
 }
 return bagRows.filter(d=>keys.every(k=>d.terms.includes(k)));
}
const title=r=>specials[r[0]]?.[0]||bagName(r[0])||r[1]||'Товарная позиция';
function clearList(){list.replaceChildren();list.hidden=true;search.setAttribute('aria-expanded','false');search.removeAttribute('aria-activedescendant');picked=-1;options=[]}
function reset(){advise();current=null;syncProductDetails();$('cid').textContent='Предварительный расчёт';$('rtitle').textContent='Выберите товар в списке';$('rinfo').textContent='Для точной классификации проверьте материал, назначение и комплектность. Десятизначный код можно ввести с пробелами.';$('rate').textContent='—';$('total').textContent='—';$('unit').textContent='';$('warn').textContent='';$('sources').hidden=true;$('math').textContent='';$('rateFlag').textContent='';cardLink.hidden=true;cardLink.removeAttribute('href');$('doc').removeAttribute('href')}
function fill(r,restoring=false){
 reset();clearList();current=r;syncProductDetails();
 if(!restoring)onProduct(r[0]);
 let [code,desc,rate,page,foot]=r, pref=code.slice(0,2),parent=book.parents[code.slice(0,4)];
 search.value=codeText(code);$('cid').textContent='ТН ВЭД  ·  '+codeText(code);
 $('rtitle').textContent=title(r);
 $('rinfo').textContent=(specials[code]||bagContexts[code])?desc:(parent||book.groups[pref][1]);
 $('rate').textContent=rate==null?'Уточнить':fmt(rate)+' %';$('sources').hidden=false;
 $('doc').href=book.groups[pref][0]+(page?'#page='+page:'');$('doc').textContent='ЕЭК · группа '+pref+(page?', стр. '+page:'');
 $('noteDoc').hidden=!foot;$('noteDoc').textContent=foot?'Сноска '+foot+'С':'';
 $('measure').hidden=!code.startsWith('8482');
 $('warn').textContent=rate==null?'Для этого кода ставка требует проверки по первоисточнику. Возможны специальные условия, сноска или расчёт по весу либо количеству. Автоматический расчёт пошлины и НДС недоступен.':specials[code]?.[1]||(code.startsWith('8482')?'Проверьте антидемпинговые меры и изготовителя. Они могут изменить сумму.':'Сопоставьте описание с полным текстом позиции и проверьте особые меры для страны происхождения.');
 if(code.startsWith('854470000'))$('warn').textContent='Коды обновились в справочнике ФНС. Сверьте дату действия и редакцию ЕТТ по решению № 150 от 24.11.2026. Расчёт отключён.';
 const wheel=$('wheelMeasure');
 if(wheel)wheel.hidden=code!=='8708705009'&&code!=='8708705001';
 if(code==='8708705009')$('warn').textContent='Для литых алюминиевых колёсных дисков из КНР возможна отдельная антидемпинговая пошлина. Уточните изготовителя, диаметр колеса и центрального отверстия, допустимую нагрузку. В расчёт эта пошлина не входит.';
 if(code==='8708705001')$('warn').textContent='Проверьте условия применения кода для промышленной сборки. Для литых алюминиевых дисков из КНР по этому коду решение № 128 предусматривает мониторинг поставок. Сверьте действующие меры на дату ввоза.';
 if(code!==document.body.dataset.preset&&['4819100000','3923100000','8507600000'].includes(code)){
  cardLink.textContent='Открыть карточку '+codeText(code);
  cardLink.href=root+'tnved/'+code+'/'+directoryIndex;
  cardLink.hidden=false;
 }
 if(foot)$('rateFlag').textContent='Временная нулевая ставка по сноске '+foot+'С закончилась 30.09.2022.';
 compute()
}
function parse(value, integer=false){
 const cleaned=value.trim().replace(/[\s\u00a0\u202f]/g,'').replace(',','.');
 if(!(integer?/^[0-9]{1,9}$/:/^[0-9]{1,12}(?:\.[0-9]{1,2})?$/).test(cleaned)||Number(cleaned)<=0)return null;
 return Number(cleaned)
}
const P=window.ImportPayments;
if(!P){$('warn').textContent='Не загрузился модуль платежей. Обновите страницу.';search.disabled=true;return}
const moneyText=k=>k==null?'—':fmt(k/100n)+(k%100n?','+String(k%100n).padStart(2,'0'):'')+' ₽';
const each=(k,n)=>k>0n&&k*2n<BigInt(n)?'менее 0,01 ₽':moneyText(P.divide(k,BigInt(n)));
const blank=()=>({code:'',q:'',money:'',qty:'',vat:'22',excise:'no',amount:''});
const lines=[blank()];
let active=0;
// Сравниваем только состав заявки в текущей вкладке. Ручное описание остаётся у читателя.
let editedDraft=!!task?.value.trim();
let draftItems=null;
const changedOrder=document.createElement('p');
if(task){
 changedOrder.id='changedOrder';
 changedOrder.className='requestHint';
 changedOrder.setAttribute('role','status');
 changedOrder.hidden=true;
 task.before(changedOrder);
 task.addEventListener('input',()=>{
  if(!task.value.trim())draftItems=null;
  else if(draftItems===null)draftItems=itemKey();
  checkDraft();
  const filled=!!task.value.trim();
  if(editedDraft!==filled){editedDraft=filled;syncPackageLink()}
 });
}
function itemKey(){
 return JSON.stringify(lines.map(d=>[d.code||normalize(d.q),parse(d.qty,true)]));
}
function checkDraft(){
 if(!task)return;
 const changed=draftItems!==null&&!!task.value.trim()&&itemKey()!==draftItems;
 if(changed===!changedOrder.hidden)return;
 const ids=(task.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==changedOrder.id);
 changedOrder.hidden=!changed;
 changedOrder.textContent=changed?'Расчёт изменился. Текст заявки сохранён. Сверьте товар, код и количество перед копированием.':'';
 if(changed)ids.unshift(changedOrder.id);
 task.setAttribute('aria-describedby',ids.join(' '));
}
function remember(){
 const d=lines[active];
 Object.assign(d,{code:current?.[0]||'',q:search.value,money:money.value,qty:qty.value,vat:$('vat').value,excise:$('excise').value,amount:$('exciseAmount').value});
}
function item(d){
 return P.item({code:d.code,value:P.cents(d.money),rate:rowMap.get(d.code)?.[2],vat:d.vat,excise:d.excise,amount:d.amount})
}
function itemTabs(){
 const bar=$('lines');bar.hidden=lines.length===1;
 if(bar.hidden){bar.replaceChildren();return}
 if(bar.querySelectorAll('button').length!==lines.length+1){
   bar.replaceChildren();
   lines.forEach((d,i)=>{
     const b=document.createElement('button');b.type='button';b.textContent='Товар '+(i+1);
     b.onclick=()=>{if(active!==i){remember();restore(i)}};
     bar.append(b)
   });
   const del=document.createElement('button');del.type='button';del.className='removeLine';del.textContent='Убрать товар';
   del.onclick=()=>{if(lines.length>1){lines.splice(active,1);restore(Math.min(active,lines.length-1))}};
   bar.append(del)
 }
 const controls=bar.querySelectorAll('button');
 lines.forEach((d,i)=>{
   controls[i].setAttribute('aria-pressed',String(active===i));
   controls[i].title=d.code?codeText(d.code):'Выберите товар'
 });
 controls[lines.length].setAttribute('aria-label','Удалить товар '+(active+1)+' из расчёта')
}
function restore(i){
 active=i;const d=lines[i];
 search.value=d.q;money.value=d.money;qty.value=d.qty;
 $('vat').value=d.vat;$('excise').value=d.excise;$('exciseAmount').value=d.amount;
 if(d.code)fill(rowMap.get(d.code),true);
 else {reset();clearList();if(d.q)find();compute()}
 search.focus({preventScroll:true});
 if(innerWidth<801)form.scrollIntoView({block:'start'})
}
function onProduct(code){
 const old=lines[active].lastCode;
 if(old!==code){
   if(old)$('vat').value='22';
   if(old||$('excise').value==='no'){
     $('excise').value=P.exciseCheck(code)?'check':'no';$('exciseAmount').value='';
   }
   lines[active].lastCode=code;
 }
}
$('addLine').addEventListener('click',()=>{
 compute(true);
 const row=item(lines[active]);
 if(!row){
   $('totalHint').textContent='Сначала выберите текущий товар и укажите его таможенную стоимость.';
   (current?money:search).focus();return
 }
 lines.push(blank());restore(lines.length-1)
});
['vat','excise','feeMode'].forEach(k=>$(k).addEventListener('change',()=>compute()));
$('exciseAmount').addEventListener('input',()=>compute());
function renderDeclaration(rows){
 const d=P.declaration(rows,$('feeMode').value), multi=rows.length>1;
 $('declHead').textContent=multi?'Декларация · позиций '+rows.length:'Одна декларация';
 $('declValueRow').hidden=$('allDutyRow').hidden=$('allVatRow').hidden=!multi;
 $('allTaxRow').hidden=!lines.some(r=>r.excise==='yes');
 $('declValue').textContent=moneyText(d?.value);
 $('allDuty').textContent=moneyText(d?.small?null:d?.duty);
 $('allTax').textContent=moneyText(d?.tax);
 $('allVat').textContent=moneyText(d?.small?null:d?.nds);
 $('feeResult').textContent=moneyText(d?.fee);
 $('grandTotal').textContent=moneyText(d?.total);
 $('feeFormula').textContent='';$('perItem').textContent='';
 const hint=$('totalHint');hint.classList.toggle('caution',false);
 const stop=msg=>{hint.textContent=msg;hint.classList.add('caution')};
 $('dutyLabel').textContent=d?.small?'По ставке · справочно':'Пошлина на товар';
 if(!d){
   const i=rows.findIndex(r=>!r);
   hint.textContent=multi?'Заполните код и стоимость товара '+(i+1)+', чтобы увидеть общий сбор и сумму.':'Выберите товар и укажите его таможенную стоимость.';
   return d
 }
 if(d.small){
   stop('Проверьте порог 200 € по перевозочному документу. Здесь показана только арифметика по ставке. НДС, сбор и итог требуют проверки.');return d
 }
 if(d.fee!==null){
   $('feeFormula').textContent=d.radioCode?'В декларации есть код '+codeText(d.radioCode)+' из перечня радиоэлектроники. Применён один особый сбор.':'По шкале от стоимости '+moneyText(d.value)+' за всю декларацию.';
 }
 const i=rows.findIndex(r=>r.nds===null);
 if(i>=0){
   const x=rows[i],prefix=multi?'Товар '+(i+1)+'. ':'';
   stop(prefix+(x.duty===null?'Уточните пошлину по тарифу ЕЭК. Без неё нельзя надёжно посчитать НДС и итог.':x.tax===null?'Уточните, есть ли акциз. Если он есть, укажите сумму в рублях.':'Нужно подтвердить ставку ввозного НДС. Итог пока не рассчитан.'));return d
 }
 if(d.fee===null){stop('Размер сбора требует отдельной проверки. Итог без сбора не показываем.');return d}
 const n=parse(qty.value,true);
 if(n&&!multi)$('perItem').textContent='На единицу с НДС и сбором ≈ '+each(d.total,n);
 hint.textContent='Предварительно, до вычета НДС. Товар, услуги и дополнительные меры не включены.';
 return d
}
function syncPackageLink(){
 const link=document.querySelector('.fromCalc a[href$="/wb-gabarity/"]');
 if(!link&&!task)return;
 const d=lines[active];
 const changedCalc=lines.length>1 || !!(d.q.trim() && (!d.code || d.code!==preset)) ||
   [d.money,d.qty,d.amount].some(v=>v.trim()) || d.vat!=='22' ||
   d.excise==='yes' || $('feeMode').value!=='normal';
 const keep=task?editedDraft:changedCalc;
 // В меню сохраним текущий расчёт или отредактированное описание закупки.
 const toWB=document.querySelector('#mobileLinks a[href$="wb-gabarity/"]');
 const keepWB=changedCalc||editedDraft;
 if(toWB&&keepWB!==(toWB.target==='_blank')){
   if(keepWB){
     toWB.target='_blank';toWB.rel='noopener';
     toWB.textContent='Габариты WB (в новой вкладке) ↗';
   }else{
     toWB.removeAttribute('target');toWB.removeAttribute('rel');
     toWB.textContent='Габариты WB';
   }
 }
 // На главной тот же переход есть среди инструментов и в ответе про коробки.
 if(task)for(const a of document.querySelectorAll('#home-wb,details a[href$="/wb-gabarity/"]')){
   if(keepWB===(a.target==='_blank'))continue;
   const label=a.querySelector('strong')||a;
   const suffix=' (в новой вкладке) ↗';
   if(keepWB){
     a.target='_blank';a.rel='noopener';
     label.textContent+=suffix;
   }else{
     a.removeAttribute('target');a.removeAttribute('rel');
     if(label.textContent.endsWith(suffix))label.textContent=label.textContent.slice(0,-suffix.length);
   }
 }
 // Переход к пояснению не должен закрывать расчёт.
 const cards=task?[cardLink]:[cardLink,...document.querySelectorAll('.samples a[href*="/tnved/"]')];
 for (const a of cards) {
   if(!a||a.hidden||!a.hasAttribute('href'))continue;
   const label=a.textContent.replace(/(?: \(в новой вкладке\))?(?: ↗)?$/,'');
   const text=label+(keep?' (в новой вкладке) ↗':a===cardLink?'':' ↗');
   if(a.textContent!==text)a.textContent=text;
   if(keep){a.target='_blank';a.rel='noopener'}
   else {a.removeAttribute('target');a.removeAttribute('rel')}
 }
 if(!link||keep===(link.target==='_blank'))return;
 if(keep){
   link.target='_blank';link.rel='noopener';
   link.textContent='Сравнить габариты с замером склада WB (в новой вкладке) ↗';
 }else{
   link.removeAttribute('target');link.removeAttribute('rel');
   link.textContent='Сравнить габариты с замером склада WB →';
 }
}
function compute(show=false){
 remember();itemTabs();checkDraft();syncPackageLink();
 const rows=lines.map(item),r=rows[active],d=renderDeclaration(rows);
 $('exciseBox').hidden=$('excise').value!=='yes';
 $('taxHelp').textContent=$('vat').value==='10'?'10% применяйте только при подтверждённом праве на эту ставку. Сверьте код, назначение и необходимые документы.':$('vat').value==='free'?'Освобождение от ввозного НДС нужно подтвердить. Само по себе применение УСН такого права не даёт.':'Ставку НДС и наличие акциза проверьте по документам на товар. Код сам по себе не подтверждает льготу.';
 $('vatLabel').textContent='Ввозной НДС'+(['22','10'].includes($('vat').value)?' · '+$('vat').value+'%':'');
 $('total').textContent='—';$('unit').textContent='';$('math').textContent='';
 $('vatResult').textContent='—';$('vatFormula').textContent='';
 if(!current){if(show)$('math').textContent='Сначала выберите действующий код из справочника.';return}
 if(current[2]==null){$('total').textContent='По таблице';return}
 if(!r){if(show||money.value.trim())$('math').textContent='Введите положительную стоимость в рублях, до двух знаков после запятой.';return}
 const units=parse(qty.value,true);
 $('math').textContent=moneyText(r.value)+' × '+fmt(current[2])+' % = '+moneyText(r.duty);
 $('total').textContent=moneyText(r.duty);
 if(qty.value.trim())$('unit').textContent=units?'Пошлина на единицу ≈ '+each(r.duty,units):'Количество должно быть целым числом больше нуля.';
 if(d?.small||!d)return;
 if(r.nds!==null){
   $('vatResult').textContent=moneyText(r.nds);
   $('vatFormula').textContent=r.vat==='free'?'Вы выбрали освобождение от НДС.':'База '+moneyText(r.base)+' × '+r.vat+'% · стоимость + пошлина'+(r.tax?' + акциз':'');
 }
}
function searchTerms(value){
 // Химические обозначения ищем целиком. Короткие фрагменты li и ion встречаются и в названиях животных.
 let terms=normalize(value.replace(/[‐‑−]/g,'-'));
 if(/\b(?:li ?ion|ni ?mh)\b/.test(terms)){
  terms=terms.replace(/\bli ?ion\b/g,'литий ионный').replace(/\bni ?mh\b/g,'гидридно никелевые')
    .replace(/(?:^| )(?:aaa?|ааа?)(?= |$)/g,' ').replace(/\s+/g,' ').trim();
 }
 return terms;
}
function find(){
 reset();clearList();compute();const input=searchTerms(search.value);if(!input)return;
 let raw=search.value.trim(),num=/^[\s0-9.\-]+$/.test(raw), digits=raw.replace(/\D/g,'');
 if(num&&digits.length===10&&rowMap.has(digits)){fill(rowMap.get(digits));return}
 if(digits&&/\p{L}/u.test(raw))showModelHelp(true);
 // A short model identifier must not match unrelated fragments of two different descriptions.
 if(/^\p{L}{1,3}[-–—]\d[\p{L}\d-]*$/u.test(raw))return;
 const keys=input.split(' ').filter(Boolean).map(k=>k.length>=6?k.replace(/(ые|ие|ая|ое|ов|ам|ки|ка|ый|и|ы|а|я|у|ь)$/,''):k);
 const bags=num?null:bagMatches(input);
 let found=[];
 if(bags){found=bags;chooseHelp.hidden=false;chooseHelp.textContent=bagHelp(input,bags)}
 else if(num&&digits.length>0&&digits.length<10)found=records.filter(d=>d.r[0].startsWith(digits))
 else if(!num&&input.length>=2)found=records.filter(d=>keys.every(k=>d.own.includes(k)||d.main.includes(k)||d.group.includes(k))).sort((a,b)=>{const value=d=>keys.reduce((p,k)=>p+(d.own.includes(k)?12:d.main.includes(k)?3:0),0)+(specials[d.r[0]]?1:0);return value(b)-value(a)});
 if(!num&&input.length<2)return;
 if(input==='набор ручных инструментов')found=found.filter(d=>keys.every(k=>d.own.includes(k)));
 if(!found.length&&!num&&!bags&&modelHelp.hidden){
  $('rtitle').textContent='Код не выбран';
  advise(input.includes('органайзер')
   ?'Совпадений нет. Уточните материал органайзера и что в нём будут хранить.'
   :'Совпадений нет. Попробуйте другое название. Для подбора кода укажите материал и назначение товара.');
  return;
 }
 options=found.slice(0,18).map(d=>d.r);list.hidden=false;search.setAttribute('aria-expanded','true');
 if(!options.length){const p=document.createElement('p');p.textContent=num?'Такого кода в срезе нет. Проверьте цифры или введите первые четыре.':bags?'В подборке точного совпадения нет. Уточните описание или введите проверенный код.':'Ничего не найдено. Попробуйте материал, назначение или код.';list.append(p);return}
 options.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.id='choice'+i;b.tabIndex=-1;b.setAttribute('role','option');const c=document.createElement('b'),n=document.createElement('span'),sub=document.createElement('small');c.textContent=codeText(r[0]);n.textContent=title(r);sub.textContent=bagContexts[r[0]]?'Сверьте описание в группе 42 ЕЭК, стр. '+r[3]:(book.parents[r[0].slice(0,4)]||book.groups[r[0].slice(0,2)][1]).slice(0,110);n.append(sub);b.append(c,n);b.onclick=()=>fill(r);list.append(b)});
 if(found.length>options.length){const p=document.createElement('p');p.textContent='Показаны первые '+options.length+' из '+found.length+'. Уточните запрос.';list.append(p)}
}
if(!book){reset();$('warn').textContent='Не удалось загрузить справочник. Откройте страницу из полной папки сайта.';search.disabled=true;return}
function requestPick(){
 if(list.hidden&&search.value.trim())find();
 if(noHit){search.focus({preventScroll:true});search.scrollIntoView({block:'center'});return}
 const input=searchTerms(search.value),bags=bagMatches(input);
 const note=bags?bagHelp(input,bags):/(^| )набор(ы|а|ов)?( |$)/.test(normalize(search.value))
  ?'Код не выбран. Сверьте состав набора и упаковку для продажи с описанием позиции. Если подходящего варианта нет, уточните запрос.'
  :options.length?'Сверьте описание и выберите товар из списка. Если он не подходит, уточните запрос.':'Уточните название товара или введите полный десятизначный код.';
 $('math').textContent=note;
 chooseHelp.hidden=!modelHelp.hidden;
 if(!chooseHelp.hidden)chooseHelp.textContent=note;
 search.focus({preventScroll:true});
 search.scrollIntoView({block:'center'});
}
search.addEventListener('input',find);search.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.key==='Tab'){if(e.key==='Escape'&&!list.hidden)e.preventDefault();clearList();return}
 if(!options.length&&['ArrowDown','ArrowUp'].includes(e.key)&&!current&&search.value.trim())find();
 if(!options.length)return;
 if(e.key==='Enter'){e.preventDefault();if(picked>=0)fill(options[picked]);else requestPick()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();picked=picked<0?(e.key==='ArrowDown'?0:options.length-1):(picked+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;list.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('chosen',i===picked);b.setAttribute('aria-selected',i===picked?'true':'false')});search.setAttribute('aria-activedescendant','choice'+picked);$('choice'+picked).scrollIntoView({block:'nearest'})}
});
document.querySelectorAll('[data-code]').forEach(b=>b.addEventListener('click',()=>{let r=rowMap.get(b.dataset.code);if(r){fill(r);money.focus({preventScroll:true})}}));
money.addEventListener('input',()=>compute());
qty.addEventListener('input',()=>{syncTransfer();compute()});
form.addEventListener('submit',event=>{
 event.preventDefault();
 if(!current){requestPick();return}
 compute(true);
 if(innerWidth<801)$('answer').scrollIntoView({block:'nearest'});
});
const query=new URLSearchParams(location.search).get('code'),preset=query||document.body.dataset.preset;
// У справочника синхронизируем только вход по существующему коду.
// Обычный вход, текстовые подборки и постоянные адреса карточек оставляем как есть.
if(!task&&!document.body.dataset.preset&&/^\/tnved\/(?:index\.html)?$/.test(location.pathname)
   &&/^[\s0-9.\-]+$/.test(query||'')&&rowMap.has(query.replace(/\D/g,''))){
 directoryNotice=document.createElement('p');
 directoryNotice.id='codeChangeWarning';
 directoryNotice.className='contextHelp';
 directoryNotice.setAttribute('role','status');
 directoryNotice.hidden=true;
 directoryNotice.textContent='В адресе мог остаться прежний код. Сверьте товар на экране и передайте код отдельно.';
 list.before(directoryNotice);
}
// Ввод и ручная очистка во время загрузки важнее исходной карточки.
if(search.value||search.dataset.typed){find();if(!current&&document.activeElement!==search)clearList()}else if(preset&&rowMap.has(preset))fill(rowMap.get(preset));else if(query){reset();search.value=query.slice(0,52);find()}else reset();

function prefill(){
 if(!task)return;
 if(task.value.trim()){checkDraft();return}
 // В смешанном списке переносим выбранные позиции независимо от активной строки.
 if(!current&&!hasOrderItems())return;
 draftItems=itemKey();
 checkDraft();
 if(lines.length>1){
   task.value=lines.map((r,i)=>'Товар '+(i+1)+' — '+(r.code?title(rowMap.get(r.code)).slice(0,90)+', код '+codeText(r.code):'уточнить')+(parse(r.qty,true)?', '+r.qty.trim()+' шт.':'')).join('\n')+'\nГород и срок получения — ';return
 }
 const name=title(current).slice(0,220);
 task.value='Товар — '+name+'. Предварительный код ТН ВЭД '+codeText(current[0])+'. '+(parse(qty.value,true)?'Количество — '+qty.value.trim()+' шт. ':'')+'Город и срок получения — ';
}
for(const link of requestLinks)link.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 if(link===transfer){prefill();syncTaskHint()}
 const section=$('request');
 if(localFallback){event.preventDefault();section.scrollIntoView({block:'start'})}
 if(changedOrder.hidden||!matchMedia('(max-width: 760px)').matches){
  if(link===transfer)task.focus({preventScroll:true});
  return;
 }
 // Сохраняем ручной текст. На узком экране сначала показываем предупреждение без вызова клавиатуры.
 changedOrder.tabIndex=-1;
 requestAnimationFrame(()=>{
  if(changedOrder.hidden||(!localFallback&&location.hash!=='#request'))return;
  changedOrder.focus({preventScroll:true});
  const start=task.getBoundingClientRect().top-section.getBoundingClientRect().top;
  if(start+108>(window.visualViewport?.height||innerHeight))changedOrder.scrollIntoView({block:'center'});
 });
});
if(task){
 if(current&&!keepDraft&&location.hash==='#request')prefill();
 syncTaskHint();
}
if(transfer&&!task){
 // Возврат с полной загрузкой не гарантирует восстановления строк расчёта.
 const notice=document.createElement('p');
 notice.id='returnCheck';
 notice.className='contextHelp';
 notice.setAttribute('role','status');
 notice.hidden=true;
 transferHint.before(notice);
 window.addEventListener('pageshow',e=>{
  if(e.persisted)return;
  const kind=window.performance?.getEntriesByType?.('navigation')?.[0]?.type;
  if(kind!=='back_forward'&&kind!=='reload')return;
  notice.textContent='Страница загрузилась заново. Если вы добавляли товары, сверьте список и количество по каждой позиции.';
  notice.hidden=false;
  syncTransfer();
 });
}
})();
