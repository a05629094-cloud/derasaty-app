/* دراستي — نسخة احتياطية كاملة: البيانات + ملفات «ملخصاتي»، واسترجاعها على أي جهاز */
(() => {
  if (window.__dsBackup || typeof window.dsSheet !== 'function') return;
  window.__dsBackup = true;
  const { esc, num } = window.dsHelpers;
  const DB_NAME = 'derasaty-attach';
  const STORE = 'files';

  const openDb = () => new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('no-idb')); return; }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const allBlobs = async () => {
    try {
      const db = await openDb();
      const result = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const store = tx.objectStore(STORE);
        const keysRequest = store.getAllKeys();
        const valuesRequest = store.getAll();
        tx.oncomplete = () => resolve({ keys: keysRequest.result || [], values: valuesRequest.result || [] });
        tx.onerror = () => reject(tx.error);
      });
      db.close();
      return result;
    } catch { return { keys: [], values: [] }; }
  };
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
  const toBase64 = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const fromBase64 = (data, type) => {
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: type || 'application/octet-stream' });
  };

  const makeBackup = async () => {
    const payload = {
      app: 'derasaty',
      version: 2,
      exportedAt: new Date().toISOString(),
      data: JSON.parse(JSON.stringify(data)),
      attachments: []
    };
    const blobs = await allBlobs();
    for (let i = 0; i < blobs.keys.length; i += 1) {
      const blob = blobs.values[i];
      if (!blob) continue;
      payload.attachments.push({ id: blobs.keys[i], type: blob.type || '', name: blob.name || '', base64: await toBase64(blob) });
    }
    return payload;
  };

  const download = (payload, name) => {
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return blob.size;
  };

  const restore = async file => {
    const text = await file.text();
    let payload;
    try { payload = JSON.parse(text); } catch { alert('الملف مش نسخة احتياطية صالحة.'); return; }
    if (!payload || payload.app !== 'derasaty' || !payload.data) { alert('الملف مش نسخة احتياطية من دراستي.'); return; }
    if (!confirm('هيتم استبدال بياناتك الحالية بالنسخة اللي في الملف. متأكد؟')) return;
    try {
      localStorage.setItem('derasaty-data-v1', JSON.stringify(payload.data));
    } catch { alert('مقدرتش أحفظ البيانات (مساحة الجهاز مليانة).'); return; }
    let restoredFiles = 0;
    for (const item of payload.attachments || []) {
      if (!item || !item.id || !item.base64) continue;
      try { await putBlob(item.id, fromBase64(item.base64, item.type)); restoredFiles += 1; } catch { /* skip */ }
    }
    alert('تم ✅ البيانات رجعت' + (restoredFiles ? ' ومعاها ' + restoredFiles + ' ملف.' : '.') + ' هعمل تحديث للصفحة.');
    location.reload();
  };

  const openSheet = () => {
    const { body } = window.dsSheet('نسخة احتياطية');
    body.innerHTML =
      '<p class="ds-note">نزّل ملف فيه كل حاجة: المواد والدروس والمهام والدرجات والأخطاء وسجل المذاكرة، ومعاهم ملفات «ملخصاتي». تقدر ترجّعه على نفس الجهاز أو على جهاز تاني.</p>' +
      '<div class="ds-row" style="margin-top:10px"><button class="ds-btn" type="button" id="dsBackupMake">نزّل نسخة احتياطية</button></div>' +
      '<p class="ds-note" id="dsBackupInfo"></p>' +
      '<hr style="border:0;border-top:1px solid var(--line,#e9e2d6);margin:16px 0">' +
      '<p class="ds-label">استرجاع من ملف</p>' +
      '<div class="ds-row"><label class="ds-btn ghost" style="cursor:pointer">اختار ملف النسخة<input type="file" id="dsBackupFile" accept="application/json,.json" hidden></label></div>' +
      '<p class="ds-note">الاسترجاع بيستبدل البيانات الحالية، فخد نسخة من الحالية الأول لو محتاجها.</p>';
    const info = body.querySelector('#dsBackupInfo');
    body.querySelector('#dsBackupMake').addEventListener('click', async () => {
      info.textContent = 'بجهّز الملف…';
      try {
        const payload = await makeBackup();
        const name = 'derasaty-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        const size = download(payload, name);
        info.textContent = 'تم ✅ الملف اسمه ' + name + ' · حجمه ' + (size > 1048576 ? (size / 1048576).toFixed(1) + ' ميجا' : Math.round(size / 1024) + ' كيلو') + ' · فيه ' + num((payload.attachments || []).length) + ' ملف.';
      } catch (error) {
        info.textContent = 'مقدرتش أعمل النسخة. جرّب تاني.';
      }
    });
    body.querySelector('#dsBackupFile').addEventListener('change', event => {
      const file = event.target.files && event.target.files[0];
      if (file) restore(file);
    });
  };

  window.dsAddTool({ id: 'backup-full', label: 'نسخة احتياطية', icon: '💾', open: openSheet });
})();
