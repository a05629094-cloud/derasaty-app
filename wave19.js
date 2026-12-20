/* دراستي — جدول أسبوعي تسحب فيه المهمة على اليوم اللي تحبه */
(() => {
  if (window.__dsWeekBoard || typeof window.dsSheet !== 'function') return;
  window.__dsWeekBoard = true;
  const { esc, num, ar } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-board{display:grid;grid-template-columns:repeat(7,minmax(84px,1fr));gap:6px;margin-top:12px;overflow-x:auto}
  .ds-board-day{background:var(--card-2,#faf7f1);border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:6px;min-height:120px}
  .ds-board-day.over{border-color:var(--green,#2f6f5e);background:var(--green-soft,#eaf2ee)}
  .ds-board-day h4{margin:0 0 6px;font:800 10.5px/1.4 Cairo,Tahoma,sans-serif;color:var(--muted,#87918a);text-align:center}
  .ds-board-task{background:var(--card,#fffdf8);border:1px solid var(--line,#e9e2d6);border-radius:9px;padding:5px 6px;margin-bottom:5px;font:700 10px/1.5 Cairo,Tahoma,sans-serif;cursor:grab}
  .ds-board-task.picked{border-color:var(--green,#2f6f5e);background:var(--green-soft,#eaf2ee)}
  `;
  document.head.append(style);

  const dayKeyOf = date => { const d = new Date(date); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };

  const openSheet = () => {
    const { body } = window.dsSheet('جدول الأسبوع');
    let picked = null;
    const paint = () => {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const days = [];
      for (let i = 0; i < 7; i += 1) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
      const open = (data.tasks || []).filter(task => !task.done);
      const unscheduled = open.filter(task => !task.due);
      body.innerHTML = '<p class="ds-note">اسحب المهمة وحطها على اليوم، أو دوس عليها وبعدها دوس على اليوم. وده بيحدّد تاريخ التسليم بتاعها.</p>' +
        '<div class="ds-board">' + days.map(day => {
          const key = dayKeyOf(day);
          const tasks = open.filter(task => task.due === key);
          return '<div class="ds-board-day" data-day="' + key + '"><h4>' + esc(new Intl.DateTimeFormat('ar-EG', { weekday: 'short' }).format(day)) + '<br>' + num(day.getDate()) + '</h4>' +
            tasks.map(task => '<div class="ds-board-task' + (picked === task.id ? ' picked' : '') + '" draggable="true" data-task="' + esc(task.id) + '">' + esc(task.name.slice(0, 22)) + '</div>').join('') + '</div>';
        }).join('') + '</div>' +
        (unscheduled.length ? '<p class="ds-label" style="margin-top:14px">من غير يوم</p><div class="ds-row">' + unscheduled.map(task => '<span class="ds-board-task' + (picked === task.id ? ' picked' : '') + '" draggable="true" data-task="' + esc(task.id) + '">' + esc(task.name.slice(0, 22)) + '</span>').join('') + '</div>' : '') +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn ghost" type="button" id="dsBoardClear">شيل اليوم من المهمة المختارة</button></div>';

      const move = (taskId, key) => {
        const task = (data.tasks || []).find(item => item.id === taskId);
        if (!task) return;
        task.due = key;
        picked = null;
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      };
      body.querySelectorAll('[data-task]').forEach(element => {
        element.addEventListener('dragstart', event => { event.dataTransfer.setData('text/plain', element.dataset.task); });
        element.addEventListener('click', () => { picked = picked === element.dataset.task ? null : element.dataset.task; paint(); });
      });
      body.querySelectorAll('[data-day]').forEach(day => {
        day.addEventListener('dragover', event => { event.preventDefault(); day.classList.add('over'); });
        day.addEventListener('dragleave', () => day.classList.remove('over'));
        day.addEventListener('drop', event => {
          event.preventDefault(); day.classList.remove('over');
          move(event.dataTransfer.getData('text/plain'), day.dataset.day);
        });
        day.addEventListener('click', () => { if (picked) move(picked, day.dataset.day); });
      });
      body.querySelector('#dsBoardClear').addEventListener('click', () => { if (picked) move(picked, ''); });
    };
    paint();
  };

  window.dsAddTool({ id: 'week-board', label: 'جدول الأسبوع', icon: '🗓️', open: openSheet });
})();
