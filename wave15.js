/* دراستي — ملخص صوتي للدرس، وتلخيص الدرس في ٥ نقاط */
(() => {
  if (window.__dsVoice || typeof window.dsSheet !== 'function') return;
  window.__dsVoice = true;
  const { esc, num } = window.dsHelpers;

  const lessonsFlat = () => {
    const out = [];
    (data.subjects || []).forEach(subject => (subject.lessons || []).forEach(lesson => out.push({ subject, lesson })));
    return out;
  };
  const sentences = text => String(text || '').split(/[\n\.\!\؟\?]+/).map(part => part.replace(/\s+/g, ' ').trim()).filter(part => part.length > 8);

  const summaryPoints = lesson => {
    const points = [];
    sentences(lesson.notes || '').forEach(sentence => { if (points.length < 5) points.push(sentence); });
    return points;
  };

  const speak = text => {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-EG';
    utterance.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const arabic = voices.find(voice => /ar/i.test(voice.lang));
    if (arabic) utterance.voice = arabic;
    window.speechSynthesis.speak(utterance);
    return true;
  };

  const pickLesson = (title, onPick) => {
    const { body } = window.dsSheet(title);
    const items = lessonsFlat();
    if (!items.length) { body.innerHTML = '<p class="ds-note">ضيف مادة ودروس الأول.</p>'; return; }
    body.innerHTML = '<div class="ds-list">' + items.map((item, index) =>
      '<div class="ds-item"><strong>' + esc(item.lesson.name) + '</strong><small>' + esc(item.subject.name) + (item.lesson.notes ? ' · فيه ملاحظات' : ' · من غير ملاحظات') + '</small>' +
      '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-pick="' + index + '">اختار</button></div></div>').join('') + '</div>';
    body.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click', () => {
      const item = items[Number(button.dataset.pick)];
      body.closest('dialog').close();
      setTimeout(() => onPick(item), 120);
    }));
  };

  const openAudio = () => {
    pickLesson('ملخص صوتي للدرس', ({ subject, lesson }) => {
      const points = summaryPoints(lesson);
      const text = points.length
        ? 'ملخص درس ' + lesson.name + ' في مادة ' + subject.name + '. ' + points.join('. ')
        : 'ملخص درس ' + lesson.name + ' في مادة ' + subject.name + '. لسه مفيش ملاحظات على الدرس ده، اكتب ملاحظاتك الأول وأنا أقراها لك.';
      const { body } = window.dsSheet('ملخص صوتي · ' + lesson.name);
      body.innerHTML = '<p class="ds-note">' + (points.length ? 'هقرا لك ملخص الدرس من ملاحظاتك — تقدر تسمعه وانت ماشي.' : 'الدرس مفيش عليه ملاحظات، فمفيش حاجة أقراها.') + '</p>' +
        '<div class="ds-exp-body">' + esc(text) + '</div>' +
        '<div class="ds-row"><button class="ds-btn" type="button" id="dsVoicePlay">▶ اسمع</button><button class="ds-btn ghost" type="button" id="dsVoiceStop">إيقاف</button></div>' +
        '<p class="ds-note">الصوت من جهازك (مجاني وشغال أوفلاين)، وممكن يختلف من موبايل لموبايل.</p>';
      body.querySelector('#dsVoicePlay').addEventListener('click', () => {
        if (!speak(text)) body.querySelector('#dsVoicePlay').textContent = 'جهازك مش بيدعم النطق';
      });
      body.querySelector('#dsVoiceStop').addEventListener('click', () => { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } });
      const dlg = body.closest('dialog');
      if (dlg) dlg.addEventListener('close', () => { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } });
    });
  };

  const openFive = () => {
    pickLesson('تلخيص الدرس في ٥ نقاط', ({ subject, lesson }) => {
      const points = summaryPoints(lesson);
      const { body } = window.dsSheet('٥ نقاط · ' + lesson.name);
      if (!points.length) {
        body.innerHTML = '<p class="ds-note">الدرس ده مفيش عليه ملاحظات لسه. اكتب ملاحظاتك من «المواد» → الدرس → الملاحظات، وأنا هلخصهم لك في ٥ نقاط.</p>';
        return;
      }
      body.innerHTML = '<p class="ds-note">' + esc(subject.name) + ' · أهم ' + num(points.length) + ' نقاط من ملاحظاتك:</p>' +
        '<div class="ds-list">' + points.map((point, index) => '<div class="ds-item"><strong>' + num(index + 1) + '. ' + esc(point) + '</strong></div>').join('') + '</div>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsFiveSpeak">▶ اسمعهم</button></div>';
      body.querySelector('#dsFiveSpeak').addEventListener('click', () => speak('خمس نقاط من درس ' + lesson.name + '. ' + points.join('. ')));
    });
  };

  window.dsAddTool({ id: 'audio-summary', label: 'ملخص صوتي', icon: '🔊', open: openAudio });
  window.dsAddTool({ id: 'five-points', label: 'تلخيص ٥ نقاط', icon: '5️⃣', open: openFive });
})();
