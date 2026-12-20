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

