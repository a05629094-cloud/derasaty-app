/* دراستي — الموجة الرابعة: وضع التركيز، البحث، ملخص قبل الامتحان، نسخة احتياطية على الجهاز */
(() => {
  if (window.__dsWave4) return;
  window.__dsWave4 = true;

  const $ = sel => document.querySelector(sel);
  const num = value => new Intl.NumberFormat('ar-EG').format(Number(value) || 0);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const toast = message => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
  };
  const goView = view => {
    const link = document.querySelector('.nav-link[data-view="' + view + '"]') || document.querySelector('[data-view="' + view + '"]');
    if (link) link.click();
  };
  const subjectName = id => {
    const subject = (data.subjects || []).find(item => item.id === id);
    return subject ? subject.name : 'بدون مادة';
  };

  /* ---------------- 1) وضع التركيز ---------------- */
  const focusDialog = () => {
    let dialog = document.getElementById('focusModeDialog');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'focusModeDialog';
    dialog.className = 'focus-mode-dialog';
    dialog.innerHTML =
      '<div class="fm-inner">' +
        '<button class="fm-close" type="button" data-fm-close aria-label="خروج من وضع التركيز">×</button>' +
        '<p class="fm-eyebrow">وضع التركيز</p>' +
        '<strong class="fm-clock" id="fmClock">٢٥:٠٠</strong>' +
        '<span class="fm-mode" id="fmMode">وقت المذاكرة</span>' +
        '<div class="fm-bar"><span id="fmBar"></span></div>' +
        '<p class="fm-context" id="fmContext"></p>' +
        '<div class="fm-actions">' +
          '<button class="button button-primary" type="button" data-fm-toggle id="fmToggle">ابدأ</button>' +
          '<button class="button button-plain" type="button" data-fm-reset>إعادة</button>' +
        '</div>' +
        '<p class="fm-hint">الشاشة دي بتفضل مفتوحة، والمؤقّت بيحسب جلساتك زي العادة.</p>' +
      '</div>';
    document.body.append(dialog);
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-fm-close]') || event.target === dialog) { dialog.close(); return; }
      if (event.target.closest('[data-fm-toggle]')) {
        const start = document.getElementById('focusStart');
        if (start) start.click();
        sync();
        return;
      }
      if (event.target.closest('[data-fm-reset]')) {
        const reset = document.getElementById('focusReset');
        if (reset) reset.click();
        sync();
      }
    });
    return dialog;
  };

  const clockSeconds = () => {
    const text = ($('#focusClock')?.textContent || '').trim();
    const parts = text.replace(/[^\d:٠-٩]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split(':');
    const minutes = Number(parts[0]) || 0;
    const seconds = Number(parts[1]) || 0;
    return minutes * 60 + seconds;
  };

  const sync = () => {
    const dialog = document.getElementById('focusModeDialog');
    if (!dialog || !dialog.open) return;
    const clock = document.getElementById('focusClock');
    const mode = document.getElementById('focusModeLabel');
    const start = document.getElementById('focusStart');
    const subject = document.getElementById('focusSubject');
    const task = document.getElementById('focusTask');
    if (clock) $('#fmClock').textContent = clock.textContent.trim();
    if (mode) $('#fmMode').textContent = mode.textContent.trim();
    const running = Boolean(start && /إيقاف|وقف|مؤقت/.test(start.textContent || ''));
    const toggle = document.getElementById('fmToggle');
    if (toggle) toggle.textContent = running ? 'إيقاف مؤقت' : 'ابدأ';
    const total = 25 * 60;
    const left = clockSeconds();
    const percent = Math.max(0, Math.min(100, Math.round((1 - left / total) * 100)));
    const bar = document.getElementById('fmBar');
    if (bar) bar.style.width = percent + '%';
    const parts = [];
    if (subject && subject.value) parts.push(subject.options[subject.selectedIndex]?.textContent || '');
    if (task && task.value) parts.push(task.options[task.selectedIndex]?.textContent || '');
    $('#fmContext').textContent = parts.join(' · ');
  };

  const decorateFocus = () => {
    const panel = document.getElementById('focusTimer');
    if (!panel || panel.querySelector('[data-fm-open]')) return;
    const host = panel.querySelector('.focus-intro') || panel;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-button fm-open';
    button.setAttribute('data-fm-open', '');
    button.textContent = 'وضع التركيز';
    button.addEventListener('click', () => {
      const dialog = focusDialog();
      dialog.showModal();
      sync();
    });
    host.append(button);
  };

  setInterval(sync, 700);

  /* ---------------- 2) البحث ---------------- */
  const searchIndex = () => {
    const items = [];
    (data.subjects || []).forEach(subject => {
      items.push({ type: 'مادة', text: subject.name, view: 'subjects' });
      (subject.lessons || []).forEach(lesson => items.push({ type: 'درس', text: lesson.name, sub: subject.name, view: 'subjects' }));
      (subject.flashcards || []).forEach(card => {
        if (card.question) items.push({ type: 'بطاقة', text: card.question, sub: subject.name, view: 'subjects' });
      });
    });
    (data.tasks || []).forEach(task => items.push({ type: 'مهمة', text: task.name, sub: subjectName(task.subject), view: 'tasks' }));
    (data.sessions || []).forEach(session => items.push({ type: 'جلسة', text: session.title, sub: subjectName(session.subject), view: 'schedule' }));
    (data.exams || []).forEach(exam => items.push({ type: 'امتحان', text: exam.name, sub: subjectName(exam.subject), view: 'home' }));
    return items;
  };

  const searchDialog = () => {
    let dialog = document.getElementById('searchDialog');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'searchDialog';
    dialog.className = 'search-dialog';
    dialog.innerHTML =
      '<div class="dialog-header"><div><p class="eyebrow">دوّر في كل حاجة</p><h2>البحث</h2></div>' +
      '<button class="close-button" type="button" data-search-close aria-label="إغلاق">×</button></div>' +
      '<input id="searchInput" class="search-input" type="search" placeholder="اكتب اسم مادة أو درس أو مهمة أو امتحان" autocomplete="off">' +
      '<p class="search-hint" id="searchHint">اكتب حرفين على الأقل.</p>' +
      '<div class="search-results" id="searchResults"></div>';
    document.body.append(dialog);
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-search-close]')) { dialog.close(); return; }
      const result = event.target.closest('[data-search-view]');
      if (result) {
        dialog.close();
        goView(result.dataset.searchView);
      }
    });
    const input = dialog.querySelector('#searchInput');
    input.addEventListener('input', () => renderResults(input.value));
    return dialog;
  };

  const renderResults = rawQuery => {
    const box = document.getElementById('searchResults');
    const hint = document.getElementById('searchHint');
    if (!box) return;
    const query = String(rawQuery || '').trim();
    if (query.length < 2) {
      box.innerHTML = '';
      if (hint) { hint.hidden = false; hint.textContent = 'اكتب حرفين على الأقل.'; }
      return;
    }
    const needle = query.toLowerCase();
    const matches = searchIndex().filter(item => (item.text || '').toLowerCase().includes(needle) || (item.sub || '').toLowerCase().includes(needle)).slice(0, 24);
    if (hint) { hint.hidden = matches.length > 0; hint.textContent = 'مفيش نتائج بالكلمة دي.'; }
    box.innerHTML = matches.map(item =>
      '<button class="search-result" type="button" data-search-view="' + item.view + '">' +
        '<span class="search-type">' + esc(item.type) + '</span>' +
        '<span class="search-text">' + esc(item.text) + '</span>' +
        (item.sub ? '<span class="search-sub">' + esc(item.sub) + '</span>' : '') +
      '</button>').join('');
  };

  const openSearch = () => {
    const dialog = searchDialog();
    dialog.showModal();
    const input = dialog.querySelector('#searchInput');
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 60);
  };

  const decorateSearch = () => {
    const actions = document.querySelector('.topbar-actions');
    if (!actions || actions.querySelector('[data-search-open]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'header-action';
    button.setAttribute('data-search-open', '');
    button.textContent = 'بحث';
    button.addEventListener('click', openSearch);
    actions.insertBefore(button, actions.firstChild);
  };

  /* ---------------- 3) ملخص قبل الامتحان ---------------- */
  const daysLeft = dateValue => {
    const target = new Date(dateValue + 'T00:00:00');
    if (isNaN(target.getTime())) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86400000);
  };

  const nextExam = () => (data.exams || [])
    .filter(exam => { const left = daysLeft(exam.date); return left !== null && left >= 0; })
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))[0] || null;

  const minutesForSubject = subjectId => {
    const weekAgo = Date.now() - 7 * 86400000;
    return (data.focusLog || [])
      .filter(entry => entry.finishedAt && new Date(entry.finishedAt).getTime() >= weekAgo && (!subjectId || entry.subject === subjectId))
      .reduce((sum, entry) => sum + (Number(entry.minutes) || 0), 0);
  };

  const summaryDialog = () => {
    let dialog = document.getElementById('examSummaryDialog');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'examSummaryDialog';
    dialog.className = 'exam-summary-dialog';
    dialog.innerHTML =
      '<div class="dialog-header"><div><p class="eyebrow">قبل الامتحان</p><h2 id="summaryTitle">ملخص المراجعة</h2></div>' +
      '<button class="close-button" type="button" data-summary-close aria-label="إغلاق">×</button></div>' +
      '<div id="summaryBody" class="summary-body"></div>' +
      '<div class="dialog-actions"><button class="button button-primary" type="button" data-summary-focus>ابدأ جلسة تركيز</button>' +
      '<button class="button button-plain" type="button" data-summary-close>تمام</button></div>';
    document.body.append(dialog);
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-summary-close]')) dialog.close();
      if (event.target.closest('[data-summary-focus]')) { dialog.close(); goView('focus'); }
    });
    return dialog;
  };

  const openSummary = () => {
    const exam = nextExam();
    if (!exam) { toast('مفيش امتحان جاي مسجل'); return; }
    const dialog = summaryDialog();
    const subject = (data.subjects || []).find(item => item.id === exam.subject);
    const lessons = (subject && subject.lessons) || [];
    const done = lessons.filter(lesson => lesson.done).length;
    const remaining = lessons.filter(lesson => !lesson.done);
    const cards = (subject && subject.flashcards) || [];
    const dueCards = cards.filter(card => !card.due || String(card.due) <= new Date().toISOString().slice(0, 10));
    const left = daysLeft(exam.date);
    const percent = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
    document.getElementById('summaryTitle').textContent = exam.name;
    document.getElementById('summaryBody').innerHTML =
      '<div class="summary-grid">' +
        '<article><small>المادة</small><strong>' + esc(subject ? subject.name : 'بدون مادة') + '</strong></article>' +
        '<article><small>باقي على الامتحان</small><strong>' + (left === 0 ? 'النهاردة' : num(left) + ' يوم') + '</strong></article>' +
        '<article><small>دروس خلّصتها</small><strong>' + num(done) + ' من ' + num(lessons.length) + '</strong></article>' +
        '<article><small>دقايق مذاكرة (٧ أيام)</small><strong>' + num(minutesForSubject(exam.subject)) + '</strong></article>' +
      '</div>' +
      '<div class="summary-bar"><span style="width:' + percent + '%"></span></div>' +
      '<section class="summary-block"><h3>دروس لسه محتاجة مراجعة</h3>' +
        (remaining.length
          ? '<ul class="summary-list">' + remaining.slice(0, 12).map(lesson => '<li>' + esc(lesson.name) + '</li>').join('') + '</ul>'
          : '<p class="summary-empty">كل دروس المادة متعلّمة كإنها خلصت.</p>') +
      '</section>' +
      '<section class="summary-block"><h3>بطاقات المراجعة</h3>' +
        (cards.length
          ? '<p class="summary-line">جاهزة للمراجعة: ' + num(dueCards.length) + ' من ' + num(cards.length) + ' بطاقة.</p>'
          : '<p class="summary-empty">لسه مفيش بطاقات مراجعة في المادة دي.</p>') +
      '</section>' +
      '<section class="summary-block"><h3>خطة سريعة</h3><p class="summary-line">' +
        (remaining.length ? 'خد ' + num(Math.min(3, remaining.length)) + ' دروس من القايمة فوق، وابدأ جلسة تركيز ٢٥ دقيقة.' : 'راجع البطاقات المستحقة، وابدأ جلسة تركيز قصيرة.') +
      '</p></section>';
    dialog.showModal();
  };

  const decorateExams = () => {
    const card = document.querySelector('.exams-card');
    if (!card) return;
    const head = card.querySelector('.exams-head');
    if (!head || head.querySelector('[data-exam-summary]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-button';
    button.setAttribute('data-exam-summary', '');
    button.textContent = 'ملخص قبل الامتحان';
    button.addEventListener('click', openSummary);
    head.append(button);
  };

  /* ---------------- 4) نسخة احتياطية على الجهاز ---------------- */
  const BACKUP_SAFETY_KEY = 'derasaty-backup-before-restore';

  const backupCard = () => {
    if (document.getElementById('backupCard')) return;
    const profile = document.getElementById('profile');
    if (!profile || !profile.parentElement) return;
    const section = document.createElement('section');
    section.className = 'profile-section card';
    section.id = 'backupCard';
    section.innerHTML =
      '<div class="section-heading"><h2>نسخة احتياطية</h2><span class="soft-badge">على جهازك</span></div>' +
      '<p class="palette-note">نزّل ملف فيه كل بياناتك، وارجع استعيده في أي وقت أو على جهاز تاني. الملف بيشتغل من غير إنترنت.</p>' +
      '<div class="backup-actions">' +
        '<button class="button button-primary" type="button" data-backup-download>نزّل نسخة</button>' +
        '<button class="button button-plain" type="button" data-backup-restore>استعيد من ملف</button>' +
        '<input id="backupFileInput" type="file" accept="application/json,.json" hidden>' +
      '</div>' +
      '<p class="notes-hint" id="backupHint"></p>';
    profile.parentElement.insertBefore(section, profile.nextSibling);
    const input = section.querySelector('#backupFileInput');
    section.addEventListener('click', event => {
      if (event.target.closest('[data-backup-download]')) downloadBackup();
      if (event.target.closest('[data-backup-restore]')) input.click();
    });
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      input.value = '';
      if (file) readBackup(file);
    });
  };

  const askRestore = counts => new Promise(resolve => {
    let dialog = document.getElementById('restoreConfirmDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'restoreConfirmDialog';
      dialog.className = 'restore-confirm-dialog';
      dialog.innerHTML =
        '<div class="dialog-header"><div><p class="eyebrow">استعادة نسخة</p><h2>تأكيد الاستعادة</h2></div>' +
        '<button class="close-button" type="button" data-restore-no aria-label="إغلاق">×</button></div>' +
        '<p class="restore-copy" id="restoreConfirmBody"></p>' +
        '<p class="notes-hint">البيانات الحالية هتتحفظ كنسخة أمان على الجهاز قبل الاستبدال.</p>' +
        '<div class="dialog-actions"><button class="button button-primary" type="button" data-restore-yes>استبدل بياناتي</button>' +
        '<button class="button button-plain" type="button" data-restore-no>إلغاء</button></div>';
      document.body.append(dialog);
    }
    const body = dialog.querySelector('#restoreConfirmBody');
    body.textContent = 'هيتم استبدال بياناتك بـ ' + num(counts.subjects) + ' مادة و' + num(counts.tasks) + ' مهمة و' + num(counts.sessions) + ' جلسة و' + num(counts.exams) + ' امتحان.';
    const finish = value => {
      dialog.removeEventListener('click', onClick);
      dialog.close();
      resolve(value);
    };
    const onClick = event => {
      if (event.target.closest('[data-restore-yes]')) finish(true);
      else if (event.target.closest('[data-restore-no]')) finish(false);
    };
    dialog.addEventListener('click', onClick);
    dialog.showModal();
  });

  const downloadBackup = () => {
    const payload = { app: 'derasaty', version: 1, savedAt: new Date().toISOString(), data };
    const savedAvatar=avatarRecord(avatarScope());
    const pickedPhoto=avatarDataValue(currentAvatar());
    if(savedAvatar||pickedPhoto)payload.profileAvatar=savedAvatar?savedAvatar.image:pickedPhoto;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const stamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'derasaty-backup-' + stamp + '.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    toast('تم تنزيل النسخة الاحتياطية');
  };

  const readBackup = file => {
    const reader = new FileReader();
    reader.onload = () => {
      let parsed = null;
      try { parsed = JSON.parse(String(reader.result || '')); } catch (error) { parsed = null; }
      const payload = parsed && parsed.data ? parsed.data : parsed;
      const looksRight = payload && typeof payload === 'object' && Array.isArray(payload.subjects) && Array.isArray(payload.tasks);
      if (!looksRight) { toast('الملف مش نسخة احتياطية من دراستي'); return; }
      const counts = {
        subjects: (payload.subjects || []).length,
        tasks: (payload.tasks || []).length,
        sessions: (payload.sessions || []).length,
        exams: (payload.exams || []).length
      };
      askRestore(counts).then(confirmed => {
        if (!confirmed) return;
        try { localStorage.setItem(BACKUP_SAFETY_KEY, JSON.stringify(data)); } catch (error) { /* المساحة مش كفاية */ }
        Object.keys(payload).forEach(key => { data[key] = payload[key]; });
        if(parsed&&Object.prototype.hasOwnProperty.call(parsed,'profileAvatar')){
          const photo=parsed.profileAvatar;
          if(photo===null||(avatarDataValue(photo)&&photo.startsWith('data:image/jpeg;base64,')))setAvatar(photo);
        }else{
          const photo=avatarDataValue(payload.profile?.avatarData);
          if(photo?.startsWith('data:image/jpeg;base64,'))setAvatar(photo);
        }
        save();
        decorateAll();
        toast('تمت الاستعادة');
        const hint = document.getElementById('backupHint');
        if (hint) hint.textContent = 'آخر استعادة: ' + new Date().toLocaleString('ar-EG');
      });
    };
    reader.onerror = () => toast('مش قادر أقرا الملف');
    reader.readAsText(file);
  };

  /* ---------------- التشغيل ---------------- */
  const decorateAll = () => {
    decorateFocus();
    decorateSearch();
    decorateExams();
    backupCard();
  };
  decorateAll();
  document.addEventListener('DOMContentLoaded', decorateAll);
  let decorateQueued = false;
  const queueDecorate = () => {
    if (decorateQueued) return;
    decorateQueued = true;
    setTimeout(() => { decorateQueued = false; decorateAll(); }, 250);
  };
  new MutationObserver(queueDecorate).observe(document.body, { childList: true, subtree: true });
})();
