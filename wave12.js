/* دراستي — صوّر صفحة من الكتاب وتتحوّل نص في الدرس (OCR مجاني على الجهاز) */
(() => {
  if (window.__dsOcr || typeof window.dsSheet !== 'function') return;
  window.__dsOcr = true;
  const { esc, num } = window.dsHelpers;
  const CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0/dist/tesseract.min.js';

  const loadTesseract = () => new Promise((resolve, reject) => {
    if (window.Tesseract) { resolve(window.Tesseract); return; }
    const script = document.createElement('script');
    script.src = CDN;
    script.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('no-tesseract'));
    script.onerror = () => reject(new Error('cdn'));
    document.head.append(script);
  });

  const openSheet = () => {
    const { body } = window.dsSheet('صوّر صفحة وحوّلها نص');
    const subjects = data.subjects || [];
    body.innerHTML =
      '<p class="ds-note">صوّر صفحة من الكتاب، والتطبيق هيحوّلها نص عربي تقدر تلزقه في ملاحظات الدرس. التحويل بيشتغل على جهازك بمكتبة مجانية مفتوحة المصدر (محتاج إنترنت أول مرة بس).</p>' +
      '<label class="ds-label">المادة<select class="ds-select" id="dsOcrSubject">' + (subjects.length ? subjects.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('') : '<option value="">مفيش مواد</option>') + '</select></label>' +
      '<label class="ds-label">الدرس<select class="ds-select" id="dsOcrLesson"></select></label>' +
      '<div class="ds-row"><label class="ds-btn" style="cursor:pointer">📷 اختار صورة<input type="file" id="dsOcrFile" accept="image/*" hidden></label><span class="ds-chip" id="dsOcrState">جاهز</span></div>' +
      '<div id="dsOcrOut"></div>';
    const subjectSelect = body.querySelector('#dsOcrSubject');
    const lessonSelect = body.querySelector('#dsOcrLesson');
    const state = body.querySelector('#dsOcrState');
    const out = body.querySelector('#dsOcrOut');
    const lessonsOf = id => ((subjects.find(s => s.id === id) || {}).lessons || []);
    const paintLessons = () => {
      const lessons = lessonsOf(subjectSelect.value);
      lessonSelect.innerHTML = lessons.length ? lessons.map(l => '<option value="' + esc(l.id) + '">' + esc(l.name) + '</option>').join('') : '<option value="">مفيش دروس</option>';
    };
    subjectSelect.addEventListener('change', paintLessons);
    paintLessons();

    body.querySelector('#dsOcrFile').addEventListener('change', async event => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      out.innerHTML = '<p class="ds-note">بقرا الصورة… أول مرة بياخد وقت أطول عشان ينزّل ملفات التحويل.</p>';
      state.textContent = 'شغال…';
      try {
        const Tesseract = await loadTesseract();
        const worker = await Tesseract.createWorker('ara', 1, {
          logger: message => {
            if (message && typeof message.progress === 'number') state.textContent = 'شغال ' + num(Math.round(message.progress * 100)) + '%';
          }
        });
        const result = await worker.recognize(file);
        await worker.terminate();
        const text = String((result && result.data && result.data.text) || '').trim();
        state.textContent = 'خلص';
        if (!text) { out.innerHTML = '<p class="ds-note">مقدرتش أطلع نص واضح. جرّب صورة أوضح وإضاءة أحسن.</p>'; return; }
        out.innerHTML = '<label class="ds-label">النص اللي طلع<textarea class="ds-textarea" id="dsOcrText" style="min-height:160px">' + esc(text) + '</textarea></label>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="dsOcrSave">ضيفه لملاحظات الدرس</button><button class="ds-btn ghost" type="button" id="dsOcrCopy">انسخ النص</button></div>';
        out.querySelector('#dsOcrCopy').addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(out.querySelector('#dsOcrText').value); state.textContent = 'اتنسخ ✅'; } catch { /* ignore */ }
        });
        out.querySelector('#dsOcrSave').addEventListener('click', () => {
          const lessonId = lessonSelect.value;
          const subject = subjects.find(s => s.id === subjectSelect.value);
          const lesson = subject && (subject.lessons || []).find(item => item.id === lessonId);
          if (!lesson) { alert('اختار درس الأول.'); return; }
          const text2 = out.querySelector('#dsOcrText').value.trim();
          lesson.notes = ((lesson.notes || '').trim() ? lesson.notes.trim() + '\n\n' : '') + text2;
          if (typeof window.save === 'function') window.save();
          state.textContent = 'اتحفظ في الدرس ✅';
        });
      } catch (error) {
        state.textContent = 'مش متاح';
        out.innerHTML = '<p class="ds-note">التحويل التلقائي مش متاح دلوقتي (محتاج إنترنت أول مرة). تقدر تحفظ الصورة نفسها مع الدرس من أداة «ملخصاتي»، أو تكتب النص بإيدك.</p>';
      }
    });
  };

  window.dsAddTool({ id: 'ocr-page', label: 'صوّر صفحة', icon: '📷', open: openSheet });
})();
