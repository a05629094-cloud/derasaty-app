/* دراستي — جدولي: جدول الحصص، الحصة الجاية، حصص بكرة، وواجب على كل مادة */
(() => {
  if (window.__dsTimetable || typeof window.dsSheet !== 'function') return;
  window.__dsTimetable = true;
  const { esc, num, ar } = window.dsHelpers;

  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const DEFAULT_TIMES = ['07:30', '08:15', '09:00', '09:45', '10:30', '11:15', '12:00', '12:45'];
  const style = document.createElement('style');
  style.textContent = `
  .ds-tt-row{display:grid;grid-template-columns:44px 1fr 1fr;gap:6px;align-items:center;margin-bottom:6px}
  .ds-tt-row span{font:800 11px/1.4 Cairo,Tahoma,sans-serif;color:var(--muted,#87918a);text-align:center}
  .ds-tt-row input{width:100%;border:1px solid var(--line,#e9e2d6);border-radius:10px;padding:7px 8px;font:600 11px Cairo,Tahoma,sans-serif;background:var(--card,#fffdf8);color:var(--ink,#263a39);box-sizing:border-box}
  .ds-tt-now{border:1px solid var(--green-line,#cfe0d8);background:var(--green-soft,#eaf2ee);border-radius:16px;padding:12px;margin:10px 0}
  .ds-tt-now strong{display:block;font:800 14px/1.6 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e)}
  .ds-tt-now small{display:block;color:var(--muted,#87918a);font:600 10.5px/1.7 Cairo,Tahoma,sans-serif}
  .ds-tt-item{display:flex;justify-content:space-between;gap:8px;align-items:center;border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:8px 10px;margin-bottom:6px;background:var(--card-2,#faf7f1)}
  .ds-tt-item b{font:700 11.5px/1.5 Cairo,Tahoma,sans-serif}
  .ds-tt-item small{display:block;color:var(--muted,#87918a);font:600 10px/1.6 Cairo,Tahoma,sans-serif}
  .ds-tt-tabs{display:flex;gap:6px;margin-bottom:10px}
  .ds-tt-tab{border:1px solid var(--line,#e9e2d6);background:var(--card,#fffdf8);border-radius:999px;padding:6px 12px;font:700 11px Cairo,Tahoma,sans-serif;cursor:pointer;color:var(--ink-2,#42514f)}
  .ds-tt-tab.active{background:var(--green,#2f6f5e);border-color:var(--green,#2f6f5e);color:#fff}
  `;
  document.head.append(style);

  const table = () => {
    if (!data.timetable || typeof data.timetable !== 'object') data.timetable = {};
    return data.timetable;
  };
  const times = () => {
    if (!Array.isArray(data.timetableTimes) || !data.timetableTimes.length) data.timetableTimes = DEFAULT_TIMES.slice();
    return data.timetableTimes;
  };
  const dayRows = day => (table()[day] || []).slice().sort((a, b) => Number(a.period) - Number(b.period));
  const subjectName = id => { const subject = (data.subjects || []).find(item => item.id === id); return subject ? subject.name : ''; };
  const periodStart = period => {
    const value = times()[Number(period) - 1] || '';
    const match = String(value).match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const date = new Date();
    date.setHours(Number(match[1]), Number(match[2]), 0, 0);
    return date;
  };
  const minutesText = ms => {
    const total = Math.max(0, Math.round(ms / 60000));
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h && m) return num(h) + ' ساعة و' + num(m) + ' دقيقة';
    if (h) return num(h) + ' ساعة';
    return num(m) + ' دقيقة';
  };

  const nextClass = () => {
    const now = new Date();
    for (let offset = 0; offset < 8; offset += 1) {
      const day = (now.getDay() + offset) % 7;
      const rows = dayRows(day);
      for (const row of rows) {
        const start = periodStart(row.period);
        if (!start) continue;
        const at = new Date(now);
        at.setDate(now.getDate() + offset);
        at.setHours(start.getHours(), start.getMinutes(), 0, 0);
        if (at > now) return { row, at, day, offset };
      }
    }
    return null;
  };

  const addHomework = (row, subjectId) => {
    const name = window.prompt('الواجب إيه؟', 'واجب ' + (subjectName(subjectId) || row.subject || ''));
    if (!name) return;
    const due = new Date();
    due.setDate(due.getDate() + 1);
    data.tasks = data.tasks || [];
    data.tasks.push({ id: (window.makeId ? window.makeId() : 't-' + Date.now()), name: name.trim(), subject: subjectId || '', time: '', done: false, emoji: '📝', due: due.toISOString().slice(0, 10), createdAt: new Date().toISOString() });
    if (typeof window.save === 'function') window.save();
    alert('اتضاف في مهامك ✅');
  };

  const renderClass = (row, dayIndex) => {
    const subjectId = row.subjectId || '';
    const label = subjectName(subjectId) || row.subject || 'مادة';
    const start = periodStart(row.period);
    const timeText = start ? new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit' }).format(start) : '';
    return '<div class="ds-tt-item"><div><b>' + num(row.period) + '. ' + esc(label) + (row.teacher ? ' — ' + esc(row.teacher) : '') + '</b>' +
      '<small>' + esc(timeText) + (row.room ? ' · قاعة ' + esc(row.room) : '') + '</small></div>' +
      '<button class="ds-btn ghost" type="button" data-hw="' + dayIndex + '|' + esc(row.period) + '">+ واجب</button></div>';
  };

  const openSheet = (initialTab) => {
    const { body } = window.dsSheet('جدولي');
    let tab = initialTab || 'today';
    let editDay = new Date().getDay();

    const paint = () => {
      const now = nextClass();
      const today = new Date().getDay();
      const tomorrow = (today + 1) % 7;
      const todayRows = dayRows(today);
      const tomorrowRows = dayRows(tomorrow);
      body.innerHTML =
        '<div class="ds-tt-tabs">' +
        '<button class="ds-tt-tab' + (tab === 'today' ? ' active' : '') + '" data-tab="today" type="button">النهاردة</button>' +
        '<button class="ds-tt-tab' + (tab === 'tomorrow' ? ' active' : '') + '" data-tab="tomorrow" type="button">بكرة</button>' +
        '<button class="ds-tt-tab' + (tab === 'edit' ? ' active' : '') + '" data-tab="edit" type="button">الجدول</button>' +
        '</div>' +
        (tab === 'today'
          ? (now
              ? '<div class="ds-tt-now"><strong>الحصة الجاية: ' + esc(subjectName(now.row.subjectId) || now.row.subject || 'مادة') + (now.row.teacher ? ' — ' + esc(now.row.teacher) : '') + '</strong>' +
                '<small>' + esc(DAYS[now.day]) + (now.offset ? ' (بعد ' + num(now.offset) + ' يوم)' : '') + ' · الحصة ' + num(now.row.period) + ' · ' + esc(new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit' }).format(now.at)) + '</small>' +
                '<small>فاضل ' + esc(minutesText(now.at - new Date())) + '</small></div>'
              : '<p class="ds-note">مفيش حصص مسجلة جاية. ضيف جدولك من تاب «الجدول».</p>') +
            (todayRows.length ? '<p class="ds-label">حصص النهاردة</p>' + todayRows.map(row => renderClass(row, today)).join('') : '')
          : '') +
        (tab === 'tomorrow'
          ? (tomorrowRows.length ? '<p class="ds-label">حصص ' + esc(DAYS[tomorrow]) + '</p>' + tomorrowRows.map(row => renderClass(row, tomorrow)).join('') : '<p class="ds-note">مفيش حصص مسجلة بكرة (' + esc(DAYS[tomorrow]) + ').</p>')
          : '') +
        (tab === 'edit'
          ? '<label class="ds-label">اليوم<select class="ds-select" id="dsTtDay">' + DAYS.map((name, index) => '<option value="' + index + '"' + (index === editDay ? ' selected' : '') + '>' + name + '</option>').join('') + '</select></label>' +
            '<div id="dsTtRows" style="margin-top:10px"></div>' +
            '<div class="ds-row" style="margin-top:10px"><button class="ds-btn" type="button" id="dsTtAdd">+ حصة</button><button class="ds-btn ghost" type="button" id="dsTtTimes">مواعيد الحصص</button></div>' +
            '<p class="ds-note">اكتب المادة (أو اختار من موادك) والمدرس، والقاعة لو حبيت. كل حاجة بتتحفظ على جهازك.</p>'
          : '');

      body.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => { tab = button.dataset.tab; paint(); }));
      body.querySelectorAll('[data-hw]').forEach(button => button.addEventListener('click', () => {
        const [dayIndex, period] = button.dataset.hw.split('|');
        const row = dayRows(Number(dayIndex)).find(item => String(item.period) === String(period));
        if (row) addHomework(row, row.subjectId);
      }));

      if (tab === 'edit') {
        const daySelect = body.querySelector('#dsTtDay');
        const host = body.querySelector('#dsTtRows');
        const paintRows = () => {
          const rows = dayRows(editDay);
          host.innerHTML = rows.length
            ? rows.map(row => '<div class="ds-tt-row"><span>' + num(row.period) + '</span>' +
                '<input data-field="subject" data-period="' + row.period + '" value="' + esc(subjectName(row.subjectId) || row.subject || '') + '" placeholder="المادة">' +
                '<input data-field="teacher" data-period="' + row.period + '" value="' + esc(row.teacher || '') + '" placeholder="المدرس"></div>' +
                '<div class="ds-tt-row" style="grid-template-columns:44px 1fr 1fr"><span></span><input data-field="room" data-period="' + row.period + '" value="' + esc(row.room || '') + '" placeholder="القاعة (اختياري)"><button class="ds-btn ghost" type="button" data-del-row="' + row.period + '">امسح</button></div>').join('')
            : '<p class="ds-note">مفيش حصص في اليوم ده. دوس «+ حصة».</p>';
          host.querySelectorAll('[data-field]').forEach(input => input.addEventListener('change', () => {
            const row = (table()[editDay] || []).find(item => String(item.period) === String(input.dataset.period));
            if (!row) return;
            const value = input.value.trim();
            if (input.dataset.field === 'subject') {
              const match = (data.subjects || []).find(subject => subject.name.trim() === value);
              row.subjectId = match ? match.id : '';
              row.subject = match ? '' : value;
            } else {
              row[input.dataset.field] = value;
            }
            if (typeof window.save === 'function') window.save();
          }));
          host.querySelectorAll('[data-del-row]').forEach(button => button.addEventListener('click', () => {
            data.timetable[editDay] = (table()[editDay] || []).filter(item => String(item.period) !== String(button.dataset.delRow));
            if (typeof window.save === 'function') window.save();
            paintRows();
          }));
        };
        daySelect.addEventListener('change', () => { editDay = Number(daySelect.value); paintRows(); });
        body.querySelector('#dsTtAdd').addEventListener('click', () => {
          const rows = table()[editDay] || [];
          const period = rows.length ? Math.max(...rows.map(row => Number(row.period))) + 1 : 1;
          if (period > 12) { alert('١٢ حصة كفاية في اليوم!'); return; }
          table()[editDay] = rows.concat({ period, subject: '', subjectId: '', teacher: '', room: '' });
          if (typeof window.save === 'function') window.save();
          paintRows();
        });
        body.querySelector('#dsTtTimes').addEventListener('click', () => {
          const current = times();
          const answer = window.prompt('مواعيد بداية الحصص بالترتيب (ساعة:دقيقة بينهم فاصلة):', current.join(', '));
          if (!answer) return;
          const list = answer.split(',').map(part => part.trim()).filter(part => /^\d{1,2}:\d{2}$/.test(part));
          if (!list.length) { alert('الصيغة غلط. مثال: 07:30, 08:15, 09:00'); return; }
          data.timetableTimes = list;
          if (typeof window.save === 'function') window.save();
          paint();
        });
        paintRows();
      }
    };
    paint();
  };

  window.dsAddTool({ id: 'timetable', label: 'جدولي', icon: '🏫', open: () => openSheet('today') });
})();
