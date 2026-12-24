/* دراستي — امتحان تجريبي من مذكراتك: بيبني الأسئلة من ملاحظات الدروس وبطاقات المراجعة
   (وبنك أسئلة البرمجة لو المادة برمجة)، بيصحّح فورًا، ويسجّل الغلط في «مفكرة الأخطاء». */
(() => {
  if (window.__dsMockExam || typeof window.dsSheet !== 'function') return;
  window.__dsMockExam = true;
  const { esc, num, ar } = window.dsHelpers || { esc: v => String(v == null ? '' : v), num: v => String(v), ar: v => String(v) };

  const style = document.createElement('style');
  style.textContent = `
  .mx-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;font:700 12px/1.6 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f)}
  .mx-bar{height:7px;border-radius:99px;background:var(--line,#eae1d1);overflow:hidden;margin:0 0 14px}
  .mx-bar i{display:block;height:100%;width:0;background:var(--green,#1e4b3d);transition:width .25s ease}
  .mx-q{font:800 15px/1.9 Cairo,Tahoma,sans-serif;color:var(--ink,#14322b);margin:0 0 12px;white-space:pre-wrap}
  .mx-opt{display:flex;align-items:center;gap:10px;width:100%;text-align:right;border:1px solid var(--line,#eae1d1);border-radius:14px;padding:12px 14px;margin:0 0 8px;background:var(--card-2,#fbf5ea);color:var(--ink,#14322b);font:600 13px/1.7 Cairo,Tahoma,sans-serif;cursor:pointer;transition:border-color .15s,background .15s,transform .12s}
  .mx-opt:active{transform:scale(.99)}
  .mx-opt.right{border-color:#2f6f5e;background:#e8f1ec}
  .mx-opt.wrong{border-color:#c0392b;background:#fbeceb}
  .mx-opt[disabled]{cursor:default}
  .mx-fb{margin:10px 0 0;padding:12px 14px;border-radius:14px;font:600 12.5px/1.9 Cairo,Tahoma,sans-serif}
  .mx-fb.ok{background:#e8f1ec;color:#1d4a3a}
  .mx-fb.no{background:#fbeceb;color:#8c2f22}
  .mx-src{display:block;margin-top:6px;color:var(--muted,#63776f);font-size:11.5px;font-weight:600}
  .mx-src b{color:var(--ink-2,#3d584e)}
  .mx-actions{display:flex;gap:8px;margin:14px 0 0;flex-wrap:wrap}
  .mx-big{font:800 34px/1.1 Cairo,Tahoma,sans-serif;color:var(--green,#1e4b3d);text-align:center;margin:8px 0 4px}
  .mx-sub{text-align:center;color:var(--muted,#63776f);font:600 12px/1.8 Cairo,Tahoma,sans-serif;margin:0 0 14px}
  .mx-row{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line-soft,#f1eadd);font:600 12px/1.7 Cairo,Tahoma,sans-serif}
  .mx-row:last-child{border-bottom:0}
  `;
  document.head.append(style);

  const STOP = new Set(['على','الى','إلى','عن','من','في','هو','هي','مع','كمان','لكن','بس','اللي','التي','الذي','هذا','هذه','كل','بعد','قبل','بين','عشان','لأن','لان','كان','كانت','يكون','ممكن','لازم','جدا','جدًا','دا','ده','دي']);
  const subjects = () => (data.subjects || []).filter(s => s && String(s.name || '').trim());

  const splitSentences = text => String(text || '')
    .split(/[.؟!\n؛]+/).map(s => s.replace(/\s+/g, ' ').trim()).filter(s => s.length >= 20 && s.length <= 220);

  const pickKey = sentence => {
    const words = sentence.split(/\s+/).map(w => w.replace(/[«»"'،:,()]/g, '')).filter(w => w.length >= 4 && !STOP.has(w));
    if (!words.length) return '';
    return words.sort((a, b) => b.length - a.length)[0];
  };

  const noteQuestions = subject => {
    const out = [];
    (subject.lessons || []).forEach(lesson => {
      const notes = String(lesson.notes || '').trim();
      if (!notes) return;
      splitSentences(notes).forEach(sentence => {
        const colon = sentence.match(/^(.{3,44})[:：]\s*(.+)$/);
        if (colon) {
          out.push({ q: 'إيه المقصود بـ «' + colon[1].trim() + '»؟', a: colon[2].trim(), why: sentence, source: { lesson: lesson.name, snippet: sentence } });
          return;
        }
        const key = pickKey(sentence);
        if (!key) return;
        const blanked = sentence.replace(key, '______');
        if (!blanked.includes('______')) return;
        out.push({ q: 'كمّل: ' + blanked, a: key, why: sentence, source: { lesson: lesson.name, snippet: sentence } });
      });
    });
    return out;
  };

  const cardQuestions = subject => (subject.flashcards || [])
    .filter(card => card && String(card.question || '').trim() && String(card.answer || '').trim())
    .map(card => ({ q: String(card.question).trim(), a: String(card.answer).trim(), why: '', source: { lesson: 'بطاقات المراجعة', snippet: String(card.answer).trim() } }));

  const bankQuestions = subject => {
    const isProgramming = /برمج|حاسب|كود|coding|program/i.test(subject.name || '');
    const bank = window.__dsBankYears;
    if (!isProgramming || !bank) return [];
    const pool = [bank.y1, bank.y2].filter(Boolean).reduce((all, year) => all.concat(year.questions || []), []);
    return pool.filter(item => item && item.q && Array.isArray(item.options) && item.a).slice(0, 12)
      .map(item => ({ q: item.q, a: item.a, why: item.why || '', source: { lesson: 'بنك أسئلة البرمجة', snippet: item.why || '' } }));
  };

  const shuffle = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const withOptions = (question, pool) => {
    const others = pool.filter(other => other !== question && other.a && other.a !== question.a).map(other => other.a);
    const unique = [];
    others.forEach(answer => { if (!unique.includes(answer)) unique.push(answer); });
    const distractors = shuffle(unique).slice(0, 3);
    if (distractors.length < 2) return { ...question, options: null };
    return { ...question, options: shuffle([question.a].concat(distractors)) };
  };

  const buildQuiz = subject => {
    const notes = noteQuestions(subject);
    const cards = cardQuestions(subject);
    const bank = bankQuestions(subject);
    const pool = notes.concat(cards);
    const picked = shuffle(pool).slice(0, 10).map(item => withOptions(item, pool));
    const bankPicked = shuffle(bank).slice(0, 5).map(item => ({ ...item, options: null }));
    return picked.concat(bankPicked);
  };

  const counts = subject => ({
    notes: noteQuestions(subject).length,
    cards: cardQuestions(subject).length,
    bank: bankQuestions(subject).length
  });

  const saveMistake = (question, picked) => {
    if (!Array.isArray(data.mistakes)) data.mistakes = [];
    data.mistakes.unshift({
      id: (window.makeId ? window.makeId() : 'm-' + Date.now()),
      q: question.q,
      options: (question.options || []).slice(),
      a: question.a,
      why: question.why || (question.source ? question.source.snippet : ''),
      picked: picked == null ? '' : picked,
      at: new Date().toISOString(),
      source: 'امتحان تجريبي'
    });
    data.mistakes = data.mistakes.slice(0, 200);
    if (typeof save === 'function') save();
  };

  const runQuiz = (subject, questions, body) => {
    let index = 0;
    let right = 0;
    const wrong = [];

    const paint = () => {
      if (index >= questions.length) return finish();
      const question = questions[index];
      const options = question.options || [];
      body.innerHTML =
        '<div class="mx-top"><span>' + esc(subject.name) + '</span><span>' + num(index + 1) + ' من ' + num(questions.length) + '</span></div>' +
        '<div class="mx-bar"><i style="width:' + Math.round((index / questions.length) * 100) + '%"></i></div>' +
        '<p class="mx-q">' + esc(question.q) + '</p>' +
        (options.length
          ? options.map((option, i) => '<button class="mx-opt" type="button" data-opt="' + i + '">' + esc(option) + '</button>').join('')
          : '<p class="ds-note">سؤال من بنك الأسئلة — اكتب إجابتك في دماغك بعدين شوف الصح.</p><div class="mx-actions"><button class="ds-btn" type="button" data-reveal>شوف الإجابة</button><button class="ds-btn ghost" type="button" data-skip>عدّي</button></div>') +
        '<div id="mxFb"></div>';

      const fb = body.querySelector('#mxFb');
      const answer = picked => {
        const correct = String(picked).trim() === String(question.a).trim();
        if (correct) right += 1; else { wrong.push({ q: question, picked }); saveMistake(question, picked); }
        body.querySelectorAll('.mx-opt').forEach((button, i) => {
          button.disabled = true;
          if (options[i] === question.a) button.classList.add('right');
          else if (options[i] === picked) button.classList.add('wrong');
        });
        fb.innerHTML = '<div class="mx-fb ' + (correct ? 'ok' : 'no') + '">' +
          (correct ? '✓ صح' : '✗ الإجابة الصح: ' + esc(question.a)) +
          (question.source && question.source.snippet ? '<span class="mx-src">من <b>' + esc(question.source.lesson) + '</b>: ' + esc(question.source.snippet.slice(0, 160)) + '</span>' : '') +
          '</div><div class="mx-actions"><button class="ds-btn" type="button" data-next>' + (index === questions.length - 1 ? 'النتيجة' : 'اللي بعده') + '</button></div>';
        fb.querySelector('[data-next]').addEventListener('click', () => { index += 1; paint(); });
      };

      body.querySelectorAll('[data-opt]').forEach(button => button.addEventListener('click', () => answer(options[Number(button.dataset.opt)])));
      const reveal = body.querySelector('[data-reveal]');
      if (reveal) reveal.addEventListener('click', () => answer(question.a));
      const skip = body.querySelector('[data-skip]');
      if (skip) skip.addEventListener('click', () => { wrong.push({ q: question, picked: '' }); saveMistake(question, ''); index += 1; paint(); });
    };

    const finish = () => {
      const total = questions.length;
      const pct = total ? Math.round((right / total) * 100) : 0;
      const message = pct >= 80 ? 'ممتاز! مذكراتك معاك.' : pct >= 50 ? 'كويس، راجع الغلطات وارجع تاني.' : 'محتاج مراجعة سريعة قبل الامتحان.';
      body.innerHTML =
        '<p class="mx-big">' + num(right) + ' من ' + num(total) + '</p>' +
        '<p class="mx-sub">' + esc(message) + ' · ' + num(pct) + '٪</p>' +
        (wrong.length
          ? '<p class="ds-label">اللي غلطت فيه (' + num(wrong.length) + ')</p>' + wrong.map(item =>
              '<div class="mx-row"><span>' + esc(item.q.q.slice(0, 90)) + '</span><span style="color:var(--danger,#c0563f);font-weight:800">' + esc(item.q.a.slice(0, 40)) + '</span></div>' +
              (item.q.source && item.q.source.snippet ? '<div class="mx-src">من <b>' + esc(item.q.source.lesson) + '</b>: ' + esc(item.q.source.snippet.slice(0, 140)) + '</div>' : '')).join('')
          : '<p class="ds-note">مفيش غلطات — تمام.</p>') +
        '<p class="ds-note">الغلطات اتسجلت في «مفكرة الأخطاء» عشان ترجع لها قبل الامتحان.</p>' +
        '<div class="mx-actions"><button class="ds-btn" type="button" data-again>امتحان تاني</button><button class="ds-btn ghost" type="button" data-close>تمام</button></div>';
      body.querySelector('[data-again]').addEventListener('click', () => openMockExam(subject.id));
      body.querySelector('[data-close]').addEventListener('click', () => body.closest('dialog').close());
    };

    paint();
  };

  const openMockExam = preferredId => {
    const { body, dialog } = window.dsSheet('امتحان تجريبي');
    const list = subjects();
    if (!list.length) {
      body.innerHTML = '<p class="ds-note">ضيف موادك الأول من «المواد»، وبعدها الامتحان هيتبنى من ملاحظاتك وبطاقاتك.</p>';
      return;
    }
    const current = list.find(subject => subject.id === preferredId) || list[0];
    body.innerHTML =
      '<p class="ds-note">الامتحان بيتبني من ملاحظات دروسك وبطاقات مراجعتك (وبنك أسئلة البرمجة لو المادة برمجة). التصحيح فوري، وكل غلطة بتتسجل في مفكرة الأخطاء مع الدرس اللي جاية منه.</p>' +
      '<label class="ds-label">المادة<select class="ds-select" id="mxSubject">' +
      list.map(subject => '<option value="' + esc(subject.id) + '"' + (subject.id === current.id ? ' selected' : '') + '>' + esc(subject.name) + '</option>').join('') +
      '</select></label>' +
      '<div id="mxInfo"></div>' +
      '<div class="mx-actions"><button class="ds-btn" type="button" id="mxStart">ابدأ الامتحان</button></div>';

    const info = body.querySelector('#mxInfo');
    const start = body.querySelector('#mxStart');
    const paintInfo = () => {
      const select = body.querySelector('#mxSubject');
      const subject = list.find(item => item.id === select.value) || current;
      const c = counts(subject);
      const total = Math.min(10, c.notes + c.cards) + Math.min(5, c.bank);
      info.innerHTML = '<p class="ds-note">ملاحظات: ' + num(c.notes) + ' سؤال · بطاقات: ' + num(c.cards) + ' سؤال' + (c.bank ? ' · بنك: ' + num(c.bank) + ' سؤال' : '') + '</p>';
      if (!total) {
        start.disabled = true;
        start.textContent = 'مفيش أسئلة';
        info.innerHTML += '<p class="ds-note">المادة دي مفيش فيها ملاحظات ولا بطاقات لسه. اكتب ملاحظات على دروسك من «المواد» → الدروس → «ملاحظات»، أو ضيف بطاقات مراجعة، وبعدها افتح الامتحان.</p>';
      } else {
        start.disabled = false;
        start.textContent = 'ابدأ الامتحان (' + num(total) + ' سؤال)';
      }
    };
    paintInfo();
    body.querySelector('#mxSubject').addEventListener('change', paintInfo);
    start.addEventListener('click', () => {
      const select = body.querySelector('#mxSubject');
      const subject = list.find(item => item.id === select.value) || current;
      const questions = buildQuiz(subject);
      if (!questions.length) { paintInfo(); return; }
      runQuiz(subject, questions, body);
    });
    void dialog;
  };

  window.dsAddTool({ id: 'mock-exam', label: 'امتحان تجريبي', icon: '🧪', hint: 'من مذكراتك', open: () => openMockExam() });
  window.dsMockExam = { open: openMockExam };
  /* فيه أداة قديمة من بنك الأسئلة بنفس الاسم — بنسميها باسم واضح عشان مايبقاش فيه زرارين بنفس الاسم */
  const renameOld = () => {
    const old = document.querySelector('#dsToolsGrid [data-tool="exam-mode"] span');
    if (old && old.textContent.trim() !== 'امتحان من بنك الأسئلة') old.textContent = 'امتحان من بنك الأسئلة';
  };
  renameOld();
  setTimeout(renameOld, 900);
  setTimeout(renameOld, 2000);
  const grid = document.getElementById('dsToolsGrid');
  if (grid && window.MutationObserver) new MutationObserver(renameOld).observe(grid, { childList: true });
})();
