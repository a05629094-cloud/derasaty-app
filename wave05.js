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
