/* دراستي — wave two: tomorrow's bag, quick review, lesson source, weekly report
   image, weekly goal with a reward. */
(() => {
  if (!window.render || !window.save) { console.warn('features2: app not ready'); return; }
  const $ = s => document.querySelector(s);
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => new Intl.NumberFormat('ar-EG').format(v);
  const todayKey = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
  const icon = (n) => (window.dsIcon ? window.dsIcon(n) : '');

  data.weeklyGoal = data.weeklyGoal && typeof data.weeklyGoal === 'object' ? data.weeklyGoal : { minutes: 300, reward: 'فترة راحة كاملة من غير مذاكرة', claimed: false };
  data.lastLesson = data.lastLesson && typeof data.lastLesson === 'object' ? data.lastLesson : null;
  data.subjects.forEach(subject => (subject.lessons || []).forEach(lesson => { if (!lesson.source) lesson.source = null; }));

  /* ---------- helpers ---------- */
  const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
  const weekMinutes = () => (data.focusLog || []).filter(entry => entry.finishedAt && new Date(entry.finishedAt) >= weekStart())
    .reduce((sum, entry) => sum + Number(entry.minutes || 25), 0);
  const weekTasksDone = () => Object.entries(data.week || {}).filter(([day]) => new Date(day) >= weekStart()).reduce((sum, [, count]) => sum + Number(count || 0), 0);
  const openTasks = () => (data.tasks || []).filter(task => !task.done);
  const tomorrowExams = () => {
    const d = new Date(); d.setDate(d.getDate() + 1);
    const key = d.toISOString().slice(0, 10);
    return (data.exams || []).filter(exam => exam.date === key);
  };

  /* ---------- tomorrow's bag ---------- */
  const bagMarkup = () => {
    const tasks = openTasks().slice(0, 4);
    const exams = tomorrowExams();
    const sessions = (data.sessions || []).slice().sort((a, b) => String(a.time).localeCompare(String(b.time))).slice(0, 4);
    const rows = [];
    exams.forEach(exam => rows.push(`<li class="bag-row bag-exam"><span class="bag-dot"></span><div><strong>${esc(exam.name)}</strong><small>امتحان بكرة${exam.time ? ' · ' + esc(exam.time) : ''}</small></div></li>`));
    tasks.forEach(task => {
      const subject = (data.subjects || []).find(s => s.id === task.subject);
      rows.push(`<li class="bag-row"><input type="checkbox" class="check-task" data-bag-task="${esc(task.id)}" aria-label="خلّصت ${esc(task.name)}"><div><strong>${esc(task.name)}</strong><small>${esc(subject ? subject.name : 'بدون مادة')}${task.time ? ' · ' + esc(task.time) : ''}</small></div></li>`);
    });
    sessions.forEach(session => rows.push(`<li class="bag-row"><span class="bag-dot"></span><div><strong>${esc(session.title)}</strong><small>${esc(String(session.time))} · ${num(Number(session.duration) || 30)} دقيقة</small></div></li>`));
    const body = rows.length
      ? `<ul class="bag-list">${rows.join('')}</ul>`
      : `<p class="empty-state">مفيش حاجة متأخرة ولا مواعيد بكرة. خدها راحة، أو ضيف مهمة جديدة.</p>`;
    return `<div class="bag-head"><div><p class="eyebrow">جهّز من بدري</p><h2>شنطة بكرة</h2></div><span class="soft-badge">${openTasks().length ? num(openTasks().length) + ' مهمة متبقية' : 'كل حاجة جاهزة'}</span></div>${body}`;
  };

  /* ---------- quick review ---------- */
  const reviewMarkup = () => {
    const last = data.lastLesson;
    if (!last) {
      return `<div class="quick-head"><div><p class="eyebrow">مراجعة سريعة</p><h2>مراجعة سريعة</h2></div></div>
        <p class="empty-state">أول ما تخلّص درس، هيظهر هنا عشان تراجعه بسرعة تاني يوم.</p>`;
    }
    const subject = (data.subjects || []).find(s => s.id === last.subjectId);
    return `<div class="quick-head"><div><p class="eyebrow">مراجعة سريعة</p><h2>آخر درس خلّصته</h2></div><span class="soft-badge">${esc(subject ? subject.name : '')}</span></div>
      <div class="quick-body"><strong>${esc(last.name)}</strong><small>راجعه لمدة ٥ دقايق قبل ما تبدأ النهاردة.</small>
      <div class="quick-actions"><button class="button button-primary" type="button" data-quick-open="${esc(last.subjectId)}">افتح الدرس</button><button class="button button-plain" type="button" data-quick-done>خلصت المراجعة</button></div></div>`;
  };

  /* ---------- weekly goal ---------- */
  const goalMarkup = () => {
    const goal = data.weeklyGoal;
    const minutes = weekMinutes();
    const pct = Math.min(100, Math.round(minutes / Math.max(1, goal.minutes) * 100));
    const reached = minutes >= goal.minutes;
    return `<div class="goal-head"><div><p class="eyebrow">هدف الأسبوع</p><h2>هدفك الأسبوعي</h2></div>
        <label class="goal-input">دقايق الأسبوع<input id="weeklyGoalInput" type="number" min="30" max="3000" step="30" value="${Number(goal.minutes) || 300}"></label></div>
      <div class="goal-bar"><span style="width:${pct}%"></span></div>
      <div class="goal-meta"><strong>${num(minutes)} / ${num(goal.minutes)} دقيقة</strong><span>${pct}%</span></div>
      <div class="goal-reward ${reached ? 'reached' : ''}">
        <div><small>مكافأتك لما توصل</small><strong>${esc(goal.reward || 'اختار مكافأة لنفسك')}</strong></div>
        ${reached && !goal.claimed ? '<button class="button button-light" type="button" data-claim-reward>استلمت المكافأة</button>' : ''}
        ${goal.claimed ? '<span class="goal-claimed">تم استلام المكافأة</span>' : ''}
      </div>
      <button class="text-button goal-edit" type="button" data-edit-reward>تعديل المكافأة</button>`;
  };

  /* ---------- weekly report image ---------- */
  const loadBadge = () => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = 'badge-exact.png';
  });

  const drawReport = async () => {
    const W = 1080, H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const bg = '#F6F1E7', green = '#1E4B3D', ink = '#14322B', muted = '#7F8D85', peach = '#F5C495';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = green; ctx.fillRect(0, 0, W, 250);
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 64px Cairo, Tahoma, sans-serif';
    ctx.fillText('تقريري الأسبوعي', W - 70, 120);
    ctx.font = '500 34px Cairo, Tahoma, sans-serif';
    ctx.fillStyle = '#CFE3D8';
    const rawName = (data.profile && data.profile.name) || '';
    const name = rawName && rawName !== 'طالب دراستي' ? rawName : '';
    ctx.fillText(name ? 'دراستي · ' + name : 'دراستي', W - 70, 180);
    const badge = await loadBadge();
    if (badge) {
      const subWidth = ctx.measureText(name ? 'دراستي · ' + name : 'دراستي').width;
      const size = 64, gap = 14;
      const bx = W - 70 - subWidth - gap - size;
      const by = 180 - 44;
      ctx.save();
      ctx.beginPath(); ctx.arc(bx + size / 2, by + size / 2, size / 2, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(badge, bx, by, size, size);
      ctx.restore();
    }
    const plain = value => new Intl.NumberFormat('en-US').format(Number(value) || 0);
    const stats = [
      ['دقايق المذاكرة', plain(weekMinutes())],
      ['مهام خلّصتها', plain(weekTasksDone())],
      ['سلسلة الالتزام', plain(Number(document.getElementById('studyStreak')?.dataset.days) || 0) + ' يوم'],
      ['بطاقات راجعتها', plain((data.focusLog || []).filter(e => e.finishedAt && new Date(e.finishedAt) >= weekStart()).length)],
    ];
    stats.forEach(([label, value], i) => {
      const y = 320 + i * 190;
      ctx.fillStyle = '#FFFCF7'; ctx.beginPath(); ctx.roundRect(70, y, W - 140, 160, 28); ctx.fill();
      ctx.fillStyle = muted; ctx.font = '600 30px Cairo, Tahoma, sans-serif'; ctx.fillText(label, W - 110, y + 60);
      ctx.fillStyle = ink; ctx.font = '800 62px Cairo, Tahoma, sans-serif'; ctx.fillText(value, W - 110, y + 130);
    });
    ctx.fillStyle = green; ctx.beginPath(); ctx.roundRect(70, H - 210, W - 140, 120, 26); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 40px Cairo, Tahoma, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('خطوة صغيرة كل يوم', W / 2, H - 175);
    ctx.fillStyle = '#F3E7D6'; ctx.font = '600 26px Cairo, Tahoma, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('إعداد: علي أحمد', W / 2, H - 118);
    return canvas;
  };

  const downloadReport = async () => {
    try { await document.fonts.ready; } catch (error) { /* fonts API unavailable */ }
    const canvas = await drawReport();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], 'derasaty-weekly.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'تقريري الأسبوعي — دراستي' }); return; } catch (error) { /* fall through to download */ }
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'derasaty-weekly.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    showToast('تم تنزيل صورة التقرير');
  };

  /* ---------- lesson source dialog ---------- */
  const openSourceDialog = (subjectId, lessonId) => {
    const subject = data.subjects.find(s => s.id === subjectId);
    const lesson = subject && (subject.lessons || []).find(l => l.id === lessonId);
    if (!lesson) return;
    let dialog = $('#sourceDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'sourceDialog';
      dialog.className = 'feature-dialog';
      dialog.innerHTML = `<form method="dialog" id="sourceForm">
        <div class="dialog-header"><div><p class="eyebrow">مصدر الدرس</p><h2 id="sourceLessonName"></h2></div><button class="close-button" value="cancel" aria-label="إغلاق">×</button></div>
        <label>نوع المصدر<select id="sourceType"><option value="book">كتاب / صفحة</option><option value="video">فيديو</option><option value="note">ملاحظة</option></select></label>
        <label>الرابط أو الصفحة<input id="sourceValue" maxlength="300" placeholder="مثال: صفحة ٤٢ أو رابط فيديو"></label>
        <div class="dialog-actions"><button class="button button-primary" id="saveSource" value="default">حفظ</button><button class="button button-plain" value="cancel">إلغاء</button></div>
      </form>`;
      document.body.append(dialog);
      dialog.querySelector('#sourceForm').addEventListener('submit', event => {
        event.preventDefault();
        const subject2 = data.subjects.find(s => s.id === dialog.dataset.subjectId);
        const lesson2 = subject2 && (subject2.lessons || []).find(l => l.id === dialog.dataset.lessonId);
        if (!lesson2) return;
        const value = $('#sourceValue').value.trim();
        lesson2.source = value ? { type: $('#sourceType').value, value } : null;
        save();
        dialog.close();
        showToast(value ? 'تم ربط المصدر بالدرس' : 'تم حذف المصدر');
      });
    }
    dialog.dataset.subjectId = subjectId;
    dialog.dataset.lessonId = lessonId;
    dialog.querySelector('#sourceLessonName').textContent = lesson.name;
    dialog.querySelector('#sourceType').value = lesson.source ? lesson.source.type : 'book';
    dialog.querySelector('#sourceValue').value = lesson.source ? lesson.source.value : '';
    dialog.showModal();
  };

  /* ---------- rendering ---------- */
  let busy = false;
  const renderWaveTwo = () => {
    if (busy) return;
    busy = true;
    try {
      const home = document.querySelector('.app-page[data-app-page="home"]');
      if (home) {
        let bag = home.querySelector('.bag-card');
        if (!bag) { bag = document.createElement('section'); bag.className = 'bag-card card'; }
        const exams = home.querySelector('.exams-card');
        if (exams && bag.previousElementSibling !== exams && bag.parentElement !== home) exams.after(bag);
        else if (!bag.parentElement && home.firstElementChild) home.insertBefore(bag, home.querySelector('header.topbar')?.nextSibling || home.firstElementChild);
        const bagHtml = bagMarkup();
        if (bag.dataset.markup !== bagHtml) { bag.innerHTML = bagHtml; bag.dataset.markup = bagHtml; }

        let quick = home.querySelector('.quick-card');
        if (!quick) { quick = document.createElement('section'); quick.className = 'quick-card card'; bag.after(quick); }
        const quickHtml = reviewMarkup();
        if (quick.dataset.markup !== quickHtml) { quick.innerHTML = quickHtml; quick.dataset.markup = quickHtml; }
      }
      const progress = document.querySelector('#progress');
      if (progress) {
        let goal = progress.querySelector('.goal-card');
        if (!goal) { goal = document.createElement('div'); goal.className = 'goal-card'; progress.append(goal); }
        const goalHtml = goalMarkup();
        if (goal.dataset.markup !== goalHtml) { goal.innerHTML = goalHtml; goal.dataset.markup = goalHtml; }
        let report = progress.querySelector('.report-card');
        if (!report) {
          report = document.createElement('div');
          report.className = 'report-card';
          report.innerHTML = `<div><strong>تقرير الأسبوع بصورة</strong><small>صورة جاهزة فيها ملخص أسبوعك تقدر تحتفظ بها أو تبعتها.</small></div><button class="button button-primary" type="button" data-report>نزّل الصورة</button>`;
          progress.append(report);
        }
      }
      // lesson source links inside the lesson dialog
      const subject = data.subjects.find(s => s.id === activeLessonSubjectId);
      document.querySelectorAll('#lessonList .lesson-row').forEach((row, index) => {
        if (row.querySelector('.lesson-source')) return;
        const lesson = subject && (subject.lessons || [])[index];
        if (!lesson) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'lesson-source';
        button.innerHTML = lesson.source ? icon('book') + '<span>' + esc(String(lesson.source.value).slice(0, 14)) + '</span>' : icon('plus');
        button.title = lesson.source ? 'المصدر: ' + lesson.source.value : 'اربط مصدر للدرس';
        button.addEventListener('click', () => openSourceDialog(subject.id, lesson.id));
        const remove = row.querySelector('.lesson-remove');
        if (remove) remove.before(button); else row.append(button);
      });
    } finally { busy = false; }
  };

  const baseRender = window.render;
  window.render = function waveTwoRender() {
    baseRender.apply(this, arguments);
    renderWaveTwo();
  };

  /* ---------- events ---------- */
  document.addEventListener('change', event => {
    const bagTask = event.target.closest('[data-bag-task]');
    if (bagTask) {
      const task = (data.tasks || []).find(t => t.id === bagTask.dataset.bagTask);
      if (!task) return;
      task.done = bagTask.checked;
      const key = todayKey();
      data.week[key] = Math.max(0, (data.week[key] || 0) + (task.done ? 1 : -1));
      save();
      return;
    }
    if (event.target.id === 'weeklyGoalInput') {
      data.weeklyGoal.minutes = Math.max(30, Math.min(3000, Number(event.target.value) || 300));
      data.weeklyGoal.claimed = false;
      save();
    }
  }, true);

  document.addEventListener('click', event => {
    if (event.target.closest('[data-report]')) { downloadReport(); return; }
    if (event.target.closest('[data-claim-reward]')) { data.weeklyGoal.claimed = true; save(); showToast('مبروك! استلمت مكافأتك 🎉'); return; }
    if (event.target.closest('[data-edit-reward]')) {
      const next = window.prompt('مكافأتك لما توصل لهدف الأسبوع؟', data.weeklyGoal.reward || '');
      if (next !== null) { data.weeklyGoal.reward = next.trim(); data.weeklyGoal.claimed = false; save(); }
      return;
    }
    const quickOpen = event.target.closest('[data-quick-open]');
    if (quickOpen) {
      document.querySelector('.sidebar .nav-link[data-view="subjects"]')?.click();
      openLessonManager(quickOpen.dataset.quickOpen);
      return;
    }
    if (event.target.closest('[data-quick-done]')) { data.lastLesson = null; save(); showToast('تمام، المراجعة خلصت'); }
  }, true);

  // remember the last lesson he finished
  const trackLesson = event => {
    const checkbox = event.target.closest('#lessonList .lesson-row input[type="checkbox"]');
    if (!checkbox) return;
    const row = checkbox.closest('.lesson-row');
    const index = [...row.parentElement.children].indexOf(row);
    const subject = data.subjects.find(s => s.id === activeLessonSubjectId);
    const lesson = subject && (subject.lessons || [])[index];
    if (!lesson) return;
    data.lastLesson = checkbox.checked ? { subjectId: subject.id, name: lesson.name, at: new Date().toISOString() } : null;
    setTimeout(() => save(), 0);
  };
  document.addEventListener('change', trackLesson, true);

  renderWaveTwo();
})();
