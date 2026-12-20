/* دراستي — تحويل الملاحظات لأسئلة أوتوماتيك (بقواعد، من غير ذكاء اصطناعي) */
(() => {
  if (window.__dsNotes2Cards || typeof window.dsSheet !== 'function') return;
  window.__dsNotes2Cards = true;
  const { esc, num } = window.dsHelpers;

  const STOP = ['في', 'من', 'على', 'عن', 'إلى', 'الى', 'هو', 'هي', 'اللي', 'التي', 'الذي', 'أن', 'إن', 'ما', 'لا', 'مع', 'كل', 'بعد', 'قبل', 'بين', 'عشان', 'لأن', 'كان', 'كانت', 'يكون', 'دي', 'ده', 'هذا', 'هذه', 'ثم', 'أو', 'و'];

  const splitSentences = text => String(text || '')
    .split(/[\n\.\!\؟\?]+/)
    .map(part => part.replace(/\s+/g, ' ').trim())
    .filter(part => part.length >= 12);

  const pickKey = sentence => {
    const words = sentence.split(' ').map(word => word.replace(/[«»"'،؛:()]/g, '')).filter(Boolean);
    const candidates = words.filter(word => word.length >= 4 && !STOP.includes(word));
    if (!candidates.length) return '';
    return candidates.sort((a, b) => b.length - a.length)[0];
  };

  const buildQuestions = text => {
    const out = [];
    splitSentences(text).forEach(sentence => {
      const colon = sentence.match(/^(.{3,40})[:：]\s*(.+)$/);
      if (colon) {
        out.push({ question: 'إيه المقصود بـ ' + colon[1].trim() + '؟', answer: colon[2].trim() });
        return;
      }
      const key = pickKey(sentence);
      if (!key) return;
      const blanked = sentence.replace(key, '______');
      if (!blanked.includes('______')) return;
      out.push({ question: 'كمّل: ' + blanked, answer: key });
    });
    return out.slice(0, 40);
  };

  const openSheet = () => {
    const { body } = window.dsSheet('حوّل ملاحظاتك لأسئلة');
    const subjects = data.subjects || [];
    body.innerHTML =
      '<p class="ds-note">الزق ملاحظاتك أو الكلام اللي عايز تحفظه، والأداة هتعمل منه أسئلة (كمّل الفراغ + إيه المقصود بـ) وتضيفها لبطاقات المراجعة بتاعة المادة.</p>' +
      '<label class="ds-label">المادة<select class="ds-select" id="dsQSubject">' + (subjects.length ? subjects.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('') : '<option value="">مفيش مواد</option>') + '</select></label>' +
      '<label class="ds-label">ملاحظاتك<textarea class="ds-textarea" id="dsQNotes" placeholder="مثال: الدالة هي كود ليه اسم بينفذ لما تناديه. return بترجع النتيجة."></textarea></label>' +
      '<div class="ds-row"><button class="ds-btn" type="button" id="dsQMake">اعمل الأسئلة</button><span class="ds-chip" id="dsQCount"></span></div>' +
      '<div id="dsQOut"></div>';
    const out = body.querySelector('#dsQOut');
    const count = body.querySelector('#dsQCount');
    body.querySelector('#dsQMake').addEventListener('click', () => {
      const notes = body.querySelector('#dsQNotes').value;
      const subjectId = body.querySelector('#dsQSubject').value;
      const subject = subjects.find(item => item.id === subjectId);
      if (!subject) { alert('ضيف مادة الأول.'); return; }
      const questions = buildQuestions(notes);
      if (!questions.length) { out.innerHTML = '<p class="ds-note">مفيش جمل كفاية. اكتب جمل كاملة (٦ كلمات أو أكتر) وكل جملة في سطر أو بعد نقطة.</p>'; return; }
      out.innerHTML = '<div class="ds-list">' + questions.map((item, index) =>
        '<div class="ds-item"><strong>' + num(index + 1) + '. ' + esc(item.question) + '</strong><small>الجواب: ' + esc(item.answer) + '</small></div>').join('') + '</div>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsQSave">ضيفهم لبطاقات ' + esc(subject.name) + '</button></div>';
      out.querySelector('#dsQSave').addEventListener('click', () => {
        subject.flashcards = Array.isArray(subject.flashcards) ? subject.flashcards : [];
        questions.forEach(item => subject.flashcards.push({ id: 'fc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), question: item.question, answer: item.answer }));
        if (typeof window.save === 'function') window.save();
        if (typeof window.showToast === 'function') window.dsToast('اتضافوا لبطاقات ' + subject.name);
        out.innerHTML = '<p class="ds-note">تم ✅ اتضافوا لبطاقات ' + esc(subject.name) + ' (' + num(questions.length) + ' بطاقة). افتحهم من «المواد» → بطاقات.</p>';
      });
      count.textContent = num(questions.length) + ' سؤال';
    });
  };

  window.dsAddTool({ id: 'notes-to-questions', label: 'ملاحظات → أسئلة', icon: '❓', open: openSheet });
})();
