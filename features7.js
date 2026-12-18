/* دراستي — الموجة السادسة: ملاحظة صوتية على الدرس، وتنبيه للمادة اللي بقالها أسبوع ما اتفتحتش */
(() => {
  if (window.__dsWave6) return;
  window.__dsWave6 = true;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const arDigits = value => String(value == null ? '' : value).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const toast = message => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  };
  const VOICE_KEY = 'derasaty-voice-v1';
  const OPENED_KEY = 'derasaty-subject-opened-v1';
  const WEEK_MS = 7 * 86400000;
  const MAX_MS = 60000;
  const MAX_BYTES = 3 * 1024 * 1024;

  const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
  };
  const writeJson = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  };
  const voiceNotes = () => readJson(VOICE_KEY, {});
  const voiceSize = notes => Object.values(notes).reduce((sum, note) => sum + (note && note.data ? note.data.length : 0), 0);

  /* ============================================================
     1) ملاحظة صوتية على الدرس
     ============================================================ */
  let recorder = null;
  let recordingLessonId = null;
  let recordTimer = null;

  const stopRecording = () => {
    if (recorder && recorder.state === 'recording') recorder.stop();
    clearTimeout(recordTimer);
    recordTimer = null;
  };

  const attachVoice = (row, subject, lesson) => {
    if (!row || row.querySelector('.lesson-voice')) return;
    const notes = voiceNotes();
    const existing = notes[lesson.id];
    const wrap = document.createElement('span');
    wrap.className = 'lesson-voice';

    const mic = document.createElement('button');
    mic.type = 'button';
    mic.className = 'lesson-voice-btn';
    mic.setAttribute('aria-label', 'سجّل ملاحظة صوتية على الدرس');
    mic.title = 'سجّل ملاحظة صوتية';
    mic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';

    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'lesson-voice-play';
    play.hidden = !existing;
    play.setAttribute('aria-label', 'شغّل الملاحظة الصوتية');
    play.title = 'شغّل الملاحظة';
    play.textContent = '▶';

    const audio = document.createElement('audio');
    audio.preload = 'none';
    audio.className = 'lesson-voice-audio';

    const setExisting = note => {
      if (note) {
        audio.src = note.data;
        play.hidden = false;
        play.title = 'شغّل الملاحظة · ' + arDigits(Math.max(1, Math.round((note.ms || 0) / 1000))) + ' ثانية';
      } else {
        audio.removeAttribute('src');
        play.hidden = true;
      }
    };
    setExisting(existing);

    mic.addEventListener('click', async () => {
      if (recordingLessonId === lesson.id) { stopRecording(); return; }
      if (recordingLessonId) { toast('فيه تسجيل شغّال. اقفله الأول.'); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { toast('المتصفح ده مش بيسجّل صوت'); return; }
      const size = voiceSize(voiceNotes());
      if (size > MAX_BYTES) { toast('مساحة الملاحظات الصوتية امتلأت. امسح ملاحظة قديمة الأول.'); return; }
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        toast('محتاج تسمح للميكروفون من المتصفح');
        return;
      }
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recordingLessonId = lesson.id;
      mic.classList.add('recording');
      mic.title = 'اقفل التسجيل';
      const started = Date.now();
      recorder.addEventListener('dataavailable', event => { if (event.data && event.data.size) chunks.push(event.data); });
      recorder.addEventListener('stop', () => {
        stream.getTracks().forEach(track => track.stop());
        mic.classList.remove('recording');
        mic.title = 'سجّل ملاحظة صوتية';
        recordingLessonId = null;
        const ms = Date.now() - started;
        const blob = new Blob(chunks, { type: chunks[0] && chunks[0].type ? chunks[0].type : 'audio/webm' });
        if (!blob.size || ms < 700) { toast('التسجيل قصير جدًا'); return; }
        const reader = new FileReader();
        reader.onload = () => {
          const notes = voiceNotes();
          const next = Object.assign({}, notes, { [lesson.id]: { data: reader.result, ms, at: new Date().toISOString() } });
          if (!writeJson(VOICE_KEY, next)) { toast('مساحة الجهاز ما استوعبتش الملاحظة. جرّب تسجيل أقصر.'); return; }
          setExisting(next[lesson.id]);
          toast('اتحفظت الملاحظة الصوتية على الدرس');
        };
        reader.readAsDataURL(blob);
      });
      recorder.start();
      recordTimer = setTimeout(() => { stopRecording(); toast('التسجيل وقف عند دقيقة'); }, MAX_MS);
      toast('بسجّل… دوس الميكروفون تاني لما تخلص');
    });

    play.addEventListener('click', () => {
      if (audio.paused) { audio.play().catch(() => toast('مش قادر يشغّل التسجيل')); }
      else audio.pause();
    });
    audio.addEventListener('play', () => { play.textContent = '❙❙'; });
    audio.addEventListener('pause', () => { play.textContent = '▶'; });
    audio.addEventListener('ended', () => { play.textContent = '▶'; });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'lesson-voice-del';
    del.hidden = !existing;
    del.setAttribute('aria-label', 'امسح الملاحظة الصوتية');
    del.textContent = '×';
    del.addEventListener('click', () => {
      const notes = voiceNotes();
      delete notes[lesson.id];
      writeJson(VOICE_KEY, notes);
      setExisting(null);
      del.hidden = true;
      toast('اتمسحت الملاحظة');
    });
    if (existing) del.hidden = false;
    mic.addEventListener('click', () => { del.hidden = !voiceNotes()[lesson.id]; });

    wrap.append(mic, play, del, audio);
    const remove = row.querySelector('.lesson-remove');
    if (remove) remove.before(wrap); else row.append(wrap);
  };
  window.__dsVoiceAttach = attachVoice;

  const decorateLessonList = () => {
    const list = $('#lessonList');
    if (!list || typeof activeLessonSubjectId === 'undefined') return;
    const subject = (data.subjects || []).find(item => item.id === activeLessonSubjectId);
    if (!subject) return;
    $$('#lessonList .lesson-row').forEach((row, index) => {
      const lesson = (subject.lessons || [])[index];
      if (lesson) attachVoice(row, subject, lesson);
    });
  };

  /* ============================================================
     2) تنبيه للمادة اللي بقالها أسبوع ما اتفتحتش
     ============================================================ */
  const openedMap = () => readJson(OPENED_KEY, {});
  const markOpened = subjectId => {
    if (!subjectId) return;
    const map = openedMap();
    map[subjectId] = new Date().toISOString();
    writeJson(OPENED_KEY, map);
  };
  const staleSubjects = () => {
    const map = openedMap();
    const now = Date.now();
    return (data.subjects || []).map(subject => {
      const opened = map[subject.id] ? new Date(map[subject.id]).getTime() : 0;
      const days = opened ? Math.floor((now - opened) / 86400000) : null;
      const undone = (subject.lessons || []).filter(lesson => !lesson.done).length;
      const openTasks = (data.tasks || []).filter(task => !task.done && task.subject === subject.id).length;
      return { subject, days, undone, openTasks, stale: (days === null || days >= 7) && (undone > 0 || openTasks > 0) };
    }).filter(row => row.stale).sort((a, b) => (b.days === null ? 999 : b.days) - (a.days === null ? 999 : a.days));
  };

  const renderNudge = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return;
    let card = document.getElementById('nudgeCard');
    const stale = staleSubjects();
    if (!stale.length) { if (card) card.remove(); return; }
    if (!card) {
      card = document.createElement('section');
      card.id = 'nudgeCard';
      card.className = 'card ds-card nudge-card';
      const anchor = home.querySelector('.exams-card') || home.querySelector('#heroPanel');
      if (anchor) anchor.after(card); else home.prepend(card);
      card.addEventListener('click', event => {
        const button = event.target.closest('[data-nudge-open]');
        if (!button) return;
        if (typeof openLessonManager === 'function') openLessonManager(button.dataset.nudgeOpen);
        markOpened(button.dataset.nudgeOpen);
        renderNudge();
      });
    }
    card.innerHTML =
      '<div class="section-heading"><div><p class="eyebrow">متسيبها لوحدها</p><h2>مواد محتاجة نظرة</h2></div></div>' +
      '<ul class="nudge-list">' + stale.slice(0, 4).map(row => {
        const label = row.days === null ? 'ما اتفتحتش من وقت ما ضفتها' : 'بقالها ' + arDigits(row.days) + ' يوم ما اتفتحتش';
        const detail = [row.undone ? arDigits(row.undone) + ' درس لسه' : '', row.openTasks ? arDigits(row.openTasks) + ' مهمة مفتوحة' : ''].filter(Boolean).join(' · ');
        return '<li><div><strong>' + esc(row.subject.name) + '</strong><small>' + esc(label) + (detail ? ' · ' + esc(detail) : '') + '</small></div>' +
          '<button class="button button-plain" type="button" data-nudge-open="' + esc(row.subject.id) + '">افتحها</button></li>';
      }).join('') + '</ul>';
  };

  /* ============================================================
     3) الهدف الأسبوعي من الجدول نفسه
     ============================================================ */
  const renderWeekGoal = () => {
    const progress = document.querySelector('#progress');
    if (!progress) return;
    let card = progress.querySelector('.week-goal');
    if (!card) {
      card = document.createElement('div');
      card.className = 'card ds-card week-goal';
      progress.append(card);
    }
    const sessions = data.sessions || [];
    const perDay = sessions.reduce((sum, session) => sum + (Number(session.duration) || 0), 0);
    const weeklyTarget = perDay * 7;
    const weekAgo = Date.now() - 7 * 86400000;
    const done = (data.focusLog || []).filter(entry => entry && entry.finishedAt && new Date(entry.finishedAt).getTime() >= weekAgo)
      .reduce((sum, entry) => sum + (Number(entry.minutes) || 0), 0);
    if (!sessions.length) {
      card.innerHTML = '<div class="section-heading"><div><p class="eyebrow">هدفك من جدولك</p><h2>هدفك الأسبوعي</h2></div></div>' +
        '<p class="ds-note">ضيف جلسات في جدولك، ودراستي هتحسب هدفك الأسبوعي لوحدها من غير ما تكتبه.</p>';
      return;
    }
    const pct = Math.min(100, Math.round(done / Math.max(1, weeklyTarget) * 100));
    card.innerHTML = '<div class="section-heading"><div><p class="eyebrow">هدفك من جدولك</p><h2>هدفك الأسبوعي</h2></div><span class="soft-badge">' + arDigits(Math.round(weeklyTarget / 60)) + ' ساعة</span></div>' +
      '<p class="analysis-headline">جدولك فيه ' + arDigits(sessions.length) + ' جلسة في اليوم، يعني ' + arDigits(perDay) + ' دقيقة يوميًا و' + arDigits(weeklyTarget) + ' دقيقة في الأسبوع.</p>' +
      '<div class="week-goal-bars"><div class="week-goal-row"><span>خلّصت</span><span class="week-goal-track"><b style="width:' + pct + '%"></b></span><span>' + arDigits(done) + ' د</span></div></div>' +
      '<p class="ds-note">الهدف بيتحسب من جدولك تلقائيًا، والتقدم من جلسات التركيز في آخر ٧ أيام.</p>';
  };

  /* ============================================================
     التشغيل
     ============================================================ */
  let queued = false;
  const render = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      try { decorateLessonList(); renderNudge(); renderWeekGoal(); } catch { /* keep the app alive */ }
    });
  };

  const boot = () => {
    render();
    const list = $('#lessonList');
    if (list) new MutationObserver(render).observe(list, { childList: true });
    const subjectList = $('#subjectList');
    if (subjectList) {
      new MutationObserver(render).observe(subjectList, { childList: true });
      subjectList.addEventListener('click', event => {
        const card = event.target.closest('.subject-card');
        if (!card) return;
        if (event.target.closest('.subject-remove')) return;
        markOpened(card.dataset.subjectId);
        renderNudge();
      });
    }
    document.addEventListener('click', event => {
      if (event.target.closest('[data-view]')) setTimeout(render, 90);
      if (event.target.closest('#focusStart')) {
        const select = $('#focusSubject');
        if (select && select.value) { markOpened(select.value); renderNudge(); }
      }
    });
    setInterval(renderNudge, 60000);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
