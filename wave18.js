/* دراستي — لعبة ذاكرة للمصطلحات */
(() => {
  if (window.__dsMemory || typeof window.dsSheet !== 'function') return;
  window.__dsMemory = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-mem-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
  .ds-mem-card{aspect-ratio:1/1;border-radius:14px;border:1px solid var(--line,#e9e2d6);background:var(--card-2,#faf7f1);display:flex;align-items:center;justify-content:center;padding:6px;font:700 10.5px/1.5 Cairo,Tahoma,sans-serif;text-align:center;cursor:pointer;color:var(--ink,#263a39);overflow:hidden}
  .ds-mem-card.hidden-face{background:var(--green,#2f6f5e);color:transparent;border-color:var(--green,#2f6f5e)}
  .ds-mem-card.hidden-face::after{content:'؟';color:#fff;font-size:18px}
  .ds-mem-card.matched{background:var(--green-soft,#eaf2ee);border-color:var(--green-line,#cfe0d8);color:var(--green,#2f6f5e);cursor:default}
  `;
  document.head.append(style);

  const play = subject => {
    const cards = [];
    (subject.flashcards || []).slice(0, 6).forEach(card => {
      cards.push({ pair: card.id, text: card.question });
      cards.push({ pair: card.id, text: card.answer });
    });
    if (cards.length < 4) { alert('محتاج بطاقات مراجعة على المادة دي الأول (٤ على الأقل).'); return; }
    for (let i = cards.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    let first = null, lock = false, matched = 0, moves = 0;
    const { body } = window.dsSheet('لعبة ذاكرة · ' + subject.name);
    const paint = () => {
      body.innerHTML = '<p class="ds-note">اقلّب كرتين: لو السؤال طلع مع جوابه خدهم. ' + num(matched / 2) + ' من ' + num(cards.length / 2) + ' أزواج · ' + num(moves) + ' محاولة</p>' +
        '<div class="ds-mem-grid">' + cards.map((card, index) => '<div class="ds-mem-card' + (card.done ? ' matched' : card.face ? '' : ' hidden-face') + '" data-card="' + index + '">' + esc(card.done || card.face ? card.text : '') + '</div>').join('') + '</div>' +
        (matched === cards.length ? '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsMemAgain">العبة تاني</button></div>' : '');
      body.querySelectorAll('[data-card]').forEach(element => element.addEventListener('click', () => {
        const index = Number(element.dataset.card);
        const card = cards[index];
        if (lock || card.done || card.face) return;
        card.face = true;
        paint();
        if (first == null) { first = index; return; }
        const firstCard = cards[first];
        moves += 1;
        if (firstCard.pair === card.pair) {
          firstCard.done = true; card.done = true; matched += 2; first = null; paint();
          return;
        }
        lock = true;
        setTimeout(() => {
          firstCard.face = false; card.face = false; first = null; lock = false; paint();
        }, 800);
      }));
      const again = body.querySelector('#dsMemAgain');
      if (again) again.addEventListener('click', () => { const dlg = body.closest('dialog'); if (dlg) dlg.close(); setTimeout(() => play(subject), 120); });
    };
    paint();
  };

  const openSheet = () => {
    const subjects = (data.subjects || []).filter(subject => (subject.flashcards || []).length >= 2);
    if (!subjects.length) {
      const { body } = window.dsSheet('لعبة ذاكرة');
      body.innerHTML = '<p class="ds-note">محتاج بطاقات مراجعة الأول. ضيف بطاقات من «المواد» → «بطاقات»، أو حوّل ملاحظاتك لأسئلة من الأداة اللي اسمها «ملاحظات → أسئلة».</p>';
      return;
    }
    const { body } = window.dsSheet('لعبة ذاكرة');
    body.innerHTML = '<p class="ds-note">اختار المادة:</p><div class="ds-list">' + subjects.map((subject, index) =>
      '<div class="ds-item"><strong>' + esc(subject.name) + '</strong><small>' + num((subject.flashcards || []).length) + ' بطاقة</small><div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-play="' + index + '">العب</button></div></div>').join('') + '</div>';
    body.querySelectorAll('[data-play]').forEach(button => button.addEventListener('click', () => {
      const subject = subjects[Number(button.dataset.play)];
      const dlg = body.closest('dialog'); if (dlg) dlg.close();
      setTimeout(() => play(subject), 120);
    }));
  };

  window.dsAddTool({ id: 'memory-game', label: 'لعبة ذاكرة', icon: '🧠', open: openSheet });
})();
