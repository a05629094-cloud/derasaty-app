/* دراستي — تتبع الحضور والغياب */
(() => {
  if (window.__dsAttend || typeof window.dsSheet !== 'function') return;
  window.__dsAttend = true;
  const { esc, num, ar } = window.dsHelpers;
  const key = date => { const d = new Date(date); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
  const bucket = () => { if (!data.attendance || typeof data.attendance !== 'object') data.attendance = {}; return data.attendance; };

  const openSheet = () => {
    const { body } = window.dsSheet('الحضور والغياب');
    const paint = () => {
      const subjects = data.subjects || [];
      const today = key(new Date());
      const store = bucket();
      const todayMap = store[today] || {};
      const totals = {};
      Object.values(store).forEach(day => Object.entries(day).forEach(([subjectId, value]) => {
        totals[subjectId] = totals[subjectId] || { present: 0, absent: 0 };
        if (value === 'present') totals[subjectId].present += 1;
        if (value === 'absent') totals[subjectId].absent += 1;
      }));
      body.innerHTML = '<p class="ds-note">علّم كل يوم: حضرت ولا غبت. التطبيق بيحسبلك نسبة الحضور لكل مادة.</p>' +
        (subjects.length ? '<div class="ds-list">' + subjects.map(subject => {
          const value = todayMap[subject.id];
          const total = totals[subject.id] || { present: 0, absent: 0 };
          const all = total.present + total.absent;
          const pct = all ? Math.round(total.present / all * 100) : 0;
          return '<div class="ds-item"><strong>' + esc(subject.name) + '</strong>' +
            '<small>' + (all ? 'حضرت ' + num(total.present) + ' · غبت ' + num(total.absent) + ' · ' + num(pct) + '%' : 'مفيش تسجيل لسه') + '</small>' +
            '<div class="ds-row" style="margin:6px 0 0">' +
            '<button class="ds-btn' + (value === 'present' ? '' : ' ghost') + '" type="button" data-mark="present" data-subject="' + esc(subject.id) + '">حضرت</button>' +
            '<button class="ds-btn' + (value === 'absent' ? '' : ' ghost') + '" type="button" data-mark="absent" data-subject="' + esc(subject.id) + '">غبت</button>' +
            '</div></div>';
        }).join('') + '</div>' : '<p class="ds-note">ضيف موادك الأول.</p>') +
        '<p class="ds-note">التسجيل بيتحفظ على جهازك ومع بياناتك.</p>';
      body.querySelectorAll('[data-mark]').forEach(button => button.addEventListener('click', () => {
        const store2 = bucket();
        store2[today] = store2[today] || {};
        const subjectId = button.dataset.subject;
        if (store2[today][subjectId] === button.dataset.mark) delete store2[today][subjectId];
        else store2[today][subjectId] = button.dataset.mark;
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      }));
    };
    paint();
  };

  window.dsAddTool({ id: 'attendance', label: 'الحضور والغياب', icon: '✅', open: openSheet });
})();
