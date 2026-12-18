/* دراستي — wave one features:
   1) subject progress counters, 2) exam countdown, 3) grade calculator,
   4) spaced flashcard review, 5) .ics calendar export,
   plus student-made subjects (add / rename / delete with colour + icon). */
(() => {
  if (!window.render || !window.save) { console.warn('features: app not ready'); return; }
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayKey = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
  const addDays = (days) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
  const num = value => new Intl.NumberFormat('ar-EG').format(value);
  const SUBJECT_COLORS = ['#DCEBE1', '#FBE3C8', '#E3E8F7', '#F7DFE3', '#EFE4F7', '#E6EFE0'];
  const SUBJECT_ICONS = ['أ', 'ب', 'ج', 'د', 'A', 'B', 'C', 'D', 'هـ', 'و'];

  /* ---------------- data model + one-time backup ---------------- */
  const BACKUP_KEY = 'derasaty-backup-before-v2';
  if (!localStorage.getItem(BACKUP_KEY)) {
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify(data)); } catch (error) { console.warn('backup failed', error); }
  }
  data.exams = Array.isArray(data.exams) ? data.exams : [];
  data.grades = Array.isArray(data.grades) ? data.grades : [];
  data.gradeTarget = Number(data.gradeTarget) || 85;
  data.subjects.forEach(subject => {
    (subject.flashcards || []).forEach(card => {
      if (typeof card.step !== 'number') card.step = 0;
      if (typeof card.dueAt !== 'string') card.dueAt = '';
    });
  });

  const dueCards = () => {
    const today = todayKey();
    const out = [];
    data.subjects.forEach(subject => (subject.flashcards || []).forEach(card => {
      if (!card.dueAt || card.dueAt <= today) out.push({ subject, card });
    }));
    return out;
  };

  /* ---------------- exams ---------------- */
  const examDate = exam => new Date(`${exam.date}T${(exam.time || '09:00')}:00`);
  const upcomingExams = () => data.exams.slice()
    .filter(exam => exam.date)
    .sort((a, b) => examDate(a) - examDate(b));
  const countdownParts = exam => {
    const diff = examDate(exam) - new Date();
    if (diff <= 0) return null;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return { days, hours, minutes };
  };

  const examsMarkup = () => {
    const exams = upcomingExams();
    const next = exams.find(exam => countdownParts(exam));
    const head = `<div class="exams-head"><div><p class="eyebrow">خطّط قبل الموعد</p><h2>امتحاناتي القادمة</h2></div><button class="text-button" type="button" data-exam-add>امتحان</button></div>`;
    if (!exams.length) {
      return head + `<div class="empty-invite"><strong>مفيش امتحانات مسجلة</strong><p>أضف امتحانك وموعده وهيفضل العدّاد قدامك.</p><button class="button button-light" type="button" data-exam-add>أضف امتحان</button></div>`;
    }
    let body = '';
    if (next) {
      const parts = countdownParts(next);
      const subject = data.subjects.find(item => item.id === next.subject);
      body += `<div class="exams-next"><div><div class="exam-name">${esc(next.name)}</div><div class="exam-meta">${esc(subject ? subject.name : 'بدون مادة')} · ${esc(next.date)}${next.time ? ' · ' + esc(next.time) : ''}</div></div>
        <div class="exam-countdown"><b>${num(parts.days)}<small>يوم</small></b><b>${num(parts.hours)}<small>ساعة</small></b><b>${num(parts.minutes)}<small>دقيقة</small></b></div></div>`;
    }
    const rest = exams.slice(0, 5).map(exam => {
      const parts = countdownParts(exam);
      const subject = data.subjects.find(item => item.id === exam.subject);
      const label = parts ? (parts.days === 0 ? 'النهاردة' : `باقي ${num(parts.days)} يوم`) : 'خلص';
      return `<div class="exam-row"><div><div class="exam-name">${esc(exam.name)}</div><div class="exam-meta">${esc(subject ? subject.name : 'بدون مادة')} · ${esc(exam.date)}</div></div>
        <div style="display:flex;align-items:center;gap:8px"><span class="exam-chip ${parts ? (parts.days <= 3 ? 'soon' : '') : 'past'}">${label}</span><button class="exam-remove" type="button" data-exam-remove="${esc(exam.id)}" aria-label="حذف الامتحان">×</button></div></div>`;
    }).join('');
    return head + body + `<div class="exam-list">${rest}</div>`;
  };

  const openExamDialog = () => {
    let dialog = $('#examDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'examDialog';
      dialog.className = 'feature-dialog';
      dialog.innerHTML = `<form method="dialog" id="examForm">
        <div class="dialog-header"><div><p class="eyebrow">موعد جديد</p><h2>أضف امتحان</h2></div><button class="close-button" value="cancel" aria-label="إغلاق">×</button></div>
        <label>اسم الامتحان<input id="examName" maxlength="60" required placeholder="مثال: امتحان الرياضيات"></label>
        <label>المادة<select id="examSubject"></select></label>
        <label>التاريخ<input id="examDate" type="date" required></label>
        <label>الوقت<input id="examTime" type="time" value="09:00"></label>
        <div class="dialog-actions"><button class="button button-primary" id="saveExam" value="default">حفظ</button><button class="button button-plain" value="cancel">إلغاء</button></div>
      </form>`;
      document.body.append(dialog);
      dialog.querySelector('#examForm').addEventListener('submit', event => {
        event.preventDefault();
        const name = $('#examName').value.trim();
        const date = $('#examDate').value;
        if (!name || !date) return;
        data.exams.push({ id: makeId(), name, subject: $('#examSubject').value, date, time: $('#examTime').value || '09:00' });
        save();
        dialog.close();
        showToast('تمت إضافة الامتحان');
      });
    }
    const select = dialog.querySelector('#examSubject');
    select.innerHTML = `<option value="">بدون مادة</option>` + data.subjects.map(subject => `<option value="${esc(subject.id)}">${esc(subject.name)}</option>`).join('');
    dialog.querySelector('#examDate').value = addDays(7);
    dialog.showModal();
  };

  /* ---------------- grade calculator ---------------- */
  const gradeStats = () => {
    const rows = data.grades.filter(row => Number(row.outOf) > 0 && Number(row.weight) > 0);
    const totalWeight = rows.reduce((sum, row) => sum + Number(row.weight), 0);
    const earned = rows.reduce((sum, row) => sum + (Number(row.mark) / Number(row.outOf)) * Number(row.weight), 0);
    const current = totalWeight ? earned / totalWeight * 100 : 0;
    const remainingWeight = Math.max(0, 100 - totalWeight);
    const target = Number(data.gradeTarget) || 85;
    const needed = remainingWeight > 0 ? Math.max(0, (target - earned) / remainingWeight * 100) : null;
    return { rows, totalWeight, earned, current, remainingWeight, target, needed };
  };

  const gradesMarkup = () => {
    const stats = gradeStats();
    const rows = data.grades.map((row, index) => `<div class="grade-row" data-grade-row="${index}">
        <input data-grade-field="name" value="${esc(row.name || '')}" placeholder="اسم التقييم" maxlength="40">
        <input data-grade-field="mark" value="${row.mark === '' || row.mark == null ? '' : esc(row.mark)}" type="number" step="0.5" placeholder="الدرجة">
        <input data-grade-field="outOf" value="${esc(row.outOf ?? '')}" type="number" step="0.5" placeholder="من">
        <input data-grade-field="weight" value="${esc(row.weight ?? '')}" type="number" step="1" placeholder="الوزن %">
        <button class="grade-del" type="button" data-grade-del="${index}" aria-label="حذف">×</button>
      </div>`).join('');
    const neededText = stats.needed == null
      ? 'كل الدرجات مسجلة — النتيجة النهائية ظاهرة فوق.'
      : (stats.needed > 100
        ? `محتاج ${num(Math.round(stats.needed))}% في الباقي، وده أكتر من ١٠٠٪ — زوّد وزن أو هدف أقل.`
        : `محتاج ${num(Math.round(stats.needed))}% في الامتحان الجاي (${num(stats.remainingWeight)}% من الدرجة) عشان توصل لـ${num(stats.target)}%.`);
    return `<div class="grade-card">
      <h3>حاسبة الدرجات</h3>
      <p class="grade-note">اكتب كل تقييم ودرجته ووزنه، والتطبيق يحسب اللي محتاجه في الجاي.</p>
      <div class="grade-target">هدفي النهائي <input id="gradeTargetInput" type="number" min="1" max="100" value="${stats.target}"> %</div>
      <div class="grade-rows">${rows}</div>
      <div class="grade-actions"><button type="button" data-grade-add>أضف تقييم</button></div>
      <div class="grade-result" style="margin-top:10px"><div><span>المتوسط الحالي (${num(Math.round(stats.totalWeight))}% من الدرجة)</span><br><strong>${num(Math.round(stats.current))}%</strong></div><span style="max-width:230px;text-align:left">${neededText}</span></div>
    </div>`;
  };

  /* ---------------- review ---------------- */
  const reviewMarkup = () => {
    const due = dueCards();
    return `<div class="review-card">
      <h3>مراجعة النهاردة</h3>
      <p class="review-note">البطاقة اللي بتغلط فيها ترجعلك بكرة، ولو غلطت تاني ترجعلك بعد ٣ أيام.</p>
      <div class="review-count"><div><strong>${num(due.length)}</strong> <span>بطاقة مستحقة النهاردة</span></div>
        <button class="button button-primary" type="button" data-review-start ${due.length ? '' : 'disabled style="opacity:.5;cursor:default"'}>ابدأ المراجعة</button></div>
    </div>`;
  };

  const openReviewDialog = () => {
    const queue = dueCards();
    let index = 0, revealed = false;
    let dialog = $('#reviewDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'reviewDialog';
      dialog.className = 'review-dialog';
      document.body.append(dialog);
      dialog.addEventListener('click', event => {
        if (event.target.closest('[data-review-close]')) dialog.close();
      });
    }
    const draw = () => {
      if (index >= queue.length) {
        dialog.innerHTML = `<div class="dialog-header"><div><p class="eyebrow">مراجعة</p><h2>خلصت المراجعة</h2></div><button class="close-button" type="button" data-review-close aria-label="إغلاق">×</button></div>
          <div class="review-empty">راجع ${num(queue.length)} بطاقة. البطاقات اللي غلطت فيها هترجعلك بكرة.</div>`;
        return;
      }
      const { subject, card } = queue[index];
      dialog.innerHTML = `<div class="dialog-header"><div><p class="eyebrow">${esc(subject.name)}</p><h2>مراجعة سريعة</h2></div><button class="close-button" type="button" data-review-close aria-label="إغلاق">×</button></div>
        <div class="review-progress">بطاقة ${num(index + 1)} من ${num(queue.length)}</div>
        <div class="review-question">${esc(card.question)}</div>
        ${revealed ? `<div class="review-answer">${esc(card.answer)}</div>` : `<div class="review-buttons"><button type="button" data-review-reveal>إظهار الإجابة</button></div>`}
        ${revealed ? `<div class="review-buttons"><button type="button" data-review-right>عرفتها</button><button class="wrong" type="button" data-review-wrong>مش عارفها</button></div>` : ''}`;
    };
    const answer = correct => {
      const { card } = queue[index];
      if (correct) { card.step = 3; card.dueAt = addDays(7); }
      else { card.step = card.step >= 1 ? 2 : 1; card.dueAt = addDays(card.step === 1 ? 1 : 3); }
      card.lastResult = correct ? 'right' : 'wrong';
      index += 1; revealed = false;
      save(); draw();
    };
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-review-reveal]')) { revealed = true; draw(); return; }
      if (event.target.closest('[data-review-right]')) { answer(true); return; }
      if (event.target.closest('[data-review-wrong]')) { answer(false); }
    });
    draw();
    dialog.showModal();
  };

  /* ---------------- calendar export ---------------- */
  const pad = value => String(value).padStart(2, '0');
  const icsDate = date => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
  const buildIcs = () => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Derasaty//Study planner//AR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:دراستي'];
    const today = new Date();
    data.sessions.forEach(session => {
      const parsed = typeof parseSessionTime === 'function' ? parseSessionTime(session.time) : null;
      if (!parsed) return;
      const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), parsed.hour, parsed.minute, 0);
      const end = new Date(start.getTime() + (Number(session.duration) || 30) * 60000);
      lines.push('BEGIN:VEVENT', `UID:${session.id || makeId()}@derasaty`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`,
        `SUMMARY:${String(session.title || 'جلسة دراسة').replace(/[\n,;]/g, ' ')}`,
        `DESCRIPTION:${String((data.subjects.find(item => item.id === session.subject) || {}).name || 'دراستي').replace(/[\n,;]/g, ' ')}`, 'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:موعد المذاكرة', 'END:VALARM', 'END:VEVENT');
    });
    data.exams.forEach(exam => {
      if (!exam.date) return;
      const start = examDate(exam);
      const end = new Date(start.getTime() + 90 * 60000);
      lines.push('BEGIN:VEVENT', `UID:${exam.id || makeId()}@derasaty`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`,
        `SUMMARY:${String('امتحان: ' + exam.name).replace(/[\n,;]/g, ' ')}`, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:امتحان بكرة', 'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  };
  const downloadIcs = () => {
    if (!data.sessions.length && !data.exams.length) { showToast('مفيش جلسات أو امتحانات تتصدّر'); return; }
    const blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'derasaty.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    showToast('تم تنزيل ملف التقويم');
  };

  /* ---------------- subjects: add / rename ---------------- */
  let editingSubjectId = null;
  const openSubjectDialog = (subject = null) => {
    editingSubjectId = subject ? subject.id : null;
    let dialog = $('#subjectDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'subjectDialog';
      dialog.className = 'subject-dialog';
      dialog.innerHTML = `<form method="dialog" id="subjectForm">
        <div class="dialog-header"><div><p class="eyebrow">موادك</p><h2 id="subjectDialogTitle">أضف مادة</h2></div><button class="close-button" value="cancel" aria-label="إغلاق">×</button></div>
        <label>اسم المادة<input id="subjectName" maxlength="40" required placeholder="مثال: الرياضيات"></label>
        <label>الشكل</label><div class="icon-row" id="subjectIcons"></div>
        <div class="dialog-actions"><button class="button button-primary" id="saveSubject" value="default">حفظ</button><button class="button button-plain" value="cancel">إلغاء</button></div>
      </form>`;
      document.body.append(dialog);
      dialog.querySelector('#subjectForm').addEventListener('submit', event => {
        event.preventDefault();
        const name = $('#subjectName').value.trim();
        if (!name) return;
        const color = (editingSubjectId && (data.subjects.find(item => item.id === editingSubjectId) || {}).color) || SUBJECT_COLORS[0];
        const icon = dialog.querySelector('.icon-pick.selected')?.dataset.icon || SUBJECT_ICONS[0];
        if (editingSubjectId) {
          const subject = data.subjects.find(item => item.id === editingSubjectId);
          if (subject) { subject.name = name; subject.color = color; subject.icon = icon; }
        } else {
          data.subjects.push({ id: makeId(), name, color, icon, detail: '', lessons: [], flashcards: [] });
        }
        save();
        dialog.close();
        showToast(editingSubjectId ? 'تم تعديل المادة' : 'تمت إضافة المادة');
      });
    }
    dialog.querySelector('#subjectDialogTitle').textContent = subject ? 'تعديل المادة' : 'أضف مادة';
    dialog.querySelector('#subjectName').value = subject ? subject.name : '';
    const icons = dialog.querySelector('#subjectIcons');
    if (Array.isArray(window.DS_ICON_CHOICES) && window.DS_ICON_CHOICES.length && typeof window.DS_ICON_SVG === 'function') {
      const current = subject && window.DS_ICON_CHOICES.some(choice => choice.key === subject.icon) ? subject.icon : '';
      icons.classList.add('icon-row-shapes');
      icons.innerHTML = window.DS_ICON_CHOICES.map(choice =>
        `<button class="icon-pick shape-pick${current === choice.key ? ' selected' : ''}" type="button" data-icon="${choice.key}" title="${choice.label}" aria-label="${choice.label}">${window.DS_ICON_SVG(choice.key)}</button>`).join('');
    } else {
      icons.innerHTML = SUBJECT_ICONS.map(icon => `<button class="icon-pick${(subject ? subject.icon : SUBJECT_ICONS[0]) === icon ? ' selected' : ''}" type="button" data-icon="${icon}">${icon}</button>`).join('');
    }
    dialog.showModal();
  };

  /* ---------------- feature rendering ---------------- */
  let rendering = false;
  const renderFeatures = () => {
    if (rendering) return;
    rendering = true;
    try {
      const home = document.querySelector('.app-page[data-app-page="home"]');
      if (home) {
        let exams = home.querySelector('.exams-card');
        if (!exams) {
          exams = document.createElement('section');
          exams.className = 'exams-card';
          const hero = home.querySelector('#heroPanel');
          if (hero) hero.before(exams); else home.prepend(exams);
        }
        const markup = examsMarkup();
        if (exams.dataset.markup !== markup) { exams.innerHTML = markup; exams.dataset.markup = markup; }
      }
      const preview = document.querySelector('.home-task-preview');
      if (preview && !preview.children.length && !preview.dataset.empty) {
        preview.dataset.empty = '1';
        preview.innerHTML = '<p class="empty-state">مفيش مهام النهاردة. ضيف مهمة من صفحة المهام.</p>';
      }
      const progress = document.querySelector('#progress');
      if (progress) {
        let review = progress.querySelector('.review-card');
        if (!review) { review = document.createElement('div'); review.className = 'review-card-host'; progress.append(review); }
        const markup = reviewMarkup();
        if (review.dataset.markup !== markup) { review.innerHTML = markup; review.dataset.markup = markup; }
        let grade = progress.querySelector('.grade-card');
        if (!grade) { grade = document.createElement('div'); grade.className = 'grade-card-host'; progress.append(grade); }
        const gradeMarkup = gradesMarkup();
        if (grade.dataset.markup !== gradeMarkup) { grade.innerHTML = gradeMarkup; grade.dataset.markup = gradeMarkup; }
      }
      const schedule = document.querySelector('#schedule');
      if (schedule && !schedule.querySelector('#exportCalendar')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.id = 'exportCalendar';
        button.className = 'outline-button';
        button.style.marginTop = '10px';
        button.textContent = 'تصدير الجدول للتقويم (.ics)';
        button.addEventListener('click', downloadIcs);
        schedule.append(button);
      }
      // subject cards: rename affordance + empty state
      document.querySelectorAll('#subjectList .subject-card').forEach(card => {
        const index = [...card.parentElement.children].indexOf(card);
        const subject = data.subjects[index];
        if (!subject || card.querySelector('.subject-edit')) return;
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'subject-edit';
        edit.textContent = 'تعديل';
        edit.setAttribute('aria-label', 'تعديل ' + subject.name);
        edit.addEventListener('click', () => openSubjectDialog(subject));
        const remove = card.querySelector('.subject-remove');
        if (remove) remove.before(edit); else card.append(edit);
      });
    } finally { rendering = false; }
  };

  const baseRender = window.render;
  window.render = function wrappedRender() {
    baseRender.apply(this, arguments);
    renderFeatures();
  };

  /* ---------------- delegated events ---------------- */
  document.addEventListener('click', event => {
    if (event.target.closest('[data-exam-add]')) { openExamDialog(); return; }
    const removeExam = event.target.closest('[data-exam-remove]');
    if (removeExam) { data.exams = data.exams.filter(exam => exam.id !== removeExam.dataset.examRemove); save(); return; }
    if (event.target.closest('[data-review-start]')) { openReviewDialog(); return; }
    if (event.target.closest('[data-grade-add]')) {
      data.grades.push({ id: makeId(), name: '', mark: '', outOf: 100, weight: 20 });
      save();
      return;
    }
    const gradeDel = event.target.closest('[data-grade-del]');
    if (gradeDel) { data.grades.splice(Number(gradeDel.dataset.gradeDel), 1); save(); return; }
    const icon = event.target.closest('.icon-pick');
    if (icon) { icon.parentElement.querySelectorAll('.icon-pick').forEach(item => item.classList.remove('selected')); icon.classList.add('selected'); return; }
    const addSubject = event.target.closest('#addSubject, #emptyAddSubject');
    if (addSubject) { event.preventDefault(); event.stopImmediatePropagation(); openSubjectDialog(); return; }
    const addAll = event.target.closest('#addAllSubjects');
    if (addAll) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const preset = Array.isArray(window.DS_SUBJECT_PRESET) ? window.DS_SUBJECT_PRESET : [];
      if (!preset.length) return;
      const normalize = value => String(value || '').replace(/\s+/g, ' ').trim();
      const existing = new Set((data.subjects || []).map(subject => normalize(subject.name)));
      let added = 0;
      preset.forEach((name, index) => {
        if (existing.has(normalize(name))) return;
        const glyph = (window.DS_ICON_CHOICES || []).find(choice => choice.label.indexOf(name.replace('اللغة ', '')) === 0);
        data.subjects.push({
          id: makeId(),
          name,
          color: SUBJECT_COLORS[(data.subjects.length + index) % SUBJECT_COLORS.length],
          icon: 'style1:' + (typeof window.DS_defaultGlyph === 'function' ? window.DS_defaultGlyph(name) : ''),
          detail: 'مادة دراسية',
          lessons: [],
          flashcards: []
        });
        existing.add(normalize(name));
        added += 1;
      });
      if (added) { save(); showToast(added + ' مادة اتضافت'); }
      else showToast('كل المواد موجودة عندك بالفعل');
    }
  }, true);

  document.addEventListener('change', event => {
    const field = event.target.closest('[data-grade-field]');
    if (field) {
      const row = field.closest('[data-grade-row]');
      const index = Number(row.dataset.gradeRow);
      if (!data.grades[index]) return;
      const key = field.dataset.gradeField;
      data.grades[index][key] = key === 'name' ? field.value : (field.value === '' ? '' : Number(field.value));
      save();
      return;
    }
    if (event.target.id === 'gradeTargetInput') { data.gradeTarget = Math.max(1, Math.min(100, Number(event.target.value) || 85)); save(); }
  }, true);

  renderFeatures();
})();
