/* دراستي — مواعيد التسليم بألوان، وإضافة المهمة لجوجل كالندر */
(() => {
  if (window.__dsDue || typeof window.dsSheet !== 'function') return;
  window.__dsDue = true;
  const { esc, num, ar } = window.dsHelpers;

  const dayKeyOf = value => { const d = new Date(value); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
  const daysLeft = task => {
    if (!task.due) return null;
    const due = new Date(task.due + 'T23:59:59');
    return Math.ceil((due - new Date()) / 864e5);
  };
  const tone = task => {
    const left = daysLeft(task);
    if (left == null) return { color: '#87918a', bg: '#f2efe8', label: 'من غير موعد' };
    if (left < 0) return { color: '#a33', bg: '#fbe9e7', label: 'فات موعده' };
    if (left <= 1) return { color: '#c0392b', bg: '#fbe9e7', label: left === 0 ? 'النهاردة' : 'بكرة' };
    if (left <= 3) return { color: '#b7791f', bg: '#fdf3e0', label: 'فاضل ' + num(left) + ' أيام' };
    return { color: '#2f6f5e', bg: '#eaf2ee', label: 'فاضل ' + num(left) + ' يوم' };
  };

  const style = document.createElement('style');
  style.textContent = `
  .ds-due-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;font:700 10px Cairo,Tahoma,sans-serif;margin-inline-start:6px}
  `;
  document.head.append(style);

  /* ١) ألوان مواعيد التسليم */
  const openDue = () => {
    const { body } = window.dsSheet('مواعيد التسليم بالألوان');
    const paint = () => {
      const tasks = (data.tasks || []).filter(task => !task.done);
      body.innerHTML = '<p class="ds-note">حدّد تاريخ التسليم لكل مهمة، واللون بيقولك إيه اللي قرب: أحمر (بكرة أو أقل)، أصفر (٣ أيام)، أخضر (لسه).</p>' +
        (tasks.length ? '<div class="ds-list">' + tasks.map(task => {
          const t = tone(task);
          return '<div class="ds-item"><strong>' + esc(task.name) + '<span class="ds-due-chip" style="color:' + t.color + ';background:' + t.bg + '">' + esc(t.label) + '</span></strong>' +
            '<div class="ds-row" style="margin:6px 0 0"><input class="ds-input" style="width:150px" type="date" data-due="' + esc(task.id) + '" value="' + esc(task.due || '') + '"></div></div>';
        }).join('') + '</div>' : '<p class="ds-note">مفيش مهام مفتوحة.</p>');
      body.querySelectorAll('[data-due]').forEach(input => input.addEventListener('change', () => {
        const task = (data.tasks || []).find(item => item.id === input.dataset.due);
        if (!task) return;
        task.due = input.value || '';
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      }));
    };
    paint();
  };

  /* ٢) إضافة المهمة لجوجل كالندر */
  const gcalLink = (task, date, time) => {
    const start = new Date(date + 'T' + (time || '09:00') + ':00');
    const end = new Date(start.getTime() + 60 * 60000);
    const fmt = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
    const subject = (data.subjects || []).find(item => item.id === task.subject);
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: task.name,
      dates: fmt(start) + '/' + fmt(end),
      details: 'من تطبيق دراستي' + (subject ? ' · ' + subject.name : '')
    });
    return 'https://calendar.google.com/calendar/render?' + params.toString();
  };

  const openGcal = () => {
    const { body } = window.dsSheet('ضيف المهمة لجوجل كالندر');
    const tasks = (data.tasks || []).filter(task => !task.done);
    if (!tasks.length) { body.innerHTML = '<p class="ds-note">مفيش مهام مفتوحة. ضيف مهمة الأول.</p>'; return; }
    const today = dayKeyOf(new Date());
    body.innerHTML = '<p class="ds-note">اختار المهمة والتاريخ، ودوس «افتح في جوجل كالندر» — هيفتح صفحة الحدث جاهزة وتدوس حفظ.</p>' +
      '<label class="ds-label">المهمة<select class="ds-select" id="dsGcalTask">' + tasks.map(task => '<option value="' + esc(task.id) + '">' + esc(task.name) + '</option>').join('') + '</select></label>' +
      '<label class="ds-label">اليوم<input class="ds-input" type="date" id="dsGcalDate" value="' + esc(tasks[0].due || today) + '"></label>' +
      '<label class="ds-label">الساعة<input class="ds-input" type="time" id="dsGcalTime" value="' + esc(tasks[0].time || '17:00') + '"></label>' +
      '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsGcalGo">افتح في جوجل كالندر</button></div>' +
      '<p class="ds-note">لو التطبيق على الموبايل، جوجل كالندر بيفتح في تاب جديد وبعدها دوس حفظ.</p>';
    const taskSelect = body.querySelector('#dsGcalTask');
    taskSelect.addEventListener('change', () => {
      const task = tasks.find(item => item.id === taskSelect.value);
      if (task && task.time) body.querySelector('#dsGcalTime').value = task.time;
      if (task && task.due) body.querySelector('#dsGcalDate').value = task.due;
    });
    body.querySelector('#dsGcalGo').addEventListener('click', () => {
      const task = tasks.find(item => item.id === taskSelect.value);
      if (!task) return;
      const date = body.querySelector('#dsGcalDate').value || today;
      const time = body.querySelector('#dsGcalTime').value || '09:00';
      task.due = date;
      task.time = time;
      if (typeof window.save === 'function') window.save();
      window.open(gcalLink(task, date, time), '_blank', 'noopener');
    });
  };

  /* لون صغير جنب كل مهمة في القائمة */
  const decorate = () => {
    document.querySelectorAll('#taskList .task-row').forEach(row => {
      if (row.querySelector('.ds-due-chip')) return;
      const nameEl = row.querySelector('.task-copy strong');
      if (!nameEl) return;
      const name = nameEl.textContent.trim();
      const task = (data.tasks || []).find(item => item.name === name && !item.done);
      if (!task || !task.due) return;
      const t = tone(task);
      const chip = document.createElement('span');
      chip.className = 'ds-due-chip';
      chip.style.color = t.color;
      chip.style.background = t.bg;
      chip.textContent = t.label;
      nameEl.after(chip);
    });
  };
  const base = window.render;
  if (typeof base === 'function') {
    window.render = function dsDueRender() { const out = base.apply(this, arguments); decorate(); return out; };
  }
  setTimeout(decorate, 1200);

  window.dsAddTool({ id: 'due-colors', label: 'مواعيد التسليم', icon: '🟢', open: openDue });
  window.dsAddTool({ id: 'gcal', label: 'جوجل كالندر', icon: '📅', open: openGcal });
})();
