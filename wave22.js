/* دراستي — اختبار سريع: ١٠ أسئلة عشوائية من بنك الأسئلة بدرجة وإعادة */
(() => {
  if (window.__dsQuiz10 || typeof window.dsSheet !== 'function') return;
  window.__dsQuiz10 = true;
  const { esc, num, ar } = window.dsHelpers;

  const start = () => {
    const years = window.__dsBankYears;
    if (!years) { alert('بنك الأسئلة لسه ما اتحمّلش. حدّث الصفحة وجرّب تاني.'); return; }
    const pool = [].concat((years.y2 && years.y2.questions) || [], (years.y1 && years.y1.questions) || []);
    if (pool.length < 10) { alert('الأسئلة مش كفاية.'); return; }
    const picked = [];
    const copy = pool.slice();
    while (picked.length < 10) picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    const answers = new Array(10).fill(null);
    let index = 0;
    let done = false;
    const { dialog, body } = window.dsSheet('اختبار سريع · ١٠ أسئلة');

    const finish = () => {
      if (done) return;
      done = true;
      const right = picked.reduce((sum, question, i) => sum + (answers[i] === question.a ? 1 : 0), 0);
      picked.forEach((question, i) => {
        if (answers[i] === question.a) return;
        if (!Array.isArray(data.mistakes)) data.mistakes = [];
        data.mistakes.unshift({ id: 'mk-' + Date.now() + '-' + i, q: question.q, options: question.options.slice(), a: question.a, why: question.why || '', picked: answers[i], at: new Date().toISOString(), source: 'اختبار سريع' });
      });
      if (typeof window.save === 'function') window.save();
      const pct = Math.round(right / 10 * 100);
      body.innerHTML = '<p class="ds-result-big">' + num(right) + ' / ١٠</p>' +
        '<p class="ds-result-sub">' + num(pct) + '% · ' + (pct >= 80 ? 'ممتاز 🌟' : pct >= 60 ? 'كويس، محتاج مراجعة خفيفة 👏' : 'ذاكر وارجع تاني 💪') + '</p>' +
        '<div class="ds-list">' + picked.map((question, i) => {
          const ok = answers[i] === question.a;
          return '<div class="ds-item"><strong>' + (ok ? '✅ ' : '❌ ') + esc(question.q) + '</strong><small>' + (ok ? 'إجابتك صح' : 'الصح: ' + esc(question.options[question.a]) + (answers[i] == null ? ' · سيبتها فاضية' : '')) + '</small>' + (question.why ? '<small>' + esc(question.why) + '</small>' : '') + '</div>';
        }).join('') + '</div>' +
        '<p class="ds-note">الأخطاء اتسجلت في مفكرة الأخطاء.</p>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsQuizAgain">اختبار تاني</button><button class="ds-btn ghost" type="button" id="dsQuizClose">تمام</button></div>';
      body.querySelector('#dsQuizClose').addEventListener('click', () => dialog.close());
      body.querySelector('#dsQuizAgain').addEventListener('click', () => { dialog.close(); setTimeout(start, 120); });
    };

    const paint = () => {
      const question = picked[index];
      body.innerHTML = '<div class="ds-exam-top"><span class="ds-chip">سؤال ' + num(index + 1) + ' من ١٠</span><button class="ds-btn ghost" type="button" id="dsQuizFinish">سلّم</button></div>' +
        '<div class="ds-progress"><i style="width:' + Math.round((index + 1) / 10 * 100) + '%"></i></div>' +
        '<p class="ds-q">' + esc(question.q) + '</p>' +
        question.options.map((option, i) => '<label class="ds-opt' + (answers[index] === i ? ' right' : '') + '"><input type="radio" name="dsQuiz" value="' + i + '"' + (answers[index] === i ? ' checked' : '') + '><span>' + esc(option) + '</span></label>').join('') +
        '<div class="ds-row" style="justify-content:space-between"><button class="ds-btn ghost" type="button" id="dsQuizPrev"' + (index ? '' : ' disabled') + '>السابق</button><button class="ds-btn" type="button" id="dsQuizNext">' + (index === 9 ? 'خلّص' : 'التالي') + '</button></div>';
      body.querySelectorAll('input[name="dsQuiz"]').forEach(input => input.addEventListener('change', () => {
        answers[index] = Number(input.value);
        body.querySelectorAll('.ds-opt').forEach(opt => opt.classList.remove('right'));
        input.closest('.ds-opt').classList.add('right');
      }));
      const prev = body.querySelector('#dsQuizPrev');
      if (prev) prev.addEventListener('click', () => { if (index > 0) { index -= 1; paint(); } });
      body.querySelector('#dsQuizNext').addEventListener('click', () => { if (index === 9) finish(); else { index += 1; paint(); } });
      body.querySelector('#dsQuizFinish').addEventListener('click', finish);
    };
    paint();
  };

  window.dsAddTool({ id: 'quiz-10', label: 'اختبار سريع ١٠', icon: '🎓', open: start });
})();
