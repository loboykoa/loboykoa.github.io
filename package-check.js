'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const game = byId('box-game');
  if (!game) return;
  const choices = game.querySelector('.packChoices');
  const reveal = byId('packReveal');
  const feedback = {
    fits: 'В эти 5 мм ещё должны уместиться обе стенки. Уточните внутреннюю длину.',
    short: 'Пока рано отказываться. Толщина стенок неизвестна.',
    inside: 'Верно! По наружной длине нельзя понять, поместится ли деталь.'
  };
  // Два факта взаимодействия за загрузку. Без ответа, полей заявки и содержимого буфера.
  const done = new Set();
  function mark(key) {
    if (done.has(key) || location.hostname !== 'loboykoa.github.io' || typeof window.ym !== 'function') return;
    done.add(key);
    try { window.ym(113824831, 'reachGoal', key); } catch { /* Команда не влияет на игру. */ }
  }
  const buttons = Array.from(choices.querySelectorAll('button'));
  buttons.forEach(button => button.addEventListener('click', () => {
    for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn === button));
    byId('packDim').textContent = 'В примере 292 мм';
    reveal.hidden = false;
    byId('packVerdict').textContent = feedback[button.dataset.fit];
    const rect = reveal.getBoundingClientRect();
    if (rect.top > innerHeight - 144) reveal.scrollIntoView({block:'start'});
    mark('ved_box_try');
  }));
  byId('copyPack').addEventListener('click', async () => {
    const letter = byId('packChinese');
    const notice = byId('packCopied');
    try {
      await navigator.clipboard.writeText(letter.textContent.trim());
      notice.textContent = 'Текст скопирован';
      mark('ved_box_copy');
    } catch {
      notice.textContent = 'Выделите и скопируйте китайский текст выше.';
    }
  });
  choices.hidden = false;
})();
