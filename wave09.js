/* دراستي — دفتر الأخطاء: يسجّل الغلطات في الأسئلة والمواد، ويرجعلها قبل الامتحان */
(() => {
  if (window.__dsMistakes || typeof window.dsSheet !== 'function') return;
  window.__dsMistakes = true;
  const { esc, num, ar } = window.dsHelpers;

  const list = () => { if (!Array.isArray(data.mistakes)) data.mistakes = []; return data.mistakes; };
  const subjectName = id => { const subject = (data.subjects || []).find(item => item.id === id); return subject ? subject.name : ''; };
  const dayText = value => new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' }).format(new Date(value));

  const guessSubject = () => {
    const programming = (data.subjects || []).find(subject => /برمج|حاسب|كود/.test(subject.name));
    return programming ? programming.id : ((data.subjects || [])[0] || {}).id || '';
  };

  const openReview = (items, onDone) => {
    let index = 0, right = 0;
    const queue = items.filter(item => item.options && item.options.length);
    if (!queue.length) { alert('الأخطاء اللي في الدفتر ملهاش اختيارات (مضافين بإيدك). راجعهم من القائمة.'); return; }
    const { dialog, body } = window.dsSheet('مراجعة الأخطاء');
    const paint = () => {
      if (index >= queue.length) {
        dialog.close();
        if (typeof onDone === 'function') onDone(right);
        return;
      }
      const item = queue[index];
      body.innerHTML = '<div class="ds-exam-top"><span class="ds-chip">' + num(index + 1) + ' من ' + num(queue.length) + '</span><span class="ds-chip">صح ' + num(right) + '</span></div>' +
        '<p class="ds-q">' + esc(item.q) + '</p>' +
        item.options.map((option, i) => '<label class="ds-opt" data-opt="' + i + '"><input type="radio" name="dsReview" value="' + i + '"><span>' + esc(option) + '</span></label>').join('') +
        '<div id="dsReviewFeedback"></div>';
      body.querySelectorAll('input[name="dsReview"]').forEach(input => input.addEventListener('change', () => {
        const picked = Number(input.value);
        const ok = picked === item.a;
        if (ok) right += 1;
        item.reviewedAt = new Date().toISOString();
        item.reviewCount = (item.reviewCount || 0) + 1;
        if (ok) item.fixed = true;
        if (typeof window.save === 'function') window.save();
        body.querySelectorAll('.ds-opt').forEach(opt => {
          const optIndex = Number(opt.dataset.opt);
          if (optIndex === item.a) opt.classList.add('right');
          else if (optIndex === picked) opt.classList.add('wrong');
        });
        body.querySelectorAll('input[name="dsReview"]').forEach(input2 => { input2.disabled = true; });
        body.querySelector('#dsReviewFeedback').innerHTML = '<p class="ds-note">' + (ok ? '✅ صح' : '❌ الصح: ' + esc(item.options[item.a])) + (item.why ? ' — ' + esc(item.why) : '') + '</p>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="dsReviewNext">' + (index === queue.length - 1 ? 'خلصنا' : 'اللي بعده') + '</button></div>';
        body.querySelector('#dsReviewNext').addEventListener('click', () => { index += 1; paint(); });
      }));
    };
    paint();
  };

  const openSheet = () => {
    const { body } = window.dsSheet('دفتر الأخطاء');
    let filter = '';
    const paint = () => {
      const all = list();
      const subjects = (data.subjects || []);
      const shown = filter ? all.filter(item => item.subjectId === filter) : all;
      const pending = all.filter(item => !item.fixed).length;
      body.innerHTML =
        '<p class="ds-note">كل غلطة في الامتحان التجريبي أو الاختبار السريع أو مذاكرة ٥ دقايق بتتسجل هنا لوحدها، وتقدر تضيف غلطة من أي مادة بإيدك. راجعهم قبل الامتحان.</p>' +
        '<div class="ds-stat"><div><strong>' + num(all.length) + '</strong><span>غلطة مسجلة</span></div><div><strong>' + num(pending) + '</strong><span>لسه محتاجة مراجعة</span></div><div><strong>' + num(all.filter(item => item.fixed).length) + '</strong><span>اتظبطت</span></div></div>' +
        '<div class="ds-row">' +
        '<button class="ds-btn" type="button" id="dsMistakeReview"' + (all.length ? '' : ' disabled') + '>راجع أخطاءك</button>' +
        '<button class="ds-btn ghost" type="button" id="dsMistakeAdd">ضيف غلطة</button>' +
        (all.length ? '<button class="ds-btn ghost" type="button" id="dsMistakeClear">امسح الكل</button>' : '') + '</div>' +
        (subjects.length ? '<div class="ds-row">' + ['', ...subjects.map(s => s.id)].map(id =>
          '<button class="ds-chip" type="button" data-filter="' + esc(id) + '" style="border:1px solid ' + (filter === id ? 'var(--green,#2f6f5e)' : 'transparent') + ';cursor:pointer;font-family:inherit">' + esc(id ? subjectName(id) : 'الكل') + '</button>').join('') + '</div>' : '') +
        '<div id="dsMistakeAddBox"></div>' +
        '<div class="ds-list">' + (shown.length
          ? shown.slice(0, 80).map(item => '<div class="ds-item"><strong>' + (item.fixed ? '✅ ' : '') + esc(item.q) + '</strong>' +
              (item.options && item.options.length ? '<small>الصح: ' + esc(item.options[item.a]) + (item.picked != null ? ' · إجابتك: ' + esc(item.options[item.picked]) : '') + '</small>' : '') +
              (item.why ? '<small>' + esc(item.why) + '</small>' : '') +
              '<small>' + esc([item.source || '', item.subjectId ? subjectName(item.subjectId) : '', dayText(item.at)].filter(Boolean).join(' · ')) + '</small>' +
              '<div class="ds-row" style="margin:6px 0 0">' +
              (item.options && item.options.length ? '<button class="ds-btn ghost" type="button" data-solve="' + esc(item.id) + '">راجعها</button>' : '') +
              '<button class="ds-btn ghost" type="button" data-fix="' + esc(item.id) + '">' + (item.fixed ? 'لسه محتاجها' : 'عرفتها') + '</button>' +
              '<button class="ds-btn ghost" type="button" data-rm="' + esc(item.id) + '">شيلها</button></div></div>').join('')
          : '<p class="ds-note">' + (all.length ? 'مفيش أخطاء في المادة دي.' : 'مفيش أخطاء مسجلة. اعمل امتحان تجريبي أو اختبار سريع، أو ضيف غلطة بنفسك.') + '</p>') + '</div>';

      body.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; paint(); }));
      body.querySelector('#dsMistakeReview').addEventListener('click', () => {
        const pool = (filter ? shown : all).filter(item => item.options && item.options.length);
        openReview(pool.slice(), fixed => { paint(); if (fixed) alert('خلصت مراجعة ' + num(pool.length) + ' غلطة، صح منهم ' + num(fixed) + '.'); });
      });
      const box = body.querySelector('#dsMistakeAddBox');
      body.querySelector('#dsMistakeAdd').addEventListener('click', () => {
        box.innerHTML = '<div class="ds-item"><label class="ds-label">المادة<select class="ds-select" id="dsMistakeSubject">' + (data.subjects || []).map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('') + '</select></label>' +
          '<label class="ds-label">السؤال أو الحاجة اللي غلطت فيها<textarea class="ds-textarea" id="dsMistakeQ" placeholder="مثال: نسيت قانون مساحة الدايرة"></textarea></label>' +
          '<label class="ds-label">الصح إيه<textarea class="ds-textarea" id="dsMistakeA" placeholder="اكتب الإجابة الصح"></textarea></label>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="dsMistakeSave">احفظ</button></div></div>';
        const subjectSelect = box.querySelector('#dsMistakeSubject');
        if (subjectSelect && guessSubject()) subjectSelect.value = guessSubject();
        box.querySelector('#dsMistakeSave').addEventListener('click', () => {
          const question = box.querySelector('#dsMistakeQ').value.trim();
          if (!question) { alert('اكتب الغلطة الأول.'); return; }
          list().unshift({ id: 'mk-' + Date.now(), q: question, options: [], a: 0, why: box.querySelector('#dsMistakeA').value.trim(), picked: null, at: new Date().toISOString(), source: 'مضاف بنفسك', subjectId: box.querySelector('#dsMistakeSubject').value || '' });
          if (typeof window.save === 'function') window.save();
          paint();
        });
      });
      body.querySelectorAll('[data-rm]').forEach(button => button.addEventListener('click', () => {
        data.mistakes = list().filter(item => item.id !== button.dataset.rm);
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      }));
      body.querySelectorAll('[data-fix]').forEach(button => button.addEventListener('click', () => {
        const item = list().find(entry => entry.id === button.dataset.fix);
        if (!item) return;
        item.fixed = !item.fixed;
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      }));
      body.querySelectorAll('[data-solve]').forEach(button => button.addEventListener('click', () => {
        const item = list().find(entry => entry.id === button.dataset.solve);
        if (item) openReview([item], () => paint());
      }));
      const clear = body.querySelector('#dsMistakeClear');
      if (clear) clear.addEventListener('click', () => {
        if (!confirm('هتمسح كل الأخطاء المسجلة. متأكد؟')) return;
        data.mistakes = [];
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      });
    };
    paint();
  };

  window.dsAddTool({ id: 'mistakes', label: 'دفتر الأخطاء', icon: '❗', open: openSheet });
})();
