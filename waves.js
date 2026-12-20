/* دراستي — أدوات إضافية: الأساس المشترك + شبكة الأدوات */
(() => {
  if (window.__dsTools) return;
  window.__dsTools = true;

  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => new Intl.NumberFormat('ar-EG').format(Number(v) || 0);
  const ar = v => String(v == null ? '' : v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

  const style = document.createElement('style');
  style.id = 'ds-tools-style';
  style.textContent = `
  .ds-tools{margin-top:14px;padding:16px}
  .ds-tools-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:12px}
  .ds-tool{display:flex;flex-direction:column;align-items:center;gap:6px;padding:11px 6px;border:1px solid var(--line,#e9e2d6);border-radius:14px;background:var(--card-2,#faf7f1);color:var(--ink,#263a39);font:700 11px/1.4 Cairo,Tahoma,sans-serif;cursor:pointer;text-align:center}
  .ds-tool:active{transform:scale(.97)}
  .ds-tool i{font-style:normal;font-size:19px;line-height:1}
  .ds-sheet{border:0;padding:0;border-radius:20px;width:min(94vw,470px);max-height:88vh;background:var(--card,#fffdf8);color:var(--ink,#263a39);box-shadow:0 24px 60px rgba(0,0,0,.28);direction:rtl;overflow:hidden}
  .ds-sheet::backdrop{background:rgba(18,32,30,.45);backdrop-filter:blur(3px)}
  .ds-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line,#e9e2d6);position:sticky;top:0;background:var(--card,#fffdf8);z-index:2}
  .ds-sheet-head h3{margin:0;font:800 14px/1.4 Cairo,Tahoma,sans-serif}
  .ds-sheet-close{border:0;background:transparent;font-size:20px;line-height:1;color:var(--muted,#87918a);cursor:pointer;padding:4px 8px;outline:none}
  .ds-sheet-close:focus-visible{outline:2px solid var(--green-line,#cfe0d8);border-radius:8px}
  .ds-sheet-body{padding:14px 16px 20px;overflow:auto;max-height:calc(88vh - 56px)}
  .ds-btn{border:1px solid var(--green,#2f6f5e);background:var(--green,#2f6f5e);color:#fff;border-radius:12px;padding:10px 14px;font:700 12px Cairo,Tahoma,sans-serif;cursor:pointer}
  .ds-btn.ghost{background:transparent;color:var(--ink,#263a39);border-color:var(--line,#e9e2d6)}
  .ds-btn:disabled{opacity:.5;cursor:default}
  .ds-input,.ds-select,.ds-textarea{width:100%;border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:10px 12px;background:var(--card,#fffdf8);color:var(--ink,#263a39);font:600 12px Cairo,Tahoma,sans-serif;box-sizing:border-box}
  .ds-textarea{min-height:96px;resize:vertical;line-height:1.8}
  .ds-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0}
  .ds-label{display:block;margin:10px 0 0;font:700 11px/1.6 Cairo,Tahoma,sans-serif;color:var(--ink-2,#42514f)}
  .ds-note{margin:8px 0 0;color:var(--muted,#87918a);font-size:11px;line-height:1.8}
  .ds-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;background:var(--green-soft,#eaf2ee);color:var(--green,#2f6f5e);font:700 10px Cairo,Tahoma,sans-serif}
  .ds-list{display:flex;flex-direction:column;gap:8px;margin:10px 0 0}
  .ds-item{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 12px;background:var(--card-2,#faf7f1)}
  .ds-item strong{display:block;font:700 12px/1.5 Cairo,Tahoma,sans-serif}
  .ds-item small{display:block;color:var(--muted,#87918a);font-size:10.5px;margin-top:3px;line-height:1.8}
  .ds-stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:8px;margin:12px 0}
  .ds-stat div{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 8px;text-align:center;background:var(--card-2,#faf7f1)}
  .ds-stat strong{display:block;font:800 17px/1.2 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e)}
  .ds-stat span{display:block;font-size:10px;color:var(--muted,#87918a);margin-top:4px}
  `;
  document.head.append(style);

  const sheet = title => {
    const dlg = document.createElement('dialog');
    dlg.className = 'ds-sheet';
    dlg.innerHTML = '<div class="ds-sheet-head"><h3>' + esc(title) + '</h3><button class="ds-sheet-close" type="button" aria-label="إغلاق">×</button></div><div class="ds-sheet-body"></div>';
    document.body.append(dlg);
    dlg.querySelector('.ds-sheet-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => dlg.remove());
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    return { dialog: dlg, body: dlg.querySelector('.ds-sheet-body') };
  };

  const tools = [];
  const card = document.createElement('section');
  card.className = 'card ds-tools';
  card.id = 'dsToolsCard';
  card.innerHTML = '<div class="section-heading"><div><p class="eyebrow">أدوات على مزاجك</p><h2>أدواتك الإضافية</h2></div><span class="ds-chip" id="dsToolsCount"></span></div><div class="ds-tools-grid" id="dsToolsGrid"></div>';

  const paint = () => {
    const grid = card.querySelector('#dsToolsGrid');
    if (!grid) return;
    grid.replaceChildren();
    tools.forEach(tool => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ds-tool';
      b.dataset.tool = tool.id;
      b.innerHTML = '<i>' + tool.icon + '</i><span>' + esc(tool.label) + '</span>';
      b.addEventListener('click', () => { try { tool.open(); } catch (error) { console.warn('ds tool failed', tool.id, error); } });
      grid.append(b);
    });
    const count = card.querySelector('#dsToolsCount');
    if (count) count.textContent = num(tools.length) + ' أداة';
  };

  window.dsAddTool = tool => {
    if (!tool || tools.some(item => item.id === tool.id)) return;
    tools.push(tool);
    paint();
  };
  window.dsSheet = sheet;
  window.dsHelpers = { $, esc, num, ar };

  const mount = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return;
    if (card.parentElement !== home) {
      const footer = home.querySelector('footer');
      if (footer) home.insertBefore(card, footer); else home.append(card);
    }
  };

  const base = window.render;
  if (typeof base === 'function') {
    window.render = function dsToolsRender() {
      const out = base.apply(this, arguments);
      mount();
      return out;
    };
  }
  mount();
  document.addEventListener('click', event => { if (event.target.closest('[data-view]')) setTimeout(mount, 120); });
})();

/* دراستي — أدعية قبل المذاكرة وبعدها */
(() => {
  if (window.__dsDuas || typeof window.dsSheet !== 'function') return;
  window.__dsDuas = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-dua{margin-top:14px;padding:16px}
  .ds-dua-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
  .ds-dua-btn{display:flex;flex-direction:column;gap:4px;align-items:flex-start;text-align:right;border:1px solid var(--green-line,#cfe0d8);border-radius:16px;padding:12px;background:var(--green-soft,#eaf2ee);color:var(--ink,#263a39);cursor:pointer;font-family:inherit}
  .ds-dua-btn strong{font:800 12px/1.5 Cairo,Tahoma,sans-serif}
  .ds-dua-btn small{font:600 10px/1.6 Cairo,Tahoma,sans-serif;color:var(--muted,#87918a)}
  .ds-dua-text{font:600 17px/2.1 "Amiri",Cairo,Tahoma,sans-serif;background:var(--card-2,#faf7f1);border:1px solid var(--line,#e9e2d6);border-radius:16px;padding:14px;margin:0 0 6px;text-align:center;color:var(--ink,#263a39)}
  .ds-dua-src{font:600 10.5px/1.7 Cairo,Tahoma,sans-serif;color:var(--muted,#87918a);text-align:center;margin:0 0 14px}
  .ds-dua-amen{width:100%;margin-top:6px}
  `;
  document.head.append(style);

  const DUAS = {
    before: {
      title: 'دعاء قبل المذاكرة',
      items: [
        { text: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا', src: 'رواه ابن حبان' },
        { text: 'رَبِّ اشْرَحْ لِي صَدْرِي ۞ وَيَسِّرْ لِي أَمْرِي', src: 'سورة طه: ٢٥–٢٦' }
      ]
    },
    after: {
      title: 'دعاء بعد المذاكرة',
      items: [
        { text: 'اللَّهُمَّ إِنِّي أَسْتَوْدِعُكَ مَا قَرَأْتُ وَمَا حَفِظْتُ، فَرُدَّهُ إِلَيَّ عِنْدَ حَاجَتِي إِلَيْهِ', src: 'دعاء متداول بين الطلبة، ومش ثابت عن النبي ﷺ' }
      ]
    }
  };

  const openDua = kind => {
    const group = DUAS[kind];
    const { body } = window.dsSheet(group.title);
    body.innerHTML = group.items.map(item =>
      '<p class="ds-dua-text">' + esc(item.text) + '</p><p class="ds-dua-src">' + esc(item.src) + '</p>'
    ).join('') + '<button class="ds-btn ds-dua-amen" type="button">آمين 🤲</button><p class="ds-note">تقدر تقرا الدعاء في أي وقت من الكارت في الرئيسية.</p>';
    body.querySelector('.ds-dua-amen').addEventListener('click', event => {
      const btn = event.currentTarget;
      btn.textContent = 'تم يا رب ✨';
      btn.disabled = true;
      try {
        const key = 'derasaty-dua-' + kind + '-' + new Date().toDateString();
        localStorage.setItem(key, '1');
      } catch { /* private mode */ }
      setTimeout(() => { const dlg = body.closest('dialog'); if (dlg) dlg.close(); }, 700);
    });
  };

  const card = document.createElement('section');
  card.className = 'card ds-dua';
  card.id = 'dsDuaCard';
  card.innerHTML = '<div class="section-heading"><div><p class="eyebrow">قبل ما تبدأ</p><h2>أدعية المذاكرة</h2></div><span class="ds-chip">🤲</span></div>' +
    '<div class="ds-dua-grid">' +
    '<button class="ds-dua-btn" type="button" data-dua="before"><strong>دعاء قبل المذاكرة</strong><small>افتح قلبك قبل ما تفتح الكتاب</small></button>' +
    '<button class="ds-dua-btn" type="button" data-dua="after"><strong>دعاء بعد المذاكرة</strong><small>استودع ربنا اللي حفظته</small></button>' +
    '</div>';
  card.querySelectorAll('[data-dua]').forEach(button => button.addEventListener('click', () => openDua(button.dataset.dua)));

  const mount = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return;
    const hero = home.querySelector('#heroPanel');
    if (!hero) return;
    if (card.parentElement !== home) hero.insertAdjacentElement('afterend', card);
  };

  const base = window.render;
  if (typeof base === 'function') {
    window.render = function dsDuaRender() {
      const out = base.apply(this, arguments);
      mount();
      return out;
    };
  }
  mount();
})();

/* دراستي — تذكير قبل المهمة بساعة */
(() => {
  if (window.__dsTaskRemind || typeof window.dsSheet !== 'function') return;
  window.__dsTaskRemind = true;
  const { esc, num, ar } = window.dsHelpers;
  const KEY = 'derasaty-task-remind-on';
  const timers = [];
  const isOn = () => { try { return localStorage.getItem(KEY) === 'true'; } catch { return false; } };
  const setOn = value => { try { localStorage.setItem(KEY, value ? 'true' : 'false'); } catch { /* private mode */ } };

  const parseTime = value => {
    const match = String(value || '').match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if (hour > 23 || minute > 59) return null;
    return { hour, minute };
  };
  const clock = date => new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit' }).format(date);

  const upcoming = () => {
    const now = new Date();
    const list = [];
    (data.tasks || []).filter(task => !task.done).forEach(task => {
      const parsed = parseTime(task.time);
      if (!parsed) return;
      const when = new Date(now.getFullYear(), now.getMonth(), now.getDate(), parsed.hour, parsed.minute, 0, 0);
      if (when <= now) return;
      list.push({ task, when, remind: new Date(when.getTime() - 60 * 60 * 1000) });
    });
    return list.sort((a, b) => a.when - b.when);
  };

  const schedule = async () => {
    timers.forEach(id => clearTimeout(id));
    timers.length = 0;
    if (!isOn()) return { scheduled: 0, mode: 'off' };
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return { scheduled: 0, mode: 'permission' };
    let registration = null;
    try { registration = await navigator.serviceWorker.ready; } catch { registration = null; }
    const canTrigger = typeof TimestampTrigger !== 'undefined' && typeof Notification !== 'undefined' && 'showTrigger' in Notification.prototype;
    let scheduled = 0;
    for (const item of upcoming().slice(0, 20)) {
      const title = 'فاضل ساعة على: ' + item.task.name;
      const body = 'المهمة الساعة ' + clock(item.when) + ' · دراستي';
      if (canTrigger && registration) {
        try {
          await registration.showNotification(title, {
            body, icon: './darasty-192.png', badge: './darasty-192.png',
            tag: 'ds-task-' + item.task.id, showTrigger: new TimestampTrigger(item.remind.getTime())
          });
          scheduled += 1;
        } catch { /* browser refused this one */ }
        continue;
      }
      const delay = item.remind.getTime() - Date.now();
      if (delay > 0 && delay < 6 * 3600 * 1000) {
        timers.push(setTimeout(() => {
          try { new Notification(title, { body, icon: './darasty-192.png' }); } catch { /* ignore */ }
        }, delay));
        scheduled += 1;
      }
    }
    return { scheduled, mode: canTrigger ? 'trigger' : 'timer' };
  };

  const openSheet = async () => {
    const { body } = window.dsSheet('تذكير قبل المهمة بساعة');
    const paint = () => {
      const tasks = (data.tasks || []).filter(task => !task.done);
      body.innerHTML =
        '<p class="ds-note">حدّد وقت كل مهمة، وهنبعتلك إشعار قبلها بساعة. الإشعار بيوصل والتطبيق مفتوح، ولو جهازك بيدعم جدولة الإشعارات بيوصل حتى لو التطبيق مقفول.</p>' +
        (tasks.length
          ? '<div class="ds-list">' + tasks.map(task =>
              '<div class="ds-item"><strong>' + esc(task.name) + '</strong><div class="ds-row" style="margin:6px 0 0"><input class="ds-input" style="width:120px" type="time" data-task-time="' + esc(task.id) + '" value="' + esc(String(task.time || '').slice(0, 5)) + '"><small>' + (task.time ? 'التنبيه قبل ' + esc(String(task.time)) + ' بساعة' : 'من غير وقت') + '</small></div></div>'
            ).join('') + '</div>'
          : '<p class="ds-note">مفيش مهام مفتوحة. ضيف مهمة الأول.</p>') +
        '<div class="ds-row" style="margin-top:14px"><button class="ds-btn" type="button" id="dsRemindToggle">' + (isOn() ? 'إيقاف التنبيهات' : 'تفعيل التنبيهات') + '</button><span class="ds-chip" id="dsRemindState"></span></div>' +
        '<p class="ds-note" id="dsRemindInfo"></p>';
      body.querySelectorAll('[data-task-time]').forEach(input => {
        input.addEventListener('change', () => {
          const task = (data.tasks || []).find(item => item.id === input.dataset.taskTime);
          if (!task) return;
          task.time = input.value || '';
          if (typeof window.save === 'function') window.save(); else paint();
          paint();
        });
      });
      const info = body.querySelector('#dsRemindInfo');
      const state = body.querySelector('#dsRemindState');
      const toggle = body.querySelector('#dsRemindToggle');
      const refreshState = async () => {
        const result = await schedule();
        if (state) state.textContent = isOn() ? 'مفعّل' : 'مقفول';
        if (info) {
          if (!isOn()) info.textContent = 'التنبيهات مقفولة دلوقتي.';
          else if (result.mode === 'permission') info.textContent = 'لازم توافق على إذن الإشعارات من المتصفح الأول.';
          else if (!result.scheduled) info.textContent = 'مفيش مهام بوقت لسه جاي النهاردة. حدّد وقت لمهمة فوق.';
          else info.textContent = 'اتظبط ' + num(result.scheduled) + ' تنبيه.' + (result.mode === 'timer' ? ' (بيوصل والتطبيق مفتوح)' : '');
        }
      };
      if (toggle) toggle.addEventListener('click', async () => {
        if (!isOn()) {
          if (typeof Notification === 'undefined') { if (info) info.textContent = 'المتصفح ده مش بيدعم الإشعارات.'; return; }
          if (Notification.permission !== 'granted') {
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') { if (info) info.textContent = 'الإذن مرفوض. فعّله من إعدادات المتصفح.'; return; }
          }
          setOn(true);
        } else {
          setOn(false);
        }
        paint();
      });
      refreshState();
    };
    paint();
  };

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'text-button';
  button.id = 'dsTaskRemindButton';
  button.textContent = 'تنبيه قبل المهمة';
  button.addEventListener('click', openSheet);

  const mount = () => {
    const heading = document.querySelector('#tasks .section-heading');
    if (heading && !heading.querySelector('#dsTaskRemindButton')) heading.append(button);
  };

  const base = window.render;
  if (typeof base === 'function') {
    window.render = function dsRemindRender() {
      const out = base.apply(this, arguments);
      mount();
      schedule();
      return out;
    };
  }
  mount();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(schedule, 1500));
  else setTimeout(schedule, 1500);
})();

/* دراستي — امتحان تجريبي بمؤقت ونتيجة، وتسجيل الأخطاء */
(() => {
  if (window.__dsExamMode || typeof window.dsSheet !== 'function') return;
  window.__dsExamMode = true;
  const { esc, num, ar } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-exam-top{display:flex;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:0;background:var(--card,#fffdf8);padding:6px 0 10px;border-bottom:1px solid var(--line,#e9e2d6);z-index:1}
  .ds-exam-clock{font:800 16px/1 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e)}
  .ds-exam-clock.late{color:var(--danger,#c0392b)}
  .ds-q{font:700 13px/1.9 Cairo,Tahoma,sans-serif;margin:14px 0 10px}
  .ds-opt{display:flex;align-items:center;gap:8px;border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:10px 12px;margin:6px 0;background:var(--card-2,#faf7f1);font:600 12px/1.7 Cairo,Tahoma,sans-serif;cursor:pointer}
  .ds-opt input{accent-color:var(--green,#2f6f5e)}
  .ds-opt.right{border-color:#2f6f5e;background:#eaf2ee}
  .ds-opt.wrong{border-color:#c0392b;background:#fbeeec}
  .ds-progress{height:6px;border-radius:99px;background:var(--line,#e9e2d6);overflow:hidden;margin:4px 0 10px}
  .ds-progress i{display:block;height:100%;background:var(--green,#2f6f5e);width:0}
  .ds-result-big{font:800 30px/1.1 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e);text-align:center;margin:6px 0}
  .ds-result-sub{text-align:center;color:var(--muted,#87918a);font:600 11px/1.7 Cairo,Tahoma,sans-serif;margin:0 0 12px}
  `;
  document.head.append(style);

  const bank = () => (window.__dsBankYears && window.__dsBankYears.y2 ? window.__dsBankYears : null);
  const shuffle = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const fmt = seconds => {
    const s = Math.max(0, seconds);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return ar(String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'));
  };
  const saveMistakes = (question, picked) => {
    if (!Array.isArray(data.mistakes)) data.mistakes = [];
    data.mistakes.unshift({
      id: (window.makeId ? window.makeId() : 'm-' + Date.now()),
      q: question.q, options: question.options.slice(), a: question.a, why: question.why || '',
      picked, at: new Date().toISOString(), source: 'امتحان تجريبي'
    });
    data.mistakes = data.mistakes.slice(0, 200);
  };

  const startExam = options => {
    const years = bank();
    if (!years) { alert('بنك الأسئلة لسه ما اتحمّلش. جرّب تحدّث الصفحة.'); return; }
    const pool = years[options.year] ? years[options.year].questions : years.y2.questions;
    const questions = shuffle(pool).slice(0, Math.min(options.count, pool.length));
    const answers = new Array(questions.length).fill(null);
    let index = 0;
    let left = options.minutes * 60;
    let done = false;

    const { dialog, body } = window.dsSheet('امتحان تجريبي · ' + (years[options.year] ? years[options.year].label : ''));
    const tick = setInterval(() => {
      left -= 1;
      const clock = body.querySelector('#dsExamClock');
      if (clock) {
        clock.textContent = fmt(left);
        clock.classList.toggle('late', left <= 300);
      }
      if (left <= 0 && !done) finish();
    }, 1000);

    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(tick);
      let right = 0;
      questions.forEach((question, i) => {
        if (answers[i] === question.a) right += 1;
        else saveMistakes(question, answers[i]);
      });
      if (typeof window.save === 'function') window.save();
      const pct = Math.round(right / questions.length * 100);
      const grade = pct >= 85 ? 'ممتاز 🌟' : pct >= 70 ? 'جيد جدًا 👏' : pct >= 50 ? 'محتاج مراجعة 📚' : 'ذاكر تاني 💪';
      body.innerHTML =
        '<p class="ds-result-big">' + num(right) + ' / ' + num(questions.length) + '</p>' +
        '<p class="ds-result-sub">' + num(pct) + '% · ' + grade + '</p>' +
        '<div class="ds-list">' + questions.map((question, i) => {
          const ok = answers[i] === question.a;
          return '<div class="ds-item"><strong>' + (ok ? '✅ ' : '❌ ') + esc(question.q) + '</strong>' +
            '<small>' + (ok ? 'إجابتك صح' : 'الصح: ' + esc(question.options[question.a]) + (answers[i] == null ? ' · سيبتها فاضية' : ' · إجابتك: ' + esc(question.options[answers[i]]))) + '</small>' +
            (question.why ? '<small>' + esc(question.why) + '</small>' : '') + '</div>';
        }).join('') + '</div>' +
        '<p class="ds-note">الأخطاء اتسجلت في «مفكرة الأخطاء» عشان ترجع لها قبل الامتحان.</p>' +
        '<div class="ds-row"><button class="ds-btn" type="button" id="dsExamAgain">امتحان تاني</button><button class="ds-btn ghost" type="button" id="dsExamClose">تمام</button></div>';
      body.querySelector('#dsExamClose').addEventListener('click', () => dialog.close());
      body.querySelector('#dsExamAgain').addEventListener('click', () => { dialog.close(); startExam(options); });
    };

    const paint = () => {
      const question = questions[index];
      body.innerHTML =
        '<div class="ds-exam-top"><span class="ds-exam-clock" id="dsExamClock">' + fmt(left) + '</span>' +
        '<span class="ds-chip">سؤال ' + num(index + 1) + ' من ' + num(questions.length) + '</span>' +
        '<button class="ds-btn ghost" type="button" id="dsExamFinish">سلّم</button></div>' +
        '<div class="ds-progress"><i style="width:' + Math.round((index + 1) / questions.length * 100) + '%"></i></div>' +
        '<p class="ds-q">' + esc(question.q) + '</p>' +
        question.options.map((option, i) =>
          '<label class="ds-opt' + (answers[index] === i ? ' right' : '') + '"><input type="radio" name="dsOpt" value="' + i + '"' + (answers[index] === i ? ' checked' : '') + '><span>' + esc(option) + '</span></label>'
        ).join('') +
        '<div class="ds-row" style="justify-content:space-between"><button class="ds-btn ghost" type="button" id="dsPrev"' + (index ? '' : ' disabled') + '>السابق</button><button class="ds-btn" type="button" id="dsNext">' + (index === questions.length - 1 ? 'خلّص' : 'التالي') + '</button></div>';
      body.querySelectorAll('input[name="dsOpt"]').forEach(input => input.addEventListener('change', () => {
        answers[index] = Number(input.value);
        body.querySelectorAll('.ds-opt').forEach(opt => opt.classList.remove('right'));
        input.closest('.ds-opt').classList.add('right');
      }));
      const prev = body.querySelector('#dsPrev');
      if (prev) prev.addEventListener('click', () => { if (index > 0) { index -= 1; paint(); } });
      body.querySelector('#dsNext').addEventListener('click', () => {
        if (index === questions.length - 1) finish(); else { index += 1; paint(); }
      });
      body.querySelector('#dsExamFinish').addEventListener('click', finish);
    };
    paint();
  };

  const openSetup = () => {
    const years = bank();
    const { body } = window.dsSheet('امتحان تجريبي بمؤقت');
    if (!years) { body.innerHTML = '<p class="ds-note">بنك الأسئلة لسه ما اتحمّلش. حدّث الصفحة وجرّب تاني.</p>'; return; }
    body.innerHTML =
      '<p class="ds-note">أسئلة من بنك أسئلة البرمجة، بمؤقت زي وقت الامتحان، والنتيجة والتصحيح في الآخر.</p>' +
      '<label class="ds-label">السنة<select class="ds-select" id="dsExamYear">' +
      Object.entries(years).map(([key, value]) => '<option value="' + key + '"' + (key === 'y2' ? ' selected' : '') + '>' + esc(value.label) + ' · ' + num(value.questions.length) + ' سؤال</option>').join('') +
      '</select></label>' +
      '<label class="ds-label">عدد الأسئلة<select class="ds-select" id="dsExamCount"><option value="10">١٠ أسئلة</option><option value="15" selected>١٥ سؤال</option><option value="25">٢٥ سؤال</option><option value="99">كل الأسئلة</option></select></label>' +
      '<label class="ds-label">المدة<select class="ds-select" id="dsExamMinutes"><option value="10">١٠ دقايق</option><option value="20">٢٠ دقيقة</option><option value="45">٤٥ دقيقة</option><option value="60" selected>ساعة</option></select></label>' +
      '<div class="ds-row" style="margin-top:14px"><button class="ds-btn" type="button" id="dsExamStart">ابدأ الامتحان</button></div>';
    body.querySelector('#dsExamStart').addEventListener('click', () => {
      const options = {
        year: body.querySelector('#dsExamYear').value,
        count: Number(body.querySelector('#dsExamCount').value),
        minutes: Number(body.querySelector('#dsExamMinutes').value)
      };
      const dlg = body.closest('dialog');
      if (dlg) dlg.close();
      setTimeout(() => startExam(options), 120);
    });
  };

  window.dsAddTool({ id: 'exam-mode', label: 'امتحان تجريبي', icon: '📝', open: openSetup });
})();

/* دراستي — ملخصاتي: صور وملفات PDF تتلزق بالدرس وتتفتح منه */
(() => {
  if (window.__dsAttach || typeof window.dsSheet !== 'function') return;
  window.__dsAttach = true;
  const { esc, num, ar } = window.dsHelpers;
  const DB_NAME = 'derasaty-attach';
  const STORE = 'files';

  const openDb = () => new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('no-idb')); return; }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const putBlob = async (id, blob) => {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(blob, id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  };
  const getBlob = async id => {
    const db = await openDb();
    const blob = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return blob;
  };
  const delBlob = async id => {
    const db = await openDb();
    await new Promise(resolve => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
    db.close();
  };

  const store = () => {
    if (!data.attachments || typeof data.attachments !== 'object') data.attachments = {};
    return data.attachments;
  };
  const listFor = lessonId => (store()[lessonId] || []);
  const sizeText = bytes => bytes > 1048576 ? (bytes / 1048576).toFixed(1) + ' ميجا' : Math.max(1, Math.round(bytes / 1024)) + ' كيلو';

  const openFile = async item => {
    const blob = await getBlob(item.id);
    if (!blob) { alert('الملف مش موجود على الجهاز ده. ارفعه تاني.'); return; }
    const url = URL.createObjectURL(blob);
    const { body } = window.dsSheet(item.name);
    body.innerHTML = item.type === 'application/pdf'
      ? '<iframe src="' + url + '" style="width:100%;height:64vh;border:1px solid var(--line,#e9e2d6);border-radius:12px"></iframe><p class="ds-note">لو الملف مش ظاهر، <a href="' + url + '" target="_blank" rel="noopener">افتحه في تاب جديد</a>.</p>'
      : '<img src="' + url + '" alt="' + esc(item.name) + '" style="width:100%;border-radius:12px;border:1px solid var(--line,#e9e2d6)">';
  };

  const openSheet = (preselectLessonId) => {
    const { body } = window.dsSheet('ملخصاتي');
    const subjects = data.subjects || [];
    if (!subjects.length) { body.innerHTML = '<p class="ds-note">ضيف مادة ودرس الأول، وبعدها تقدر تلزق صورة أو PDF على الدرس.</p>'; return; }
    const lessonsOf = subjectId => (subjects.find(s => s.id === subjectId) || {}).lessons || [];
    const firstSubject = subjects.find(s => lessonsOf(s.id).length) || subjects[0];
    let subjectId = firstSubject.id;
    let lessonId = preselectLessonId || ((lessonsOf(subjectId)[0] || {}).id || '');

    const paint = () => {
      const lessons = lessonsOf(subjectId);
      const items = listFor(lessonId);
      body.innerHTML =
        '<label class="ds-label">المادة<select class="ds-select" id="dsAttSubject">' +
        subjects.map(s => '<option value="' + esc(s.id) + '"' + (s.id === subjectId ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></label>' +
        '<label class="ds-label">الدرس<select class="ds-select" id="dsAttLesson">' +
        (lessons.length ? lessons.map(l => '<option value="' + esc(l.id) + '"' + (l.id === lessonId ? ' selected' : '') + '>' + esc(l.name) + '</option>').join('') : '<option value="">مفيش دروس في المادة دي</option>') + '</select></label>' +
        (lessonId
          ? '<label class="ds-btn" style="display:inline-flex;align-items:center;gap:6px;margin-top:12px;cursor:pointer">📎 الزق صورة أو PDF<input type="file" id="dsAttFile" accept="image/*,application/pdf" hidden></label>'
          : '') +
        '<div class="ds-list">' + (items.length
          ? items.map(item => '<div class="ds-item"><strong>' + esc(item.name) + '</strong><small>' + sizeText(item.size) + ' · ' + esc(item.type === 'application/pdf' ? 'PDF' : 'صورة') + '</small><div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-open="' + esc(item.id) + '">افتح</button><button class="ds-btn ghost" type="button" data-del="' + esc(item.id) + '">امسح</button></div></div>').join('')
          : '<p class="ds-note">مفيش ملفات على الدرس ده لسه.</p>') + '</div>' +
        '<p class="ds-note">الملفات بتتخزن على جهازك، وتقدر تفتحها من الأداة في أي وقت.</p>';

      const subjectSelect = body.querySelector('#dsAttSubject');
      if (subjectSelect) subjectSelect.addEventListener('change', () => {
        subjectId = subjectSelect.value;
        lessonId = ((lessonsOf(subjectId)[0] || {}).id || '');
        paint();
      });
      const lessonSelect = body.querySelector('#dsAttLesson');
      if (lessonSelect) lessonSelect.addEventListener('change', () => { lessonId = lessonSelect.value; paint(); });
      const fileInput = body.querySelector('#dsAttFile');
      if (fileInput) fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (file.size > 25 * 1048576) { alert('الملف أكبر من ٢٥ ميجا. صوّر الصفحة بس أو ضغط الملف الأول.'); return; }
        const id = 'att-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
        try {
          await putBlob(id, file);
          const bucket = store();
          bucket[lessonId] = (bucket[lessonId] || []).concat({ id, name: file.name || 'ملف', type: file.type || '', size: file.size, at: new Date().toISOString() });
          if (typeof window.save === 'function') window.save(); else paint();
          paint();
        } catch (error) {
          alert('مقدرتش أحفظ الملف على الجهاز. جرّب صورة أصغر.');
        }
      });
      body.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
        const item = listFor(lessonId).find(entry => entry.id === button.dataset.open);
        if (item) openFile(item);
      }));
      body.querySelectorAll('[data-del]').forEach(button => button.addEventListener('click', async () => {
        const bucket = store();
        bucket[lessonId] = (bucket[lessonId] || []).filter(entry => entry.id !== button.dataset.del);
        await delBlob(button.dataset.del);
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      }));
    };
    paint();
  };

  window.dsAddTool({ id: 'lesson-files', label: 'ملخصاتي', icon: '📎', open: () => openSheet() });
  window.dsLessonFiles = openSheet;
})();

/* دراستي — مذاكرة جماعية: غرفة بكود، مؤقت واحد للكل، ومين شغال دلوقتي */
(() => {
  if (window.__dsRoom || typeof window.dsSheet !== 'function') return;
  window.__dsRoom = true;
  const { esc, num, ar } = window.dsHelpers;

  const cfg = window.DARASTY_SUPABASE || {};
  const client = (window.supabase && typeof window.supabase.createClient === 'function' && cfg.url && cfg.publishableKey)
    ? window.supabase.createClient(cfg.url, cfg.publishableKey) : null;
  const me = {
    id: 'u' + Math.random().toString(36).slice(2, 9),
    name: ((data.profile && data.profile.name) || 'طالب')
  };
  const codeFromLink = () => {
    const match = String(location.hash || '').match(/dsroom=([A-Za-z0-9]{4,8})/);
    return match ? match[1].toUpperCase() : '';
  };
  const makeCode = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 5; i += 1) out += letters[Math.floor(Math.random() * letters.length)];
    return out;
  };
  const clockText = ms => {
    const total = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return ar(String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  };

  const openRoom = code => {
    const { dialog, body } = window.dsSheet('مذاكرة جماعية · ' + code);
    let channel = null;
    let peers = {};
    let state = { startAt: 0, minutes: 25, by: '' };
    let ticker = null;
    let connected = false;

    const paintPeers = () => {
      const host = body.querySelector('#dsRoomPeers');
      if (!host) return;
      const list = Object.values(peers).flat();
      host.innerHTML = list.length
        ? list.map(person => '<span class="ds-chip">👤 ' + esc(person.name || 'طالب') + '</span>').join(' ')
        : '<span class="ds-note">مفيش حد ظاهر لسه.</span>';
    };
    const paintTimer = () => {
      const host = body.querySelector('#dsRoomClock');
      if (!host) return;
      if (!state.startAt) { host.textContent = 'لسه ما بدأنا'; return; }
      const left = state.startAt + state.minutes * 60000 - Date.now();
      host.textContent = left > 0 ? clockText(left) : 'خلص الوقت ✅';
      host.classList.toggle('late', left <= 0);
    };
    const send = payload => { if (channel) { try { channel.send({ type: 'broadcast', event: 'timer', payload }); } catch { /* ignore */ } } };

    body.innerHTML =
      '<p class="ds-note">ابعت الكود لصاحبك، وهو يدخل بيه من نفس الأداة. المؤقت واحد عند الكل، وتشوفوا مين شغال دلوقتي.</p>' +
      '<div class="ds-row" style="margin-top:10px"><span class="ds-chip" style="font-size:14px;padding:10px 14px">كود الغرفة: ' + esc(code) + '</span><button class="ds-btn ghost" type="button" id="dsRoomCopy">انسخ اللينك</button></div>' +
      '<p class="ds-exam-clock" id="dsRoomClock" style="display:block;text-align:center;margin:14px 0 6px">لسه ما بدأنا</p>' +
      '<div class="ds-row" style="justify-content:center"><button class="ds-btn" type="button" id="dsRoomStart25">٢٥ دقيقة</button><button class="ds-btn ghost" type="button" id="dsRoomStart45">٤٥ دقيقة</button><button class="ds-btn ghost" type="button" id="dsRoomStart60">ساعة</button></div>' +
      '<div class="ds-row" style="margin-top:14px"><strong style="font:700 12px Cairo,Tahoma,sans-serif">مين شغال دلوقتي</strong></div>' +
      '<div class="ds-row" id="dsRoomPeers"></div>' +
      '<p class="ds-note" id="dsRoomState"></p>';

    const stateLabel = body.querySelector('#dsRoomState');
    const copyButton = body.querySelector('#dsRoomCopy');
    if (copyButton) copyButton.addEventListener('click', async () => {
      const link = location.origin + location.pathname + '#dsroom=' + code;
      try { await navigator.clipboard.writeText(link); copyButton.textContent = 'اتنسخ ✅'; }
      catch { copyButton.textContent = link; }
    });

    const startWith = minutes => {
      state = { startAt: Date.now(), minutes, by: me.name };
      send(state);
      paintTimer();
    };
    ['25', '45', '60'].forEach(minutes => {
      const button = body.querySelector('#dsRoomStart' + minutes);
      if (button) button.addEventListener('click', () => startWith(Number(minutes)));
    });

    if (!client) {
      if (stateLabel) stateLabel.textContent = 'الغرفة شغالة عندك بس دلوقتي (الإنترنت أو المزامنة مش متاحة)، والمؤقت هيمشي عندك لوحدك.';
      ticker = setInterval(paintTimer, 1000);
      dialog.addEventListener('close', () => clearInterval(ticker));
      return;
    }

    try {
      channel = client.channel('ds-study-room-' + code, { config: { presence: { key: me.id }, broadcast: { self: false } } });
      channel.on('presence', { event: 'sync' }, () => { peers = channel.presenceState() || {}; paintPeers(); });
      channel.on('broadcast', { event: 'timer' }, ({ payload }) => { if (payload) { state = payload; paintTimer(); } });
      channel.on('broadcast', { event: 'ask' }, () => { if (state.startAt) send(state); });
      channel.subscribe(status => {
        connected = status === 'SUBSCRIBED';
        if (stateLabel) stateLabel.textContent = connected ? 'متصل — أي حد يدخل بالكود هيشوف نفس المؤقت.' : 'بيحاول يتصل…';
        if (connected) {
          channel.track({ name: me.name, since: Date.now() }).catch(() => null);
          channel.send({ type: 'broadcast', event: 'ask', payload: { from: me.id } });
        }
      });
    } catch (error) {
      if (stateLabel) stateLabel.textContent = 'الغرفة شغالة عندك بس دلوقتي.';
    }
    ticker = setInterval(paintTimer, 1000);
    dialog.addEventListener('close', () => {
      clearInterval(ticker);
      try { channel && channel.unsubscribe(); } catch { /* ignore */ }
    });
  };

  const openSheet = () => {
    const preset = codeFromLink();
    if (preset) { openRoom(preset); return; }
    const { body } = window.dsSheet('مذاكرة جماعية');
    body.innerHTML =
      '<p class="ds-note">غرفة واحدة ليك ولصاحبك: مؤقت واحد بيعد عند الاتنين، وتشوفوا مين فاتح وشغال.</p>' +
      '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsRoomNew">اعمل غرفة جديدة</button></div>' +
      '<label class="ds-label">أو ادخل بكود<input class="ds-input" id="dsRoomCode" placeholder="مثال: K7M2P" maxlength="8" style="margin-top:6px"></label>' +
      '<div class="ds-row"><button class="ds-btn ghost" type="button" id="dsRoomJoin">دخول</button></div>' +
      '<p class="ds-note">الكود بيشتغل على أي جهاز مفتوح على التطبيق.</p>';
    body.querySelector('#dsRoomNew').addEventListener('click', () => {
      const code = makeCode();
      body.closest('dialog').close();
      setTimeout(() => openRoom(code), 120);
    });
    body.querySelector('#dsRoomJoin').addEventListener('click', () => {
      const code = (body.querySelector('#dsRoomCode').value || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) { alert('اكتب كود صحيح (٤ حروف أو أرقام على الأقل).'); return; }
      body.closest('dialog').close();
      setTimeout(() => openRoom(code), 120);
    });
  };

  window.dsAddTool({ id: 'study-room', label: 'مذاكرة جماعية', icon: '👥', open: openSheet });
  if (codeFromLink()) setTimeout(openSheet, 1800);
})();

/* دراستي — اشرح لي: شرح مبسط للمفاهيم الصعبة من منهج البرمجة */
(() => {
  if (window.__dsExplain || typeof window.dsSheet !== 'function') return;
  window.__dsExplain = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-exp{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 12px;background:var(--card-2,#faf7f1);margin:0 0 8px;cursor:pointer}
  .ds-exp strong{display:block;font:700 12.5px/1.6 Cairo,Tahoma,sans-serif}
  .ds-exp small{display:block;color:var(--muted,#87918a);font-size:10.5px;line-height:1.7;margin-top:2px}
  .ds-exp-body{font:600 12.5px/2 Cairo,Tahoma,sans-serif;background:var(--green-soft,#eaf2ee);border:1px solid var(--green-line,#cfe0d8);border-radius:14px;padding:12px;margin:10px 0}
  .ds-exp-code{display:block;direction:ltr;text-align:left;font:600 11.5px/1.9 "Courier New",monospace;background:var(--card,#fffdf8);border:1px solid var(--line,#e9e2d6);border-radius:10px;padding:8px 10px;margin-top:8px;white-space:pre-wrap}
  `;
  document.head.append(style);

  const CONCEPTS = [
    { t: 'المتغير', k: 'let x = 5', d: 'المتغير صندوق ليه اسم، بتحط فيه قيمة وتغيّرها بعدين. let في جافاسكريبت، وx = 5 في بايثون. الاسم بيبدأ بحرف ومفيهوش مسافات.' },
    { t: 'const و let', k: 'const pi = 3.14', d: 'const معناها القيمة دي مش هتتغير. let تقدر تغيّرها. لو محتاج تحفظ قيمة ثابتة استخدم const، ولو هتحسب وتغيّر استخدم let.' },
    { t: 'النص (string)', k: 'let name = "علي"', d: 'أي حاجة بين علامات تنصيص اسمها نص. الجمع + بين نص ورقم بيوصّلهم: "5" + 2 = "52"، مش 7.' },
    { t: 'الرقم (number)', k: 'let age = 15', d: 'من غير علامات تنصيص = رقم. عايز تحوّل نص لرقم؟ Number("7") في جافاسكريبت، وint("7") في بايثون.' },
    { t: 'صح/خطأ (boolean)', k: 'let ok = true', d: 'قيمتين بس: true أو false. بتطلع من المقارنات: 5 > 3 ترجع true. وعلامة ! بتقلبها.' },
    { t: 'المصفوفة (array)', k: 'let a = [1, 2, 3]', d: 'قائمة مرتّبة من قيم. العدّ يبدأ من صفر، فأول عنصر a[0]. a.length عدد العناصر، وa.push(4) بتضيف في الآخر.' },
    { t: 'الكائن (object)', k: 'let s = {name: "علي", age: 15}', d: 'بيجمع بيانات ليها أسماء (مفتاح وقيمة). توصل للقيمة بـ s.name أو s["name"]. في بايثون اسمه dictionary.' },
    { t: 'الدالة (function)', k: 'function greet(name) { return "أهلا " + name }', d: 'كود ليه اسم، بينفّذ لما تناديه. name جوه الأقواس اسمها parameter، واللي بتبعته وقت النداء اسمه argument. return بترجّع النتيجة.' },
    { t: 'الشرط if / else', k: 'if (score >= 50) { ... } else { ... }', d: 'لو الشرط صح نفّذ اللي جوه if، ولو غلط نفّذ else. في بايثون مفيش أقواس، الإزاحة (المسافة البادئة) هي اللي بتحدد البلوك.' },
    { t: 'حلقة for', k: 'for (let i = 0; i < 5; i++) {}', d: 'بتكرر الكود عدد مرات. i بيبدأ من صفر، وكل لفة بيزيد واحد، وبيقف لما الشرط يبقى غلط. عدد اللفات = 5.' },
    { t: 'حلقة while', k: 'while (x < 10) { x++ }', d: 'بتفضل تلف طول ما الشرط صح. خلي بالك تغيّر الشرط جوه الحلقة، وإلا هتلف للأبد.' },
    { t: 'الطريقة % (باقي القسمة)', k: '10 % 3  // 1', d: 'بترجع الباقي بعد القسمة. بتستخدمها تعرف الرقم زوجي ولا فردي: لو x % 2 == 0 يبقى زوجي.' },
    { t: '== و ===', k: '"5" == 5  // true\n"5" === 5 // false', d: '== بتقارن القيمة بعد تحويل النوع، === بتقارن القيمة والنوع مع بعض. استخدم === عشان تتجنب مفاجآت.' },
    { t: 'typeof', k: 'typeof "علي" // "string"', d: 'بتقولك نوع القيمة: string أو number أو boolean أو object أو undefined. مفيدة وقت التشخيص.' },
    { t: 'console.log', k: 'console.log(x)', d: 'بتطبع قيمة في كونسول المتصفح للمبرمج، مش رسالة للمستخدم. في بايثون نفس الفكرة اسمها print.' },
    { t: 'prompt و input', k: 'let n = prompt("اسمك؟")', d: 'prompt في المتصفح بتسأل المستخدم وترجع اللي كتبه كنص دايمًا. في بايثون input() وبترجع نص برضه.' },
    { t: 'التعليق (comment)', k: '// تعليق\n# تعليق بايثون', d: 'كود مش بيتنفّذ، بتكتبه توضيح لنفسك. // لسطر في جافاسكريبت، و# في بايثون، و/* */ لعدة أسطر.' },
    { t: 'الأخطاء try / catch', k: 'try { risky() } catch (e) { console.log(e) }', d: 'لو حصل خطأ جوه try، البرنامج مايقفش وينط لـ catch. في بايثون try / except.' },
    { t: 'النطاق (scope)', k: 'let x = 1; { let x = 2 }', d: 'المتغير اللي جوه بلوك { } بيتشاف جواه بس. لو عايزه بره، عرّفه بره البلوك.' },
    { t: 'getElementById', k: 'document.getElementById("x")', d: 'بترجع العنصر اللي الـ id بتاعه x من الصفحة. بعدها تقدر تغيّر النص بـ .textContent أو الستايل بـ .style.' },
    { t: 'addEventListener', k: 'btn.addEventListener("click", fn)', d: 'بتخلي عنصر يستنى حدث (دوسة، كتابة، تحميل) وينفّذ دالة لما يحصل.' },
    { t: 'الطباعة في بايثون', k: 'print("مرحبا")', d: 'في بايثون الطباعة بـ print، وليس console.log. وعلامة الجمع بين نص ورقم لازم تحوّل الرقم: print("عندي " + str(5)) أو print(f"عندي {5}").' },
    { t: 'الإزاحة في بايثون', k: 'if x > 0:\n    print("موجب")', d: 'بايثون بتعتمد على المسافة البادئة (٤ مسافات) لتحديد الكود اللي جوه if. من غيرها بيطلع خطأ IndentationError.' },
    { t: 'len و length', k: 'len("دراستي") // 6', d: 'len في بايثون و .length في جافاسكريبت بيرجعوا عدد الحروف أو العناصر.' },
    { t: 'القوائم في بايثون', k: 'a = [1, 2, 3]\na.append(4)', d: 'نفس فكرة المصفوفة. الإضافة بـ append، والحذف بـ remove، والعدّ من صفر زي جافاسكريبت.' }
  ];

  const openConcept = concept => {
    const { body } = window.dsSheet(concept.t);
    body.innerHTML = '<div class="ds-exp-body">' + esc(concept.d) + '</div>' +
      (concept.k ? '<span class="ds-exp-code">' + esc(concept.k) + '</span>' : '') +
      '<p class="ds-note">شرح مبسط مكتوب من منهج البرمجة بتاعك — مش شرح مولّد من ذكاء اصطناعي، فلو حاجة مش واضحة قولّي وأوضحها.</p>';
  };

  const openSheet = () => {
    const { body } = window.dsSheet('اشرح لي');
    body.innerHTML = '<p class="ds-note">اكتب اسم المفهوم الصعب، وهتلاقي شرح مبسط بالعربي ومثال كود.</p>' +
      '<input class="ds-input" id="dsExpSearch" placeholder="دوّر على مفهوم… مثال: حلقة، دالة، مصفوفة" style="margin-top:10px">' +
      '<div id="dsExpList" style="margin-top:12px"></div>';
    const input = body.querySelector('#dsExpSearch');
    const list = body.querySelector('#dsExpList');
    const paint = () => {
      const query = (input.value || '').trim();
      const items = query ? CONCEPTS.filter(item => (item.t + ' ' + item.d).includes(query)) : CONCEPTS;
      list.innerHTML = items.length
        ? items.map((item, index) => '<div class="ds-exp" data-exp="' + CONCEPTS.indexOf(item) + '"><strong>' + esc(item.t) + '</strong><small>' + esc(item.d.slice(0, 62)) + '…</small></div>').join('')
        : '<p class="ds-note">مفيش مفهوم بالاسم ده. جرّب كلمة تانية.</p>';
      list.querySelectorAll('[data-exp]').forEach(card => card.addEventListener('click', () => openConcept(CONCEPTS[Number(card.dataset.exp)])));
    };
    input.addEventListener('input', paint);
    paint();
  };

  window.dsAddTool({ id: 'explain', label: 'اشرح لي', icon: '💡', open: openSheet });
})();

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

/* دراستي — مفكرة الأخطاء: كل غلطة بتتسجل وترجع لها قبل الامتحان */
(() => {
  if (window.__dsMistakes || typeof window.dsSheet !== 'function') return;
  window.__dsMistakes = true;
  const { esc, num, ar } = window.dsHelpers;
  const list = () => { if (!Array.isArray(data.mistakes)) data.mistakes = []; return data.mistakes; };

  const openSheet = () => {
    const { body } = window.dsSheet('مفكرة الأخطاء');
    const paint = () => {
      const items = list();
      body.innerHTML =
        '<p class="ds-note">كل سؤال تغلط فيه في الامتحان التجريبي بيتسجل هنا تلقائي، وتقدر تضيف غلطة من أي حاجة بنفسك.</p>' +
        '<div class="ds-row"><span class="ds-chip">' + num(items.length) + ' غلطة مسجلة</span><button class="ds-btn" type="button" id="dsMistakeAdd">ضيف غلطة</button>' + (items.length ? '<button class="ds-btn ghost" type="button" id="dsMistakeClear">امسح الكل</button>' : '') + '</div>' +
        '<div id="dsMistakeAddBox"></div>' +
        '<div class="ds-list">' + (items.length
          ? items.slice(0, 60).map(item => '<div class="ds-item"><strong>' + esc(item.q) + '</strong>' +
              '<small>الصح: ' + esc((item.options && item.options[item.a]) || '—') + (item.picked != null && item.options ? ' · إجابتك: ' + esc(item.options[item.picked]) : '') + '</small>' +
              (item.why ? '<small>' + esc(item.why) + '</small>' : '') +
              '<small>' + esc(item.source || '') + ' · ' + esc(new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' }).format(new Date(item.at))) + '</small>' +
              '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-rm="' + esc(item.id) + '">شيلها</button></div></div>').join('')
          : '<p class="ds-note">مفيش أخطاء مسجلة. اعمل امتحان تجريبي، أو ضيف غلطة بنفسك.</p>') + '</div>';

      const box = body.querySelector('#dsMistakeAddBox');
      body.querySelector('#dsMistakeAdd').addEventListener('click', () => {
        box.innerHTML = '<div class="ds-item"><label class="ds-label">السؤال أو الحاجة اللي غلطت فيها<textarea class="ds-textarea" id="dsMistakeQ" placeholder="مثال: نسيت قانون مساحة الدايرة"></textarea></label>' +
          '<label class="ds-label">الصح إيه<textarea class="ds-textarea" id="dsMistakeA" placeholder="اكتب الإجابة الصح"></textarea></label>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="dsMistakeSave">احفظ</button></div></div>';
        box.querySelector('#dsMistakeSave').addEventListener('click', () => {
          const question = box.querySelector('#dsMistakeQ').value.trim();
          if (!question) { alert('اكتب الغلطة الأول.'); return; }
          list().unshift({ id: 'mk-' + Date.now(), q: question, options: [], a: 0, why: box.querySelector('#dsMistakeA').value.trim(), picked: null, at: new Date().toISOString(), source: 'مضاف بنفسك' });
          if (typeof window.save === 'function') window.save();
          paint();
        });
      });
      body.querySelectorAll('[data-rm]').forEach(button => button.addEventListener('click', () => {
        data.mistakes = list().filter(item => item.id !== button.dataset.rm);
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      }));
      const clear = body.querySelector('#dsMistakeClear');
      if (clear) clear.addEventListener('click', () => {
        if (!confirm('هتمسح كل الأخطاء المسجلة. متأكد؟')) return;
        data.mistakes = [];
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      });
    };
    paint();
  };

  window.dsAddTool({ id: 'mistakes', label: 'مفكرة الأخطاء', icon: '❗', open: openSheet });
})();

/* دراستي — خريطة المنهج: رسمة توصّل دروس المادة ببعضها */
(() => {
  if (window.__dsMap || typeof window.dsSheet !== 'function') return;
  window.__dsMap = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-map{width:100%;overflow-x:auto;padding:6px 0}
  .ds-map svg{display:block;min-width:100%}
  .ds-map-node text{font-family:Cairo,Tahoma,sans-serif;font-size:11px;font-weight:700}
  `;
  document.head.append(style);

  const openSheet = () => {
    const { body } = window.dsSheet('خريطة المنهج');
    const subjects = (data.subjects || []).filter(subject => (subject.lessons || []).length);
    if (!subjects.length) { body.innerHTML = '<p class="ds-note">ضيف دروس لمادة من «المواد» الأول، وبعدها هتظهر الخريطة.</p>'; return; }
    body.innerHTML = '<label class="ds-label">المادة<select class="ds-select" id="dsMapSubject">' +
      subjects.map(subject => '<option value="' + esc(subject.id) + '">' + esc(subject.name) + ' · ' + num((subject.lessons || []).length) + ' درس</option>').join('') +
      '</select></label><div class="ds-map" id="dsMapHost"></div><p class="ds-note">الدروس المخلّصة باللون الأخضر، واللي لسه فاضلة رمادي. الخط بيوصّل الدرس اللي قبله باللي بعده.</p>';

    const host = body.querySelector('#dsMapHost');
    const paint = subjectId => {
      const subject = subjects.find(item => item.id === subjectId) || subjects[0];
      const lessons = subject.lessons || [];
      const perRow = 3;
      const nodeW = 150, nodeH = 54, gapX = 26, gapY = 30;
      const rows = Math.ceil(lessons.length / perRow);
      const width = perRow * nodeW + (perRow - 1) * gapX + 20;
      const height = rows * nodeH + (rows - 1) * gapY + 20;
      let shapes = '';
      lessons.forEach((lesson, index) => {
        const row = Math.floor(index / perRow);
        const col = index % perRow;
        const rtlCol = perRow - 1 - col;
        const x = 10 + rtlCol * (nodeW + gapX);
        const y = 10 + row * (nodeH + gapY);
        const done = Boolean(lesson.done);
        shapes += '<g class="ds-map-node">' +
          '<rect x="' + x + '" y="' + y + '" width="' + nodeW + '" height="' + nodeH + '" rx="14" fill="' + (done ? '#eaf2ee' : '#f6f2ea') + '" stroke="' + (done ? '#2f6f5e' : '#ded6c7') + '" stroke-width="1.5"></rect>' +
          '<text x="' + (x + nodeW / 2) + '" y="' + (y + nodeH / 2 + 4) + '" text-anchor="middle" fill="' + (done ? '#2f6f5e' : '#87918a') + '">' + esc(lesson.name.slice(0, 18)) + '</text>' +
          (done ? '<text x="' + (x + 12) + '" y="' + (y + 16) + '" font-size="10" fill="#2f6f5e">✓</text>' : '') +
          '</g>';
        if (index < lessons.length - 1) {
          const nextRow = Math.floor((index + 1) / perRow);
          const nextCol = perRow - 1 - ((index + 1) % perRow);
          const nx = 10 + nextCol * (nodeW + gapX);
          const ny = 10 + nextRow * (nodeH + gapY);
          if (nextRow === row) {
            const x1 = x + (nextCol > col ? nodeW : 0);
            const x2 = nextCol > col ? nx : nx + nodeW;
            shapes += '<line x1="' + x1 + '" y1="' + (y + nodeH / 2) + '" x2="' + x2 + '" y2="' + (ny + nodeH / 2) + '" stroke="#c9c0b0" stroke-width="1.5" stroke-dasharray="4 4"></line>';
          } else {
            shapes += '<path d="M ' + (x + nodeW / 2) + ' ' + (y + nodeH) + ' L ' + (x + nodeW / 2) + ' ' + (y + nodeH + gapY / 2) + ' L ' + (nx + nodeW / 2) + ' ' + (y + nodeH + gapY / 2) + ' L ' + (nx + nodeW / 2) + ' ' + ny + '" fill="none" stroke="#c9c0b0" stroke-width="1.5" stroke-dasharray="4 4"></path>';
          }
        }
      });
      host.innerHTML = '<svg viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height + '" role="img" aria-label="خريطة منهج ' + esc(subject.name) + '">' + shapes + '</svg>' +
        '<div class="ds-row" style="margin-top:8px"><span class="ds-chip">' + num(lessons.filter(l => l.done).length) + ' من ' + num(lessons.length) + ' خلصوا</span></div>';
    };
    const select = body.querySelector('#dsMapSubject');
    select.addEventListener('change', () => paint(select.value));
    paint(select.value);
  };

  window.dsAddTool({ id: 'curriculum-map', label: 'خريطة المنهج', icon: '🗺️', open: openSheet });
})();

/* دراستي — تحويل الملاحظات لأسئلة أوتوماتيك (بقواعد، من غير ذكاء اصطناعي) */
(() => {
  if (window.__dsNotes2Cards || typeof window.dsSheet !== 'function') return;
  window.__dsNotes2Cards = true;
  const { esc, num } = window.dsHelpers;

  const STOP = ['في', 'من', 'على', 'عن', 'إلى', 'الى', 'هو', 'هي', 'اللي', 'التي', 'الذي', 'أن', 'إن', 'ما', 'لا', 'مع', 'كل', 'بعد', 'قبل', 'بين', 'عشان', 'لأن', 'كان', 'كانت', 'يكون', 'دي', 'ده', 'هذا', 'هذه', 'ثم', 'أو', 'و'];

  const splitSentences = text => String(text || '')
    .split(/[\n\.\!\؟\?]+/)
    .map(part => part.replace(/\s+/g, ' ').trim())
    .filter(part => part.length >= 12);

  const pickKey = sentence => {
    const words = sentence.split(' ').map(word => word.replace(/[«»"'،؛:()]/g, '')).filter(Boolean);
    const candidates = words.filter(word => word.length >= 4 && !STOP.includes(word));
    if (!candidates.length) return '';
    return candidates.sort((a, b) => b.length - a.length)[0];
  };

  const buildQuestions = text => {
    const out = [];
    splitSentences(text).forEach(sentence => {
      const colon = sentence.match(/^(.{3,40})[:：]\s*(.+)$/);
      if (colon) {
        out.push({ question: 'إيه المقصود بـ ' + colon[1].trim() + '؟', answer: colon[2].trim() });
        return;
      }
      const key = pickKey(sentence);
      if (!key) return;
      const blanked = sentence.replace(key, '______');
      if (!blanked.includes('______')) return;
      out.push({ question: 'كمّل: ' + blanked, answer: key });
    });
    return out.slice(0, 40);
  };

  const openSheet = () => {
    const { body } = window.dsSheet('حوّل ملاحظاتك لأسئلة');
    const subjects = data.subjects || [];
    body.innerHTML =
      '<p class="ds-note">الزق ملاحظاتك أو الكلام اللي عايز تحفظه، والأداة هتعمل منه أسئلة (كمّل الفراغ + إيه المقصود بـ) وتضيفها لبطاقات المراجعة بتاعة المادة.</p>' +
      '<label class="ds-label">المادة<select class="ds-select" id="dsQSubject">' + (subjects.length ? subjects.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('') : '<option value="">مفيش مواد</option>') + '</select></label>' +
      '<label class="ds-label">ملاحظاتك<textarea class="ds-textarea" id="dsQNotes" placeholder="مثال: الدالة هي كود ليه اسم بينفذ لما تناديه. return بترجع النتيجة."></textarea></label>' +
      '<div class="ds-row"><button class="ds-btn" type="button" id="dsQMake">اعمل الأسئلة</button><span class="ds-chip" id="dsQCount"></span></div>' +
      '<div id="dsQOut"></div>';
    const out = body.querySelector('#dsQOut');
    const count = body.querySelector('#dsQCount');
    body.querySelector('#dsQMake').addEventListener('click', () => {
      const notes = body.querySelector('#dsQNotes').value;
      const subjectId = body.querySelector('#dsQSubject').value;
      const subject = subjects.find(item => item.id === subjectId);
      if (!subject) { alert('ضيف مادة الأول.'); return; }
      const questions = buildQuestions(notes);
      if (!questions.length) { out.innerHTML = '<p class="ds-note">مفيش جمل كفاية. اكتب جمل كاملة (٦ كلمات أو أكتر) وكل جملة في سطر أو بعد نقطة.</p>'; return; }
      out.innerHTML = '<div class="ds-list">' + questions.map((item, index) =>
        '<div class="ds-item"><strong>' + num(index + 1) + '. ' + esc(item.question) + '</strong><small>الجواب: ' + esc(item.answer) + '</small></div>').join('') + '</div>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsQSave">ضيفهم لبطاقات ' + esc(subject.name) + '</button></div>';
      out.querySelector('#dsQSave').addEventListener('click', () => {
        subject.flashcards = Array.isArray(subject.flashcards) ? subject.flashcards : [];
        questions.forEach(item => subject.flashcards.push({ id: 'fc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), question: item.question, answer: item.answer }));
        if (typeof window.save === 'function') window.save();
        if (typeof window.showToast === 'function') window.dsToast('اتضافوا لبطاقات ' + subject.name);
        out.innerHTML = '<p class="ds-note">تم ✅ اتضافوا لبطاقات ' + esc(subject.name) + ' (' + num(questions.length) + ' بطاقة). افتحهم من «المواد» → بطاقات.</p>';
      });
      count.textContent = num(questions.length) + ' سؤال';
    });
  };

  window.dsAddTool({ id: 'notes-to-questions', label: 'ملاحظات → أسئلة', icon: '❓', open: openSheet });
})();

/* دراستي — صوّر صفحة من الكتاب وتتحوّل نص في الدرس (OCR مجاني على الجهاز) */
(() => {
  if (window.__dsOcr || typeof window.dsSheet !== 'function') return;
  window.__dsOcr = true;
  const { esc, num } = window.dsHelpers;
  const CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0/dist/tesseract.min.js';

  const loadTesseract = () => new Promise((resolve, reject) => {
    if (window.Tesseract) { resolve(window.Tesseract); return; }
    const script = document.createElement('script');
    script.src = CDN;
    script.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('no-tesseract'));
    script.onerror = () => reject(new Error('cdn'));
    document.head.append(script);
  });

  const openSheet = () => {
    const { body } = window.dsSheet('صوّر صفحة وحوّلها نص');
    const subjects = data.subjects || [];
    body.innerHTML =
      '<p class="ds-note">صوّر صفحة من الكتاب، والتطبيق هيحوّلها نص عربي تقدر تلزقه في ملاحظات الدرس. التحويل بيشتغل على جهازك بمكتبة مجانية مفتوحة المصدر (محتاج إنترنت أول مرة بس).</p>' +
      '<label class="ds-label">المادة<select class="ds-select" id="dsOcrSubject">' + (subjects.length ? subjects.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>').join('') : '<option value="">مفيش مواد</option>') + '</select></label>' +
      '<label class="ds-label">الدرس<select class="ds-select" id="dsOcrLesson"></select></label>' +
      '<div class="ds-row"><label class="ds-btn" style="cursor:pointer">📷 اختار صورة<input type="file" id="dsOcrFile" accept="image/*" hidden></label><span class="ds-chip" id="dsOcrState">جاهز</span></div>' +
      '<div id="dsOcrOut"></div>';
    const subjectSelect = body.querySelector('#dsOcrSubject');
    const lessonSelect = body.querySelector('#dsOcrLesson');
    const state = body.querySelector('#dsOcrState');
    const out = body.querySelector('#dsOcrOut');
    const lessonsOf = id => ((subjects.find(s => s.id === id) || {}).lessons || []);
    const paintLessons = () => {
      const lessons = lessonsOf(subjectSelect.value);
      lessonSelect.innerHTML = lessons.length ? lessons.map(l => '<option value="' + esc(l.id) + '">' + esc(l.name) + '</option>').join('') : '<option value="">مفيش دروس</option>';
    };
    subjectSelect.addEventListener('change', paintLessons);
    paintLessons();

    body.querySelector('#dsOcrFile').addEventListener('change', async event => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      out.innerHTML = '<p class="ds-note">بقرا الصورة… أول مرة بياخد وقت أطول عشان ينزّل ملفات التحويل.</p>';
      state.textContent = 'شغال…';
      try {
        const Tesseract = await loadTesseract();
        const worker = await Tesseract.createWorker('ara', 1, {
          logger: message => {
            if (message && typeof message.progress === 'number') state.textContent = 'شغال ' + num(Math.round(message.progress * 100)) + '%';
          }
        });
        const result = await worker.recognize(file);
        await worker.terminate();
        const text = String((result && result.data && result.data.text) || '').trim();
        state.textContent = 'خلص';
        if (!text) { out.innerHTML = '<p class="ds-note">مقدرتش أطلع نص واضح. جرّب صورة أوضح وإضاءة أحسن.</p>'; return; }
        out.innerHTML = '<label class="ds-label">النص اللي طلع<textarea class="ds-textarea" id="dsOcrText" style="min-height:160px">' + esc(text) + '</textarea></label>' +
          '<div class="ds-row"><button class="ds-btn" type="button" id="dsOcrSave">ضيفه لملاحظات الدرس</button><button class="ds-btn ghost" type="button" id="dsOcrCopy">انسخ النص</button></div>';
        out.querySelector('#dsOcrCopy').addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(out.querySelector('#dsOcrText').value); state.textContent = 'اتنسخ ✅'; } catch { /* ignore */ }
        });
        out.querySelector('#dsOcrSave').addEventListener('click', () => {
          const lessonId = lessonSelect.value;
          const subject = subjects.find(s => s.id === subjectSelect.value);
          const lesson = subject && (subject.lessons || []).find(item => item.id === lessonId);
          if (!lesson) { alert('اختار درس الأول.'); return; }
          const text2 = out.querySelector('#dsOcrText').value.trim();
          lesson.notes = ((lesson.notes || '').trim() ? lesson.notes.trim() + '\n\n' : '') + text2;
          if (typeof window.save === 'function') window.save();
          state.textContent = 'اتحفظ في الدرس ✅';
        });
      } catch (error) {
        state.textContent = 'مش متاح';
        out.innerHTML = '<p class="ds-note">التحويل التلقائي مش متاح دلوقتي (محتاج إنترنت أول مرة). تقدر تحفظ الصورة نفسها مع الدرس من أداة «ملخصاتي»، أو تكتب النص بإيدك.</p>';
      }
    });
  };

  window.dsAddTool({ id: 'ocr-page', label: 'صوّر صفحة', icon: '📷', open: openSheet });
})();

/* دراستي — مواعيد التسليم بألوان، وإضافة المهمة لجوجل كالندر */
(() => {
  if (window.__dsDue || typeof window.dsSheet !== 'function') return;
  window.__dsDue = true;
  const { esc, num, ar } = window.dsHelpers;

  const dayKeyOf = value => { const d = new Date(value); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 10); };
  const daysLeft = task => {
    if (!task.due) return null;
    const due = new Date(task.due + 'T23:59:59');
    return Math.ceil((due - new Date()) / 864e5);
  };
  const tone = task => {
    const left = daysLeft(task);
    if (left == null) return { color: '#87918a', bg: '#f2efe8', label: 'من غير موعد' };
    if (left < 0) return { color: '#a33', bg: '#fbe9e7', label: 'فات موعده' };
    if (left <= 1) return { color: '#c0392b', bg: '#fbe9e7', label: left === 0 ? 'النهاردة' : 'بكرة' };
    if (left <= 3) return { color: '#b7791f', bg: '#fdf3e0', label: 'فاضل ' + num(left) + ' أيام' };
    return { color: '#2f6f5e', bg: '#eaf2ee', label: 'فاضل ' + num(left) + ' يوم' };
  };

  const style = document.createElement('style');
  style.textContent = `
  .ds-due-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;font:700 10px Cairo,Tahoma,sans-serif;margin-inline-start:6px}
  `;
  document.head.append(style);

  /* ١) ألوان مواعيد التسليم */
  const openDue = () => {
    const { body } = window.dsSheet('مواعيد التسليم بالألوان');
    const paint = () => {
      const tasks = (data.tasks || []).filter(task => !task.done);
      body.innerHTML = '<p class="ds-note">حدّد تاريخ التسليم لكل مهمة، واللون بيقولك إيه اللي قرب: أحمر (بكرة أو أقل)، أصفر (٣ أيام)، أخضر (لسه).</p>' +
        (tasks.length ? '<div class="ds-list">' + tasks.map(task => {
          const t = tone(task);
          return '<div class="ds-item"><strong>' + esc(task.name) + '<span class="ds-due-chip" style="color:' + t.color + ';background:' + t.bg + '">' + esc(t.label) + '</span></strong>' +
            '<div class="ds-row" style="margin:6px 0 0"><input class="ds-input" style="width:150px" type="date" data-due="' + esc(task.id) + '" value="' + esc(task.due || '') + '"></div></div>';
        }).join('') + '</div>' : '<p class="ds-note">مفيش مهام مفتوحة.</p>');
      body.querySelectorAll('[data-due]').forEach(input => input.addEventListener('change', () => {
        const task = (data.tasks || []).find(item => item.id === input.dataset.due);
        if (!task) return;
        task.due = input.value || '';
        if (typeof window.save === 'function') window.save(); else paint();
        paint();
      }));
    };
    paint();
  };

  /* ٢) إضافة المهمة لجوجل كالندر */
  const gcalLink = (task, date, time) => {
    const start = new Date(date + 'T' + (time || '09:00') + ':00');
    const end = new Date(start.getTime() + 60 * 60000);
    const fmt = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
    const subject = (data.subjects || []).find(item => item.id === task.subject);
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: task.name,
      dates: fmt(start) + '/' + fmt(end),
      details: 'من تطبيق دراستي' + (subject ? ' · ' + subject.name : '')
    });
    return 'https://calendar.google.com/calendar/render?' + params.toString();
  };

  const openGcal = () => {
    const { body } = window.dsSheet('ضيف المهمة لجوجل كالندر');
    const tasks = (data.tasks || []).filter(task => !task.done);
    if (!tasks.length) { body.innerHTML = '<p class="ds-note">مفيش مهام مفتوحة. ضيف مهمة الأول.</p>'; return; }
    const today = dayKeyOf(new Date());
    body.innerHTML = '<p class="ds-note">اختار المهمة والتاريخ، ودوس «افتح في جوجل كالندر» — هيفتح صفحة الحدث جاهزة وتدوس حفظ.</p>' +
      '<label class="ds-label">المهمة<select class="ds-select" id="dsGcalTask">' + tasks.map(task => '<option value="' + esc(task.id) + '">' + esc(task.name) + '</option>').join('') + '</select></label>' +
      '<label class="ds-label">اليوم<input class="ds-input" type="date" id="dsGcalDate" value="' + esc(tasks[0].due || today) + '"></label>' +
      '<label class="ds-label">الساعة<input class="ds-input" type="time" id="dsGcalTime" value="' + esc(tasks[0].time || '17:00') + '"></label>' +
      '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsGcalGo">افتح في جوجل كالندر</button></div>' +
      '<p class="ds-note">لو التطبيق على الموبايل، جوجل كالندر بيفتح في تاب جديد وبعدها دوس حفظ.</p>';
    const taskSelect = body.querySelector('#dsGcalTask');
    taskSelect.addEventListener('change', () => {
      const task = tasks.find(item => item.id === taskSelect.value);
      if (task && task.time) body.querySelector('#dsGcalTime').value = task.time;
      if (task && task.due) body.querySelector('#dsGcalDate').value = task.due;
    });
    body.querySelector('#dsGcalGo').addEventListener('click', () => {
      const task = tasks.find(item => item.id === taskSelect.value);
      if (!task) return;
      const date = body.querySelector('#dsGcalDate').value || today;
      const time = body.querySelector('#dsGcalTime').value || '09:00';
      task.due = date;
      task.time = time;
      if (typeof window.save === 'function') window.save();
      window.open(gcalLink(task, date, time), '_blank', 'noopener');
    });
  };

  /* لون صغير جنب كل مهمة في القائمة */
  const decorate = () => {
    document.querySelectorAll('#taskList .task-row').forEach(row => {
      if (row.querySelector('.ds-due-chip')) return;
      const nameEl = row.querySelector('.task-copy strong');
      if (!nameEl) return;
      const name = nameEl.textContent.trim();
      const task = (data.tasks || []).find(item => item.name === name && !item.done);
      if (!task || !task.due) return;
      const t = tone(task);
      const chip = document.createElement('span');
      chip.className = 'ds-due-chip';
      chip.style.color = t.color;
      chip.style.background = t.bg;
      chip.textContent = t.label;
      nameEl.after(chip);
    });
  };
  const base = window.render;
  if (typeof base === 'function') {
    window.render = function dsDueRender() { const out = base.apply(this, arguments); decorate(); return out; };
  }
  setTimeout(decorate, 1200);

  window.dsAddTool({ id: 'due-colors', label: 'مواعيد التسليم', icon: '🟢', open: openDue });
  window.dsAddTool({ id: 'gcal', label: 'جوجل كالندر', icon: '📅', open: openGcal });
})();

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

/* دراستي — ملخص صوتي للدرس، وتلخيص الدرس في ٥ نقاط */
(() => {
  if (window.__dsVoice || typeof window.dsSheet !== 'function') return;
  window.__dsVoice = true;
  const { esc, num } = window.dsHelpers;

  const lessonsFlat = () => {
    const out = [];
    (data.subjects || []).forEach(subject => (subject.lessons || []).forEach(lesson => out.push({ subject, lesson })));
    return out;
  };
  const sentences = text => String(text || '').split(/[\n\.\!\؟\?]+/).map(part => part.replace(/\s+/g, ' ').trim()).filter(part => part.length > 8);

  const summaryPoints = lesson => {
    const points = [];
    sentences(lesson.notes || '').forEach(sentence => { if (points.length < 5) points.push(sentence); });
    return points;
  };

  const speak = text => {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-EG';
    utterance.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const arabic = voices.find(voice => /ar/i.test(voice.lang));
    if (arabic) utterance.voice = arabic;
    window.speechSynthesis.speak(utterance);
    return true;
  };

  const pickLesson = (title, onPick) => {
    const { body } = window.dsSheet(title);
    const items = lessonsFlat();
    if (!items.length) { body.innerHTML = '<p class="ds-note">ضيف مادة ودروس الأول.</p>'; return; }
    body.innerHTML = '<div class="ds-list">' + items.map((item, index) =>
      '<div class="ds-item"><strong>' + esc(item.lesson.name) + '</strong><small>' + esc(item.subject.name) + (item.lesson.notes ? ' · فيه ملاحظات' : ' · من غير ملاحظات') + '</small>' +
      '<div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-pick="' + index + '">اختار</button></div></div>').join('') + '</div>';
    body.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click', () => {
      const item = items[Number(button.dataset.pick)];
      body.closest('dialog').close();
      setTimeout(() => onPick(item), 120);
    }));
  };

  const openAudio = () => {
    pickLesson('ملخص صوتي للدرس', ({ subject, lesson }) => {
      const points = summaryPoints(lesson);
      const text = points.length
        ? 'ملخص درس ' + lesson.name + ' في مادة ' + subject.name + '. ' + points.join('. ')
        : 'ملخص درس ' + lesson.name + ' في مادة ' + subject.name + '. لسه مفيش ملاحظات على الدرس ده، اكتب ملاحظاتك الأول وأنا أقراها لك.';
      const { body } = window.dsSheet('ملخص صوتي · ' + lesson.name);
      body.innerHTML = '<p class="ds-note">' + (points.length ? 'هقرا لك ملخص الدرس من ملاحظاتك — تقدر تسمعه وانت ماشي.' : 'الدرس مفيش عليه ملاحظات، فمفيش حاجة أقراها.') + '</p>' +
        '<div class="ds-exp-body">' + esc(text) + '</div>' +
        '<div class="ds-row"><button class="ds-btn" type="button" id="dsVoicePlay">▶ اسمع</button><button class="ds-btn ghost" type="button" id="dsVoiceStop">إيقاف</button></div>' +
        '<p class="ds-note">الصوت من جهازك (مجاني وشغال أوفلاين)، وممكن يختلف من موبايل لموبايل.</p>';
      body.querySelector('#dsVoicePlay').addEventListener('click', () => {
        if (!speak(text)) body.querySelector('#dsVoicePlay').textContent = 'جهازك مش بيدعم النطق';
      });
      body.querySelector('#dsVoiceStop').addEventListener('click', () => { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } });
      const dlg = body.closest('dialog');
      if (dlg) dlg.addEventListener('close', () => { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } });
    });
  };

  const openFive = () => {
    pickLesson('تلخيص الدرس في ٥ نقاط', ({ subject, lesson }) => {
      const points = summaryPoints(lesson);
      const { body } = window.dsSheet('٥ نقاط · ' + lesson.name);
      if (!points.length) {
        body.innerHTML = '<p class="ds-note">الدرس ده مفيش عليه ملاحظات لسه. اكتب ملاحظاتك من «المواد» → الدرس → الملاحظات، وأنا هلخصهم لك في ٥ نقاط.</p>';
        return;
      }
      body.innerHTML = '<p class="ds-note">' + esc(subject.name) + ' · أهم ' + num(points.length) + ' نقاط من ملاحظاتك:</p>' +
        '<div class="ds-list">' + points.map((point, index) => '<div class="ds-item"><strong>' + num(index + 1) + '. ' + esc(point) + '</strong></div>').join('') + '</div>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsFiveSpeak">▶ اسمعهم</button></div>';
      body.querySelector('#dsFiveSpeak').addEventListener('click', () => speak('خمس نقاط من درس ' + lesson.name + '. ' + points.join('. ')));
    });
  };

  window.dsAddTool({ id: 'audio-summary', label: 'ملخص صوتي', icon: '🔊', open: openAudio });
  window.dsAddTool({ id: 'five-points', label: 'تلخيص ٥ نقاط', icon: '5️⃣', open: openFive });
})();

/* دراستي — مذاكرة سريعة ٥ دقايق: ٥ أسئلة على الطاير */
(() => {
  if (window.__dsQuick5 || typeof window.dsSheet !== 'function') return;
  window.__dsQuick5 = true;
  const { esc, num, ar } = window.dsHelpers;

  const start = () => {
    const years = window.__dsBankYears;
    if (!years) { alert('بنك الأسئلة لسه ما اتحمّلش. حدّث الصفحة.'); return; }
    const pool = [].concat(years.y2.questions || [], years.y1.questions || []);
    const picked = [];
    const copy = pool.slice();
    while (picked.length < 5 && copy.length) picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    const answers = new Array(picked.length).fill(null);
    let index = 0, left = 300, done = false;
    const { dialog, body } = window.dsSheet('مذاكرة ٥ دقايق');
    const timer = setInterval(() => { left -= 1; const el = body.querySelector('#dsQ5Clock'); if (el) el.textContent = ar(String(Math.floor(Math.max(0, left) / 60)).padStart(2, '0') + ':' + String(Math.max(0, left) % 60).padStart(2, '0')); if (left <= 0 && !done) finish(); }, 1000);

    const finish = () => {
      if (done) return; done = true; clearInterval(timer);
      const right = picked.reduce((sum, question, i) => sum + (answers[i] === question.a ? 1 : 0), 0);
      picked.forEach((question, i) => {
        if (answers[i] === question.a) return;
        if (!Array.isArray(data.mistakes)) data.mistakes = [];
        data.mistakes.unshift({ id: 'mk-' + Date.now() + '-' + i, q: question.q, options: question.options.slice(), a: question.a, why: question.why || '', picked: answers[i], at: new Date().toISOString(), source: 'مذاكرة ٥ دقايق' });
      });
      if (typeof window.save === 'function') window.save();
      body.innerHTML = '<p class="ds-result-big">' + num(right) + ' / ٥</p><p class="ds-result-sub">' + (right >= 4 ? 'تمام! دماغك سخنة 👏' : right >= 3 ? 'كويس، كمّل كده.' : 'محتاج مراجعة سريعة، والأخطاء اتسجلت.') + '</p>' +
        '<div class="ds-list">' + picked.map((question, i) => '<div class="ds-item"><strong>' + (answers[i] === question.a ? '✅ ' : '❌ ') + esc(question.q) + '</strong><small>الصح: ' + esc(question.options[question.a]) + '</small></div>').join('') + '</div>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsQ5Again">٥ تانيين</button></div>';
      body.querySelector('#dsQ5Again').addEventListener('click', () => { dialog.close(); setTimeout(start, 120); });
    };

    const paint = () => {
      const question = picked[index];
      body.innerHTML = '<div class="ds-exam-top"><span class="ds-exam-clock" id="dsQ5Clock">٠٥:٠٠</span><span class="ds-chip">' + num(index + 1) + ' من ٥</span><button class="ds-btn ghost" type="button" id="dsQ5Finish">خلّص</button></div>' +
        '<p class="ds-q">' + esc(question.q) + '</p>' +
        question.options.map((option, i) => '<label class="ds-opt"><input type="radio" name="dsQ5" value="' + i + '"><span>' + esc(option) + '</span></label>').join('') +
        '<div class="ds-row" style="justify-content:space-between"><button class="ds-btn" type="button" id="dsQ5Next">' + (index === 4 ? 'خلّص' : 'التالي') + '</button></div>';
      body.querySelectorAll('input[name="dsQ5"]').forEach(input => input.addEventListener('change', () => { answers[index] = Number(input.value); }));
      body.querySelector('#dsQ5Next').addEventListener('click', () => { if (index === 4) finish(); else { index += 1; paint(); } });
      body.querySelector('#dsQ5Finish').addEventListener('click', finish);
    };
    paint();
  };

  window.dsAddTool({ id: 'quick-5', label: 'مذاكرة ٥ دقايق', icon: '⚡', open: start });
})();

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

/* دراستي — لعبة ذاكرة للمصطلحات */
(() => {
  if (window.__dsMemory || typeof window.dsSheet !== 'function') return;
  window.__dsMemory = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-mem-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
  .ds-mem-card{aspect-ratio:1/1;border-radius:14px;border:1px solid var(--line,#e9e2d6);background:var(--card-2,#faf7f1);display:flex;align-items:center;justify-content:center;padding:6px;font:700 10.5px/1.5 Cairo,Tahoma,sans-serif;text-align:center;cursor:pointer;color:var(--ink,#263a39);overflow:hidden}
  .ds-mem-card.hidden-face{background:var(--green,#2f6f5e);color:transparent;border-color:var(--green,#2f6f5e)}
  .ds-mem-card.hidden-face::after{content:'؟';color:#fff;font-size:18px}
  .ds-mem-card.matched{background:var(--green-soft,#eaf2ee);border-color:var(--green-line,#cfe0d8);color:var(--green,#2f6f5e);cursor:default}
  `;
  document.head.append(style);

  const play = subject => {
    const cards = [];
    (subject.flashcards || []).slice(0, 6).forEach(card => {
      cards.push({ pair: card.id, text: card.question });
      cards.push({ pair: card.id, text: card.answer });
    });
    if (cards.length < 4) { alert('محتاج بطاقات مراجعة على المادة دي الأول (٤ على الأقل).'); return; }
    for (let i = cards.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    let first = null, lock = false, matched = 0, moves = 0;
    const { body } = window.dsSheet('لعبة ذاكرة · ' + subject.name);
    const paint = () => {
      body.innerHTML = '<p class="ds-note">اقلّب كرتين: لو السؤال طلع مع جوابه خدهم. ' + num(matched / 2) + ' من ' + num(cards.length / 2) + ' أزواج · ' + num(moves) + ' محاولة</p>' +
        '<div class="ds-mem-grid">' + cards.map((card, index) => '<div class="ds-mem-card' + (card.done ? ' matched' : card.face ? '' : ' hidden-face') + '" data-card="' + index + '">' + esc(card.done || card.face ? card.text : '') + '</div>').join('') + '</div>' +
        (matched === cards.length ? '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsMemAgain">العبة تاني</button></div>' : '');
      body.querySelectorAll('[data-card]').forEach(element => element.addEventListener('click', () => {
        const index = Number(element.dataset.card);
        const card = cards[index];
        if (lock || card.done || card.face) return;
        card.face = true;
        paint();
        if (first == null) { first = index; return; }
        const firstCard = cards[first];
        moves += 1;
        if (firstCard.pair === card.pair) {
          firstCard.done = true; card.done = true; matched += 2; first = null; paint();
          return;
        }
        lock = true;
        setTimeout(() => {
          firstCard.face = false; card.face = false; first = null; lock = false; paint();
        }, 800);
      }));
      const again = body.querySelector('#dsMemAgain');
      if (again) again.addEventListener('click', () => { const dlg = body.closest('dialog'); if (dlg) dlg.close(); setTimeout(() => play(subject), 120); });
    };
    paint();
  };

  const openSheet = () => {
    const subjects = (data.subjects || []).filter(subject => (subject.flashcards || []).length >= 2);
    if (!subjects.length) {
      const { body } = window.dsSheet('لعبة ذاكرة');
      body.innerHTML = '<p class="ds-note">محتاج بطاقات مراجعة الأول. ضيف بطاقات من «المواد» → «بطاقات»، أو حوّل ملاحظاتك لأسئلة من الأداة اللي اسمها «ملاحظات → أسئلة».</p>';
      return;
    }
    const { body } = window.dsSheet('لعبة ذاكرة');
    body.innerHTML = '<p class="ds-note">اختار المادة:</p><div class="ds-list">' + subjects.map((subject, index) =>
      '<div class="ds-item"><strong>' + esc(subject.name) + '</strong><small>' + num((subject.flashcards || []).length) + ' بطاقة</small><div class="ds-row" style="margin:6px 0 0"><button class="ds-btn ghost" type="button" data-play="' + index + '">العب</button></div></div>').join('') + '</div>';
    body.querySelectorAll('[data-play]').forEach(button => button.addEventListener('click', () => {
      const subject = subjects[Number(button.dataset.play)];
      const dlg = body.closest('dialog'); if (dlg) dlg.close();
      setTimeout(() => play(subject), 120);
    }));
  };

  window.dsAddTool({ id: 'memory-game', label: 'لعبة ذاكرة', icon: '🧠', open: openSheet });
})();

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

