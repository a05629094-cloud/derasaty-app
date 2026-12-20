/* دراستي — مذاكرة سريعة ٥ دقايق: ٥ أسئلة على الطاير */
(() => {
  if (window.__dsQuick5 || typeof window.dsSheet !== 'function') return;
  window.__dsQuick5 = true;
  const { esc, num, ar } = window.dsHelpers;

  const start = () => {
    const years = window.__dsBankYears;
    if (!years) { alert('بنك الأسئلة لسه ما اتحمّلش. حدّث الصفحة.'); return; }
    const pool = [].concat(years.y2.questions || [], years.y1.questions || []);
    const picked = [];
    const copy = pool.slice();
    while (picked.length < 5 && copy.length) picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    const answers = new Array(picked.length).fill(null);
    let index = 0, left = 300, done = false;
    const { dialog, body } = window.dsSheet('مذاكرة ٥ دقايق');
    const timer = setInterval(() => { left -= 1; const el = body.querySelector('#dsQ5Clock'); if (el) el.textContent = ar(String(Math.floor(Math.max(0, left) / 60)).padStart(2, '0') + ':' + String(Math.max(0, left) % 60).padStart(2, '0')); if (left <= 0 && !done) finish(); }, 1000);

    const finish = () => {
      if (done) return; done = true; clearInterval(timer);
      const right = picked.reduce((sum, question, i) => sum + (answers[i] === question.a ? 1 : 0), 0);
      picked.forEach((question, i) => {
        if (answers[i] === question.a) return;
        if (!Array.isArray(data.mistakes)) data.mistakes = [];
        data.mistakes.unshift({ id: 'mk-' + Date.now() + '-' + i, q: question.q, options: question.options.slice(), a: question.a, why: question.why || '', picked: answers[i], at: new Date().toISOString(), source: 'مذاكرة ٥ دقايق' });
      });
      if (typeof window.save === 'function') window.save();
      body.innerHTML = '<p class="ds-result-big">' + num(right) + ' / ٥</p><p class="ds-result-sub">' + (right >= 4 ? 'تمام! دماغك سخنة 👏' : right >= 3 ? 'كويس، كمّل كده.' : 'محتاج مراجعة سريعة، والأخطاء اتسجلت.') + '</p>' +
        '<div class="ds-list">' + picked.map((question, i) => '<div class="ds-item"><strong>' + (answers[i] === question.a ? '✅ ' : '❌ ') + esc(question.q) + '</strong><small>الصح: ' + esc(question.options[question.a]) + '</small></div>').join('') + '</div>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsQ5Again">٥ تانيين</button></div>';
      body.querySelector('#dsQ5Again').addEventListener('click', () => { dialog.close(); setTimeout(start, 120); });
    };

    const paint = () => {
      const question = picked[index];
      body.innerHTML = '<div class="ds-exam-top"><span class="ds-exam-clock" id="dsQ5Clock">٠٥:٠٠</span><span class="ds-chip">' + num(index + 1) + ' من ٥</span><button class="ds-btn ghost" type="button" id="dsQ5Finish">خلّص</button></div>' +
        '<p class="ds-q">' + esc(question.q) + '</p>' +
        question.options.map((option, i) => '<label class="ds-opt"><input type="radio" name="dsQ5" value="' + i + '"><span>' + esc(option) + '</span></label>').join('') +
        '<div class="ds-row" style="justify-content:space-between"><button class="ds-btn" type="button" id="dsQ5Next">' + (index === 4 ? 'خلّص' : 'التالي') + '</button></div>';
      body.querySelectorAll('input[name="dsQ5"]').forEach(input => input.addEventListener('change', () => { answers[index] = Number(input.value); }));
      body.querySelector('#dsQ5Next').addEventListener('click', () => { if (index === 4) finish(); else { index += 1; paint(); } });
      body.querySelector('#dsQ5Finish').addEventListener('click', finish);
    };
    paint();
  };

  window.dsAddTool({ id: 'quick-5', label: 'مذاكرة ٥ دقايق', icon: '⚡', open: start });
})();
