/* دراستي — جدول اليوم صورة أو PDF، ومشاركته على واتساب */
(() => {
  if (window.__dsScheduleShare || typeof window.dsSheet !== 'function') return;
  window.__dsScheduleShare = true;
  const { esc, num, ar } = window.dsHelpers;

  const todayText = () => new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const subjectName = id => { const subject = (data.subjects || []).find(item => item.id === id); return subject ? subject.name : ''; };

  const rows = () => {
    const sessions = (data.sessions || []).slice().sort((a, b) => String(a.time).localeCompare(String(b.time)))
      .map(session => ({ time: session.time || '', title: session.title || session.name || 'جلسة', sub: subjectName(session.subject), minutes: session.duration || '' }));
    const tasks = (data.tasks || []).filter(task => !task.done && (task.time || task.due === new Date().toISOString().slice(0, 10)))
      .map(task => ({ time: task.time || '', title: task.name, sub: subjectName(task.subject), minutes: '' }));
    return sessions.concat(tasks);
  };

  const drawCanvas = async () => {
    const items = rows();
    const width = 1080;
    const headerH = 300;
    const rowH = 120;
    const height = headerH + Math.max(1, items.length) * rowH + 140;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#1f4b40'); grad.addColorStop(1, '#2f6f5e');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, width, height);
    ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff'; ctx.font = '800 62px Cairo, Tahoma, sans-serif';
    ctx.fillText('جدول يومي', width - 80, 130);
    ctx.fillStyle = 'rgba(234,242,238,.85)'; ctx.font = '600 38px Cairo, Tahoma, sans-serif';
    ctx.fillText(todayText(), width - 80, 200);
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.beginPath(); ctx.arc(150, 130, 130, 0, Math.PI * 2); ctx.fill();
    if (!items.length) {
      ctx.fillStyle = 'rgba(234,242,238,.9)'; ctx.font = '600 40px Cairo, Tahoma, sans-serif';
      ctx.fillText('مفيش جلسات ولا مهام في اليوم ده.', width - 80, headerH + 60);
    }
    items.forEach((item, index) => {
      const y = headerH + index * rowH;
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(60, y, width - 120, rowH - 20, 24); else ctx.rect(60, y, width - 120, rowH - 20);
      ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 40px Cairo, Tahoma, sans-serif';
      ctx.fillText(String(item.title).slice(0, 32), width - 100, y + 58);
      ctx.fillStyle = 'rgba(234,242,238,.85)'; ctx.font = '600 28px Cairo, Tahoma, sans-serif';
      const meta = [item.time, item.sub, item.minutes ? item.minutes + ' دقيقة' : ''].filter(Boolean).join(' · ');
      ctx.fillText(meta, width - 100, y + 96);
    });
    ctx.fillStyle = 'rgba(234,242,238,.8)'; ctx.font = '700 28px Cairo, Tahoma, sans-serif';
    ctx.fillText('من تطبيق دراستي', width - 80, height - 50);
    return new Promise(resolve => canvas.toBlob(blob => resolve(blob), 'image/png'));
  };

  const printSheet = () => {
    const items = rows();
    const html = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>جدول يومي — دراستي</title>' +
      '<style>body{font-family:Cairo,Tahoma,sans-serif;padding:28px;color:#263a39}h1{font-size:22px;margin:0 0 4px}p.sub{color:#87918a;margin:0 0 18px}table{width:100%;border-collapse:collapse}td{border-bottom:1px solid #e9e2d6;padding:10px 6px;font-size:14px}td.t{color:#2f6f5e;font-weight:700;white-space:nowrap}</style></head><body>' +
      '<h1>جدول يومي</h1><p class="sub">' + todayText() + '</p>' +
      (items.length ? '<table>' + items.map(item => '<tr><td class="t">' + esc(item.time || '—') + '</td><td>' + esc(item.title) + '</td><td>' + esc(item.sub || '') + '</td></tr>').join('') + '</table>' : '<p>مفيش جلسات ولا مهام.</p>') +
      '<p class="sub" style="margin-top:18px">من تطبيق دراستي</p></body></html>';
    const win = window.open('', '_blank');
    if (!win) { alert('المتصفح منع فتح نافذة الطباعة. اسمح بالنوافذ المنبثقة وجرّب تاني.'); return; }
    win.document.write(html);
    win.document.close();
    setTimeout(() => { try { win.focus(); win.print(); } catch { /* ignore */ } }, 400);
  };

  const openSheet = () => {
    const { body } = window.dsSheet('جدول اليوم صورة أو PDF');
    const items = rows();
    body.innerHTML = '<p class="ds-note">' + (items.length ? num(items.length) + ' حاجة في جدول النهاردة.' : 'مفيش جلسات ولا مهام في جدول النهاردة لسه.') + ' اعمل صورة تبعتها على واتساب، أو اطبعه PDF.</p>' +
      '<div class="ds-row" style="margin-top:10px"><button class="ds-btn" type="button" id="dsSchedImg">صورة الجدول</button><button class="ds-btn ghost" type="button" id="dsSchedPrint">طباعة / PDF</button></div>' +
      '<div id="dsSchedOut"></div>';
    const out = body.querySelector('#dsSchedOut');
    body.querySelector('#dsSchedImg').addEventListener('click', async () => {
      out.innerHTML = '<p class="ds-note">بجهّز الصورة…</p>';
      const blob = await drawCanvas();
      if (!blob) { out.innerHTML = '<p class="ds-note">مقدرتش أعمل الصورة.</p>'; return; }
      const url = URL.createObjectURL(blob);
      out.innerHTML = '<img src="' + url + '" alt="جدول اليوم" style="width:100%;border-radius:14px;border:1px solid var(--line,#e9e2d6)">' +
        '<div class="ds-row" style="margin-top:10px"><a class="ds-btn" href="' + url + '" download="derasaty-schedule.png">حمّل الصورة</a><button class="ds-btn ghost" type="button" id="dsSchedShare">ابعتها واتساب</button></div>' +
        '<p class="ds-note">لو زرار «ابعتها» مش ظاهر عندك، حمّل الصورة وابعتاها من واتساب.</p>';
      out.querySelector('#dsSchedShare').addEventListener('click', async event => {
        const file = new File([blob], 'derasaty-schedule.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: 'جدول يومي', text: 'جدول مذاكرتي النهاردة — دراستي' }); } catch { /* cancelled */ }
        } else {
          event.currentTarget.textContent = 'المشاركة مش متاحة — حمّل الصورة وابعتها';
        }
      });
    });
    body.querySelector('#dsSchedPrint').addEventListener('click', printSheet);
  };

  window.dsAddTool({ id: 'schedule-share', label: 'جدول اليوم صورة', icon: '🖼️', open: openSheet });
})();
