/* دراستي — مشاركة الإنجاز كصورة */
(() => {
  if (window.__dsShare || typeof window.dsSheet !== 'function') return;
  window.__dsShare = true;
  const { esc, num, ar } = window.dsHelpers;

  const stats = () => {
    const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0); weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
    const minutes = (data.focusLog || []).filter(entry => entry.finishedAt && new Date(entry.finishedAt) >= weekStart)
      .reduce((sum, entry) => sum + Number(entry.minutes || 25), 0) +
      (data.studyLog || []).filter(entry => new Date(entry.date + 'T12:00:00') >= weekStart).reduce((sum, entry) => sum + Number(entry.minutes || 0), 0);
    const tasksDone = Object.values(data.week || {}).reduce((sum, value) => sum + Number(value || 0), 0);
    const lessonsDone = (data.subjects || []).reduce((sum, subject) => sum + (subject.lessons || []).filter(lesson => lesson.done).length, 0);
    const lessonsTotal = (data.subjects || []).reduce((sum, subject) => sum + (subject.lessons || []).length, 0);
    let streak = 0;
    const days = new Set(Object.keys(data.week || {}).filter(key => Number(data.week[key]) > 0));
    const cursor = new Date(); cursor.setHours(0, 0, 0, 0);
    for (let i = 0; i < 400; i += 1) {
      const key = cursor.toISOString().slice(0, 10);
      if (days.has(key)) { streak += 1; cursor.setDate(cursor.getDate() - 1); } else break;
    }
    return { minutes, tasksDone, lessonsDone, lessonsTotal, streak, name: (data.profile && data.profile.name) || 'طالب' };
  };

  const draw = async () => {
    const info = stats();
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
    gradient.addColorStop(0, '#1f4b40'); gradient.addColorStop(1, '#2f6f5e');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    ctx.beginPath(); ctx.arc(930, 180, 220, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(120, 1180, 180, 0, Math.PI * 2); ctx.fill();
    ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillStyle = '#eaf2ee'; ctx.font = '700 44px Cairo, Tahoma, sans-serif';
    ctx.fillText('إنجازي في دراستي', 980, 150);
    ctx.fillStyle = 'rgba(234,242,238,.75)'; ctx.font = '600 30px Cairo, Tahoma, sans-serif';
    ctx.fillText('الأسبوع ده', 980, 210);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 96px Cairo, Tahoma, sans-serif';
    ctx.fillText(num(info.minutes) + ' دقيقة', 980, 360);
    const rows = [
      ['مهام خلّصتها', num(info.tasksDone)],
      ['دروس خلّصتها', num(info.lessonsDone) + ' من ' + num(info.lessonsTotal)],
      ['أيام ورا بعض', num(info.streak) + ' يوم']
    ];
    rows.forEach((row, index) => {
      const y = 520 + index * 170;
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(80, y - 70, 920, 130, 28) : ctx.rect(80, y - 70, 920, 130); ctx.fill();
      ctx.fillStyle = 'rgba(234,242,238,.8)'; ctx.font = '600 34px Cairo, Tahoma, sans-serif';
      ctx.fillText(row[0], 950, y - 10);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 54px Cairo, Tahoma, sans-serif';
      ctx.fillText(row[1], 950, y + 50);
    });
    ctx.fillStyle = 'rgba(234,242,238,.85)'; ctx.font = '700 32px Cairo, Tahoma, sans-serif';
    ctx.fillText(info.name + ' · تطبيق دراستي', 980, 1270);
    return new Promise(resolve => canvas.toBlob(blob => resolve(blob), 'image/png'));
  };

  const openSheet = async () => {
    const { body } = window.dsSheet('شارك إنجازك صورة');
    body.innerHTML = '<p class="ds-note">هعملك صورة فيها دقايق مذاكرتك ومهامك وسلسلتك، تقدر تبعتها على واتساب أو تحفظها.</p><div class="ds-row"><button class="ds-btn" type="button" id="dsShareMake">اعمل الصورة</button></div><div id="dsShareOut"></div>';
    body.querySelector('#dsShareMake').addEventListener('click', async () => {
      const out = body.querySelector('#dsShareOut');
      out.innerHTML = '<p class="ds-note">بجهّز الصورة…</p>';
      const blob = await draw();
      if (!blob) { out.innerHTML = '<p class="ds-note">مقدرتش أعمل الصورة.</p>'; return; }
      const url = URL.createObjectURL(blob);
      out.innerHTML = '<img src="' + url + '" alt="إنجازي" style="width:100%;border-radius:16px;border:1px solid var(--line,#e9e2d6)">' +
        '<div class="ds-row" style="margin-top:10px"><a class="ds-btn" href="' + url + '" download="derasaty-achievement.png">حمّل الصورة</a><button class="ds-btn ghost" type="button" id="dsShareSend">ابعتها</button></div>';
      const send = out.querySelector('#dsShareSend');
      send.addEventListener('click', async () => {
        const file = new File([blob], 'derasaty-achievement.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: 'إنجازي في دراستي' }); } catch { /* cancelled */ }
        } else {
          send.textContent = 'المشاركة مش متاحة — حمّل الصورة وابعتها';
        }
      });
    });
  };

  window.dsAddTool({ id: 'share-achievement', label: 'شارك إنجازك', icon: '🏅', open: openSheet });
})();
