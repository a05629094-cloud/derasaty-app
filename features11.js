/* دراستي — الموجة السابعة: مشاركة ملاحظة الدرس مع صاحبك برابط يفتح للقراءة فقط وبدون حساب */
(() => {
  if (window.__dsWave7) return;
  window.__dsWave7 = true;

  const $ = selector => document.querySelector(selector);
  const toast = message => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
  };
  const arDate = value => {
    const date = new Date(Number(value) || 0);
    if (!Number(value) || Number.isNaN(date.getTime())) return '';
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(date); }
    catch (error) { return ''; }
  };

  const NOTE_PARAM = 'note';
  const MAX_NOTE = 2000;
  const MAX_URL = 12000;
  const CANONICAL = 'https://a05629094-cloud.github.io/derasaty-app/';

  /* ---------------- ترميز الملاحظة جوه الرابط ---------------- */
  const encodePayload = text => {
    let binary = '';
    try {
      new TextEncoder().encode(text).forEach(byte => { binary += String.fromCharCode(byte); });
    } catch (error) {
      binary = unescape(encodeURIComponent(text));
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  const decodePayload = value => {
    const normalized = String(value).replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    try {
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return new TextDecoder().decode(bytes);
    } catch (error) {
      return decodeURIComponent(escape(binary));
    }
  };

  const baseUrl = () => {
    try {
      if (/^https?:$/.test(location.protocol)) return new URL('./', location.href).href;
    } catch (error) { /* العنوان مش مفهوم */ }
    return CANONICAL;
  };

  const appData = () => (typeof data !== 'undefined' && data ? data : null);

  /* الملاحظة بتتحط في الـ fragment (#) عشان محتواها ما يتبعتش للسيرفر مع طلب الصفحة. */
  const shareLink = (subject, lesson, note) => {
    const payload = {
      v: 1,
      s: String(subject.name || '').slice(0, 80),
      l: String(lesson.name || '').slice(0, 120),
      n: note.slice(0, MAX_NOTE),
      t: Date.now()
    };
    return baseUrl() + '#' + NOTE_PARAM + '=' + encodePayload(JSON.stringify(payload));
  };

  const rawShared = () => {
    try {
      const fromHash = new URLSearchParams(location.hash.replace(/^#/, '')).get(NOTE_PARAM) || '';
      if (fromHash) return fromHash;
      return new URLSearchParams(location.search).get(NOTE_PARAM) || '';
    } catch (error) { return ''; }
  };

  const readShared = () => {
    const raw = rawShared();
    if (!raw || raw.length > MAX_URL) return null;
    let payload;
    try { payload = JSON.parse(decodePayload(raw)); } catch (error) { return null; }
    if (!payload || payload.v !== 1 || typeof payload.n !== 'string' || !payload.n.trim()) return null;
    return {
      note: payload.n.slice(0, MAX_NOTE),
      lesson: String(payload.l || '').slice(0, 120),
      subject: String(payload.s || '').slice(0, 80),
      author: String(payload.a || '').slice(0, 60),
      date: Number(payload.t) || 0
    };
  };

  const copyText = async text => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) { /* نكمّل بالطريقة القديمة */ }
    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;inset-inline-start:-9999px;top:0';
      document.body.append(field);
      field.select();
      field.setSelectionRange(0, text.length);
      const done = document.execCommand('copy');
      field.remove();
      return done;
    } catch (error) { return false; }
  };

  /* ---------------- ستايل المشاركة ---------------- */
  const injectStyles = () => {
    if (document.getElementById('dsShareStyles')) return;
    const style = document.createElement('style');
    style.id = 'dsShareStyles';
    style.textContent = [
      '#lessonShareDialog,#sharedNoteDialog{width:min(520px,calc(100vw - 28px))}',
      '.lesson-share-button{width:100%;margin-top:9px;min-height:42px;font-size:12px}',
      '.share-note-copy{margin:0 0 13px;color:var(--muted);font-size:10.5px;line-height:1.8}',
      '.share-note-warning{margin-bottom:7px;color:var(--ink-2);font-weight:800;font-size:11px}',
      '.share-link-label{display:block;font-weight:700;font-size:11px;color:var(--ink-2);margin:6px 0 0}',
      '.share-link-label input{display:block;width:100%;margin-top:7px;border:1px solid var(--line);border-radius:12px;padding:10px;font-family:inherit;font-size:10.5px;background:var(--card-2);color:var(--ink);direction:ltr;text-align:left}',
      '.shared-note-meta{margin:3px 0 0;color:var(--muted);font-size:11px;line-height:1.7}',
      '.shared-note-from{margin:0 0 8px;color:var(--green-2);font-size:11px;font-weight:800}',
      '.shared-note-body{margin:0 0 14px;padding:13px 14px;border:1px solid var(--green-line);border-radius:14px;background:var(--green-soft);color:var(--ink);font-size:13.5px;line-height:1.9;white-space:pre-wrap;overflow-wrap:anywhere;max-height:min(46dvh,340px);overflow:auto}',
      '.shared-note-foot{margin:11px 0 0;color:var(--muted);font-size:10.5px;line-height:1.7;text-align:center}'
    ].join('');
    document.head.append(style);
  };

  /* ---------------- 1) زر المشاركة جوه نافذة ملاحظات الدرس ---------------- */
  const noteContext = dialog => {
    const store = appData();
    if (!store || !dialog) return null;
    const subjectId = typeof activeLessonSubjectId !== 'undefined' ? activeLessonSubjectId : null;
    const subject = (store.subjects || []).find(item => item.id === subjectId);
    const lesson = subject && (subject.lessons || []).find(item => item.id === dialog.dataset.lessonId);
    return subject && lesson ? { subject, lesson } : null;
  };

  const refreshRow = lessonId => {
    const store = appData();
    const subjectId = typeof activeLessonSubjectId !== 'undefined' ? activeLessonSubjectId : null;
    const subject = store && (store.subjects || []).find(item => item.id === subjectId);
    if (!subject) return;
    const index = (subject.lessons || []).findIndex(item => item.id === lessonId);
    if (index < 0) return;
    const rows = document.querySelectorAll('#lessonList .lesson-row');
    const button = rows[index] && rows[index].querySelector('.lesson-notes-button');
    if (!button) return;
    button.classList.add('has-notes');
    button.textContent = 'ملاحظات ✓';
  };

  const shareDialog = () => {
    let dialog = document.getElementById('lessonShareDialog');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'lessonShareDialog';
    dialog.className = 'lesson-share-dialog';
    dialog.innerHTML = '<div class="dialog-header"><div><p class="eyebrow">مشاركة الملاحظة</p><h2 id="lessonShareTitle"></h2></div>' +
      '<button class="close-button" type="button" data-share-close aria-label="إغلاق">×</button></div>' +
      '<p class="share-note-copy share-note-warning">أي حد معاه الرابط ده يقدر يقرا الملاحظة، فخد بالك قبل ما تبعته.</p>' +
      '<p class="share-note-copy">صاحبك بيفتحه على الموبايل من غير حساب، وبيشوف الملاحظة للقراءة بس. مفيش حاجة بتتشارك غير لما تدوس مشاركة.</p>' +
      '<label class="share-link-label">رابط الملاحظة<input id="lessonShareLink" type="text" readonly dir="ltr"></label>' +
      '<div class="dialog-actions"><button class="button button-primary" type="button" data-share-copy>انسخ الرابط</button>' +
      '<button class="button button-plain" type="button" data-share-whatsapp>واتساب</button></div>' +
      '<div class="dialog-actions"><button class="button button-plain" type="button" data-share-close>تمام</button></div>';
    document.body.append(dialog);
    dialog.addEventListener('click', async event => {
      if (event.target.closest('[data-share-close]')) { dialog.close(); return; }
      const link = document.getElementById('lessonShareLink');
      const url = link ? link.value : '';
      if (event.target.closest('[data-share-copy]')) {
        if (!url) return;
        toast(await copyText(url) ? 'تم نسخ رابط الملاحظة' : 'مقدرناش ننسخ، اختار الرابط وانسخه بإيدك');
        return;
      }
      if (event.target.closest('[data-share-whatsapp]')) {
        if (!url) return;
        const text = (dialog.dataset.shareText || '') + '\n' + url;
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      }
    });
    return dialog;
  };

  const openShare = async (subject, lesson, note) => {
    const url = shareLink(subject, lesson, note);
    const title = 'ملاحظة على درس «' + lesson.name + '»' + (subject.name ? ' — ' + subject.name : '');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ملاحظة من دراستي', text: title, url });
        toast('اتفتح اختيار التطبيقات للمشاركة');
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
    }
    const dialog = shareDialog();
    dialog.dataset.shareText = title;
    const link = document.getElementById('lessonShareLink');
    if (link) link.value = url;
    const heading = document.getElementById('lessonShareTitle');
    if (heading) heading.textContent = lesson.name;
    dialog.showModal();
  };

  const shareCurrentNote = async () => {
    const dialog = document.getElementById('lessonNotesDialog');
    const context = noteContext(dialog);
    const input = document.getElementById('lessonNotesInput');
    if (!context || !input) return;
    const note = input.value.trim().slice(0, MAX_NOTE);
    if (!note) { toast('اكتب الملاحظة الأول، بعدين شاركها'); input.focus(); return; }
    if (context.lesson.notes !== note) {
      context.lesson.notes = note;
      try { save(); } catch (error) { /* التحذير جاي من التطبيق */ }
      refreshRow(context.lesson.id);
    }
    dialog.close();
    await openShare(context.subject, context.lesson, note);
  };

  const decorateNotesDialog = () => {
    const dialog = document.getElementById('lessonNotesDialog');
    if (!dialog || dialog.querySelector('.lesson-share-button')) return;
    injectStyles();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button-plain lesson-share-button';
    button.textContent = 'شارك الملاحظة مع صاحبك';
    button.addEventListener('click', shareCurrentNote);
    const actions = dialog.querySelector('.dialog-actions');
    if (actions) actions.after(button);
    else dialog.append(button);
  };

  /* ---------------- 2) الملاحظة المشتركة للقارئ ---------------- */
  const sharedDialog = shared => {
    const dialog = document.createElement('dialog');
    dialog.id = 'sharedNoteDialog';
    dialog.className = 'shared-note-dialog';
    dialog.innerHTML = '<div class="dialog-header"><div><p class="eyebrow">ملاحظة مشتركة · دراستي</p>' +
      '<h2 id="sharedNoteTitle"></h2><p class="shared-note-meta" id="sharedNoteMeta"></p></div>' +
      '<form method="dialog"><button class="close-button" type="submit" aria-label="إغلاق">×</button></form></div>' +
      '<p class="shared-note-from" id="sharedNoteFrom"></p>' +
      '<div class="shared-note-body" id="sharedNoteBody"></div>' +
      '<div class="dialog-actions"><button class="button button-primary" type="button" data-shared-copy>انسخ الملاحظة</button>' +
      '<button class="button button-plain" type="button" data-shared-close>تمام</button></div>' +
      '<p class="shared-note-foot">الملاحظة دي وصلتلك للقراءة بس — مش بتتعدّل ولا بتتحفظ عندك.</p>';
    document.body.append(dialog);

    const title = dialog.querySelector('#sharedNoteTitle');
    const meta = dialog.querySelector('#sharedNoteMeta');
    const from = dialog.querySelector('#sharedNoteFrom');
    const body = dialog.querySelector('#sharedNoteBody');
    title.textContent = shared.lesson || 'ملاحظة على درس';
    meta.textContent = [shared.subject, arDate(shared.date)].filter(Boolean).join(' · ');
    body.textContent = shared.note;
    if (shared.author) from.textContent = 'من: ' + shared.author;
    else from.remove();

    dialog.addEventListener('click', async event => {
      if (event.target.closest('[data-shared-close]')) { dialog.close(); return; }
      if (event.target.closest('[data-shared-copy]')) {
        toast(await copyText(shared.note) ? 'تم نسخ الملاحظة' : 'مقدرناش ننسخ، اختار النص وانسخه بإيدك');
      }
    });
    return dialog;
  };

  const openShared = () => {
    const shared = readShared();
    if (!shared) {
      if (rawShared()) toast('رابط الملاحظة مش مظبوط، جرّب تفتحه تاني');
      return;
    }
    const welcome = document.getElementById('welcomeDialog');
    if (welcome && welcome.open) welcome.close();
    sharedDialog(shared).showModal();
  };

  /* ---------------- التشغيل ---------------- */
  const start = () => {
    injectStyles();
    decorateNotesDialog();
    openShared();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();

  const observer = new MutationObserver(() => {
    if (document.getElementById('lessonNotesDialog')) decorateNotesDialog();
  });
  observer.observe(document.body, { childList: true });
  setInterval(decorateNotesDialog, 2000);
})();
