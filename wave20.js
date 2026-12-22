/* دراستي — خطة مراجعة قبل الامتحان: توزّع المواد على الأيام الفاضلة */
(() => {
  if (window.__dsExamPlan || typeof window.dsSheet !== 'function') return;
  window.__dsExamPlan = true;
  const { esc, num, ar } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-plan-day{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 12px;background:var(--card-2,#faf7f1);margin:0 0 8px}
  .ds-plan-day h5{margin:0 0 8px;font:800 12px/1.5 Cairo,Tahoma,sans-serif;color:var(--ink,#263a39);display:flex;justify-content:space-between;gap:8px}
  .ds-plan-day h5 span{color:var(--muted,#87918a);font-weight:700;font-size:10.5px}
  .ds-plan-block{border-radius:10px;background:var(--card,#fffdf8);border:1px solid var(--line,#e9e2d6);padding:8px 10px;margin-bottom:6px}
  .ds-plan-block b{display:block;font:800 11.5px/1.5 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e);margin-bottom:4px}
  .ds-plan-item{display:flex;align-items:flex-start;gap:6px;font:600 11px/1.7 Cairo,Tahoma,sans-serif;color:var(--ink-2,#42514f);cursor:pointer}
  .ds-plan-item input{margin-top:3px;accent-color:var(--green,#2f6f5e)}
  .ds-plan-item.done span{text-decoration:line-through;color:var(--muted,#87918a)}
  .ds-plan-today{border-color:var(--green,#2f6f5e);box-shadow:0 0 0 2px var(--green-soft,#eaf2ee) inset}
  `;
  document.head.append(style);

  const key = date => { const d = new Date(date); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const dayName = date => new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date);
  const dateText = date => new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(date);
  const examDate = exam => exam && exam.date ? new Date(exam.date + 'T' + (exam.time || '09:00') + ':00') : null;
  const subjectOf = id => (data.subjects || []).find(subject => subject.id === id);

  const upcomingExams = () => (data.exams || [])
    .filter(exam => exam && exam.date && new Date(exam.date + 'T23:59:59') >= new Date())
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  const ensure = () => {
    if (!data.examPlanDone || typeof data.examPlanDone !== 'object') data.examPlanDone = {};
    return data.examPlanDone;
  };

  const buildPlan = exam => {
    const start = today0();
    const target = exam ? new Date(exam.date + 'T00:00:00') : new Date(start.getTime() + 7 * 864e5);
    let days = Math.round((target - start) / 864e5);
    if (!Number.isFinite(days) || days < 1) days = 1;
    days = Math.min(days, 21);
    const subjects = (data.subjects || []).map(subject => {
      const lessons = (subject.lessons || []).filter(lesson => !lesson.done);
      const tasks = (data.tasks || []).filter(task => !task.done && task.subject === subject.id);
      return { subject, lessons, tasks, weight: lessons.length * 2 + tasks.length + 1 };
    }).filter(entry => entry.subject);
    if (!subjects.length) return { days: [], total: 0 };
    const perDay = days <= 3 ? 3 : days <= 7 ? 2 : 2;
    const totalSlots = days * perDay;
    const weightSum = subjects.reduce((sum, entry) => sum + entry.weight, 0);
    const quota = subjects.map(entry => ({ entry, want: Math.max(1, Math.round(totalSlots * entry.weight / weightSum)) }));
    let used = quota.reduce((sum, item) => sum + item.want, 0);
    while (used > totalSlots) { const biggest = quota.slice().sort((a, b) => b.want - a.want)[0]; if (biggest.want <= 1) break; biggest.want -= 1; used -= 1; }
    while (used < totalSlots) { const biggest = quota.slice().sort((a, b) => b.entry.weight - a.entry.weight)[0]; biggest.want += 1; used += 1; }
    const queue = [];
    quota.forEach(item => { for (let i = 0; i < item.want; i += 1) queue.push(item.entry); });
    // ترتيب متبادل: مايتكررش نفس المادة ورا بعضها لو فيه بديل
    const ordered = [];
    const pool = queue.slice();
    let last = null;
    while (pool.length) {
      let index = pool.findIndex(entry => entry.subject.id !== last);
      if (index < 0) index = 0;
      const [entry] = pool.splice(index, 1);
      ordered.push(entry);
      last = entry.subject.id;
    }
    const plan = [];
    let cursor = 0;
    for (let dayIndex = 0; dayIndex < days; dayIndex += 1) {
      const date = new Date(start.getTime() + dayIndex * 864e5);
      const blocks = [];
      for (let slot = 0; slot < perDay; slot += 1) {
        const entry = ordered[cursor % ordered.length];
        cursor += 1;
        if (!entry) continue;
        const items = [];
        const lesson = entry.lessons.shift();
        if (lesson) items.push({ kind: 'lesson', id: lesson.id, name: lesson.name });
        const task = entry.tasks.shift();
        if (task) items.push({ kind: 'task', id: task.id, name: task.name });
        if (!items.length) items.push({ kind: 'review', id: 'review-' + dayIndex + '-' + slot, name: 'مراجعة سريعة + بطاقات المادة' });
        blocks.push({ subjectId: entry.subject.id, subjectName: entry.subject.name, items });
      }
      plan.push({ date, blocks });
    }
    return { days: plan, total: totalSlots, exam };
  };

  const renderPlan = (host, plan) => {
    const done = ensure();
    if (!plan.days.length) {
      host.innerHTML = '<p class="ds-note">محتاج مواد الأول عشان أقدر أوزّع الخطة.</p>';
      return;
    }
    const todayKey = key(new Date());
    host.innerHTML = plan.days.map(day => {
      const dateKey = key(day.date);
      return '<div class="ds-plan-day' + (dateKey === todayKey ? ' ds-plan-today' : '') + '"><h5>' + esc(dayName(day.date)) + ' ' + esc(dateText(day.date)) + (dateKey === todayKey ? '<span>النهاردة</span>' : '') + '</h5>' +
        day.blocks.map(block => '<div class="ds-plan-block"><b>' + esc(block.subjectName) + '</b>' +
          block.items.map(item => {
            const itemKey = dateKey + '|' + block.subjectId + '|' + item.kind + '|' + item.id;
            const isDone = Boolean(done[itemKey]);
            return '<label class="ds-plan-item' + (isDone ? ' done' : '') + '"><input type="checkbox" data-plan-key="' + esc(itemKey) + '"' + (isDone ? ' checked' : '') + '><span>' + esc(item.name) + '</span></label>';
          }).join('') + '</div>').join('') + '</div>';
    }).join('');
    host.querySelectorAll('[data-plan-key]').forEach(input => input.addEventListener('change', () => {
      const store = ensure();
      if (input.checked) store[input.dataset.planKey] = true; else delete store[input.dataset.planKey];
      input.closest('.ds-plan-item').classList.toggle('done', input.checked);
      if (typeof window.save === 'function') window.save();
    }));
  };

  const openSheet = () => {
    const { body } = window.dsSheet('خطة مراجعة قبل الامتحان');
    const exams = upcomingExams();
    const subjects = data.subjects || [];
    if (!subjects.length) { body.innerHTML = '<p class="ds-note">ضيف موادك الأول، وبعدها هعملّك خطة توزّع المواد على الأيام اللي قبل الامتحان.</p>'; return; }
    body.innerHTML =
      '<p class="ds-note">اختار الامتحان، والتطبيق هيوزّع موادك على الأيام الفاضلة قبله، ويقولك كل يوم تذاكر إيه بالتفصيل.</p>' +
      '<label class="ds-label">الامتحان<select class="ds-select" id="dsPlanExam">' +
      (exams.length
        ? exams.map((exam, index) => {
            const subject = subjectOf(exam.subject);
            return '<option value="' + index + '">' + esc(exam.name) + (subject ? ' · ' + esc(subject.name) : '') + ' · ' + esc(exam.date) + '</option>';
          }).join('')
        : '<option value="none">مفيش امتحانات مسجلة — خطة أسبوع من غير امتحان</option>') +
      '</select></label>' +
      '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsPlanBuild">اعمل الخطة</button></div>' +
      '<div id="dsPlanOut"></div>';

    const out = body.querySelector('#dsPlanOut');
    const run = () => {
      const value = body.querySelector('#dsPlanExam').value;
      const exam = value === 'none' ? null : exams[Number(value)];
      const plan = buildPlan(exam);
      const examWhen = exam ? new Date(exam.date + 'T00:00:00') : null;
      const header = exam
        ? '<div class="ds-stat"><div><strong>' + num(plan.days.length) + '</strong><span>يوم متبقي</span></div><div><strong>' + num(plan.total) + '</strong><span>بلوك مراجعة</span></div><div><strong>' + esc(dayName(examWhen)) + '</strong><span>يوم الامتحان</span></div></div>'
        : '<p class="ds-note">خطة أسبوع من النهاردة.</p>';
      out.innerHTML = header + '<div id="dsPlanDays"></div>' + '<p class="ds-note">كل بلوك فيه دروس لسه مفتوحة أو مهام، وعلّم على اللي خلصته.</p>';
      renderPlan(out.querySelector('#dsPlanDays'), plan);
      try { data.examPlan = { examId: exam ? exam.id : null, examDate: exam ? exam.date : '', builtAt: new Date().toISOString(), days: plan.days.map(day => ({ date: key(day.date), blocks: day.blocks })) }; } catch { /* ignore */ }
    };
    body.querySelector('#dsPlanBuild').addEventListener('click', run);
    run();
  };

  window.dsAddTool({ id: 'exam-plan', label: 'خطة قبل الامتحان', icon: '🧭', open: openSheet });
})();
