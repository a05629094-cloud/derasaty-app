/* دراستي — سجل المذاكرة، مقارنة بالأسبوع اللي فات، وأضعف ٥ حاجات */
(() => {
  if (window.__dsLog || typeof window.dsSheet !== 'function') return;
  window.__dsLog = true;
  const { esc, num, ar } = window.dsHelpers;

  const dayKeyOf = value => { const d = new Date(value); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
  const dayLabel = key => {
    const today = dayKeyOf(new Date());
    const yesterday = dayKeyOf(Date.now() - 864e5);
    if (key === today) return 'النهاردة';
    if (key === yesterday) return 'امبارح';
    return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(key + 'T12:00:00'));
  };
  const subjectName = id => { const subject = (data.subjects || []).find(item => item.id === id); return subject ? subject.name : 'بدون مادة'; };
  const ensure = () => { if (!Array.isArray(data.studyLog)) data.studyLog = []; return data.studyLog; };

  const allEntries = () => {
    const out = [];
    (data.focusLog || []).forEach(entry => {
      if (!entry.finishedAt) return;
      out.push({ at: entry.finishedAt, minutes: Number(entry.minutes || 25), subjectId: entry.subject || '', note: entry.task || 'جلسة تركيز', auto: true });
    });
    ensure().forEach(entry => out.push({ at: entry.date + 'T12:00:00', minutes: Number(entry.minutes || 0), subjectId: entry.subjectId || '', note: entry.note || 'مذاكرة', auto: false, id: entry.id }));
    return out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  };

  const openStudyLog = () => {
    const { body } = window.dsSheet('سجل المذاكرة');
    const paint = () => {
      const entries = allEntries();
      const byDay = new Map();
      entries.forEach(entry => {
        const key = dayKeyOf(entry.at);
        if (!byDay.has(key)) byDay.set(key, []);
        byDay.get(key).push(entry);
      });
      const subjects = data.subjects || [];
      body.innerHTML =
        '<div class="ds-row" style="margin-top:4px"><button class="ds-btn" type="button" id="dsLogAdd">سجّل مذاكرة</button><span class="ds-chip">' + num(entries.reduce((sum, item) => sum + item.minutes, 0)) + ' دقيقة إجمالي</span></div>' +
        '<div id="dsLogAddBox"></div>' +
        (byDay.size
          ? [...byDay.entries()].slice(0, 30).map(([key, list]) =>
              '<div class="ds-item" style="margin-top:10px"><strong>' + esc(dayLabel(key)) + ' · ' + num(list.reduce((sum, item) => sum + item.minutes, 0)) + ' دقيقة</strong>' +
              list.map(item => '<small>• ' + esc(item.note) + ' — ' + esc(subjectName(item.subjectId)) + ' · ' + num(item.minutes) + ' د' + (item.auto ? ' (جلسة تركيز)' : '') + '</small>').join('') +
              '</div>').join('')
          : '<p class="ds-note">لسه مفيش مذاكرة مسجّلة. سجّل أول واحدة، أو ابدأ جلسة تركيز وهي هتتسجل لوحدها.</p>');
      const addBox = body.querySelector('#dsLogAddBox');
      body.querySelector('#dsLogAdd').addEventListener('click', () => {
        addBox.innerHTML =
          '<div class="ds-item" style="margin-top:10px">' +
          '<label class="ds-label">المادة<select class="ds-select" id="dsLogSubject"><option value="">بدون مادة</option>' + subjects.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('') + '</select></label>' +
          '<label class="ds-label">كام دقيقة<input class="ds-input" id="dsLogMinutes" type="number" min="1" max="600" value="30"></label>' +
          '<label class="ds-label">ذاكرت إيه<input class="ds-input" id="dsLogNote" placeholder="مثال: حل مسائل التكامل"></label>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="dsLogSave">احفظ</button></div></div>';
        addBox.querySelector('#dsLogSave').addEventListener('click', () => {
          const minutes = Number(addBox.querySelector('#dsLogMinutes').value || 0);
          if (!minutes) { alert('اكتب عدد الدقايق.'); return; }
          ensure().unshift({
            id: 'log-' + Date.now(),
            date: dayKeyOf(new Date()),
            subjectId: addBox.querySelector('#dsLogSubject').value,
            minutes,
            note: (addBox.querySelector('#dsLogNote').value || '').trim() || 'مذاكرة'
          });
          if (typeof window.save === 'function') window.save();
          paint();
        });
      });
    };
    paint();
  };

  const weekStart = offset => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - offset * 7);
    return d;
  };
  const minutesBetween = (from, to) => allEntries().filter(entry => {
    const at = new Date(entry.at);
    return at >= from && at < to;
  }).reduce((sum, entry) => sum + entry.minutes, 0);
  const tasksBetween = (from, to) => Object.entries(data.week || {}).reduce((sum, [key, count]) => {
    const day = new Date(key + 'T12:00:00');
    return day >= from && day < to ? sum + Number(count || 0) : sum;
  }, 0);

  const openCompare = () => {
    const { body } = window.dsSheet('مقارنة بالأسبوع اللي فات');
    const thisStart = weekStart(0);
    const lastStart = weekStart(1);
    const now = new Date(Date.now() + 864e5);
    const thisMinutes = minutesBetween(thisStart, now);
    const lastMinutes = minutesBetween(lastStart, thisStart);
    const thisTasks = tasksBetween(thisStart, now);
    const lastTasks = tasksBetween(lastStart, thisStart);
    const delta = (a, b) => {
      const diff = a - b;
      if (!b) return diff > 0 ? 'أول أسبوع فيه رقم' : 'مفيش بيانات';
      const pct = Math.round(diff / b * 100);
      return (diff >= 0 ? '▲ زيادة ' : '▼ نقص ') + num(Math.abs(pct)) + '%';
    };
    body.innerHTML =
      '<div class="ds-stat">' +
      '<div><strong>' + num(thisMinutes) + '</strong><span>دقيقة هذا الأسبوع</span></div>' +
      '<div><strong>' + num(lastMinutes) + '</strong><span>الأسبوع اللي فات</span></div>' +
      '<div><strong>' + num(thisTasks) + '</strong><span>مهام خلّصتها</span></div>' +
      '<div><strong>' + num(lastTasks) + '</strong><span>مهام الأسبوع اللي فات</span></div>' +
      '</div>' +
      '<div class="ds-list">' +
      '<div class="ds-item"><strong>وقت المذاكرة: ' + esc(delta(thisMinutes, lastMinutes)) + '</strong><small>' + (!thisMinutes && !lastMinutes ? 'لسه مفيش دقايق مسجلة في الأسبوعين. ابدأ جلسة تركيز أو سجّل مذاكرة.' : thisMinutes >= lastMinutes ? 'مستواك أحسن من الأسبوع اللي فات، كمّل بنفس الروتين.' : 'أقل من الأسبوع اللي فات. جرّب جلسة تركيز ٢٥ دقيقة النهاردة وهترجع في الطريق.') + '</small></div>' +
      '<div class="ds-item"><strong>المهام: ' + esc(delta(thisTasks, lastTasks)) + '</strong><small>الأرقام محسوبة من بداية الأسبوع (السبت).</small></div>' +
      '</div>' +
      '<p class="ds-note">الدقايق بتيجي من جلسات التركيز ومن سجل المذاكرة.</p>';
  };

  const openWeakest = () => {
    const { body } = window.dsSheet('أضعف ٥ حاجات');
    const subjects = data.subjects || [];
    if (!subjects.length) { body.innerHTML = '<p class="ds-note">ضيف موادك الأول عشان أحسب إيه اللي محتاج مراجعة.</p>'; return; }
    const lastTouched = new Map();
    (data.focusLog || []).forEach(entry => {
      if (!entry.subject || !entry.finishedAt) return;
      const previous = lastTouched.get(entry.subject);
      if (!previous || new Date(entry.finishedAt) > new Date(previous)) lastTouched.set(entry.subject, entry.finishedAt);
    });
    const rows = subjects.map(subject => {
      const lessons = (subject.lessons || []).filter(lesson => !lesson.done).length;
      const openTasks = (data.tasks || []).filter(task => !task.done && task.subject === subject.id).length;
      const last = lastTouched.get(subject.id);
      const days = last ? Math.floor((Date.now() - new Date(last).getTime()) / 864e5) : 21;
      const score = lessons * 2 + openTasks * 2 + Math.min(10, days);
      return { subject, lessons, openTasks, days, score };
    }).sort((a, b) => b.score - a.score).slice(0, 5);
    body.innerHTML = '<p class="ds-note">الترتيب على حسب: دروس لسه مفتوحة + مهام مفتوحة + آخر مرة ذاكرت فيها.</p>' +
      '<div class="ds-list">' + rows.map((row, index) =>
        '<div class="ds-item"><strong>' + num(index + 1) + '. ' + esc(row.subject.name) + '</strong><small>' +
        (row.lessons ? num(row.lessons) + ' درس لسه مفتوح · ' : '') +
        (row.openTasks ? num(row.openTasks) + ' مهمة مفتوحة · ' : '') +
        (row.days >= 21 ? 'ما ذاكرتهاش من فترة' : 'آخر مذاكرة من ' + num(row.days) + ' يوم') + '</small>' +
        '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-focus="' + esc(row.subject.id) + '">ابدأ مذاكرة</button></div></div>').join('') + '</div>';
    body.querySelectorAll('[data-focus]').forEach(button => button.addEventListener('click', () => {
      const dlg = body.closest('dialog'); if (dlg) dlg.close();
      const nav = document.querySelector('[data-view="focus"]'); if (nav) nav.click();
    }));
  };

  window.dsAddTool({ id: 'study-log', label: 'سجل المذاكرة', icon: '📒', open: openStudyLog });
  window.dsAddTool({ id: 'week-compare', label: 'قارن بالأسبوع', icon: '📈', open: openCompare });
  window.dsAddTool({ id: 'weakest-five', label: 'أضعف ٥ حاجات', icon: '🎯', open: openWeakest });
})();
