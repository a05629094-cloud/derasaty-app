/* دراستي — الموجة التالتة: ملاحظات الدروس، جدول اليوم كصورة أو PDF، مكافأة سلسلة الالتزام */
(() => {
  if (window.__dsWave3) return;
  window.__dsWave3 = true;

  const $ = sel => document.querySelector(sel);
  const num = value => new Intl.NumberFormat('ar-EG').format(Number(value) || 0);
  const arDigits = value => String(value == null ? '' : value).replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const toast = message => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2000);
  };

  /* ---------------- 1) ملاحظات الدرس ---------------- */
  const notesDialog = () => {
    let dialog = document.getElementById('lessonNotesDialog');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'lessonNotesDialog';
    dialog.className = 'lesson-notes-dialog';
    dialog.innerHTML = '<div class="dialog-header"><div><p class="eyebrow">ملاحظات الدرس</p><h2 id="lessonNotesTitle"></h2></div>' +
      '<button class="close-button" type="button" data-notes-close aria-label="إغلاق">×</button></div>' +
      '<label class="notes-label">اكتب ملاحظاتك<textarea id="lessonNotesInput" rows="6" maxlength="2000" placeholder="أهم النقاط، الأسئلة اللي وقفت عندها، أو حاجة عايز تراجعها بعدين."></textarea></label>' +
      '<p class="notes-hint">بتتحفظ على جهازك مع الدرس.</p>' +
      '<div class="dialog-actions"><button class="button button-primary" type="button" data-notes-save>حفظ الملاحظات</button>' +
      '<button class="button button-plain" type="button" data-notes-close>إلغاء</button></div>';
    document.body.append(dialog);
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-notes-close]')) dialog.close();
      if (event.target.closest('[data-notes-save]')) {
        const subject = data.subjects.find(item => item.id === activeLessonSubjectId);
        const lesson = subject && (subject.lessons || []).find(item => item.id === dialog.dataset.lessonId);
        if (lesson) {
          lesson.notes = $('#lessonNotesInput').value.trim();
          save();
          toast(lesson.notes ? 'تم حفظ الملاحظات' : 'تم مسح الملاحظات');
          syncNotesButtons();
        }
        dialog.close();
      }
    });
    return dialog;
  };

  const openNotes = lessonId => {
    const subject = data.subjects.find(item => item.id === activeLessonSubjectId);
    const lesson = subject && (subject.lessons || []).find(item => item.id === lessonId);
    if (!lesson) return;
    const dialog = notesDialog();
    dialog.dataset.lessonId = lesson.id;
    $('#lessonNotesTitle').textContent = lesson.name;
    $('#lessonNotesInput').value = lesson.notes || '';
    dialog.showModal();
  };

  const decorateLessons = () => {
    const list = $('#lessonList');
    if (!list) return;
    const subject = data.subjects.find(item => item.id === activeLessonSubjectId);
    if (!subject) return;
    const lessons = subject.lessons || [];
    [...list.querySelectorAll('.lesson-row')].forEach((row, index) => {
      const lesson = lessons[index];
      if (!lesson || row.querySelector('.lesson-notes-button')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lesson-notes-button' + (lesson.notes ? ' has-notes' : '');
      button.textContent = lesson.notes ? 'ملاحظات ✓' : 'ملاحظات';
      button.addEventListener('click', () => openNotes(lesson.id));
      const remove = row.querySelector('.lesson-remove');
      row.insertBefore(button, remove || null);
    });
  };

  const syncNotesButtons = () => {
    const list = $('#lessonList');
    if (!list) return;
    const subject = data.subjects.find(item => item.id === activeLessonSubjectId);
    const lessons = (subject && subject.lessons) || [];
    [...list.querySelectorAll('.lesson-row')].forEach((row, index) => {
      const lesson = lessons[index];
      const button = row.querySelector('.lesson-notes-button');
      if (!lesson || !button) return;
      button.classList.toggle('has-notes', Boolean(lesson.notes));
      button.textContent = lesson.notes ? 'ملاحظات ✓' : 'ملاحظات';
    });
  };

  const lessonList = () => {
    const list = $('#lessonList');
    if (!list || list.dataset.notesWatched === 'true') return;
    list.dataset.notesWatched = 'true';
    new MutationObserver(decorateLessons).observe(list, { childList: true });
    decorateLessons();
  };

  /* ---------------- 2) جدول اليوم كصورة أو PDF ---------------- */
  const todayLabel = () => {
    try {
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
    } catch (error) { return ''; }
  };

  const drawSchedule = async () => {
    const sessions = (data.sessions || []).slice().sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
    const W = 1080;
    const rowH = 150;
    const headerH = 250;
    const H = headerH + Math.max(1, sessions.length) * rowH + 170;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const bg = '#F6F1E7', green = '#1E4B3D', ink = '#14322B', muted = '#6F7E76';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = green; ctx.fillRect(0, 0, W, headerH);
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 58px Cairo, Tahoma, sans-serif';
    ctx.fillText('جدول اليوم', W - 70, 110);
    ctx.font = '500 32px Cairo, Tahoma, sans-serif';
    ctx.fillStyle = '#CFE3D8';
    ctx.fillText(todayLabel(), W - 70, 175);
    try {
      const img = await new Promise(resolve => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = 'badge-exact.png';
      });
      if (img) {
        const size = 76, cy = 158, bx = W - 70 - ctx.measureText(todayLabel()).width - 24 - size;
        ctx.save();
        ctx.beginPath(); ctx.arc(bx + size / 2, cy, size / 2, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(img, bx, cy - size / 2, size, size);
        ctx.restore();
      }
    } catch (error) { /* الشعار اختياري */ }
    if (!sessions.length) {
      ctx.fillStyle = muted; ctx.font = '600 34px Cairo, Tahoma, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('مفيش جلسات في جدول النهاردة', W / 2, headerH + 140);
    }
    sessions.forEach((session, index) => {
      const y = headerH + 30 + index * rowH;
      ctx.fillStyle = '#FFFCF7';
      ctx.beginPath(); ctx.roundRect(70, y, W - 140, rowH - 30, 26); ctx.fill();
      const subject = (data.subjects || []).find(item => item.id === session.subject);
      ctx.textAlign = 'right';
      ctx.fillStyle = ink; ctx.font = '700 40px Cairo, Tahoma, sans-serif';
      ctx.fillText(String(session.title || 'جلسة دراسة'), W - 110, y + 62);
      ctx.fillStyle = muted; ctx.font = '600 28px Cairo, Tahoma, sans-serif';
      const meta = [session.duration ? num(session.duration) + ' دقيقة' : '', subject ? subject.name : ''].filter(Boolean).join(' · ');
      ctx.fillText(meta, W - 110, y + 100);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#E3EDE6';
      ctx.beginPath(); ctx.roundRect(100, y + 30, 92, 60, 18); ctx.fill();
      ctx.fillStyle = green; ctx.font = '700 34px Cairo, Tahoma, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(session.time ? arDigits(session.time) : '—', 146, y + 70);
    });
    ctx.fillStyle = green;
    ctx.beginPath(); ctx.roundRect(70, H - 150, W - 140, 100, 24); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 34px Cairo, Tahoma, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('دراستي · خطوة صغيرة كل يوم', W / 2, H - 105);
    ctx.fillStyle = '#CFE3D8'; ctx.font = '600 26px Cairo, Tahoma, sans-serif';
    ctx.fillText('إعداد: علي أحمد', W / 2, H - 64);
    return canvas;
  };

  const downloadSchedule = async () => {
    try { await document.fonts.ready; } catch (error) { /* مش متاح */ }
    const canvas = await drawSchedule();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], 'derasaty-schedule.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'جدول اليوم — دراستي' }); return; } catch (error) { /* كمّل تنزيل */ }
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'derasaty-schedule.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    toast('تم تنزيل صورة الجدول');
  };

  const printSchedule = () => {
    document.body.classList.add('printing-schedule');
    const cleanup = () => {
      document.body.classList.remove('printing-schedule');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => { try { window.print(); } catch (error) { cleanup(); } }, 60);
  };

  const decorateSchedule = () => {
    const panel = document.getElementById('schedule');
    if (!panel) return;
    const heading = panel.querySelector('.section-heading');
    if (!heading || heading.querySelector('.schedule-export')) return;
    const wrap = document.createElement('div');
    wrap.className = 'schedule-export';
    wrap.innerHTML = '<button class="text-button" type="button" data-schedule-image>نزّل الجدول صورة</button>' +
      '<button class="text-button" type="button" data-schedule-print>طباعة / PDF</button>';
    heading.append(wrap);
    wrap.addEventListener('click', event => {
      if (event.target.closest('[data-schedule-image]')) downloadSchedule();
      if (event.target.closest('[data-schedule-print]')) printSchedule();
    });
  };

  /* ---------------- 3) مكافأة سلسلة الالتزام ---------------- */
  const STREAK_STEPS = [7, 14, 30, 60];
  const streakReward = () => {
    const host = document.querySelector('.daily-target .daily-target-foot');
    if (!host) return;
    const days = Number(document.getElementById('studyStreak')?.dataset.days) || 0;
    const reached = STREAK_STEPS.filter(step => days >= step).pop();
    let chip = host.querySelector('.streak-reward');
    if (!reached) { if (chip) chip.remove(); return; }
    data.rewards = data.rewards && typeof data.rewards === 'object' ? data.rewards : {};
    const label = reached === 7 ? 'أسبوع كامل' : reached === 14 ? 'أسبوعين ورا بعض' : reached === 30 ? 'شهر كامل' : 'شهرين ورا بعض';
    if (!chip) {
      chip = document.createElement('span');
      chip.className = 'streak-reward';
      host.append(chip);
    }
    const star = window.dsIcon ? window.dsIcon('star') : '';
    chip.innerHTML = star + '<span>' + label + ' · ' + num(days) + ' يوم متتالي</span>';
    if (!data.rewards['streak-' + reached]) {
      data.rewards['streak-' + reached] = true;
      save();
      toast('مبروك! ' + label + ' من الالتزام');
    }
  };

  const refresh = () => {
    lessonList();
    decorateSchedule();
    streakReward();
  };

  refresh();
  document.addEventListener('DOMContentLoaded', refresh);
  setInterval(refresh, 1500);
})();
