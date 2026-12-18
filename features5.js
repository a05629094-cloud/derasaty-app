/* دراستي — الموجة الخامسة: تنبيهات حقيقية، بومودورو مرتبط بالمادة، شاشة التحليل، خطة المراجعة */
(() => {
  if (window.__dsWave5) return;
  window.__dsWave5 = true;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const arDigits = value => String(value == null ? '' : value).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const num = value => new Intl.NumberFormat('ar-EG').format(Number(value) || 0);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const toast = message => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2400);
  };
  const WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const WEEK_SHORT = ['أحد', 'اثنين', 'ثلاثاء', 'أربع', 'خميس', 'جمعة', 'سبت'];
  const PLAN_KEY = 'derasaty-plan-subject-v1';
  const REMINDERS_CACHE = 'derasaty-reminders';
  const REMINDERS_URL = '/reminders.json';

  const subjects = () => (typeof data !== 'undefined' && Array.isArray(data.subjects) ? data.subjects : []);
  const subjectName = id => {
    const subject = subjects().find(item => item.id === id);
    return subject ? subject.name : 'بدون مادة';
  };
  const parseTime = value => {
    if (typeof parseSessionTime === 'function') return parseSessionTime(value);
    const match = String(value || '').match(/^(\d{1,2}):(\d{2})\s*(ص|م)?$/);
    if (!match) return null;
    let hour = Number(match[1]) % 12;
    if (match[3] === 'م') hour += 12;
    return { hour, minute: Number(match[2]) };
  };
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const dayDiff = (a, b) => Math.round((b - a) / 86400000);
  const examDate = exam => {
    const parts = String(exam.date || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const time = String(exam.time || '').match(/^(\d{1,2}):(\d{2})/);
    const hour = time ? Number(time[1]) : 9;
    const minute = time ? Number(time[2]) : 0;
    return new Date(parts[0], parts[1] - 1, parts[2], hour, minute, 0, 0);
  };
  const view = key => {
    const link = document.querySelector('.sidebar .nav-link[data-view="' + key + '"]');
    if (link) link.click();
  };

  /* ============================================================
     1) تنبيهات حقيقية للمواعيد والامتحانات
     ============================================================ */
  const notifyState = () => ({
    permission: typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
    enabled: localStorage.getItem('derasaty-reminders-enabled') === 'true',
    triggers: typeof self !== 'undefined' && self.Notification && 'showTrigger' in Notification.prototype,
    periodic: 'serviceWorker' in navigator && 'periodicSync' in (navigator.serviceWorker || {})
  });

  const upcomingReminders = () => {
    const now = new Date();
    const list = [];
    (data.sessions || []).forEach(session => {
      const parsed = parseTime(session.time);
      if (!parsed) return;
      const when = new Date(now.getFullYear(), now.getMonth(), now.getDate(), parsed.hour, parsed.minute, 0, 0);
      if (when <= now) return;
      list.push({ id: 'session-' + session.id, at: when.toISOString(), title: 'موعد المذاكرة — دراستي', body: (session.title || session.name || 'جلسة دراسة') + ' · ' + (session.duration || 30) + ' دقيقة' });
    });
    (data.exams || []).forEach(exam => {
      const when = examDate(exam);
      if (!when || when <= now) return;
      const before = new Date(when.getTime() - 24 * 3600 * 1000);
      before.setHours(20, 0, 0, 0);
      if (before > now) list.push({ id: 'exam-day-' + exam.id, at: before.toISOString(), title: 'امتحان بكرة — دراستي', body: exam.name + (exam.time ? ' · ' + exam.time : '') });
      const hourBefore = new Date(when.getTime() - 60 * 60 * 1000);
      if (hourBefore > now) list.push({ id: 'exam-hour-' + exam.id, at: hourBefore.toISOString(), title: 'فاضل ساعة على الامتحان — دراسي', body: exam.name });
    });
    return list.sort((a, b) => a.at.localeCompare(b.at));
  };

  const storeRemindersForWorker = async () => {
    if (!('caches' in window)) return;
    try {
      const cache = await caches.open(REMINDERS_CACHE);
      await cache.put(REMINDERS_URL, new Response(JSON.stringify(upcomingReminders()), { headers: { 'Content-Type': 'application/json' } }));
    } catch { /* private mode or storage full: reminders still work while the app is open */ }
  };

  const scheduleTriggeredNotifications = async () => {
    const state = notifyState();
    if (!state.triggers || state.permission !== 'granted' || !('serviceWorker' in navigator)) return 0;
    const registration = await navigator.serviceWorker.ready;
    let scheduled = 0;
    for (const item of upcomingReminders().slice(0, 12)) {
      try {
        await registration.showNotification(item.title, {
          body: item.body,
          icon: './darasty-192.png',
          badge: './darasty-192.png',
          tag: item.id,
          showTrigger: new TimestampTrigger(new Date(item.at).getTime())
        });
        scheduled += 1;
      } catch { /* the browser refused this one; the in-app timer still covers it */ }
    }
    return scheduled;
  };

  const registerPeriodicReminders = async () => {
    const state = notifyState();
    if (!state.periodic || state.permission !== 'granted') return false;
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.periodicSync.register('derasaty-reminders', { minInterval: 15 * 60 * 1000 });
      return true;
    } catch { return false; }
  };

  const refreshReminders = async () => {
    await storeRemindersForWorker();
    const scheduled = await scheduleTriggeredNotifications();
    const periodic = await registerPeriodicReminders();
    const card = document.getElementById('notifyCard');
    if (card) renderNotifyCard(card, { scheduled, periodic });
  };

  const renderNotifyCard = (host, extra = {}) => {
    const state = notifyState();
    const reminders = upcomingReminders().slice(0, 4);
    const canTrigger = state.triggers;
    const canPeriodic = state.periodic;
    const on = state.permission === 'granted' && state.enabled;
    const limit = canTrigger
      ? 'جهازك بيدعم جدولة التنبيهات، فالتنبيه بيوصل حتى لو التطبيق مقفول.'
      : canPeriodic
        ? 'المتصفح بيفتح التطبيق في الخلفية كل فترة ويبعت التذكيرات المستحقة، لكن ده مش مضمون في كل الأجهزة، وأكيد بيوصل والتطبيق مفتوح.'
        : 'التنبيهات بتوصلك والتطبيق مفتوح. الأجهزة اللي مش بتدعم الجدولة في الخلفية مش هتوصلك والتطبيق مقفول — ده حد في المتصفح نفسه مش في دراستي.';
    host.innerHTML =
      '<div class="section-heading"><div><p class="eyebrow">قبل ما يفوتك موعد</p><h2>التنبيهات</h2></div><span class="soft-badge">' + (on ? 'مفعّلة' : 'مقفولة') + '</span></div>' +
      '<p class="ds-note">' + esc(limit) + '</p>' +
      '<div class="notify-actions"><button class="button button-primary" type="button" data-notify-toggle>' + (on ? 'إيقاف التنبيهات' : 'تفعيل التنبيهات') + '</button>' +
      '<button class="button button-plain" type="button" data-notify-test>تنبيه تجريبي</button></div>' +
      (extra.scheduled ? '<p class="ds-note">تم جدولة ' + arDigits(extra.scheduled) + ' تنبيه على الجهاز.</p>' : '') +
      (reminders.length
        ? '<ul class="notify-list">' + reminders.map(item => {
            const when = new Date(item.at);
            const label = when.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + when.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
            return '<li><strong>' + esc(item.title.replace(' — دراستي', '')) + '</strong><small>' + esc(label) + ' · ' + esc(item.body) + '</small></li>';
          }).join('') + '</ul>'
        : '<p class="ds-note">مفيش مواعيد قادمة. أضف جلسة أو امتحان وهيظهر هنا.</p>');
  };

  const ensureNotifyCard = () => {
    const profile = document.querySelector('.app-page[data-app-page="profile"]');
    if (!profile) return;
    let card = document.getElementById('notifyCard');
    if (!card) {
      card = document.createElement('section');
      card.id = 'notifyCard';
      card.className = 'card ds-card';
      profile.append(card);
      card.addEventListener('click', async event => {
        if (event.target.closest('[data-notify-toggle]')) {
          if (typeof Notification === 'undefined') { toast('المتصفح ده مش بيدعم التنبيهات'); return; }
          if (Notification.permission === 'granted' && localStorage.getItem('derasaty-reminders-enabled') === 'true') {
            localStorage.setItem('derasaty-reminders-enabled', 'false');
            renderNotifyCard(card);
            toast('تم إيقاف التنبيهات');
            return;
          }
          const permission = await Notification.requestPermission();
          localStorage.setItem('derasaty-reminders-enabled', permission === 'granted' ? 'true' : 'false');
          renderNotifyCard(card);
          if (permission === 'granted') { await refreshReminders(); toast('التنبيهات اتفعّلت'); }
          else toast('اسمح بالتنبيهات من إعدادات المتصفح');
          return;
        }
        if (event.target.closest('[data-notify-test]')) {
          if (typeof Notification === 'undefined') { toast('المتصفح ده مش بيدعم التنبيهات'); return; }
          if (Notification.permission !== 'granted') { toast('فعّل التنبيهات الأول'); return; }
          try {
            const registration = await navigator.serviceWorker.ready;
            await registration.showNotification('تنبيه تجريبي — دراستي', { body: 'كده التنبيهات شغالة على جهازك.', icon: './darasty-192.png', badge: './darasty-192.png' });
          } catch { new Notification('تنبيه تجريبي — دراستي', { body: 'كده التنبيهات شغالة على جهازك.' }); }
        }
      });
    }
    renderNotifyCard(card);
  };

  /* ============================================================
     2) بومودورو مرتبط بالمادة
     ============================================================ */
  const subjectMinutes = () => {
    const map = new Map();
    (data.focusLog || []).forEach(entry => {
      if (!entry || !entry.finishedAt) return;
      const key = entry.subject || 'none';
      map.set(key, (map.get(key) || 0) + (Number(entry.minutes) || 0));
    });
    return map;
  };

  const renderSubjectFocusBreakdown = () => {
    const timer = document.getElementById('focusTimer');
    if (!timer) return;
    let host = timer.querySelector('.focus-by-subject');
    if (!host) {
      host = document.createElement('div');
      host.className = 'focus-by-subject';
      timer.append(host);
    }
    const map = subjectMinutes();
    const rows = subjects().map(subject => ({ name: subject.name, minutes: map.get(subject.id) || 0, icon: subject.icon || '•', color: subject.color || '#e8eee7' }))
      .sort((a, b) => b.minutes - a.minutes);
    const total = rows.reduce((sum, row) => sum + row.minutes, 0);
    const max = Math.max(1, ...rows.map(row => row.minutes));
    if (!rows.length) { host.innerHTML = '<p class="ds-note">أضف موادك الأول، وبعدها كل جلسة تركيز هتتحسب على المادة اللي تختارها.</p>'; return; }
    host.innerHTML =
      '<div class="section-heading"><div><p class="eyebrow">دقايقك لكل مادة</p><h2>تركيزك بالمواد</h2></div><span class="soft-badge">' + arDigits(total) + ' دقيقة</span></div>' +
      '<div class="focus-bars">' + rows.map(row =>
        '<div class="focus-bar-row"><span class="focus-bar-name"><i style="background:' + esc(row.color) + '">' + esc(row.icon) + '</i>' + esc(row.name) + '</span>' +
        '<span class="focus-bar"><b style="width:' + Math.round(row.minutes / max * 100) + '%"></span>' +
        '<span class="focus-bar-val">' + arDigits(row.minutes) + ' د</span></div>').join('') + '</div>' +
      '<p class="ds-note">اختار المادة قبل ما تبدأ من صفحة التركيز، أو دوس على ساعة المادة في صفحة المواد.</p>';
  };

  const startSubjectSession = subjectId => {
    const select = document.getElementById('focusSubject');
    if (select) {
      if (!select.querySelector('option[value="' + subjectId + '"]')) {
        const subject = subjects().find(item => item.id === subjectId);
        if (subject) select.add(new Option(subject.name, subject.id));
      }
      select.value = subjectId;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    view('focus');
    setTimeout(() => {
      const start = document.getElementById('focusStart');
      if (start && /ابدأ/.test(start.textContent)) start.click();
      toast('جلسة تركيز على ' + subjectName(subjectId));
    }, 220);
  };

  const addSubjectTimers = () => {
    $$('#subjectList .subject-card').forEach(card => {
      if (card.querySelector('.subject-focus-start')) return;
      const remove = card.querySelector('.subject-remove');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'subject-focus-start';
      button.title = 'ابدأ جلسة تركيز على المادة';
      button.setAttribute('aria-label', 'ابدأ جلسة تركيز');
      button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.7l2.4 1.6M9.5 3h5"/></svg>';
      button.addEventListener('click', event => {
        event.stopPropagation();
        const row = card.closest('[data-subject-id]') || card;
        const id = card.dataset.subjectId || row.dataset.subjectId || '';
        if (id) startSubjectSession(id);
      });
      if (remove) remove.before(button); else card.append(button);
    });
  };

  /* ============================================================
     3) شاشة التحليل
     ============================================================ */
  const postponedScores = () => {
    const now = Date.now();
    return subjects().map(subject => {
      const openTasks = (data.tasks || []).filter(task => !task.done && task.subject === subject.id);
      const oldOpen = openTasks.filter(task => task.createdAt && now - new Date(task.createdAt).getTime() > 3 * 86400000).length;
      const undoneLessons = (subject.lessons || []).filter(lesson => !lesson.done).length;
      const score = openTasks.length + undoneLessons + oldOpen;
      return { id: subject.id, name: subject.name, openTasks: openTasks.length, oldOpen, undoneLessons, score };
    }).sort((a, b) => b.score - a.score);
  };

  const weekdayMinutes = () => {
    const buckets = new Array(7).fill(0);
    (data.focusLog || []).forEach(entry => {
      if (!entry || !entry.finishedAt) return;
      const day = new Date(entry.finishedAt).getDay();
      buckets[day] += Number(entry.minutes) || 0;
    });
    (data.tasks || []).forEach(task => {
      if (!task.done || !task.completedAt) return;
      buckets[new Date(task.completedAt).getDay()] += 15;
    });
    return buckets;
  };

  const renderAnalysis = () => {
    const page = document.querySelector('.app-page[data-app-page="analysis"]');
    if (!page) return;
    let host = page.querySelector('.analysis-body');
    if (!host) {
      host = document.createElement('div');
      host.className = 'analysis-body';
      page.append(host);
    }
    const scores = postponedScores();
    const top = scores[0];
    const buckets = weekdayMinutes();
    const totalWeek = buckets.reduce((sum, value) => sum + value, 0);
    const bestDay = buckets.indexOf(Math.max(...buckets));
    const maxScore = Math.max(1, ...scores.map(row => row.score));
    const maxDay = Math.max(1, ...buckets);

    const postponeCard =
      '<section class="card ds-card">' +
        '<div class="section-heading"><div><p class="eyebrow">اللي بتأجّله فعلًا</p><h2>أكتر مادة بتأجّلها</h2></div></div>' +
        (scores.length && totalWeek >= 0 && top && top.score > 0
          ? '<p class="analysis-headline">أكتر مادة مؤجّلة عندك <strong>' + esc(top.name) + '</strong> — ' +
            arDigits(top.openTasks) + ' مهمة مفتوحة و' + arDigits(top.undoneLessons) + ' درس لسه ما خلصتوش.</p>'
          : '<p class="analysis-headline">مفيش حاجة مؤجّلة دلوقتي. لو ضفت مهام أو دروس جديدة هتظهر هنا.</p>') +
        (scores.length
          ? '<div class="analysis-bars">' + scores.map(row =>
              '<div class="analysis-row"><span class="analysis-name">' + esc(row.name) + '</span>' +
              '<span class="analysis-bar"><b style="width:' + Math.round(row.score / maxScore * 100) + '%"></b></span>' +
              '<span class="analysis-val">' + arDigits(row.score) + '</span></div>').join('') + '</div>'
          : '') +
        '<p class="ds-note">الحساب من المهام اللي لسه مفتوحة والدروس اللي ما خلصتش، والمهمة اللي عدّى عليها ٣ أيام بتتحسب زيادة.</p>' +
      '</section>';

    const weekdayCard =
      '<section class="card ds-card">' +
        '<div class="section-heading"><div><p class="eyebrow">إمتى بتنتج أكتر</p><h2>أنشط يوم في أسبوعك</h2></div></div>' +
        (totalWeek > 0
          ? '<p class="analysis-headline">أكتر يوم بتذاكر فيه <strong>' + WEEK[bestDay] + '</strong> — ' + arDigits(buckets[bestDay]) + ' دقيقة.</p>'
          : '<p class="analysis-headline">لسه مفيش بيانات كفاية. خلّص جلسة تركيز أو مهمة وهيبدأ التحليل يبان.</p>') +
        '<div class="week-bars">' + buckets.map((value, index) =>
          '<div class="week-bar' + (index === bestDay && value > 0 ? ' best' : '') + '"><span class="week-bar-track"><b style="height:' + Math.round(value / maxDay * 100) + '%"></b></span>' +
          '<span class="week-bar-label">' + WEEK_SHORT[index] + '</span><span class="week-bar-val">' + arDigits(value) + '</span></div>').join('') + '</div>' +
        '<p class="ds-note">الدقايق من جلسات التركيز، وكل مهمة خلّصتها بتتحسب ١٥ دقيقة على يومها.</p>' +
      '</section>';

    host.innerHTML = postponeCard + weekdayCard;
  };

  /* ============================================================
     4) خطة المراجعة قبل الامتحان + تصديرها للتقويم
     ============================================================ */
  const planSubject = () => {
    const stored = localStorage.getItem(PLAN_KEY);
    if (stored && subjects().some(subject => subject.id === stored)) return stored;
    const withExam = (data.exams || []).map(exam => exam.subject).find(id => id && subjects().some(subject => subject.id === id));
    return withExam || (subjects()[0] && subjects()[0].id) || '';
  };

  const buildPlan = subjectId => {
    const subject = subjects().find(item => item.id === subjectId);
    if (!subject) return null;
    const today = today0();
    const exams = (data.exams || []).filter(exam => exam.subject === subjectId && examDate(exam) && examDate(exam) >= today)
      .sort((a, b) => examDate(a) - examDate(b));
    const exam = exams[0] || null;
    const lessons = (subject.lessons || []).filter(lesson => !lesson.done);
    const days = exam ? Math.max(1, dayDiff(today, new Date(examDate(exam)).setHours(0, 0, 0, 0))) : 7;
    const perDay = Math.max(1, Math.ceil(lessons.length / days));
    const plan = [];
    for (let index = 0; index < days; index += 1) {
      plan.push({ date: new Date(today.getTime() + index * 86400000), lessons: [] });
    }
    // spread the remaining lessons evenly over the days left, keeping the last day for review
    const slots = Math.max(1, days - (days > 3 ? 1 : 0));
    lessons.forEach((lesson, position) => {
      const dayIndex = Math.min(slots - 1, Math.floor(position * slots / Math.max(1, lessons.length)));
      plan[dayIndex].lessons.push(lesson);
    });
    return { subject, exam, lessons, days, perDay, plan };
  };

  const planIcs = (plan, subjectNameText) => {
    const pad = value => String(value).padStart(2, '0');
    const stamp = date => date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) + 'T' + pad(date.getHours()) + pad(date.getMinutes()) + '00';
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Derasaty//Revision Plan//AR', 'CALSCALE:GREGORIAN'];
    plan.plan.forEach((day, index) => {
      if (!day.lessons.length) return;
      const start = new Date(day.date);
      start.setHours(18, 0, 0, 0);
      const end = new Date(start.getTime() + 45 * 60000);
      lines.push('BEGIN:VEVENT', 'UID:plan-' + index + '-' + start.getTime() + '@derasaty', 'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(start), 'DTEND:' + stamp(end),
        'SUMMARY:' + ('مراجعة ' + subjectNameText).replace(/[\n,;]/g, ' '),
        'DESCRIPTION:' + day.lessons.map(lesson => lesson.name).join(' · ').replace(/[\n,;]/g, ' '),
        'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:مراجعة دراستي', 'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  };

  const downloadText = (text, filename, type) => {
    const blob = new Blob([text], { type });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  };

  const renderPlan = () => {
    const page = document.querySelector('.app-page[data-app-page="plan"]');
    if (!page) return;
    let host = page.querySelector('.plan-body');
    if (!host) {
      host = document.createElement('div');
      host.className = 'plan-body';
      page.append(host);
    }
    const current = planSubject();
    if (!subjects().length) {
      host.innerHTML = '<section class="card ds-card"><p class="analysis-headline">ضيف موادك الأول عشان أقدر أبنيلك خطة مراجعة.</p></section>';
      return;
    }
    const plan = buildPlan(current);
    if (!plan) { host.innerHTML = ''; return; }
    const examLine = plan.exam
      ? esc(plan.exam.name) + ' · ' + esc(new Date(examDate(plan.exam)).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })) + ' · باقي ' + arDigits(plan.days) + ' يوم'
      : 'مفيش امتحان مسجّل للمادة دي، فالعرض على ٧ أيام. ضيف امتحان من الرئيسية و الخطة هتتظبط عليه.';
    host.innerHTML =
      '<section class="card ds-card">' +
        '<div class="section-heading"><div><p class="eyebrow">من غير ما تتوه</p><h2>خطة المراجعة</h2></div><span class="soft-badge">' + arDigits(plan.lessons.length) + ' درس</span></div>' +
        '<label class="ds-field">المادة<select id="planSubjectSelect">' + subjects().map(subject =>
          '<option value="' + esc(subject.id) + '"' + (subject.id === current ? ' selected' : '') + '>' + esc(subject.name) + '</option>').join('') + '</select></label>' +
        '<p class="analysis-headline">' + examLine + '</p>' +
        (plan.lessons.length
          ? '<p class="ds-note">هتذاكر ' + arDigits(plan.perDay) + ' درس في اليوم، وده توزيعهم على الأيام الباقية.</p>'
          : '<p class="ds-note">كل دروس المادة دي خلصت. الخطة هتكون مراجعة بس.</p>') +
        '<div class="plan-days">' + plan.plan.map((day, index) => {
          const dateLabel = day.date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'short' });
          const isToday = index === 0;
          return '<div class="plan-day' + (isToday ? ' today' : '') + '">' +
            '<div class="plan-day-head"><strong>' + esc(dateLabel) + '</strong>' + (isToday ? '<span class="soft-badge">النهاردة</span>' : '') + '</div>' +
            (day.lessons.length
              ? '<ul>' + day.lessons.map(lesson => '<li>' + esc(lesson.name) + '</li>').join('') + '</ul>'
              : '<p class="ds-note">مراجعة سريعة لللي فات، ومفيش دروس جديدة.</p>') +
          '</div>';
        }).join('') + '</div>' +
        '<div class="plan-actions">' +
          '<button class="button button-primary" type="button" data-plan-ics>نزّل الخطة .ics</button>' +
          '<a class="button button-plain" data-plan-gcal target="_blank" rel="noopener">افتح في تقويم جوجل</a>' +
        '</div>' +
        '<p class="ds-note">ملف .ics بيتفتح في تقويم جوجل أو تقويم الآيفون. ولينك تقويم جوجل بيفتح حدث واحد للخطة، وبيفضل أفضل تفتحه من الكمبيوتر.</p>' +
      '</section>';

    const select = host.querySelector('#planSubjectSelect');
    if (select) select.addEventListener('change', () => { localStorage.setItem(PLAN_KEY, select.value); renderPlan(); });
    const icsButton = host.querySelector('[data-plan-ics]');
    if (icsButton) icsButton.addEventListener('click', () => {
      downloadText(planIcs(plan, plan.subject.name), 'derasaty-plan.ics', 'text/calendar;charset=utf-8');
      toast('تم تنزيل خطة المراجعة');
    });
    const gcal = host.querySelector('[data-plan-gcal]');
    if (gcal) {
      const first = plan.plan.find(day => day.lessons.length);
      const start = new Date((first ? first.date : new Date()).getTime());
      start.setHours(18, 0, 0, 0);
      const end = new Date(start.getTime() + 45 * 60000);
      const fmt = date => date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0') + 'T' + String(date.getHours()).padStart(2, '0') + String(date.getMinutes()).padStart(2, '0') + '00';
      const details = plan.plan.filter(day => day.lessons.length).map(day => day.date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'short' }) + ': ' + day.lessons.map(lesson => lesson.name).join(' · ')).join('\n');
      gcal.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('خطة مراجعة ' + plan.subject.name) +
        '&dates=' + fmt(start) + '/' + fmt(end) + '&details=' + encodeURIComponent(details);
    }
  };

  /* ============================================================
     الأزرار في قائمة المزيد (الموبايل)
     ============================================================ */
  const ensureMoreItems = () => {
    const list = document.querySelector('#moreDialog .more-list');
    if (!list || list.querySelector('[data-go="analysis"]')) return;
    const anchor = list.querySelector('[data-go="progress"]');
    const items = [
      { go: 'analysis', icon: '↗', label: 'شاشة التحليل' },
      { go: 'plan', icon: '▦', label: 'خطة المراجعة' },
      { go: 'bank', icon: '▤', label: 'بنك أسئلة البرمجة' }
    ];
    items.forEach(item => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'more-item';
      button.dataset.go = item.go;
      button.innerHTML = '<span>' + item.icon + '</span> ' + item.label;
      if (anchor) anchor.after(button); else list.prepend(button);
    });
  };

  /* ============================================================
     التشغيل
     ============================================================ */
  let scheduled = false;
  const render = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      try {
        ensureNotifyCard();
        renderSubjectFocusBreakdown();
        addSubjectTimers();
        renderAnalysis();
        renderPlan();
        ensureMoreItems();
      } catch (error) { /* never let a panel break the app */ }
    });
  };

  const boot = () => {
    render();
    storeRemindersForWorker();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('derasaty-reminders-enabled') === 'true') refreshReminders();
    document.addEventListener('click', event => {
      if (event.target.closest('.more-link')) setTimeout(ensureMoreItems, 60);
      if (event.target.closest('[data-view]')) setTimeout(render, 90);
    });
    const observer = new MutationObserver(render);
    ['#subjectList', '#taskList', '#focusTimer', '#examList'].forEach(selector => {
      const node = document.querySelector(selector);
      if (node) observer.observe(node, { childList: true, subtree: true });
    });
    setInterval(storeRemindersForWorker, 5 * 60 * 1000);
    window.addEventListener('online', () => { storeRemindersForWorker(); });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
