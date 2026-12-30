'use strict';
(() => {
  const bar = document.querySelector('.factoryChoices');
  const tabs = Array.from(bar.querySelectorAll('button'));
  const panes = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  let copyId = 0;
  function choose(n, focus) {
    if(focus && (location.hash==='#factory'||panes.some(p=>'#'+p.id===location.hash)) && location.hash!=='#'+panes[n].id) {
      try{history.replaceState(history.state,'','#'+panes[n].id);}catch{}
    }
    copyId++;
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected', String(i===n));
      tab.tabIndex = i===n ? 0 : -1;
      panes[i].hidden = i!==n;
      panes[i].querySelector('.letterStatus').textContent = '';
    });
    if (focus) tabs[n].focus({preventScroll:true});
  }
  tabs.forEach((tab,i) => {
    const pane = panes[i], btn = pane.querySelector('.takeLetter');
    pane.setAttribute('role','tabpanel');
    pane.setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click', () => choose(i,true));
    tab.addEventListener('keydown', e => {
      const n = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[e.key];
      if (Number.isInteger(n)) {e.preventDefault();choose(n,true);}
    });
    btn.hidden = false;
    btn.addEventListener('click',async () => {
      const el = pane.querySelector('.letterCn'), feedback = pane.querySelector('.letterStatus'), id = ++copyId;
      feedback.textContent = '';
      try {
        await navigator.clipboard.writeText(el.textContent.trim());
        if (id===copyId) feedback.textContent = 'Китайский текст скопирован. Вставьте его в переписку с фабрикой.';
      } catch {
        if (id!==copyId) return;
        const range = document.createRange(), sel = window.getSelection();
        range.selectNodeContents(el);
        if (sel) {sel.removeAllRanges();sel.addRange(range);}
        feedback.textContent = 'Скопируйте китайский текст вручную через меню устройства.';
      }
    });
  });
  bar.hidden=false;
  // При уходе к форме запоминаем ссылку и тему только до закрытия страницы.
  const discuss = document.querySelector('.factoryNext a[href="#request"]');
  let lastLetter;
  discuss?.addEventListener('click',e=>{
    if(e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    lastLetter={key:window.navigation?.currentEntry?.key, hash:location.hash,
      index:panes.findIndex(el=>!el.hidden), top:discuss.getBoundingClientRect().top};
  });
  function followTopic(event){
    const i = panes.findIndex(el => '#'+el.id === location.hash);
    if(i<0 && location.hash!=='#factory')return;
    const back=lastLetter?.key && event?.oldURL && new URL(event.oldURL).hash==='#request'
      && location.hash===lastLetter.hash && lastLetter.key===window.navigation?.currentEntry?.key;
    choose(i>=0?i:back?lastLetter.index:0,false);
    if(back){
      discuss.focus({preventScroll:true});
      const rect=discuss.getBoundingClientRect();
      const top=Math.max(0,Math.min(lastLetter.top,innerHeight-rect.height));
      window.scrollBy({top:rect.top-top,behavior:'instant'});
    }else if(i>=0)bar.scrollIntoView({block:'start',behavior:'instant'});
  }
  choose(0,false);
  followTopic();
  window.addEventListener('hashchange',followTopic);
})();
