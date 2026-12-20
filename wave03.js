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
