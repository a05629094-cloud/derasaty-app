/* دراستي — مفكرة الأخطاء: كل غلطة بتتسجل وترجع لها قبل الامتحان */
(() => {
  if (window.__dsMistakes || typeof window.dsSheet !== 'function') return;
  window.__dsMistakes = true;
  const { esc, num, ar } = window.dsHelpers;
  const list = () => { if (!Array.isArray(data.mistakes)) data.mistakes = []; return data.mistakes; };

  const openSheet = () => {
    const { body } = window.dsSheet('مفكرة الأخطاء');
    const paint = () => {
      const items = list();
      body.innerHTML =
        '<p class="ds-note">كل سؤال تغلط فيه في الامتحان التجريبي بيتسجل هنا تلقائي، وتقدر تضيف غلطة من أي حاجة بنفسك.</p>' +
        '<div class="ds-row"><span class="ds-chip">' + num(items.length) + ' غلطة مسجلة</span><button class="ds-btn" type="button" id="dsMistakeAdd">ضيف غلطة</button>' + (items.length ? '<button class="ds-btn ghost" type="button" id="dsMistakeClear">امسح الكل</button>' : '') + '</div>' +
        '<div id="dsMistakeAddBox"></div>' +
        '<div class="ds-list">' + (items.length
          ? items.slice(0, 60).map(item => '<div class="ds-item"><strong>' + esc(item.q) + '</strong>' +
              '<small>الصح: ' + esc((item.options && item.options[item.a]) || '—') + (item.picked != null && item.options ? ' · إجابتك: ' + esc(item.options[item.picked]) : '') + '</small>' +
              (item.why ? '<small>' + esc(item.why) + '</small>' : '') +
              '<small>' + esc(item.source || '') + ' · ' + esc(new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' }).format(new Date(item.at))) + '</small>' +
              '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-rm="' + esc(item.id) + '">شيلها</button></div></div>').join('')
          : '<p class="ds-note">مفيش أخطاء مسجلة. اعمل امتحان تجريبي، أو ضيف غلطة بنفسك.</p>') + '</div>';

      const box = body.querySelector('#dsMistakeAddBox');
      body.querySelector('#dsMistakeAdd').addEventListener('click', () => {
        box.innerHTML = '<div class="ds-item"><label class="ds-label">السؤال أو الحاجة اللي غلطت فيها<textarea class="ds-textarea" id="dsMistakeQ" placeholder="مثال: نسيت قانون مساحة الدايرة"></textarea></label>' +
          '<label class="ds-label">الصح إيه<textarea class="ds-textarea" id="dsMistakeA" placeholder="اكتب الإجابة الصح"></textarea></label>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="dsMistakeSave">احفظ</button></div></div>';
        box.querySelector('#dsMistakeSave').addEventListener('click', () => {
          const question = box.querySelector('#dsMistakeQ').value.trim();
          if (!question) { alert('اكتب الغلطة الأول.'); return; }
          list().unshift({ id: 'mk-' + Date.now(), q: question, options: [], a: 0, why: box.querySelector('#dsMistakeA').value.trim(), picked: null, at: new Date().toISOString(), source: 'مضاف بنفسك' });
          if (typeof window.save === 'function') window.save();
          paint();
        });
      });
      body.querySelectorAll('[data-rm]').forEach(button => button.addEventListener('click', () => {
        data.mistakes = list().filter(item => item.id !== button.dataset.rm);
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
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

  window.dsAddTool({ id: 'mistakes', label: 'مفكرة الأخطاء', icon: '❗', open: openSheet });
})();
