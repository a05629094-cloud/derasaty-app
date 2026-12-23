/* دراستي — حزمة ديسمبر: إشعارات الموبايل، مراجعة متباعدة، وضع الامتحان،
   مجموعات مذاكرة، تحليل نقاط الضعف، «انشر تقدمي»، و«حصتي». */
(() => {
  if (window.__dsStudy) return;
  window.__dsStudy = true;

  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => new Intl.NumberFormat('ar-EG').format(Number(v) || 0);
  const ar = v => String(v == null ? '' : v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const arDate = v => { const raw = String(v == null ? '' : v); if (!raw) return ''; const d = new Date(raw.length === 10 ? raw + 'T00:00:00' : raw); if (Number.isNaN(d.getTime())) return ar(raw); try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ar(raw); } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pad2 = v => String(v).padStart(2, '0');
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const keyOf = date => { const d = new Date(date); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const addDays = days => { const d = new Date(); d.setDate(d.getDate() + Number(days || 0)); return keyOf(d); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  const fmtHours = minutes => {
    const m = Math.max(0, Math.round(Number(minutes) || 0));
    const h = Math.floor(m / 60), r = m % 60;
    if (h && r) return num(h) + ' ساعة و' + num(r) + ' دقيقة';
    if (h) return num(h) + ' ساعة';
    return num(r) + ' دقيقة';
  };
  const fmtShort = minutes => {
    const m = Math.max(0, Math.round(Number(minutes) || 0));
    if (m >= 60) return num(Math.floor(m / 60)) + ' س ' + num(m % 60) + ' د';
    return num(m) + ' دقيقة';
  };
  const toast = message => {
    const el = document.getElementById('toast');
    if (el) { el.textContent = message; el.classList.add('show'); clearTimeout(el._dsT); el._dsT = setTimeout(() => el.classList.remove('show'), 2400); return; }
    console.log('derasaty:', message);
  };
  const appData = () => (typeof data !== 'undefined' && data ? data : null);
  const persist = () => { try { if (typeof save === 'function') save(); } catch (e) { console.warn('save failed', e); } };
  const newId = () => (typeof makeId === 'function' ? makeId() : 'x-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7));
  const subjectById = id => ((appData() && appData().subjects) || []).find(s => s.id === id) || null;

  /* ---------- نافذة (شيت) بنفس ستايل التطبيق ---------- */
  const sheet = title => {
    if (typeof window.dsSheet === 'function') return window.dsSheet(title);
    const dlg = document.createElement('dialog');
    dlg.className = 'ds-sheet';
    dlg.innerHTML = '<div class="ds-sheet-head"><h3>' + esc(title) + '</h3><button class="ds-sheet-close" type="button" aria-label="إغلاق">×</button></div><div class="ds-sheet-body"></div>';
    document.body.append(dlg);
    dlg.querySelector('.ds-sheet-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => dlg.remove());
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    return { dialog: dlg, body: dlg.querySelector('.ds-sheet-body') };
  };

  /* ---------- الستايل ---------- */
  const style = document.createElement('style');
  style.id = 'ds2-style';
  style.textContent = `
  .ds-sheet{border:0;padding:0;border-radius:20px;width:min(94vw,470px);max-height:88vh;background:var(--card,#fffdf8);color:var(--ink,#263a39);box-shadow:0 24px 60px rgba(0,0,0,.28);direction:rtl;overflow:hidden}
  .ds-sheet::backdrop{background:rgba(18,32,30,.45);backdrop-filter:blur(3px)}
  .ds-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line,#e9e2d6);position:sticky;top:0;background:var(--card,#fffdf8);z-index:2}
  .ds-sheet-head h3{margin:0;font:800 14px/1.4 Cairo,Tahoma,sans-serif}
  .ds-sheet-close{border:0;background:transparent;font-size:20px;line-height:1;color:var(--muted,#87918a);cursor:pointer;padding:4px 8px}
  .ds-sheet-body{padding:14px 16px 20px;overflow:auto;max-height:calc(88vh - 56px)}
  .ds-btn{border:1px solid var(--green,#1E4B3D);background:var(--green,#1E4B3D);color:#fff;border-radius:12px;padding:10px 14px;font:700 12px Cairo,Tahoma,sans-serif;cursor:pointer}
  .ds-btn.ghost{background:transparent;color:var(--ink,#263a39);border-color:var(--line,#e9e2d6)}
  .ds-btn:disabled{opacity:.5;cursor:default}
  .ds-input,.ds-select,.ds-textarea{width:100%;border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:10px 12px;background:var(--card,#fffdf8);color:var(--ink,#263a39);font:600 12px Cairo,Tahoma,sans-serif;box-sizing:border-box}
  .ds-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0}
  .ds-label{display:block;margin:10px 0 0;font:700 11px/1.6 Cairo,Tahoma,sans-serif;color:var(--ink-2,#3D584E)}
  .ds-note{margin:8px 0 0;color:var(--muted,#87918a);font-size:11px;line-height:1.8}
  .ds-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;background:var(--green-soft,#E3EDE6);color:var(--green,#1E4B3D);font:700 10px Cairo,Tahoma,sans-serif}
  .ds-item{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 12px;background:var(--card-2,#FBF5EA)}
  .ds-stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:8px;margin:12px 0}
  .ds-stat div{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 8px;text-align:center;background:var(--card-2,#FBF5EA)}
  .ds-stat strong{display:block;font:800 17px/1.2 Cairo,Tahoma,sans-serif;color:var(--green,#1E4B3D)}
  .ds-stat span{display:block;font-size:10px;color:var(--muted,#87918a);margin-top:4px}

  .ds2-card{margin-top:14px;padding:16px}
  .ds2-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:12px}
  .ds2-tile{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border:1px solid var(--line,#e9e2d6);border-radius:16px;background:var(--card-2,#FBF5EA);color:var(--ink,#263a39);font:700 11px/1.4 Cairo,Tahoma,sans-serif;cursor:pointer;text-align:center}
  .ds2-tile:active{transform:scale(.97)}
  .ds2-tile i{font-style:normal;font-size:20px;line-height:1}
  .ds2-tile small{display:block;color:var(--muted,#87918a);font:600 9.5px/1.3 Cairo,Tahoma,sans-serif}
  .ds2-tile.new{border-color:var(--peach-2,#EFB077);background:var(--peach-soft,#FBEDDD)}
  .ds2-hero{display:flex;flex-direction:column;gap:10px;border:1px solid var(--green-line,#CBDDD0);background:var(--green-soft,#E3EDE6);border-radius:18px;padding:14px;margin-top:12px}
  .ds2-hero h3{margin:0;font:800 15px/1.5 Cairo,Tahoma,sans-serif}
  .ds2-hero p{margin:0;color:var(--ink-2,#3D584E);font:600 11.5px/1.8 Cairo,Tahoma,sans-serif}
  .ds2-flash{min-height:150px;display:grid;place-items:center;text-align:center;border:1px solid var(--line,#e9e2d6);border-radius:18px;padding:18px;background:var(--card-2,#FBF5EA);font:700 16px/1.9 Cairo,Tahoma,sans-serif;color:var(--ink,#263a39)}
  .ds2-flash.answer{background:var(--green-soft,#E3EDE6);border-color:var(--green-line,#CBDDD0);font-weight:600;font-size:14px}
  .ds2-grades{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}
  .ds2-grades button{border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:9px 4px;background:var(--card,#fffdf8);color:var(--ink,#263a39);font:700 10.5px/1.4 Cairo,Tahoma,sans-serif;cursor:pointer}
  .ds2-grades button b{display:block;font-size:14px;margin-bottom:2px}
  .ds2-grades button[data-g="again"]{border-color:#e2b4ad;background:#fbeeec;color:#8d3a2c}
  .ds2-grades button[data-g="hard"]{border-color:var(--peach-2,#EFB077);background:var(--peach-soft,#FBEDDD)}
  .ds2-grades button[data-g="good"]{border-color:var(--green-line,#CBDDD0);background:var(--green-soft,#E3EDE6)}
  .ds2-grades button[data-g="easy"]{border-color:var(--green,#1E4B3D);background:var(--green,#1E4B3D);color:#fff}
  .ds2-bar{height:7px;border-radius:99px;background:var(--line,#e9e2d6);overflow:hidden;margin:8px 0}
  .ds2-bar i{display:block;height:100%;background:var(--green,#1E4B3D);transition:width .25s}
  .ds2-list{display:flex;flex-direction:column;gap:8px;margin:10px 0 0}
  .ds2-list .ds-item strong{display:block;font:700 12px/1.5 Cairo,Tahoma,sans-serif}
  .ds2-list .ds-item small{display:block;color:var(--muted,#87918a);font-size:10.5px;margin-top:3px;line-height:1.7}

  .ds2-exam{position:fixed;inset:0;z-index:9999;background:var(--bg,#F6F1E7);display:flex;flex-direction:column;direction:rtl;overflow:auto}
  .ds2-exam[hidden]{display:none}
  .ds2-exam-top{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;background:var(--card,#FFFCF7);border-bottom:1px solid var(--line,#EAE1D1)}
  .ds2-clock{font:800 17px/1 Cairo,Tahoma,sans-serif;color:var(--green,#1E4B3D)}
  .ds2-clock.warn{color:#b4562f}
  .ds2-exam-body{padding:16px 14px 28px;max-width:640px;margin:0 auto;width:100%;box-sizing:border-box}
  .ds2-exam-q{border:1px solid var(--line,#EAE1D1);border-radius:20px;background:var(--card,#FFFCF7);padding:18px;min-height:170px;font:700 16px/2 Cairo,Tahoma,sans-serif;color:var(--ink,#14322B);display:grid;place-items:center;text-align:center}
  .ds2-exam-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
  .ds2-exam-actions button{border-radius:16px;padding:15px 10px;font:800 13px Cairo,Tahoma,sans-serif;cursor:pointer;border:1px solid var(--line,#EAE1D1);background:var(--card,#FFFCF7);color:var(--ink,#14322B)}
  .ds2-exam-actions button.know{background:var(--green,#1E4B3D);border-color:var(--green,#1E4B3D);color:#fff}
  .ds2-exam-actions button.forgot{background:#fbeeec;border-color:#e2b4ad;color:#8d3a2c}
  .ds2-guard{margin-top:10px;border:1px dashed var(--peach-2,#EFB077);background:var(--peach-soft,#FBEDDD);border-radius:14px;padding:10px 12px;font:700 10.5px/1.8 Cairo,Tahoma,sans-serif;color:var(--peach-ink,#4A2E15)}
  .ds2-score{display:grid;place-items:center;margin:6px 0 10px}
  .ds2-score b{font:800 46px/1 Cairo,Tahoma,sans-serif;color:var(--green,#1E4B3D)}
  .ds2-score span{font:700 11px/1.6 Cairo,Tahoma,sans-serif;color:var(--muted,#63776F);margin-top:6px}

  .ds2-story-preview{width:100%;border-radius:16px;border:1px solid var(--line,#e9e2d6);display:block;margin:8px 0}
  .ds2-seg{border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:8px 10px;margin:6px 0;background:var(--card-2,#FBF5EA);font:600 12px/1.9 Cairo,Tahoma,sans-serif}
  .ds2-seg.imp{border-color:var(--peach-2,#EFB077);background:var(--peach-soft,#FBEDDD)}
  .ds2-seg time{display:block;color:var(--muted,#87918a);font:700 9.5px/1.4 Cairo,Tahoma,sans-serif;margin-bottom:3px}
  .ds2-live{min-height:110px;max-height:200px;overflow:auto;border:1px solid var(--green-line,#CBDDD0);background:var(--green-soft,#E3EDE6);border-radius:14px;padding:10px;font:600 12.5px/2 Cairo,Tahoma,sans-serif;color:var(--ink,#263a39)}
  .ds2-rec{display:flex;align-items:center;gap:8px;font:800 12px Cairo,Tahoma,sans-serif;color:#8d3a2c}
  .ds2-rec .dot{width:9px;height:9px;border-radius:50%;background:#c0392b;animation:ds2pulse 1s infinite}
  @keyframes ds2pulse{50%{opacity:.25}}
  `;
  document.head.append(style);

  /* ---------- أرقام المذاكرة ---------- */
  const minutesByDay = () => {
    const map = {};
    const d = appData(); if (!d) return map;
    (d.focusLog || []).forEach(entry => {
      if (!entry || !entry.finishedAt) return;
      const k = keyOf(entry.finishedAt);
      map[k] = (map[k] || 0) + Number(entry.minutes || 0);
    });
    return map;
  };
  const minutesOn = key => minutesByDay()[key] || 0;
  const weekMinutes = () => {
    const map = minutesByDay(); let total = 0;
    for (let i = 0; i < 7; i += 1) total += map[addDays(-i)] || 0;
    return total;
  };
  const streakDays = () => {
    if (typeof window.currentStudyStreak === 'function') { try { return Number(window.currentStudyStreak()) || 0; } catch (e) { /* fall through */ } }
    const map = minutesByDay(); let cursor = todayKey();
    if (!map[cursor]) cursor = addDays(-1);
    let streak = 0;
    while (map[cursor] && streak < 3650) { streak += 1; cursor = addDays(-1); }
    return streak;
  };
  const topSubject = () => {
    const d = appData(); if (!d) return null;
    const totals = {};
    (d.focusLog || []).forEach(entry => {
      if (!entry || !entry.subject) return;
      if (keyOf(entry.finishedAt || Date.now()) < addDays(-13)) return;
      totals[entry.subject] = (totals[entry.subject] || 0) + Number(entry.minutes || 0);
    });
    const best = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];
    if (!best) return null;
    const subject = subjectById(best[0]);
    return subject ? { name: subject.name, minutes: best[1] } : null;
  };

  /* ---------- ١) إشعارات الموبايل ---------- */
  const notifyPrefs = () => {
    const d = appData(); if (!d) return { on: false, taskMinutes: 15, examHour: 2, srsHour: 18 };
    if (!d.notify || typeof d.notify !== 'object') d.notify = { on: false, taskMinutes: 15, examHour: 2, srsHour: 18 };
    d.notify.taskMinutes = clamp(Number(d.notify.taskMinutes) || 15, 0, 180);
    d.notify.examHour = clamp(Number(d.notify.examHour) || 2, 1, 24);
    d.notify.srsHour = clamp(Number(d.notify.srsHour) || 18, 6, 23);
    return d.notify;
  };
  const LOG_KEY = 'derasaty-notify-log-v1';
  const sentLog = () => { try { return JSON.parse(localStorage.getItem(LOG_KEY) || '{}') || {}; } catch (e) { return {}; } };
  const markSent = key => { const log = sentLog(); log[key] = Date.now(); const keys = Object.keys(log).sort((a, b) => log[a] - log[b]); keys.slice(0, Math.max(0, keys.length - 60)).forEach(k => delete log[k]); try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch (e) { /* private */ } };
  const wasSent = key => Boolean(sentLog()[key]);

  const swReady = () => ('serviceWorker' in navigator)
    ? navigator.serviceWorker.register('./service-worker.js').then(() => navigator.serviceWorker.ready).catch(() => null)
    : Promise.resolve(null);
  let swRegPromise = null;
  const showNotification = async (title, body, tag) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return false;
    try {
      if (!swRegPromise) swRegPromise = swReady();
      const reg = await swRegPromise;
      if (reg && reg.showNotification) {
        await reg.showNotification(title, { body, tag, dir: 'rtl', lang: 'ar', icon: './darasty-192-v2.png', badge: './favicon-48-v2.png', data: { url: './' } });
        return true;
      }
    } catch (e) { console.warn('sw notify failed', e); }
    try { new Notification(title, { body, dir: 'rtl', lang: 'ar', icon: './darasty-192-v2.png' }); return true; } catch (e) { return false; }
  };

  const examMoment = exam => {
    if (!exam || !exam.date) return null;
    const time = /^\d{1,2}:\d{2}$/.test(String(exam.time || '')) ? exam.time : '09:00';
    const when = new Date(exam.date + 'T' + time + ':00');
    return Number.isNaN(when.getTime()) ? null : when;
  };
  const taskMoment = task => {
    const match = String(task && task.time || '').match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const when = new Date(); when.setHours(Number(match[1]), Number(match[2]), 0, 0);
    return when;
  };
  const dueCount = () => {
    const d = appData(); if (!d) return 0;
    const today = todayKey(); let count = 0;
    (d.subjects || []).forEach(subject => (subject.flashcards || []).forEach(card => {
      const due = (card.srs && card.srs.due) || card.dueAt || '';
      if (!due || due <= today) count += 1;
    }));
    return count;
  };

  /* طابور للخلفية: لو التطبيق متثبت على أندرويد، الـ service worker بيقرا الطابور ده
     ويطلع الإشعارات وهو مقفول (أفضل محاولة، مش مضمون زي Web Push بسيرفر). */
  const syncBackgroundQueue = async () => {
    if (!('serviceWorker' in navigator) || !('caches' in window)) return;
    try {
      const d = appData(); if (!d) return;
      const prefs = notifyPrefs();
      const now = Date.now();
      const items = [];
      (d.tasks || []).forEach(task => {
        if (!task || task.done) return;
        const when = taskMoment(task);
        if (!when) return;
        const at = when.getTime() - prefs.taskMinutes * 60000;
        if (at > now && at - now < 36 * 3600000) items.push({ id: 'task-' + task.id, at: new Date(at).toISOString(), title: 'مهمة قربت: ' + task.name, body: 'ميعادها ' + ar(task.time || '') });
      });
      (d.exams || []).forEach(exam => {
        const when = examMoment(exam);
        if (!when) return;
        const at = when.getTime() - prefs.examHour * 3600000;
        if (at > now && at - now < 36 * 3600000) items.push({ id: 'exam-' + (exam.id || exam.name), at: new Date(at).toISOString(), title: 'امتحان قريب: ' + exam.name, body: 'باقي ' + fmtShort(prefs.examHour * 60) + ' على الامتحان' });
      });
      const cache = await caches.open('derasaty-reminders');
      await cache.put(new Request(new URL('/reminders.json', location.origin).href), new Response(JSON.stringify(items.slice(0, 40)), { headers: { 'content-type': 'application/json' } }));
      const reg = await swReady();
      if (reg && 'periodicSync' in reg) { try { await reg.periodicSync.register('derasaty-reminders', { minInterval: 6 * 3600 * 1000 }); } catch (e) { /* مش مدعوم */ } }
    } catch (e) { /* best effort */ }
  };

  let scanTimer = null;
  const scan = () => {
    const d = appData(); if (!d) return;
    const prefs = notifyPrefs();
    if (!prefs.on || !('Notification' in window) || Notification.permission !== 'granted') return;
    const now = Date.now();
    const today = todayKey();

    (d.tasks || []).forEach(task => {
      if (!task || task.done) return;
      const when = taskMoment(task);
      if (!when) return;
      const fireAt = when.getTime() - prefs.taskMinutes * 60000;
      const key = 'task:' + task.id + ':' + today;
      if (now >= fireAt && now < when.getTime() + 5 * 60000 && !wasSent(key)) {
        markSent(key);
        showNotification('مهمة قربت: ' + task.name, 'فاضل ' + fmtShort(Math.max(1, Math.round((when.getTime() - now) / 60000))) + ' على ميعادها' + (task.subject && subjectById(task.subject) ? ' · ' + subjectById(task.subject).name : ''), key);
      }
    });

    (d.exams || []).forEach(exam => {
      const when = examMoment(exam);
      if (!when) return;
      const hoursLeft = (when.getTime() - now) / 3600000;
      const keySoon = 'exam:' + (exam.id || exam.name) + ':' + exam.date + ':soon';
      if (hoursLeft > 0 && hoursLeft <= prefs.examHour && !wasSent(keySoon)) {
        markSent(keySoon);
        showNotification('امتحان قريب: ' + exam.name, 'باقي ' + fmtShort(Math.round(hoursLeft * 60)) + ' على الامتحان. راجع أهم حاجة بس.', keySoon);
      }
      const keyDay = 'exam:' + (exam.id || exam.name) + ':' + exam.date + ':day';
      if (hoursLeft > 0 && hoursLeft <= 26 && !wasSent(keyDay)) {
        markSent(keyDay);
        showNotification('امتحان بكرة: ' + exam.name, 'الامتحان يوم ' + ar(exam.date) + ' الساعة ' + ar(exam.time || '09:00') + '. نام بدري وراجع بسرعة.', keyDay);
      }
    });

    syncBackgroundQueue();

    const pending = dueCount();
    const keySrs = 'srs:' + today;
    if (pending > 0 && new Date().getHours() >= prefs.srsHour && !wasSent(keySrs)) {
      markSent(keySrs);
      showNotification('مراجعة النهاردة جاهزة', num(pending) + ' بطاقة مستنية تراجعها. خمس دقايق تكفي.', keySrs);
    }
  };
  const startScanner = () => {
    if (scanTimer) return;
    scanTimer = setInterval(scan, 60000);
    setTimeout(scan, 4000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) scan(); });
  };

  const askPermission = async () => {
    if (!('Notification' in window)) { toast('المتصفح ده مش بيدعم الإشعارات'); return false; }
    let permission = Notification.permission;
    if (permission === 'default') { try { permission = await Notification.requestPermission(); } catch (e) { permission = 'denied'; } }
    const prefs = notifyPrefs();
    prefs.on = permission === 'granted';
    persist();
    if (permission !== 'granted') toast('من غير إذن الإشعارات مش هينفع ننبّهك. تقدر تسمح بيها من إعدادات المتصفح.');
    return permission === 'granted';
  };

  const openNotifications = () => {
    const prefs = notifyPrefs();
    const { body } = sheet('إشعارات الموبايل');
    const permission = ('Notification' in window) ? Notification.permission : 'unsupported';
    const state = permission === 'granted' ? 'الإشعارات مسموحة على جهازك' : permission === 'denied' ? 'الإشعارات مرفوضة من إعدادات المتصفح' : 'الإشعارات مش مفعّلة لسه';
    body.innerHTML =
      '<div class="ds2-hero"><h3>🔔 ' + esc(state) + '</h3>' +
      '<p>دراستي هينبّهك على الموبايل في شريط الإشعارات: مهمة قرب ميعادها، امتحان بكرة، والمراجعة اليومية. الإشعار بيظهر بره التطبيق حتى لو الشاشة مقفولة، طول ما دراستي مفتوح في الخلفية.</p>' +
      '<div class="ds-row"><button class="ds-btn" type="button" id="ds2NotifyOn">' + (prefs.on && permission === 'granted' ? 'الإشعارات مفعّلة ✓' : 'فعّل الإشعارات') + '</button>' +
      '<button class="ds-btn ghost" type="button" id="ds2NotifyTest">جرّب إشعار</button></div></div>' +
      '<label class="ds-label">قبل المهمة بكام دقيقة<select class="ds-select" id="ds2TaskMin">' +
      [0, 10, 15, 30, 60].map(v => '<option value="' + v + '"' + (prefs.taskMinutes === v ? ' selected' : '') + '>' + (v === 0 ? 'في ميعادها بالظبط' : num(v) + ' دقيقة') + '</option>').join('') +
      '</select></label>' +
      '<label class="ds-label">تنبيه الامتحان قبلها بكام ساعة<select class="ds-select" id="ds2ExamHour">' +
      [1, 2, 3, 6, 12, 24].map(v => '<option value="' + v + '"' + (prefs.examHour === v ? ' selected' : '') + '>' + num(v) + ' ساعة</option>').join('') +
      '</select></label>' +
      '<label class="ds-label">ساعة تذكير المراجعة اليومية<select class="ds-select" id="ds2SrsHour">' +
      [8, 12, 15, 18, 20, 22].map(v => '<option value="' + v + '"' + (prefs.srsHour === v ? ' selected' : '') + '>' + ar(pad2(v) + ':00') + '</option>').join('') +
      '</select></label>' +
      '<p class="ds-note">الإشعارات كلها من جهازك، مفيش سيرفر بيبعتلك حاجة. لو التطبيق مقفول خالص، كروم على أندرويد ممكن يوقف التنبيه — في الحالة دي افتح التطبيق وهتلاقي كل اللي فاتك جوه التطبيق.</p>';
    const onBtn = body.querySelector('#ds2NotifyOn');
    onBtn.addEventListener('click', async () => {
      const ok = await askPermission();
      onBtn.textContent = ok ? 'الإشعارات مفعّلة ✓' : 'فعّل الإشعارات';
      if (ok) { startScanner(); toast('تمام، هننبّهك على الموبايل'); }
    });
    body.querySelector('#ds2NotifyTest').addEventListener('click', async () => {
      const ok = await askPermission();
      if (!ok) return;
      const shown = await showNotification('دراستي', 'كده شكل الإشعار على جهازك. جاهزين ننبّهك على مهامك وامتحاناتك.', 'ds2-test');
      toast(shown ? 'بعتنا إشعار تجريبي' : 'المتصفح رفض يعرض الإشعار');
    });
    body.querySelector('#ds2TaskMin').addEventListener('change', e => { notifyPrefs().taskMinutes = Number(e.target.value); persist(); });
    body.querySelector('#ds2ExamHour').addEventListener('change', e => { notifyPrefs().examHour = Number(e.target.value); persist(); });
    body.querySelector('#ds2SrsHour').addEventListener('change', e => { notifyPrefs().srsHour = Number(e.target.value); persist(); });
  };

  /* ---------- ٢) المراجعة بالتكرار المتباعد ---------- */
  const srsOf = card => {
    if (!card.srs || typeof card.srs !== 'object') {
      card.srs = { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: card.dueAt || '' };
    }
    card.srs.ease = clamp(Number(card.srs.ease) || 2.5, 1.3, 3.2);
    card.srs.interval = Math.max(0, Number(card.srs.interval) || 0);
    card.srs.reps = Math.max(0, Number(card.srs.reps) || 0);
    card.srs.lapses = Math.max(0, Number(card.srs.lapses) || 0);
    return card.srs;
  };
  const allCards = () => {
    const d = appData(); const out = [];
    if (!d) return out;
    (d.subjects || []).forEach(subject => (subject.flashcards || []).forEach(card => out.push({ subject, card })));
    return out;
  };
  const dueCards = () => {
    const today = todayKey();
    return allCards().filter(({ card }) => {
      const srs = srsOf(card);
      const due = srs.due || card.dueAt || '';
      return !due || due <= today;
    });
  };
  const logReview = (entry, grade) => {
    const d = appData(); if (!d) return;
    if (!Array.isArray(d.reviewLog)) d.reviewLog = [];
    d.reviewLog.push({ at: new Date().toISOString(), subject: entry.subject ? entry.subject.id : '', card: entry.card.id, grade });
    d.reviewLog = d.reviewLog.slice(-400);
  };
  const gradeCard = (entry, grade) => {
    const srs = srsOf(entry.card);
    if (grade === 'again') { srs.lapses += 1; srs.ease = Math.max(1.3, srs.ease - 0.2); srs.interval = 0; srs.reps = 0; }
    else if (grade === 'hard') { srs.ease = Math.max(1.3, srs.ease - 0.05); srs.interval = Math.max(1, Math.round((srs.interval || 1) * 1.2)); srs.reps += 1; }
    else if (grade === 'good') { srs.ease = Math.min(3.2, srs.ease + 0.02); srs.interval = srs.interval ? Math.max(1, Math.round(srs.interval * srs.ease)) : 1; srs.reps += 1; }
    else { srs.ease = Math.min(3.2, srs.ease + 0.15); srs.interval = srs.interval ? Math.max(2, Math.round(srs.interval * srs.ease * 1.3)) : 2; srs.reps += 1; }
    srs.due = addDays(srs.interval);
    srs.lastGrade = grade;
    srs.lastAt = new Date().toISOString();
    entry.card.dueAt = srs.due;
    entry.card.step = Math.min(5, srs.reps);
    logReview(entry, grade);
    persist();
  };
  const nextLabel = srs => srs.interval <= 0 ? 'تاني في نفس الجلسة' : srs.interval === 1 ? 'بكرة' : 'بعد ' + num(srs.interval) + ' يوم';

  const startReview = options => {
    const opts = options || {};
    let queue = opts.cards ? opts.cards.slice() : dueCards();
    if (opts.subjectId) queue = queue.filter(entry => entry.subject && entry.subject.id === opts.subjectId);
    if (!queue.length) {
      const anyCards = opts.subjectId ? allCards().filter(e => e.subject && e.subject.id === opts.subjectId) : allCards();
      if (!anyCards.length) {
        const { body } = sheet('مراجعة النهاردة');
        body.innerHTML = '<div class="ds2-hero"><h3>مفيش بطاقات لسه</h3><p>المراجعة المتباعدة بتشتغل على بطاقاتك: كل بطاقة بتسألك سؤال، وبتقول لنا عرفت ولا نسيت، وإحنا نرجّعها لك في أنسب وقت — اللي بتنساه بترجع بدري، واللي عارفه بترجع بعد أسبوع أو أكتر.</p></div>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="ds2GoSubjects">افتح موادك وأضف بطاقات</button></div>';
        const go = body.querySelector('#ds2GoSubjects');
        if (go) go.addEventListener('click', () => { const dlg = body.closest('dialog'); if (dlg) dlg.close(); location.hash = '#subjects'; const link = document.querySelector('[data-view="subjects"]'); if (link) link.click(); });
        return;
      }
      queue = anyCards.slice(0, 5);
      toast('مفيش حاجة مستحقة، عملنالك مراجعة سريعة ٥ بطاقات');
    }
    const { dialog, body } = sheet('مراجعة النهاردة');
    const session = { queue, index: 0, shown: false, done: 0, again: 0, grades: { again: 0, hard: 0, good: 0, easy: 0 }, startedAt: Date.now() };

    const paint = () => {
      const entry = session.queue[session.index];
      if (!entry) {
        const total = session.done;
        const again = session.grades.again;
        body.innerHTML = '<div class="ds2-score"><b>' + num(total) + '</b><span>بطاقة راجعتها النهاردة</span></div>' +
          '<div class="ds-stat"><div><strong>' + num(session.grades.easy + session.grades.good) + '</strong><span>ثابتة</span></div>' +
          '<div><strong>' + num(session.grades.hard) + '</strong><span>محتاجة تثبيت</span></div>' +
          '<div><strong>' + num(again) + '</strong><span>هترجع بدري</span></div></div>' +
          '<p class="ds-note">' + (again ? 'البطاقات اللي نسيتها رجعت تاني في نفس الجلسة، وهتفضل في أول القائمة بكرة.' : 'كل البطاقات دي هترجع لك في الوقت اللي هتحتاجها فيه بالظبط.') + '</p>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="ds2ReviewMore">راجع تاني</button><button class="ds-btn ghost" type="button" id="ds2ReviewClose">خلصت</button></div>';
        body.querySelector('#ds2ReviewMore').addEventListener('click', () => { dialog.close(); startReview(opts); });
        body.querySelector('#ds2ReviewClose').addEventListener('click', () => dialog.close());
        return;
      }
      const srs = srsOf(entry.card);
      const subjectName = entry.subject ? entry.subject.name : 'بدون مادة';
      body.innerHTML =
        '<div class="ds-row" style="justify-content:space-between;margin:0 0 6px"><span class="ds-chip">' + esc(subjectName) + '</span>' +
        '<span class="ds-chip">' + num(session.index + 1) + ' / ' + num(session.queue.length) + '</span></div>' +
        '<div class="ds2-bar"><i style="width:' + Math.round(session.index / session.queue.length * 100) + '%"></i></div>' +
        '<div class="ds2-flash" id="ds2Flash">' + esc(entry.card.question || '') + '</div>' +
        (session.shown
          ? '<div class="ds2-flash answer" style="margin-top:8px;min-height:0">' + esc(entry.card.answer || '') + '</div>' +
            '<div class="ds2-grades"><button type="button" data-g="again"><b>✗</b>نسيتها</button><button type="button" data-g="hard"><b>~</b>صعبة</button><button type="button" data-g="good"><b>✓</b>عرفتها</button><button type="button" data-g="easy"><b>★</b>سهلة</button></div>' +
            '<p class="ds-note" id="ds2NextHint">لو قلت «عرفتها» هترجع ' + esc(nextLabel({ interval: Math.max(1, Math.round(srs.interval * srs.ease)) })) + '.</p>'
          : '<button class="ds-btn" type="button" id="ds2Show" style="width:100%;margin-top:10px">أظهر الإجابة</button>');
      if (!session.shown) {
        body.querySelector('#ds2Show').addEventListener('click', () => { session.shown = true; paint(); });
        return;
      }
      body.querySelectorAll('[data-g]').forEach(button => button.addEventListener('click', () => {
        const grade = button.dataset.g;
        session.grades[grade] += 1;
        session.done += 1;
        gradeCard(entry, grade);
        if (grade === 'again') session.queue.push(entry);
        session.shown = false;
        session.index += 1;
        paint();
      }));
    };
    paint();
  };

  const openSrs = () => {
    const pending = dueCards().length;
    const all = allCards().length;
    const { body } = sheet('المراجعة المتباعدة');
    const learned = allCards().filter(({ card }) => srsOf(card).reps >= 3).length;
    body.innerHTML =
      '<div class="ds2-hero"><h3>' + (pending ? '🔁 ' + num(pending) + ' بطاقة مستنية تراجعها' : '✓ مفيش حاجة مستحقة دلوقتي') + '</h3>' +
      '<p>دراستي بتختبرك في اللي نسيتَه من بطاقاتك قبل اللي عارفه. كل مرة تجاوب، البطاقة بتتظبط على ميعاد رجوعها: نسيتها = ترجع قريب، عرفتها = ترجع بعد أيام.</p></div>' +
      '<div class="ds-stat"><div><strong>' + num(all) + '</strong><span>بطاقة عندك</span></div><div><strong>' + num(pending) + '</strong><span>مستحقة النهاردة</span></div><div><strong>' + num(learned) + '</strong><span>ثبتت خلاص</span></div></div>' +
      '<div class="ds-row"><button class="ds-btn" type="button" id="ds2StartAll"' + (all ? '' : ' disabled') + '>ابدأ المراجعة</button>' +
      '<button class="ds-btn ghost" type="button" id="ds2StartFive"' + (all ? '' : ' disabled') + '>٥ بطاقات سريعة</button></div>' +
      (all ? '<div class="ds2-list">' + (appData().subjects || []).map(subject => {
        const cards = (subject.flashcards || []);
        if (!cards.length) return '';
        const due = cards.filter(card => { const srs = srsOf(card); return !srs.due || srs.due <= todayKey(); }).length;
        return '<div class="ds-item"><strong>' + esc(subject.name) + '</strong><small>' + num(cards.length) + ' بطاقة · ' + num(due) + ' مستحقة</small>' +
          '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-sub="' + esc(subject.id) + '">راجع المادة دي</button></div></div>';
      }).join('') + '</div>' : '') +
      '<p class="ds-note">اللي بتنساه بيتسجل، و«تحليل نقاط الضعف» بيستخدمه عشان يقولك أنهي درس تراجعه الأول.</p>';
    const startAll = body.querySelector('#ds2StartAll');
    if (startAll) startAll.addEventListener('click', () => { body.closest('dialog').close(); startReview({}); });
    const startFive = body.querySelector('#ds2StartFive');
    if (startFive) startFive.addEventListener('click', () => { body.closest('dialog').close(); startReview({ cards: dueCards().slice(0, 5) }); });
    body.querySelectorAll('[data-sub]').forEach(button => button.addEventListener('click', () => { body.closest('dialog').close(); startReview({ subjectId: button.dataset.sub }); }));
  };

  /* ---------- ٣) وضع الامتحان ---------- */
  const examRuns = () => {
    const d = appData(); if (!d) return [];
    if (!Array.isArray(d.examRuns)) d.examRuns = [];
    return d.examRuns;
  };
  let activeExam = null;

  const exitGuardOn = session => {
    session.guard = event => { event.preventDefault(); event.returnValue = 'الامتحان شغال — متخرجش قبل ما تسلّم'; return event.returnValue; };
    window.addEventListener('beforeunload', session.guard);
    session.visibility = () => {
      if (document.hidden && session.running) {
        session.exits += 1;
        const warn = document.getElementById('ds2ExamWarn');
        if (warn) { warn.hidden = false; warn.textContent = '⚠️ خرجت من التطبيق ' + ar(session.exits) + ' مرة — ده هيتسجل في تقرير الجلسة.'; }
      }
    };
    document.addEventListener('visibilitychange', session.visibility);
    try { history.pushState({ dsExam: 1 }, ''); session.pop = () => { if (session.running) { history.pushState({ dsExam: 1 }, ''); toast('سلّم الامتحان الأول'); } }; window.addEventListener('popstate', session.pop); } catch (e) { /* ignore */ }
    if (document.documentElement.requestFullscreen) { try { document.documentElement.requestFullscreen().catch(() => null); } catch (e) { /* ignore */ } }
  };
  const exitGuardOff = session => {
    session.running = false;
    if (session.guard) window.removeEventListener('beforeunload', session.guard);
    if (session.visibility) document.removeEventListener('visibilitychange', session.visibility);
    if (session.pop) window.removeEventListener('popstate', session.pop);
    if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen().catch(() => null); } catch (e) { /* ignore */ } }
  };

  const startExam = options => {
    const opts = options || {};
    let pool = opts.cards ? opts.cards.slice() : allCards();
    if (opts.subjectId) pool = pool.filter(entry => entry.subject && entry.subject.id === opts.subjectId);
    if (!pool.length) { toast('مفيش بطاقات تتبني منها الامتحان — أضف بطاقات في موادك الأول'); return; }
    for (let i = pool.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    pool = pool.slice(0, clamp(Number(opts.count) || 10, 1, 60));

    const overlay = document.createElement('div');
    overlay.className = 'ds2-exam';
    overlay.id = 'ds2ExamOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    document.body.append(overlay);

    const session = {
      pool, index: 0, running: true, exits: 0,
      startedAt: Date.now(), allowed: clamp(Number(opts.minutes) || 20, 1, 180) * 60000,
      answers: [], questionStart: Date.now(), subjectId: opts.subjectId || ''
    };
    activeExam = session;
    const finishRef = { fn: null };

    const tick = () => {
      if (!session.running) return;
      const left = session.allowed - (Date.now() - session.startedAt);
      const clock = overlay.querySelector('#ds2ExamClock');
      if (clock) {
        const total = Math.max(0, Math.floor(left / 1000));
        clock.textContent = ar(pad2(Math.floor(total / 60)) + ':' + pad2(total % 60));
        clock.classList.toggle('warn', total < 120);
      }
      if (left <= 0) { finishRef.fn(true); return; }
      requestAnimationFrame(() => setTimeout(tick, 900));
    };

    const paint = () => {
      const entry = session.pool[session.index];
      if (!entry) { finishRef.fn(false); return; }
      overlay.innerHTML =
        '<div class="ds2-exam-top"><span class="ds2-clock" id="ds2ExamClock">--:--</span>' +
        '<span class="ds-chip">سؤال ' + num(session.index + 1) + ' من ' + num(session.pool.length) + '</span>' +
        '<button class="ds-btn ghost" type="button" id="ds2ExamQuit">تسليم</button></div>' +
        '<div class="ds2-exam-body">' +
        '<div class="ds2-bar"><i style="width:' + Math.round(session.index / session.pool.length * 100) + '%"></i></div>' +
        '<div class="ds2-exam-q">' + esc(entry.card.question || '') + '</div>' +
        '<div class="ds2-exam-actions"><button type="button" class="know" data-a="know">أعرفها ✓</button><button type="button" class="forgot" data-a="forgot">مش فاكرها ✗</button></div>' +
        '<div class="ds2-guard">🔒 وضع الامتحان: المؤقت شغال، والخروج من التطبيق بيتسجل في التقرير. ركّز وسلّم لما تخلص.</div>' +
        '<p class="ds2-guard" id="ds2ExamWarn" hidden></p></div>';
      session.questionStart = Date.now();
      overlay.querySelector('#ds2ExamQuit').addEventListener('click', () => finishRef.fn(false));
      overlay.querySelectorAll('[data-a]').forEach(button => button.addEventListener('click', () => {
        session.answers.push({ card: entry.card, subject: entry.subject, known: button.dataset.a === 'know', seconds: Math.round((Date.now() - session.questionStart) / 1000) });
        session.index += 1;
        paint();
      }));
      tick();
    };

    finishRef.fn = timedOut => {
      if (!session.running) return;
      exitGuardOff(session);
      const usedMs = Date.now() - session.startedAt;
      const total = session.pool.length;
      const answered = session.answers.length;
      const known = session.answers.filter(a => a.known).length;
      const skipped = total - answered;
      const score = total ? Math.round(known / total * 100) : 0;
      const slowest = session.answers.slice().sort((a, b) => b.seconds - a.seconds)[0] || null;
      const missed = session.answers.filter(a => !a.known);
      const run = {
        id: newId(), at: new Date().toISOString(),
        subject: session.subjectId, subjectName: session.subjectId && subjectById(session.subjectId) ? subjectById(session.subjectId).name : 'كل المواد',
        total, answered, known, skipped, score, exits: session.exits, timedOut: Boolean(timedOut),
        minutes: Math.round(usedMs / 60000), allowed: Math.round(session.allowed / 60000),
        slowest: slowest ? Math.round(slowest.seconds) : 0,
        missed: missed.slice(0, 12).map(a => (a.card.question || '').slice(0, 140))
      };
      examRuns().unshift(run);
      const d = appData(); if (d) d.examRuns = examRuns().slice(0, 60);
      missed.forEach(a => { if (a.card) gradeCard({ subject: a.subject, card: a.card }, 'again'); });
      persist();

      overlay.innerHTML =
        '<div class="ds2-exam-top"><span class="ds-chip">تقرير الجلسة</span><button class="ds-btn ghost" type="button" id="ds2ExamDone">خلصت</button></div>' +
        '<div class="ds2-exam-body">' +
        '<div class="ds2-score"><b>' + num(score) + '٪</b><span>' + (score >= 80 ? 'مستوى ممتاز، كمّل كده' : score >= 50 ? 'مستوى متوسط — فيه حاجات محتاجة مراجعة' : 'محتاج مراجعة جدية للأساسيات') + '</span></div>' +
        '<div class="ds-stat"><div><strong>' + num(known) + '</strong><span>عرفتها</span></div><div><strong>' + num(missed.length) + '</strong><span>نسيتها</span></div>' +
        '<div><strong>' + num(skipped) + '</strong><span>متسابة</span></div><div><strong>' + num(Math.round(usedMs / 60000)) + '</strong><span>دقيقة استخدمتها</span></div></div>' +
        (timedOut ? '<p class="ds2-guard">⏰ الوقت خلص — الجلسة اتسلّمت أوتوماتيك.</p>' : '') +
        (session.exits ? '<p class="ds2-guard">⚠️ خرجت من التطبيق ' + ar(session.exits) + ' مرة أثناء الامتحان.</p>' : '<p class="ds2-guard">✓ مخرجتش من التطبيق ولا مرة. تركيز كامل.</p>') +
        (slowest ? '<p class="ds-note">أطول سؤال خد منك ' + ar(slowest.seconds) + ' ثانية: «' + esc((slowest.card.question || '').slice(0, 80)) + '».</p>' : '') +
        (missed.length ? '<div class="ds-item" style="margin-top:10px"><strong>اللي نسيتَه وهيرجع لك بدري</strong><small>' + missed.slice(0, 5).map(a => esc((a.card.question || '').slice(0, 90))).join(' · ') + '</small></div>' : '') +
        '<div class="ds-row" style="margin-top:12px">' + (missed.length ? '<button class="ds-btn" type="button" id="ds2ExamReview">راجع اللي نسيتَه</button>' : '') + '<button class="ds-btn ghost" type="button" id="ds2ExamAgain">امتحان تاني</button></div>' +
        '<p class="ds-note">التقرير ده بيتسجل في «تحليل نقاط الضعف» وبيغيّر مواعيد رجوع البطاقات.</p></div>';
      const done = overlay.querySelector('#ds2ExamDone');
      done.addEventListener('click', () => { overlay.remove(); activeExam = null; });
      const again = overlay.querySelector('#ds2ExamAgain');
      if (again) again.addEventListener('click', () => { overlay.remove(); activeExam = null; startExam(opts); });
      const reviewBtn = overlay.querySelector('#ds2ExamReview');
      if (reviewBtn) reviewBtn.addEventListener('click', () => { overlay.remove(); activeExam = null; startReview({ cards: missed.map(a => ({ subject: a.subject, card: a.card })) }); });
    };

    exitGuardOn(session);
    paint();
  };

  const openExamSetup = () => {
    const cards = allCards();
    const { body } = sheet('وضع الامتحان');
    if (!cards.length) {
      body.innerHTML = '<div class="ds2-hero"><h3>محتاج بطاقات الأول</h3><p>وضع الامتحان بيبني الامتحان من بطاقاتك: بيختار منها أسئلة، بيشغّل مؤقت، بيمنعك تقفل التطبيق، وفي الآخر بيطلع تقرير كامل.</p></div>' +
        '<div class="ds-row"><button class="ds-btn" type="button" id="ds2ExamGoSub">افتح موادك</button></div>';
      body.querySelector('#ds2ExamGoSub').addEventListener('click', () => { body.closest('dialog').close(); location.hash = '#subjects'; const link = document.querySelector('[data-view="subjects"]'); if (link) link.click(); });
      return;
    }
    const subjects = (appData().subjects || []).filter(s => (s.flashcards || []).length);
    body.innerHTML =
      '<p class="ds-note">امتحان بمؤقت زي اللجنة: مفيش رجوع لسؤال فات، والخروج من التطبيق بيتسجل. بعد التسليم بيطلع لك تقرير بالنتيجة والوقت وأكتر حاجة نسيتها.</p>' +
      '<label class="ds-label">المادة<select class="ds-select" id="ds2ExamSubject"><option value="">كل المواد (' + num(cards.length) + ' بطاقة)</option>' +
      subjects.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + ' · ' + num(s.flashcards.length) + '</option>').join('') + '</select></label>' +
      '<label class="ds-label">عدد الأسئلة<select class="ds-select" id="ds2ExamCount"><option value="5">٥ أسئلة</option><option value="10" selected>١٠ أسئلة</option><option value="20">٢٠ سؤال</option><option value="60">كل اللي عندي</option></select></label>' +
      '<label class="ds-label">المدة<select class="ds-select" id="ds2ExamMinutes"><option value="5">٥ دقايق</option><option value="10">١٠ دقايق</option><option value="20" selected>٢٠ دقيقة</option><option value="45">٤٥ دقيقة</option><option value="60">ساعة</option></select></label>' +
      '<div class="ds-row" style="margin-top:14px"><button class="ds-btn" type="button" id="ds2ExamStart">ابدأ الامتحان</button></div>' +
      (examRuns().length ? '<div class="ds2-list"><div class="ds-item"><strong>آخر امتحان</strong><small>' + esc(examRuns()[0].subjectName) + ' · ' + num(examRuns()[0].score) + '٪ · ' + num(examRuns()[0].minutes) + ' دقيقة</small></div></div>' : '');
    body.querySelector('#ds2ExamStart').addEventListener('click', () => {
      const options = {
        subjectId: body.querySelector('#ds2ExamSubject').value,
        count: Number(body.querySelector('#ds2ExamCount').value),
        minutes: Number(body.querySelector('#ds2ExamMinutes').value)
      };
      body.closest('dialog').close();
      startExam(options);
    });
  };

  /* ---------- ٤) مجموعات مذاكرة ---------- */
  const b64 = text => {
    try { const bytes = new TextEncoder().encode(text); let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    catch (e) { return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  };
  const unb64 = code => {
    try {
      const norm = String(code).replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(norm + '='.repeat((4 - norm.length % 4) % 4));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    } catch (e) { return ''; }
  };
  const groupStore = () => {
    const d = appData(); if (!d) return { name: 'مجموعة أصحابي', members: [] };
    if (!d.group || typeof d.group !== 'object') d.group = { name: 'مجموعة أصحابي', members: [] };
    if (!Array.isArray(d.group.members)) d.group.members = [];
    return d.group;
  };
  const myName = () => {
    const d = appData();
    return (d && d.profile && d.profile.name) ? String(d.profile.name).slice(0, 24) : 'طالب دراستي';
  };
  const myCard = () => {
    const payload = { v: 1, n: myName(), m: minutesOn(todayKey()), w: weekMinutes(), s: streakDays(), d: todayKey(), t: Date.now() };
    return 'DSG1.' + b64(JSON.stringify(payload));
  };
  const readCard = code => {
    const raw = String(code || '').trim();
    if (!raw.startsWith('DSG1.')) return null;
    const json = unb64(raw.slice(5));
    if (!json) return null;
    try {
      const data2 = JSON.parse(json);
      if (!data2 || typeof data2 !== 'object') return null;
      return { name: String(data2.n || 'صاحبك').slice(0, 24), minutes: Number(data2.m) || 0, week: Number(data2.w) || 0, streak: Number(data2.s) || 0, date: String(data2.d || todayKey()), at: Number(data2.t) || Date.now() };
    } catch (e) { return null; }
  };
  const addMember = card => {
    const group = groupStore();
    const existing = group.members.find(m => m.name === card.name);
    if (existing) { Object.assign(existing, card); }
    else group.members.push(card);
    group.members = group.members.slice(-30);
    persist();
    return Boolean(existing);
  };
  const shareLink = code => {
    try { return location.origin + location.pathname + '#dsg=' + code; } catch (e) { return '#dsg=' + code; }
  };
  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      try { const area = document.createElement('textarea'); area.value = text; area.style.position = 'fixed'; area.style.opacity = '0'; document.body.append(area); area.select(); const ok = document.execCommand('copy'); area.remove(); return ok; } catch (e2) { return false; }
    }
  };
  const paintGroup = body => {
    const group = groupStore();
    const me = { name: myName() + ' (أنت)', minutes: minutesOn(todayKey()), week: weekMinutes(), streak: streakDays(), date: todayKey(), me: true };
    const rows = [me, ...group.members.map(m => ({ ...m, me: false }))].sort((a, b) => b.minutes - a.minutes);
    const list = body.querySelector('#ds2GroupList');
    if (!list) return;
    list.innerHTML = rows.map((member, index) => {
      const fresh = member.date === todayKey();
      const hours = member.minutes >= 60 ? num(Math.floor(member.minutes / 60)) + ' س ' + num(member.minutes % 60) + ' د' : num(member.minutes) + ' دقيقة';
      return '<div class="ds-item"' + (member.me ? ' style="border-color:var(--green-line,#CBDDD0);background:var(--green-soft,#E3EDE6)"' : '') + '>' +
        '<strong>' + (index === 0 && member.minutes > 0 ? '🏆 ' : '') + esc(member.name) + '</strong>' +
        '<small>' + (fresh ? 'النهاردة: ' + hours : 'آخر تحديث ' + ar(member.date) + ': ' + hours) + (member.streak ? ' · سلسلة ' + num(member.streak) + ' يوم' : '') + '</small></div>';
    }).join('');
  };
  const openGroups = () => {
    const { body } = sheet('مجموعات مذاكرة');
    body.innerHTML =
      '<div class="ds2-hero"><h3>👥 مين ذاكر النهاردة كام ساعة؟</h3>' +
      '<p>ابعت كودك لأصحابك، وهم يبعتوا كودهم لك. كل واحد بيشوف التاني ذاكر كام ساعة النهاردة — من غير ما حد يشوف تفاصيل مذاكرته.</p></div>' +
      '<label class="ds-label">كودك (ابعته لأصحابك)<textarea class="ds-textarea" id="ds2MyCode" readonly style="min-height:64px;font-size:10px;direction:ltr">' + esc(myCard()) + '</textarea></label>' +
      '<div class="ds-row"><button class="ds-btn" type="button" id="ds2CopyCode">انسخ كودي</button><button class="ds-btn ghost" type="button" id="ds2ShareCode">شارك اللينك</button></div>' +
      '<label class="ds-label">كود صاحبك<textarea class="ds-textarea" id="ds2FriendCode" placeholder="الصق الكود اللي بعته لك" style="min-height:64px;font-size:10px;direction:ltr"></textarea></label>' +
      '<div class="ds-row"><button class="ds-btn" type="button" id="ds2AddFriend">ضيف صاحبي</button></div>' +
      '<div class="ds2-list" id="ds2GroupList"></div>' +
      '<p class="ds-note">الكود فيه مجموع ساعاتك النهاردة وسلسلتك وبس. المزامنة التلقائية بين الأصحاب محتاجة جدول في سوبابيز (سيرفر)، فدلوقتي التحديث بكود أو لينك.</p>';
    paintGroup(body);
    body.querySelector('#ds2CopyCode').addEventListener('click', async () => { toast(await copyText(myCard()) ? 'اتنسخ كودك' : 'مقدرناش ننسخ، اختار النص وانسخه'); });
    body.querySelector('#ds2ShareCode').addEventListener('click', async () => {
      const text = 'أنا ذاكرت النهاردة ' + fmtHours(minutesOn(todayKey())) + ' على دراستي. كودي: ' + myCard();
      if (navigator.share) { try { await navigator.share({ title: 'دراستي', text, url: shareLink(myCard()) }); return; } catch (e) { /* user cancelled */ } }
      toast(await copyText(text) ? 'اتنسخ اللينك، ابعته لصاحبك' : 'مقدرناش نشارك');
    });
    body.querySelector('#ds2AddFriend').addEventListener('click', () => {
      const field = body.querySelector('#ds2FriendCode');
      const card = readCard(field.value);
      if (!card) { toast('الكود مش مظبوط — اتأكد إنك ناسخه كله'); return; }
      const updated = addMember(card);
      field.value = '';
      paintGroup(body);
      toast(updated ? 'حدّثنا بيانات ' + card.name : 'ضفنا ' + card.name + ' للمجموعة');
    });
  };
  const absorbGroupLink = () => {
    const match = String(location.hash || '').match(/dsg=(DSG1\.[A-Za-z0-9_-]+)/);
    if (!match) return;
    const card = readCard(match[1]);
    if (card) { addMember(card); toast('ضفنا ' + card.name + ' لمجموعة مذاكرتك'); }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
  };

  /* ---------- ٥) تحليل نقاط الضعف ---------- */
  const weaknessReport = () => {
    const d = appData(); if (!d) return [];
    const scores = {};
    const touch = (id, name) => { if (!scores[id]) scores[id] = { id, name, weight: 0, reasons: [], cards: 0, wrong: 0, minutes: 0 }; return scores[id]; };
    (d.subjects || []).forEach(subject => touch(subject.id, subject.name));

    examRuns().slice(0, 6).forEach(run => {
      const key = run.subject || 'all';
      if (key === 'all') return;
      const subject = subjectById(key);
      if (!subject) return;
      const row = touch(key, subject.name);
      const bad = 100 - (Number(run.score) || 0);
      row.weight += bad * 0.5;
      row.wrong += Math.max(0, (run.total || 0) - (run.known || 0));
      if (bad >= 40) row.reasons.push('جبت ' + num(run.score) + '٪ في آخر امتحان');
    });

    allCards().forEach(({ subject, card }) => {
      if (!subject) return;
      const row = touch(subject.id, subject.name);
      const srs = srsOf(card);
      row.cards += 1;
      if (srs.lapses) { row.wrong += srs.lapses; row.weight += Math.min(30, srs.lapses * 6); }
      if (srs.due && srs.due < todayKey()) { row.weight += 4; }
    });

    (d.reviewLog || []).slice(-120).forEach(entry => {
      if (!entry || entry.grade !== 'again') return;
      const subject = subjectById(entry.subject);
      if (!subject) return;
      touch(subject.id, subject.name).weight += 3;
    });

    const since = addDays(-13);
    (d.focusLog || []).forEach(entry => {
      if (!entry || !entry.subject) return;
      if (keyOf(entry.finishedAt || Date.now()) < since) return;
      const subject = subjectById(entry.subject);
      if (!subject) return;
      touch(subject.id, subject.name).minutes += Number(entry.minutes || 0);
    });

    (d.grades || []).forEach(row => {
      const mark = Number(row.mark), outOf = Number(row.outOf);
      if (!outOf || Number.isNaN(mark)) return;
      const pct = mark / outOf * 100;
      const subject = (d.subjects || []).find(s => s.name && row.name && String(row.name).includes(s.name));
      if (!subject) return;
      const item = touch(subject.id, subject.name);
      if (pct < 60) { item.weight += (60 - pct) * 0.4; item.reasons.push('درجتك ' + num(Math.round(pct)) + '٪ في ' + String(row.name).slice(0, 24)); }
    });

    Object.values(scores).forEach(row => {
      if (!row.cards && !row.minutes && !row.reasons.length && !row.wrong) return;
      if (row.minutes === 0 && (row.cards || row.wrong)) { row.weight += 8; row.reasons.push('مفيش مذاكرة مسجّلة للمادة دي آخر أسبوعين'); }
      else if (row.minutes < 60 && row.weight > 0) { row.weight += 4; row.reasons.push('ذاكرت ' + fmtShort(row.minutes) + ' بس آخر أسبوعين'); }
      if (row.cards && row.wrong >= 3) row.reasons.push(num(row.wrong) + ' بطاقة بتنساها في المادة دي');
    });
    return Object.values(scores).filter(row => row.weight > 0).sort((a, b) => b.weight - a.weight);
  };

  const openWeakness = () => {
    const rows = weaknessReport();
    const { body } = sheet('تحليل نقاط الضعف');
    if (!rows.length) {
      body.innerHTML = '<div class="ds2-hero"><h3>✓ مفيش نقط ضعف واضحة</h3><p>لسه مفيش بيانات كفاية. اعمل امتحان أو راجع بطاقاتك، وبعدها هقولك أنهي درس تراجعه الأول وليه.</p></div>' +
        '<div class="ds-row"><button class="ds-btn" type="button" id="ds2WeakExam">ابدأ امتحان سريع</button></div>';
      body.querySelector('#ds2WeakExam').addEventListener('click', () => { body.closest('dialog').close(); openExamSetup(); });
      return;
    }
    const top = rows[0];
    body.innerHTML =
      '<div class="ds2-hero"><h3>ابدأ بمراجعة «' + esc(top.name) + '»</h3><p>' + esc(top.reasons[0] || 'دي أكتر مادة محتاجة مراجعة عندك دلوقتي') + '. راجعها النهاردة قبل أي حاجة تانية، وبعدها ارجع للتحليل ده تشوف الفرق.</p>' +
      '<div class="ds-row"><button class="ds-btn" type="button" data-review="' + esc(top.id) + '">راجع ' + esc(top.name) + ' دلوقتي</button></div></div>' +
      '<div class="ds2-list">' + rows.slice(0, 8).map((row, index) =>
        '<div class="ds-item"><strong>' + num(index + 1) + '. ' + esc(row.name) + '</strong><small>' + esc(row.reasons.slice(0, 2).join(' · ') || 'محتاجة مراجعة') + '</small>' +
        '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-review="' + esc(row.id) + '">مراجعة</button>' +
        '<button class="ds-btn ghost" type="button" data-exam="' + esc(row.id) + '">امتحان فيها</button></div></div>'
      ).join('') + '</div>' +
      '<p class="ds-note">التحليل بيجمع نتايج امتحاناتك، البطاقات اللي بتنساها، درجاتك، ووقت مذاكرتك — وكل ده من جهازك.</p>';
    body.querySelectorAll('[data-review]').forEach(button => button.addEventListener('click', () => { body.closest('dialog').close(); startReview({ subjectId: button.dataset.review }); }));
    body.querySelectorAll('[data-exam]').forEach(button => button.addEventListener('click', () => { body.closest('dialog').close(); startExam({ subjectId: button.dataset.exam, count: 10, minutes: 15 }); }));
  };

  /* ---------- ٦) انشر تقدمي: صورة ستوري + ملخص أسبوعي ---------- */
  const weekStats = () => {
    const d = appData() || {};
    const map = minutesByDay();
    let minutes = 0, days = 0;
    for (let i = 0; i < 7; i += 1) { const m = map[addDays(-i)] || 0; minutes += m; if (m > 0) days += 1; }
    const since = addDays(-6);
    const tasksDone = (d.tasks || []).filter(task => task && task.done && task.completedAt && keyOf(task.completedAt) >= since).length;
    const cardsReviewed = (d.reviewLog || []).filter(entry => entry && entry.at && keyOf(entry.at) >= since).length;
    return { minutes, days, tasksDone, cardsReviewed, streak: streakDays(), top: topSubject(), best: Math.max(...Object.values(map).concat([0])) };
  };

  const drawStory = async () => {
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* ignore */ }
    const W = 1080, H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const stats = weekStats();
    const todayMinutes = minutesOn(todayKey());
    const name = myName();

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0E1B17'); bg.addColorStop(0.55, '#14322B'); bg.addColorStop(1, '#1E4B3D');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#F5C495';
    [[120, 260, 150], [900, 420, 210], [180, 1500, 240], [880, 1620, 120]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;

    ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillStyle = '#F5C495';
    ctx.font = '700 44px Cairo, Tahoma, sans-serif';
    ctx.fillText('دراستي', W - 90, 180);
    ctx.fillStyle = '#CBDDD0'; ctx.font = '600 30px Cairo, Tahoma, sans-serif';
    ctx.fillText('خطتك تبدأ اليوم', W - 90, 228);

    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 56px Cairo, Tahoma, sans-serif';
    ctx.fillText(name, W - 90, 330);

    // card
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    const r = 48;
    const cardX = 80, cardY = 400, cardW = W - 160, cardH = 640;
    ctx.beginPath();
    ctx.moveTo(cardX + r, cardY); ctx.arcTo(cardX + cardW, cardY, cardX + cardW, cardY + cardH, r);
    ctx.arcTo(cardX + cardW, cardY + cardH, cardX, cardY + cardH, r); ctx.arcTo(cardX, cardY + cardH, cardX, cardY, r);
    ctx.arcTo(cardX, cardY, cardX + cardW, cardY, r); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(203,221,208,0.35)'; ctx.lineWidth = 3; ctx.stroke();

    ctx.textAlign = 'center'; ctx.fillStyle = '#F5C495'; ctx.font = '700 40px Cairo, Tahoma, sans-serif';
    ctx.fillText('مذاكرة النهاردة', W / 2, cardY + 110);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 190px Cairo, Tahoma, sans-serif';
    ctx.fillText(num(Math.floor(todayMinutes / 60)) + ':' + ar(pad2(todayMinutes % 60)), W / 2, cardY + 300);
    ctx.fillStyle = '#CBDDD0'; ctx.font = '600 36px Cairo, Tahoma, sans-serif';
    ctx.fillText('ساعة ودقيقة على دراستي', W / 2, cardY + 365);
    ctx.fillStyle = '#F5C495'; ctx.font = '800 64px Cairo, Tahoma, sans-serif';
    ctx.fillText('🔥 ' + num(stats.streak) + ' يوم متواصل', W / 2, cardY + 480);
    ctx.fillStyle = '#EAF2EC'; ctx.font = '600 34px Cairo, Tahoma, sans-serif';
    ctx.fillText('الأسبوع ده: ' + fmtHours(stats.minutes) + ' في ' + num(stats.days) + ' أيام', W / 2, cardY + 560);

    const lines = [
      ['المهام اللي خلصتها', num(stats.tasksDone)],
      ['بطاقات راجعتها', num(stats.cardsReviewed)],
      ['أكتر مادة', stats.top ? stats.top.name : '—']
    ];
    lines.forEach((line, index) => {
      const y = 1140 + index * 130;
      ctx.textAlign = 'right'; ctx.fillStyle = '#CBDDD0'; ctx.font = '600 38px Cairo, Tahoma, sans-serif';
      ctx.fillText(line[0], W - 110, y);
      ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px Cairo, Tahoma, sans-serif';
      ctx.fillText(line[1], 110, y);
      ctx.strokeStyle = 'rgba(203,221,208,0.22)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(110, y + 36); ctx.lineTo(W - 110, y + 36); ctx.stroke();
    });

    ctx.textAlign = 'center'; ctx.fillStyle = '#F5C495'; ctx.font = '800 52px Cairo, Tahoma, sans-serif';
    ctx.fillText('أنا بذاكر كل يوم. وأنت؟', W / 2, 1640);
    ctx.fillStyle = '#9CAFA5'; ctx.font = '600 32px Cairo, Tahoma, sans-serif';
    ctx.fillText('derasaty.pages.dev', W / 2, 1780);
    ctx.fillStyle = '#63776F'; ctx.font = '600 26px Cairo, Tahoma, sans-serif';
    ctx.fillText(new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()), W / 2, 1830);
    return canvas;
  };

  const openStory = async () => {
    const { body } = sheet('انشر تقدمي');
    body.innerHTML = '<p class="ds-note">بنجهّز صورتك…</p>';
    let canvas;
    try { canvas = await drawStory(); } catch (e) { body.innerHTML = '<p class="ds-note">مقدرناش نجهّز الصورة على المتصفح ده.</p>'; return; }
    const url = canvas.toDataURL('image/png');
    body.innerHTML =
      '<p class="ds-note">صورة ستوري جاهزة لمشاركة تقدمك — ساعات مذاكرتك النهاردة وسلسلتك.</p>' +
      '<img class="ds2-story-preview" alt="صورة تقدمي على دراستي" src="' + url + '" style="max-height:46vh;object-fit:contain">' +
      '<div class="ds-row"><button class="ds-btn" type="button" id="ds2StoryShare">شارك</button>' +
      '<button class="ds-btn ghost" type="button" id="ds2StorySave">نزّل الصورة</button></div>' +
      '<p class="ds-note">لو الزر مش بيشتغل، اضغط مطوّل على الصورة واختار «حفظ الصورة».</p>';
    const fileName = 'derasaty-progress-' + todayKey() + '.png';
    const toBlob = () => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    body.querySelector('#ds2StoryShare').addEventListener('click', async () => {
      try {
        const blob = await toBlob();
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'تقدمي على دراستي' }); return; }
      } catch (e) { /* fall through */ }
      toast('مشاركة الملفات مش مدعومة هنا — نزّل الصورة وارفعها بنفسك');
    });
    body.querySelector('#ds2StorySave').addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = url; link.download = fileName;
      document.body.append(link); link.click(); link.remove();
      toast('الصورة نزلت على جهازك');
    });
  };

  const WEEK_KEY = 'derasaty-weekly-shown-v1';
  const weekId = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    return now.getFullYear() + '-W' + Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7);
  };
  let weeklyTries = 0;
  const maybeWeekly = () => {
    try { if (localStorage.getItem(WEEK_KEY) === weekId()) return; } catch (e) { return; }
    if (document.querySelector('dialog[open]') || document.querySelector('.ds-sheet[open],.ds2-sheet[open]')) {
      weeklyTries += 1;
      if (weeklyTries <= 6) setTimeout(maybeWeekly, 4000);
      return;
    }
    const stats = weekStats();
    if (!stats.minutes && !stats.tasksDone) return;
    const { dialog, body } = sheet('ملخص أسبوعك');
    const lines = [
      ['ساعات المذاكرة', fmtHours(stats.minutes)],
      ['أيام ذاكرت فيها', num(stats.days) + ' من ٧'],
      ['مهام خلصتها', num(stats.tasksDone)],
      ['بطاقات راجعتها', num(stats.cardsReviewed)],
      ['أطول يوم', fmtShort(stats.best)]
    ];
    body.innerHTML =
      '<div class="ds2-hero"><h3>أسبوعك مع دراستي</h3><p>' + (stats.minutes >= 300 ? 'أسبوع قوي! استمر على نفس النظام.' : 'كل دقيقة بتفرق. الأسبوع الجاي نزوّد شوية صغيرة.') + '</p></div>' +
      '<div class="ds2-list">' + lines.map(([label, value]) => '<div class="ds-item"><strong>' + esc(label) + ': ' + esc(value) + '</strong></div>').join('') + '</div>' +
      (stats.top ? '<p class="ds-note">أكتر مادة شغلتك: ' + esc(stats.top.name) + ' (' + esc(fmtHours(stats.top.minutes)) + ').</p>' : '') +
      '<div class="ds-row"><button class="ds-btn" type="button" id="ds2WeekStory">اعمل ستوري</button><button class="ds-btn ghost" type="button" id="ds2WeekClose">تمام</button></div>';
    body.querySelector('#ds2WeekClose').addEventListener('click', () => dialog.close());
    body.querySelector('#ds2WeekStory').addEventListener('click', () => { dialog.close(); openStory(); });
    try { localStorage.setItem(WEEK_KEY, weekId()); } catch (e) { /* private */ }
  };

  /* ---------- ٧) حصتي: تسجيل الحصة وتحويل الكلام لنص ---------- */
  const openDb = () => new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open('derasaty-audio', 1);
      request.onupgradeneeded = () => { const db = request.result; if (!db.objectStoreNames.contains('clips')) db.createObjectStore('clips'); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } catch (e) { reject(e); }
  });
  const putClip = async (id, blob) => {
    try { const db = await openDb(); return await new Promise((resolve, reject) => { const tx = db.transaction('clips', 'readwrite'); tx.objectStore('clips').put(blob, id); tx.oncomplete = () => resolve(true); tx.onerror = () => reject(tx.error); }); }
    catch (e) { console.warn('audio save failed', e); return false; }
  };
  const getClip = async id => {
    try { const db = await openDb(); return await new Promise((resolve, reject) => { const tx = db.transaction('clips', 'readonly'); const request = tx.objectStore('clips').get(id); request.onsuccess = () => resolve(request.result || null); request.onerror = () => reject(request.error); }); }
    catch (e) { return null; }
  };
  const lessons = () => {
    const d = appData(); if (!d) return [];
    if (!Array.isArray(d.hisaty)) d.hisaty = [];
    return d.hisaty;
  };
  const speechSupported = () => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const fmtClock = seconds => ar(pad2(Math.floor(seconds / 60)) + ':' + pad2(seconds % 60));

  const openLessonDetail = id => {
    const lesson = lessons().find(item => item.id === id);
    if (!lesson) return;
    const { body } = sheet(lesson.title || 'حصة');
    const subject = subjectById(lesson.subject);
    const segments = Array.isArray(lesson.segments) ? lesson.segments : [];
    body.innerHTML =
      '<div class="ds-row" style="justify-content:space-between;margin:0 0 8px"><span class="ds-chip">' + esc(subject ? subject.name : 'بدون مادة') + '</span><span class="ds-chip">' + arDate(lesson.date) + ' · ' + fmtShort(lesson.minutes || 0) + '</span></div>' +
      '<label class="ds-label">دوّر في كلام الحصة<input class="ds-input" id="ds2LessonSearch" type="search" placeholder="اكتب أي كلمة قلتها الحصة"></label>' +
      '<div id="ds2AudioSlot"></div>' +
      '<div class="ds2-list" id="ds2Segments"></div>' +
      '<div class="ds-row" style="margin-top:12px"><button class="ds-btn ghost" type="button" id="ds2CopyLesson">انسخ كلام الحصة</button><button class="ds-btn ghost" type="button" id="ds2DelLesson">امسح الحصة</button></div>';

    const paintSegments = filter => {
      const host = body.querySelector('#ds2Segments');
      const term = String(filter || '').trim();
      const list = term ? segments.filter(segment => String(segment.text).includes(term)) : segments;
      if (!list.length) {
        host.innerHTML = '<p class="ds-note">' + (term ? 'مفيش كلام فيه «' + esc(term) + '».' : 'مفيش كلام محفوظ في الحصة دي.') + '</p>';
        return;
      }
      host.innerHTML = list.map(segment => '<div class="ds2-seg' + (segment.important ? ' imp' : '') + '" data-seg="' + esc(segment.id) + '"><time>' + fmtClock(segment.t || 0) + (segment.important ? ' · مهم' : '') + '</time>' + esc(segment.text) +
        '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-imp="' + esc(segment.id) + '">' + (segment.important ? 'شيل التعليم' : 'علّم عليه') + '</button></div></div>').join('');
      host.querySelectorAll('[data-imp]').forEach(button => button.addEventListener('click', () => {
        const segment = segments.find(item => item.id === button.dataset.imp);
        if (!segment) return;
        segment.important = !segment.important;
        persist();
        paintSegments(body.querySelector('#ds2LessonSearch').value);
      }));
    };
    paintSegments('');
    body.querySelector('#ds2LessonSearch').addEventListener('input', event => paintSegments(event.target.value));
    body.querySelector('#ds2CopyLesson').addEventListener('click', async () => {
      const text = segments.map(segment => segment.text).join(' ');
      toast(await copyText(text) ? 'اتنسخ كلام الحصة' : 'مقدرناش ننسخ');
    });
    body.querySelector('#ds2DelLesson').addEventListener('click', () => {
      const d = appData();
      d.hisaty = lessons().filter(item => item.id !== id);
      persist();
      body.closest('dialog').close();
      toast('اتمسحت الحصة');
    });
    if (lesson.hasAudio) {
      getClip(id).then(blob => {
        if (!blob) return;
        const slot = body.querySelector('#ds2AudioSlot');
        const url = URL.createObjectURL(blob);
        slot.innerHTML = '<audio controls preload="metadata" style="width:100%;margin:6px 0 10px" src="' + url + '"></audio>';
      });
    }
  };

  const startLessonRecording = context => {
    const { dialog, body } = context;
    const subjectSelect = body.querySelector('#ds2HisSubject');
    const titleField = body.querySelector('#ds2HisTitle');
    const lesson = {
      id: newId(),
      title: (titleField.value || '').trim() || 'حصة ' + new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(new Date()),
      subject: subjectSelect ? subjectSelect.value : '',
      date: todayKey(),
      startedAt: new Date().toISOString(),
      segments: [], minutes: 0, hasAudio: false
    };
    const startedAt = Date.now();
    let recognition = null, recorder = null, chunks = [], stream = null, ticker = null, stopped = false;
    const segId = () => 'sg-' + Math.random().toString(36).slice(2, 9);

    body.innerHTML =
      '<div class="ds-row" style="justify-content:space-between"><span class="ds2-rec" id="ds2RecState"><span class="dot"></span> بنسجل</span><span class="ds-chip" id="ds2RecClock">٠٠:٠٠</span></div>' +
      '<div class="ds2-live" id="ds2Live"><span style="color:var(--muted,#87918a)">استنى أول كلمة من المدرس…</span></div>' +
      '<div class="ds-row" style="margin-top:10px"><button class="ds-btn" type="button" id="ds2StopRec">وقف واحفظ الحصة</button><button class="ds-btn ghost" type="button" id="ds2MarkImportant">علّم على آخر جزء</button></div>' +
      '<p class="ds-note" id="ds2RecHint"></p>';

    const live = body.querySelector('#ds2Live');
    const paintLive = interim => {
      const finals = lesson.segments.map(segment => '<div class="ds2-seg' + (segment.important ? ' imp' : '') + '"><time>' + fmtClock(segment.t) + '</time>' + esc(segment.text) + '</div>').join('');
      live.innerHTML = finals + (interim ? '<div class="ds2-seg" style="opacity:.6">' + esc(interim) + '</div>' : '');
      live.scrollTop = live.scrollHeight;
    };

    if (speechSupported()) {
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition = new Recognition();
      recognition.lang = 'ar-EG';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = event => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = String(result[0].transcript || '').trim();
          if (!text) continue;
          if (result.isFinal) lesson.segments.push({ id: segId(), t: Math.round((Date.now() - startedAt) / 1000), text, important: false });
          else interim += text + ' ';
        }
        paintLive(interim.trim());
      };
      recognition.onerror = event => {
        const hint = body.querySelector('#ds2RecHint');
        if (hint && event.error === 'not-allowed') hint.textContent = 'المتصفح مش سامح بالميكروفون — اسمح له من إعدادات الموقع وجرّب تاني.';
        if (hint && event.error === 'network') hint.textContent = 'تحويل الكلام لنص في كروم محتاج نت. التسجيل الصوتي شغال عادي.';
      };
      recognition.onend = () => { if (!stopped) { try { recognition.start(); } catch (e) { /* already started */ } } };
      try { recognition.start(); } catch (e) { console.warn('recognition start failed', e); }
    }

    const wantAudio = navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder;
    if (wantAudio) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(userStream => {
        stream = userStream;
        try { recorder = new MediaRecorder(stream); } catch (e) { recorder = null; return; }
        recorder.ondataavailable = event => { if (event.data && event.data.size) chunks.push(event.data); };
        recorder.start();
      }).catch(() => {
        const hint = body.querySelector('#ds2RecHint');
        if (hint) hint.textContent = 'من غير إذن الميكروفون مش هنقدر نسجل. اسمح بالميكروفون من إعدادات الموقع.';
      });
    }

    ticker = setInterval(() => {
      const clock = body.querySelector('#ds2RecClock');
      if (clock) clock.textContent = fmtClock(Math.round((Date.now() - startedAt) / 1000));
    }, 1000);

    body.querySelector('#ds2MarkImportant').addEventListener('click', () => {
      const last = lesson.segments[lesson.segments.length - 1];
      if (!last) { toast('لسه مفيش كلام محفوظ'); return; }
      last.important = true;
      paintLive('');
      toast('اتعلّم على الجزء ده كمهم');
    });

    body.querySelector('#ds2StopRec').addEventListener('click', async () => {
      stopped = true;
      clearInterval(ticker);
      if (recognition) { try { recognition.stop(); } catch (e) { /* ignore */ } }
      const hint = body.querySelector('#ds2RecHint');
      if (hint) hint.textContent = 'بنحفظ الحصة…';
      const finish = async () => {
        if (recorder && recorder.state !== 'inactive') {
          await new Promise(resolve => { recorder.onstop = resolve; try { recorder.stop(); } catch (e) { resolve(); } });
        }
        if (stream) stream.getTracks().forEach(track => track.stop());
        if (chunks.length) {
          const blob = new Blob(chunks, { type: chunks[0].type || 'audio/webm' });
          lesson.hasAudio = await putClip(lesson.id, blob);
        }
        lesson.minutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
        if (!lesson.segments.length && !lesson.hasAudio) { toast('الحصة فاضية — مفيش كلام ولا صوت اتسجل'); dialog.close(); return; }
        lessons().unshift(lesson);
        const d = appData(); if (d) d.hisaty = lessons().slice(0, 120);
        persist();
        dialog.close();
        toast('اتحفظت الحصة · ' + fmtShort(lesson.minutes) + (lesson.hasAudio ? ' · بالصوت' : ''));
      };
      finish();
    });
  };

  const openHisaty = () => {
    const { dialog, body } = sheet('حصتي');
    const subjects = (appData() && appData().subjects) || [];
    body.innerHTML =
      '<div class="ds2-hero"><h3>🎙️ سجّل الحصة، وخلي كلام المدرس نص</h3><p>' +
      (speechSupported()
        ? 'اضغط ابدأ، ودراستي هيحوّل كلام المدرس لعربي مكتوب في نفس اللحظة (كروم)، ويسجّل الصوت كمان. بعدها تدوّر في أي كلمة وتعلّم على المهم.'
        : 'المتصفح ده مش بيدعم تحويل الكلام لنص، فبنسجّل الصوت بس — وتقدر تسمعه في أي وقت من قائمة الحصص. جرّب من كروم على الموبايل عشان يتحوّل لنص.') +
      '</p></div>' +
      '<label class="ds-label">المادة<select class="ds-select" id="ds2HisSubject"><option value="">بدون مادة</option>' +
      subjects.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('') + '</select></label>' +
      '<label class="ds-label">اسم الحصة<input class="ds-input" id="ds2HisTitle" maxlength="60" placeholder="مثال: حصة تفاضل — الوحدة ٣"></label>' +
      '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="ds2HisStart">ابدأ الحصة</button></div>' +
      '<label class="ds-label">دوّر في كل حصصك<input class="ds-input" id="ds2HisSearch" type="search" placeholder="كلمة قلتها في حصة"></label>' +
      '<div class="ds2-list" id="ds2HisList"></div>';

    const paintList = filter => {
      const host = body.querySelector('#ds2HisList');
      const term = String(filter || '').trim();
      const list = lessons().filter(lesson => !term || String(lesson.title).includes(term) || (lesson.segments || []).some(segment => String(segment.text).includes(term)));
      if (!list.length) { host.innerHTML = '<p class="ds-note">' + (term ? 'مفيش حصة فيها «' + esc(term) + '».' : 'لسه مفيش حصص محفوظة. اضغط «ابدأ الحصة» في أول حصة.') + '</p>'; return; }
      host.innerHTML = list.map(lesson => {
        const subject = subjectById(lesson.subject);
        const important = (lesson.segments || []).filter(segment => segment.important).length;
        return '<div class="ds-item"><strong>' + esc(lesson.title) + '</strong><small>' + arDate(lesson.date) + ' · ' + esc(subject ? subject.name : 'بدون مادة') + ' · ' + fmtShort(lesson.minutes) + (lesson.hasAudio ? ' · 🎧 صوت' : '') + (important ? ' · ⭐ ' + num(important) + ' مهم' : '') + '</small>' +
          '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-lesson="' + esc(lesson.id) + '">افتح</button></div></div>';
      }).join('');
      host.querySelectorAll('[data-lesson]').forEach(button => button.addEventListener('click', () => { dialog.close(); openLessonDetail(button.dataset.lesson); }));
    };
    paintList('');
    body.querySelector('#ds2HisSearch').addEventListener('input', event => paintList(event.target.value));
    body.querySelector('#ds2HisStart').addEventListener('click', () => startLessonRecording({ dialog, body }));
  };

  /* ---------- الكارت + الأدوات + التشغيل ---------- */
  const features = [
    { id: 'ds2-notify', icon: '🔔', label: 'إشعارات الموبايل', hint: 'بره التطبيق', open: openNotifications },
    { id: 'ds2-srs', icon: '🔁', label: 'مراجعة النهاردة', hint: 'تكرار متباعد', open: openSrs },
    { id: 'ds2-exam', icon: '⏱️', label: 'وضع الامتحان', hint: 'مؤقت وتقرير', open: openExamSetup },
    { id: 'ds2-group', icon: '👥', label: 'مجموعة مذاكرة', hint: 'أصحابك', open: openGroups },
    { id: 'ds2-weak', icon: '🎯', label: 'نقاط الضعف', hint: 'راجع إيه الأول', open: openWeakness },
    { id: 'ds2-story', icon: '📸', label: 'انشر تقدمي', hint: 'ستوري', open: openStory },
    { id: 'ds2-hisaty', icon: '🎙️', label: 'حصتي', hint: 'كلام المدرس نص', open: openHisaty }
  ];

  const registerTools = () => {
    if (typeof window.dsAddTool !== 'function') return false;
    features.forEach(item => { try { window.dsAddTool({ id: item.id, icon: item.icon, label: item.label, open: item.open }); } catch (e) { console.warn('tool register failed', item.id, e); } });
    return true;
  };

  const card = document.createElement('section');
  card.className = 'card ds2-card';
  card.id = 'ds2Card';
  const paintCard = () => {
    const pending = dueCount();
    const weak = weaknessReport()[0];
    card.innerHTML = '<div class="section-heading"><div><p class="eyebrow">جديد في دراستي</p><h2>مساعدك في المذاكرة</h2></div><span class="ds-chip">٧ أدوات</span></div>' +
      '<div class="ds2-hero"><h3>' + (pending ? '🔁 ' + num(pending) + ' بطاقة مستنية مراجعة' : '✓ المراجعة متظبطة') + '</h3><p>' +
      (weak ? 'التحليل بيقول ابدأ بـ' + esc(weak.name) + ' · ' : '') +
      'إشعارات على الموبايل، امتحان بمؤقت، حصتك مكتوبة، وتقرير يقولك راجع إيه الأول.</p>' +
      '<div class="ds-row" style="margin:2px 0 0"><button class="ds-btn" type="button" data-open="ds2-srs">راجع دلوقتي</button><button class="ds-btn ghost" type="button" data-open="ds2-hisaty">ابدأ حصة</button></div></div>' +
      '<div class="ds2-grid">' + features.map(item =>
        '<button class="ds2-tile" type="button" data-open="' + item.id + '"><i>' + item.icon + '</i><span>' + esc(item.label) + '</span><small>' + esc(item.hint) + '</small></button>'
      ).join('') + '</div>';
    card.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
      const item = features.find(entry => entry.id === button.dataset.open);
      if (item) { try { item.open(); } catch (e) { console.warn('feature failed', item.id, e); toast('حصلت مشكلة، جرّب تاني'); } }
    }));
  };

  const mountCard = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return;
    if (!card.innerHTML) paintCard();
    if (card.parentElement === home) return;
    const toolsCard = home.querySelector('#dsToolsCard');
    if (toolsCard) toolsCard.insertAdjacentElement('afterend', card);
    else {
      const hero = home.querySelector('#heroPanel');
      if (hero) hero.insertAdjacentElement('afterend', card);
      else { const footer = home.querySelector('footer'); if (footer) home.insertBefore(card, footer); else home.append(card); }
    }
  };

  const start = () => {
    absorbGroupLink();
    if (!registerTools()) {
      let tries = 0;
      const timer = setInterval(() => { tries += 1; if (registerTools() || tries > 40) clearInterval(timer); }, 250);
    }
    mountCard();
    startScanner();
    setTimeout(maybeWeekly, 2600);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();

  const baseRender = window.render;
  if (typeof baseRender === 'function') {
    window.render = function ds2Render() {
      const out = baseRender.apply(this, arguments);
      mountCard();
      return out;
    };
  }
  new MutationObserver(() => { if (document.querySelector('.app-page[data-app-page="home"]') && !document.getElementById('ds2Card')) mountCard(); }).observe(document.body, { childList: true, subtree: true });

  /* واجهة للاختبارات والصور */
  window.__ds2 = { open: openNotifications, srs: openSrs, startReview, exam: openExamSetup, startExam, groups: openGroups, weak: openWeakness, story: openStory, hisaty: openHisaty, weekly: maybeWeekly, scan, features };
})();
