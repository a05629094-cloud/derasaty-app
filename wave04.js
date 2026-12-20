/* دراستي — امتحان تجريبي بمؤقت ونتيجة، وتسجيل الأخطاء */
(() => {
  if (window.__dsExamMode || typeof window.dsSheet !== 'function') return;
  window.__dsExamMode = true;
  const { esc, num, ar } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-exam-top{display:flex;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:0;background:var(--card,#fffdf8);padding:6px 0 10px;border-bottom:1px solid var(--line,#e9e2d6);z-index:1}
  .ds-exam-clock{font:800 16px/1 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e)}
  .ds-exam-clock.late{color:var(--danger,#c0392b)}
  .ds-q{font:700 13px/1.9 Cairo,Tahoma,sans-serif;margin:14px 0 10px}
  .ds-opt{display:flex;align-items:center;gap:8px;border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:10px 12px;margin:6px 0;background:var(--card-2,#faf7f1);font:600 12px/1.7 Cairo,Tahoma,sans-serif;cursor:pointer}
  .ds-opt input{accent-color:var(--green,#2f6f5e)}
  .ds-opt.right{border-color:#2f6f5e;background:#eaf2ee}
  .ds-opt.wrong{border-color:#c0392b;background:#fbeeec}
  .ds-progress{height:6px;border-radius:99px;background:var(--line,#e9e2d6);overflow:hidden;margin:4px 0 10px}
  .ds-progress i{display:block;height:100%;background:var(--green,#2f6f5e);width:0}
  .ds-result-big{font:800 30px/1.1 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e);text-align:center;margin:6px 0}
  .ds-result-sub{text-align:center;color:var(--muted,#87918a);font:600 11px/1.7 Cairo,Tahoma,sans-serif;margin:0 0 12px}
  `;
  document.head.append(style);

  const bank = () => (window.__dsBankYears && window.__dsBankYears.y2 ? window.__dsBankYears : null);
  const shuffle = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const fmt = seconds => {
    const s = Math.max(0, seconds);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return ar(String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'));
  };
  const saveMistakes = (question, picked) => {
    if (!Array.isArray(data.mistakes)) data.mistakes = [];
    data.mistakes.unshift({
      id: (window.makeId ? window.makeId() : 'm-' + Date.now()),
      q: question.q, options: question.options.slice(), a: question.a, why: question.why || '',
      picked, at: new Date().toISOString(), source: 'امتحان تجريبي'
    });
    data.mistakes = data.mistakes.slice(0, 200);
  };

  const startExam = options => {
    const years = bank();
    if (!years) { alert('بنك الأسئلة لسه ما اتحمّلش. جرّب تحدّث الصفحة.'); return; }
    const pool = years[options.year] ? years[options.year].questions : years.y2.questions;
    const questions = shuffle(pool).slice(0, Math.min(options.count, pool.length));
    const answers = new Array(questions.length).fill(null);
    let index = 0;
    let left = options.minutes * 60;
    let done = false;

    const { dialog, body } = window.dsSheet('امتحان تجريبي · ' + (years[options.year] ? years[options.year].label : ''));
    const tick = setInterval(() => {
      left -= 1;
      const clock = body.querySelector('#dsExamClock');
      if (clock) {
        clock.textContent = fmt(left);
        clock.classList.toggle('late', left <= 300);
      }
      if (left <= 0 && !done) finish();
    }, 1000);

    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(tick);
      let right = 0;
      questions.forEach((question, i) => {
        if (answers[i] === question.a) right += 1;
        else saveMistakes(question, answers[i]);
      });
      if (typeof window.save === 'function') window.save();
      const pct = Math.round(right / questions.length * 100);
      const grade = pct >= 85 ? 'ممتاز 🌟' : pct >= 70 ? 'جيد جدًا 👏' : pct >= 50 ? 'محتاج مراجعة 📚' : 'ذاكر تاني 💪';
      body.innerHTML =
        '<p class="ds-result-big">' + num(right) + ' / ' + num(questions.length) + '</p>' +
        '<p class="ds-result-sub">' + num(pct) + '% · ' + grade + '</p>' +
        '<div class="ds-list">' + questions.map((question, i) => {
          const ok = answers[i] === question.a;
          return '<div class="ds-item"><strong>' + (ok ? '✅ ' : '❌ ') + esc(question.q) + '</strong>' +
            '<small>' + (ok ? 'إجابتك صح' : 'الصح: ' + esc(question.options[question.a]) + (answers[i] == null ? ' · سيبتها فاضية' : ' · إجابتك: ' + esc(question.options[answers[i]]))) + '</small>' +
            (question.why ? '<small>' + esc(question.why) + '</small>' : '') + '</div>';
        }).join('') + '</div>' +
        '<p class="ds-note">الأخطاء اتسجلت في «مفكرة الأخطاء» عشان ترجع لها قبل الامتحان.</p>' +
        '<div class="ds-row"><button class="ds-btn" type="button" id="dsExamAgain">امتحان تاني</button><button class="ds-btn ghost" type="button" id="dsExamClose">تمام</button></div>';
      body.querySelector('#dsExamClose').addEventListener('click', () => dialog.close());
      body.querySelector('#dsExamAgain').addEventListener('click', () => { dialog.close(); startExam(options); });
    };

    const paint = () => {
      const question = questions[index];
      body.innerHTML =
        '<div class="ds-exam-top"><span class="ds-exam-clock" id="dsExamClock">' + fmt(left) + '</span>' +
        '<span class="ds-chip">سؤال ' + num(index + 1) + ' من ' + num(questions.length) + '</span>' +
        '<button class="ds-btn ghost" type="button" id="dsExamFinish">سلّم</button></div>' +
        '<div class="ds-progress"><i style="width:' + Math.round((index + 1) / questions.length * 100) + '%"></i></div>' +
        '<p class="ds-q">' + esc(question.q) + '</p>' +
        question.options.map((option, i) =>
          '<label class="ds-opt' + (answers[index] === i ? ' right' : '') + '"><input type="radio" name="dsOpt" value="' + i + '"' + (answers[index] === i ? ' checked' : '') + '><span>' + esc(option) + '</span></label>'
        ).join('') +
        '<div class="ds-row" style="justify-content:space-between"><button class="ds-btn ghost" type="button" id="dsPrev"' + (index ? '' : ' disabled') + '>السابق</button><button class="ds-btn" type="button" id="dsNext">' + (index === questions.length - 1 ? 'خلّص' : 'التالي') + '</button></div>';
      body.querySelectorAll('input[name="dsOpt"]').forEach(input => input.addEventListener('change', () => {
        answers[index] = Number(input.value);
        body.querySelectorAll('.ds-opt').forEach(opt => opt.classList.remove('right'));
        input.closest('.ds-opt').classList.add('right');
      }));
      const prev = body.querySelector('#dsPrev');
      if (prev) prev.addEventListener('click', () => { if (index > 0) { index -= 1; paint(); } });
      body.querySelector('#dsNext').addEventListener('click', () => {
        if (index === questions.length - 1) finish(); else { index += 1; paint(); }
      });
      body.querySelector('#dsExamFinish').addEventListener('click', finish);
    };
    paint();
  };

  const openSetup = () => {
    const years = bank();
    const { body } = window.dsSheet('امتحان تجريبي بمؤقت');
    if (!years) { body.innerHTML = '<p class="ds-note">بنك الأسئلة لسه ما اتحمّلش. حدّث الصفحة وجرّب تاني.</p>'; return; }
    body.innerHTML =
      '<p class="ds-note">أسئلة من بنك أسئلة البرمجة، بمؤقت زي وقت الامتحان، والنتيجة والتصحيح في الآخر.</p>' +
      '<label class="ds-label">السنة<select class="ds-select" id="dsExamYear">' +
      Object.entries(years).map(([key, value]) => '<option value="' + key + '"' + (key === 'y2' ? ' selected' : '') + '>' + esc(value.label) + ' · ' + num(value.questions.length) + ' سؤال</option>').join('') +
      '</select></label>' +
      '<label class="ds-label">عدد الأسئلة<select class="ds-select" id="dsExamCount"><option value="10">١٠ أسئلة</option><option value="15" selected>١٥ سؤال</option><option value="25">٢٥ سؤال</option><option value="99">كل الأسئلة</option></select></label>' +
      '<label class="ds-label">المدة<select class="ds-select" id="dsExamMinutes"><option value="10">١٠ دقايق</option><option value="20">٢٠ دقيقة</option><option value="45">٤٥ دقيقة</option><option value="60" selected>ساعة</option></select></label>' +
      '<div class="ds-row" style="margin-top:14px"><button class="ds-btn" type="button" id="dsExamStart">ابدأ الامتحان</button></div>';
    body.querySelector('#dsExamStart').addEventListener('click', () => {
      const options = {
        year: body.querySelector('#dsExamYear').value,
        count: Number(body.querySelector('#dsExamCount').value),
        minutes: Number(body.querySelector('#dsExamMinutes').value)
      };
      const dlg = body.closest('dialog');
      if (dlg) dlg.close();
      setTimeout(() => startExam(options), 120);
    });
  };

  window.dsAddTool({ id: 'exam-mode', label: 'امتحان تجريبي', icon: '📝', open: openSetup });
})();
