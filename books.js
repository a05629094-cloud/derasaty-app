/* كتبي — رف كتب مجسّم + قراءة وتحميل PDF، محفوظ في حساب المستخدم */
(() => {
  'use strict';

  const BUCKET = 'derasaty-books';
  const TABLE = 'derasaty_books';
  const MAX_BYTES = 25 * 1024 * 1024;
  const COVERS = ['navy', 'green', 'champagne', 'wine', 'teal', 'sand'];
  const COVER_NAMES = { navy: 'كحلي', green: 'أخضر', champagne: 'شمبانيا', wine: 'نبيتي', teal: 'تركواز', sand: 'رملي' };

  const bridge = () => window.derasatyCloud || {};
  const cloudClient = () => { const c = bridge().client; return c && c.from && c.storage ? c : null; };
  const currentUser = () => bridge().user || null;

  let page = null;
  let books = [];
  let loadedOnce = false;
  let loading = false;
  let loadError = '';
  let addFile = null;
  let addCover = null;
  let busy = false;
  let lastUserCheck = null;
  let isOwner = false;

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtSize = (n) => {
    const b = Number(n) || 0;
    if (!b) return '—';
    if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} ك.ب`;
    return `${(b / (1024 * 1024)).toFixed(1)} م.ب`;
  };
  const fmtDate = (iso) => {
    if (!iso) return '—';
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)); }
    catch { return ''; }
  };
  const newId = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : `b${Date.now()}${Math.random().toString(16).slice(2, 10)}`);
  const coverOf = (b) => (COVERS.includes(b && b.cover_color) ? b.cover_color : 'navy');
  const coverUrl = (b) => {
    if (!b || !b.cover_path) return '';
    const c = cloudClient();
    if (!c) return '';
    try { const { data } = c.storage.from(BUCKET).getPublicUrl(b.cover_path); return data && data.publicUrl ? data.publicUrl : ''; }
    catch { return ''; }
  };
  const safeName = (title) => `${String(title || 'كتاب').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 70) || 'كتاب'}.pdf`;

  /* ————— بناء الرف ————— */
  function bookFaces(book, opts = {}) {
    const art = coverUrl(book);
    const author = esc(book.author || '');
    const source = esc(book.source || '');
    const front = art
      ? `<span class="bk-face bk-front bk-front-art" style="background-image:url('${esc(art)}')"><span class="bk-cover-band"></span><span class="bk-cover-shade"></span></span>`
      : `<span class="bk-face bk-front"><span class="bk-cover"><span class="bk-cover-band"></span><span class="bk-cover-mark">دراستي</span><span class="bk-cover-title">${esc(book.title || 'كتاب')}</span><span class="bk-cover-by">${author ? `<span class="bk-cover-author">${author}</span>` : ''}${source ? `<span class="bk-cover-source">${source}</span>` : ''}</span></span></span>`;
    return `<span class="bk-face bk-back"></span>
      <span class="bk-face bk-spine"></span>
      <span class="bk-face bk-pages"></span>
      <span class="bk-face bk-top"></span>
      <span class="bk-face bk-bottom"></span>
      ${front}`;
  }

  function slotNode(book) {
    const slot = document.createElement('article');
    slot.className = 'bk-slot';
    slot.dataset.id = book.id;
    const depth = Math.max(16, Math.min(46, Math.round(16 + (Number(book.page_count) || 40) * 0.06)));
    slot.innerHTML = `<button class="bk-tap" type="button" aria-label="افتح ${esc(book.title || 'كتاب')}">
        <span class="bk-stage"><span class="bk-body" data-cover="${coverOf(book)}" style="--bd:${depth}px;--ry:-24deg;--rx:-5deg">${bookFaces(book)}</span></span>
      </button>
      <span class="bk-slot-title">${esc(book.title || 'كتاب')}</span>
      <span class="bk-slot-meta">${Number(book.page_count) ? `${Number(book.page_count)} صفحة` : fmtSize(book.byte_size)}</span>`;
    $('.bk-tap', slot).addEventListener('click', () => openSheet(book));
    return slot;
  }

  function renderShelf() {
    const shelf = $('#bkShelf');
    if (!shelf) return;
    shelf.replaceChildren();
    const count = $('#bkCount');
    if (count) count.textContent = books.length ? `${books.length} ${books.length === 1 ? 'كتاب' : 'كتب'}` : '';
    const addBtn = $('#bkAddBtn');
    if (addBtn) addBtn.hidden = !isOwner;

    if (loading) {
      const box = document.createElement('div');
      box.className = 'books-empty';
      box.innerHTML = '<strong>بنجيب الكتب…</strong>ثانية واحدة';
      shelf.append(box);
      return;
    }
    if (loadError) {
      const box = document.createElement('div');
      box.className = 'books-empty';
      box.innerHTML = `<strong>مش قادرين نجيب الكتب</strong>${esc(loadError)}`;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'جرّب تاني';
      retry.style.cssText = 'margin-top:10px;background:var(--green);color:var(--on-green);border:0;border-radius:12px;padding:9px 16px;font:800 11px Cairo,Tahoma,sans-serif;cursor:pointer';
      retry.addEventListener('click', () => { loadError = ''; loadedOnce = false; refresh(true); });
      box.append(document.createElement('br'), retry);
      shelf.append(box);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'books-grid';
    if (isOwner) {
      const add = document.createElement('button');
      add.className = 'bk-add-slot';
      add.type = 'button';
      add.innerHTML = '<span>＋</span>أضف كتاب';
      add.addEventListener('click', openAdd);
      grid.append(add);
    }
    books.forEach((b) => grid.append(slotNode(b)));
    if (books.length) shelf.append(grid);

    if (!books.length) {
      const note = document.createElement('div');
      note.className = 'books-empty';
      note.innerHTML = isOwner
        ? '<strong>الرف فاضي لسه</strong>ضيف أول كتاب من موبايلك — PDF أو صورة — وهيتحوّل لكتاب مجسّم على الرف، وكل اللي بيفتح دراستي هيشوفه.'
        : '<strong>المكتبة لسه فاضية</strong>صاحب دراستي لسه مضافش كتب. ارجع تاني بعدين.';
      shelf.append(note);
    } else if (!isOwner) {
      const note = document.createElement('div');
      note.className = 'books-note';
      note.textContent = 'المكتبة دي بيضيف فيها صاحب دراستي. أي حد يقدر يقرا الكتب وينزّلها PDF.';
      shelf.append(note);
    }
  }

  /* ————— تحميل القائمة ————— */
  async function checkOwner() {
    const c = cloudClient();
    const u = currentUser();
    if (!c || !u) { isOwner = false; return; }
    try {
      const { data, error } = await c.rpc('derasaty_is_owner');
      isOwner = !error && data === true;
    } catch { isOwner = false; }
  }

  async function refresh(force) {
    if (!page) return;
    const c = cloudClient();
    if (!c) { loading = false; loadError = 'المزامنة لسه بتجهز. جرّب تحديث الصفحة.'; renderShelf(); return; }
    if (!force && loadedOnce) { renderShelf(); return; }
    loading = true; loadError = ''; renderShelf();
    try {
      await checkOwner();
      const { data, error } = await c.from(TABLE)
        .select('id,title,author,source,cover_color,cover_path,file_path,byte_size,page_count,created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      books = Array.isArray(data) ? data : [];
      loadedOnce = true;
    } catch (err) {
      loadError = (err && err.message) ? `التفاصيل: ${err.message}` : 'جرّب تحديث الصفحة أو اتأكد من النت.';
      loadedOnce = false;
    } finally {
      loading = false;
      renderShelf();
    }
  }

  /* ————— إضافة كتاب ————— */
  function openAdd() {
    if (!isOwner) {
      if (!currentUser()) {
        const b = document.getElementById('accountButton');
        if (b) b.click();
      } else {
        toast('الإضافة لصاحب دراستي بس.');
      }
      return;
    }
    const dlg = $('#bkAddDialog');
    if (!dlg) return;
    $('#bkAddForm').reset();
    addFile = null;
    addCover = null;
    const prev = $('#bkCoverPreview');
    if (prev) { prev.hidden = true; prev.replaceChildren(); }
    const coverName = $('#bkCoverName');
    if (coverName) coverName.textContent = 'اختار صورة للغلاف';
    const coverMeta = $('#bkCoverMeta');
    if (coverMeta) coverMeta.textContent = 'لو مختارتهاش، هيستخدم لون الغلاف';
    $('#bkFileName').textContent = 'اختار ملف PDF أو صورة';
    $('#bkFileMeta').textContent = 'لحد ٢٥ ميجا';
    setAddStatus('');
    $('#bkProgress').hidden = true;
    $('#bkAddSubmit').disabled = false;
    $('#bkAddSubmit').textContent = 'أضف للرف';
    if (!dlg.open) dlg.showModal();
  }

  function setAddStatus(msg, isError) {
    const s = $('#bkAddStatus');
    if (!s) return;
    s.textContent = msg || '';
    s.classList.toggle('error', Boolean(isError));
  }

  function pickCover() {
    const checked = $('#bkAddForm input[name="cover"]:checked');
    return checked ? checked.value : 'navy';
  }

  function countPdfPages(buffer) {
    try {
      const slice = buffer.slice(0, Math.min(buffer.byteLength, 4 * 1024 * 1024));
      const text = new TextDecoder('latin1').decode(slice);
      const m = text.match(/\/Type\s*\/Page[^s]/g);
      return m ? m.length : 0;
    } catch { return 0; }
  }

  function buildImagePdf(jpeg, w, h) {
    const pw = 595.28;
    const ph = Math.max(120, Math.round((pw * h) / w));
    const enc = new TextEncoder();
    const parts = [];
    let len = 0;
    const push = (t) => { const b = typeof t === 'string' ? enc.encode(t) : t; parts.push(b); len += b.length; };
    const offs = [];
    const obj = (n, s) => { offs[n] = len; push(s); };
    push('%PDF-1.4\n');
    obj(1, '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    obj(2, '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    obj(3, `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`);
    const content = `q ${pw.toFixed(2)} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(4, `4 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
    offs[5] = len;
    push(`5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    push(jpeg);
    push('\nendstream\nendobj\n');
    const xref = len;
    let table = 'xref\n0 6\n0000000000 65535 f \n';
    for (let i = 1; i <= 5; i += 1) table += `${String(offs[i]).padStart(10, '0')} 00000 n \n`;
    push(table);
    push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  async function imageToPdf(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    if (bitmap.close) bitmap.close();
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    const bin = atob(dataUrl.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return { blob: buildImagePdf(bytes, w, h), pages: 1 };
  }

  async function imageToCover(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, w, h);
    if (bitmap.close) bitmap.close();
    return await new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.86));
  }

  async function submitAdd(event) {
    event.preventDefault();
    if (busy) return;
    const u = currentUser();
    const c = cloudClient();
    if (!u || !c) { setAddStatus('سجّل الدخول الأول عشان الكتاب يتحفظ في حسابك.', true); return; }
    const title = ($('#bkTitle').value || '').trim();
    const author = ($('#bkAuthor').value || '').trim();
  const source = ($('#bkSource').value || '').trim();
    if (!title) { setAddStatus('اكتب اسم الكتاب الأول.', true); $('#bkTitle').focus(); return; }
    if (!addFile) { setAddStatus('اختار ملف الكتاب.', true); return; }
    if (addFile.size > MAX_BYTES) { setAddStatus('الملف أكبر من ٢٥ ميجا. صغّره وجرّب تاني.', true); return; }

    busy = true;
    const submit = $('#bkAddSubmit');
    submit.disabled = true;
    submit.textContent = 'جارٍ الرفع…';
    $('#bkProgress').hidden = false;
    setAddStatus('بنجهّز الكتاب…');
    const id = newId();
    const path = `library/${id}.pdf`;
    let uploaded = false;
    try {
      let blob = addFile;
      let pages = 0;
      if (addFile.type === 'application/pdf' || /\.pdf$/i.test(addFile.name)) {
        const buf = await addFile.arrayBuffer();
        pages = countPdfPages(buf);
        blob = new Blob([buf], { type: 'application/pdf' });
      } else {
        setAddStatus('بنحوّل الصورة لكتاب PDF…');
        const made = await imageToPdf(addFile);
        blob = made.blob;
        pages = made.pages;
      }
      let coverBlob = null;
      if (addCover) {
        setAddStatus('بنجهّز صورة الغلاف…');
        coverBlob = await imageToCover(addCover);
      }
      setAddStatus('جارٍ رفع الكتاب على حسابك…');
      const up = await c.storage.from(BUCKET).upload(path, blob, { contentType: 'application/pdf', upsert: false, cacheControl: '3600' });
      if (up.error) throw up.error;
      uploaded = true;
      let coverPath = null;
      if (coverBlob) {
        coverPath = `covers/${id}.jpg`;
        const upCover = await c.storage.from(BUCKET).upload(coverPath, coverBlob, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' });
        if (upCover.error) throw upCover.error;
      }
      setAddStatus('بنحفظ بيانات الكتاب…');
      const ins = await c.from(TABLE).insert({
        id,
        user_id: u.id,
        title: title.slice(0, 120),
        author: author.slice(0, 120) || null,
        source: source.slice(0, 120) || null,
        cover_color: pickCover(),
        cover_path: coverPath,
        file_path: path,
        file_name: safeName(title),
        mime_type: 'application/pdf',
        byte_size: blob.size,
        page_count: pages || null
      });
      if (ins.error) throw ins.error;
      $('#bkAddDialog').close();
      toast('اتضاف الكتاب على الرف.');
      loadedOnce = false;
      await refresh(true);
    } catch (err) {
      const msg = err && (err.message || err.error_description) ? (err.message || err.error_description) : 'حصلت مشكلة والكتاب ماضافش.';
      setAddStatus(`ماضافش: ${msg}`, true);
      if (uploaded) { try { await c.storage.from(BUCKET).remove([path]); } catch {} }
      try { await c.storage.from(BUCKET).remove([`covers/${id}.jpg`]); } catch {}
    } finally {
      busy = false;
      submit.disabled = false;
      submit.textContent = 'أضف للرف';
      $('#bkProgress').hidden = true;
    }
  }

  /* ————— نافذة الكتاب ————— */
  let spin = { ry: -24, rx: -6, vx: 0, vy: 0, raf: 0, dragging: false };

  function applySpin() {
    const body = $('#bkSpin');
    if (!body) return;
    body.style.setProperty('--ry', `${spin.ry.toFixed(2)}deg`);
    body.style.setProperty('--rx', `${spin.rx.toFixed(2)}deg`);
  }

  function stopSpin() { if (spin.raf) cancelAnimationFrame(spin.raf); spin.raf = 0; }

  function inertia() {
    stopSpin();
    const step = () => {
      spin.ry += spin.vx;
      spin.rx = Math.max(-75, Math.min(75, spin.rx + spin.vy));
      spin.vx *= 0.94;
      spin.vy *= 0.94;
      applySpin();
      if (Math.abs(spin.vx) > 0.05 || Math.abs(spin.vy) > 0.05) spin.raf = requestAnimationFrame(step);
      else spin.raf = 0;
    };
    spin.raf = requestAnimationFrame(step);
  }

  function bindSpin() {
    const viewer = $('#bkViewer');
    if (!viewer || viewer.dataset.bound === '1') return;
    viewer.dataset.bound = '1';
    let lastX = 0, lastY = 0, lastT = 0;
    viewer.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      stopSpin();
      spin.dragging = true;
      viewer.classList.add('dragging');
      viewer.setPointerCapture(e.pointerId);
      lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
      spin.vx = 0; spin.vy = 0;
    });
    viewer.addEventListener('pointermove', (e) => {
      if (!spin.dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      const now = performance.now();
      const dt = Math.max(8, now - lastT);
      lastT = now;
      spin.ry += dx * 0.55;
      spin.rx = Math.max(-75, Math.min(75, spin.rx - dy * 0.4));
      spin.vx = (dx * 0.55) / dt * 16;
      spin.vy = (-dy * 0.4) / dt * 16;
      applySpin();
    });
    const end = () => {
      if (!spin.dragging) return;
      spin.dragging = false;
      viewer.classList.remove('dragging');
      inertia();
    };
    viewer.addEventListener('pointerup', end);
    viewer.addEventListener('pointercancel', end);
    viewer.addEventListener('pointerleave', end);
    viewer.addEventListener('keydown', (e) => {
      const map = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] };
      if (!map[e.key]) return;
      e.preventDefault();
      stopSpin();
      spin.ry += map[e.key][0];
      spin.rx = Math.max(-75, Math.min(75, spin.rx + map[e.key][1]));
      applySpin();
    });
    viewer.addEventListener('dblclick', () => {
      stopSpin();
      spin.ry = -24; spin.rx = -6; spin.vx = 0; spin.vy = 0;
      applySpin();
    });
  }

  function openSheet(book) {
    const dlg = $('#bkSheet');
    if (!dlg) return;
    $('#bkSheetTitle').textContent = book.title || 'كتاب';
    $('#bkSheetKicker').textContent = 'من مكتبة دراستي';
    const body = $('#bkSpin');
    body.dataset.cover = coverOf(book);
    body.innerHTML = bookFaces(book);
    spin = { ry: -24, rx: -6, vx: 0, vy: 0, raf: 0, dragging: false };
    applySpin();
    $('#bkMetaAuthor').textContent = book.author || '—';
    $('#bkMetaSource').textContent = book.source || '—';
    $('#bkMetaPages').textContent = Number(book.page_count) ? `${Number(book.page_count)} صفحة` : '—';
    $('#bkMetaSize').textContent = fmtSize(book.byte_size);
    $('#bkMetaDate').textContent = fmtDate(book.created_at);
    $('#bkMetaFormat').textContent = 'PDF';
    $('#bkSheetStatus').textContent = '';
    const delBtn = $('#bkDelete');
    if (delBtn) delBtn.hidden = !isOwner;
    const actions = $('.bk-actions');
    if (actions) actions.classList.toggle('no-delete', !isOwner);
    dlg.dataset.id = book.id;
    bindSpin();
    if (!dlg.open) dlg.showModal();
  }

  function publicUrl(book, download) {
    const c = cloudClient();
    if (!c) throw new Error('مفيش اتصال بالسحابة');
    const { data } = c.storage.from(BUCKET).getPublicUrl(book.file_path);
    if (!data || !data.publicUrl) throw new Error('مفيش رابط للملف');
    return download ? `${data.publicUrl}?download=${encodeURIComponent(safeName(book.title))}` : data.publicUrl;
  }

  /* ————— قارئ الكتاب جوه التطبيق ————— */
  const PDFJS_SRC = 'pdf.min.js?v=3.11.174';
  const PDFJS_WORKER = 'pdf.worker.min.js?v=3.11.174';
  let pdfjsPromise = null;
  let readerTask = null;
  let readerDoc = null;
  let readerObserver = null;
  let readerBook = null;
  let readerPage = 0;
  let readerToken = 0;
  const arNum = (n) => new Intl.NumberFormat('ar-EG').format(Number(n) || 0);

  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = PDFJS_SRC;
      script.async = true;
      script.onload = () => {
        if (!window.pdfjsLib) { reject(new Error('pdfjs')); return; }
        try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; } catch { /* بيكمّل من غير worker */ }
        resolve(window.pdfjsLib);
      };
      script.onerror = () => { pdfjsPromise = null; reject(new Error('pdfjs')); };
      document.head.append(script);
    });
    return pdfjsPromise;
  }

  function readerStyles() {
    if (document.getElementById('bkReaderStyles')) return;
    const style = document.createElement('style');
    style.id = 'bkReaderStyles';
    style.textContent = `
      .bk-reader{position:fixed;inset:0;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;border-radius:0;background:var(--paper,#f6f1e7);color:var(--ink);overflow:hidden;box-shadow:none}
      .bk-reader[open]{display:flex;flex-direction:column}
      .bk-reader::backdrop{background:#0b1a15cc;backdrop-filter:blur(3px)}
      .bk-reader-bar{display:flex;align-items:center;gap:9px;padding:9px 11px;background:var(--card);border-bottom:1px solid var(--line);flex:0 0 auto;z-index:2}
      .bk-reader-close{width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--card-2);color:var(--ink-2);font-size:19px;line-height:1;cursor:pointer;flex:0 0 auto}
      .bk-reader-copy{flex:1;min-width:0;display:grid;gap:1px}
      .bk-reader-copy strong{font-size:12.5px;font-weight:800;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .bk-reader-copy small{font-size:10.5px;color:var(--muted)}
      .bk-reader-download{flex:0 0 auto;min-height:36px;padding:7px 12px;border-radius:12px;border:1px solid var(--green-line);background:var(--green);color:var(--on-green);font:800 11px Cairo,Tahoma,sans-serif;cursor:pointer}
      .bk-reader-stage{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px;background:var(--paper,#f6f1e7)}
      .bk-reader-pages{display:grid;gap:12px;max-width:820px;margin:0 auto}
      .bk-page{position:relative;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px #1f302a1f;display:grid;place-items:center}
      .bk-page canvas{display:block;width:100%;height:auto}
      .bk-page-spin{width:26px;height:26px;border-radius:50%;border:2px solid #d7e2db;border-top-color:#244f43;animation:bk-spin .8s linear infinite}
      @keyframes bk-spin{to{transform:rotate(360deg)}}
      .bk-reader-status{margin:22px auto;max-width:420px;text-align:center;font-size:12px;line-height:1.9;color:var(--ink-2)}
      .bk-reader-status a{color:var(--green);font-weight:800}
      .bk-reader-status[hidden]{display:none}
    `;
    document.head.append(style);
  }

  function readerDialog() {
    readerStyles();
    let dlg = document.getElementById('bkReader');
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'bkReader';
    dlg.className = 'bk-reader';
    dlg.setAttribute('aria-labelledby', 'bkReaderTitle');
    dlg.innerHTML = `<div class="bk-reader-bar">
        <form method="dialog"><button class="bk-reader-close" type="submit" aria-label="اقفل الكتاب">×</button></form>
        <div class="bk-reader-copy"><strong id="bkReaderTitle">كتاب</strong><small id="bkReaderPage"></small></div>
        <button class="bk-reader-download" type="button" id="bkReaderDownload">حمّل PDF</button>
      </div>
      <div class="bk-reader-stage" id="bkReaderStage">
        <p class="bk-reader-status" id="bkReaderStatus">بنجهّز الكتاب…</p>
        <div class="bk-reader-pages" id="bkReaderPages"></div>
      </div>`;
    document.body.append(dlg);
    dlg.addEventListener('close', stopReader);
    $('#bkReaderDownload', dlg).addEventListener('click', () => { if (readerBook) downloadBook(readerBook); });
    $('#bkReaderStage', dlg).addEventListener('scroll', syncReaderPage, { passive: true });
    return dlg;
  }

  function stopReader() {
    readerToken += 1;
    if (readerObserver) { try { readerObserver.disconnect(); } catch { /* خلاص */ } readerObserver = null; }
    if (readerDoc) { try { readerDoc.destroy(); } catch { /* خلاص */ } readerDoc = null; }
    if (readerTask) { try { readerTask.destroy(); } catch { /* خلاص */ } readerTask = null; }
    const pages = document.getElementById('bkReaderPages');
    if (pages) pages.replaceChildren();
  }

  function setReaderPage(n) {
    readerPage = n;
    const label = document.getElementById('bkReaderPage');
    if (!label) return;
    label.textContent = readerDoc ? `صفحة ${arNum(n)} من ${arNum(readerDoc.numPages)}` : '';
  }

  function syncReaderPage() {
    const stage = document.getElementById('bkReaderStage');
    const pages = document.getElementById('bkReaderPages');
    if (!stage || !pages || !readerDoc) return;
    const top = stage.getBoundingClientRect().top + 70;
    let current = 1;
    for (const holder of pages.children) {
      if (holder.getBoundingClientRect().top <= top) current = Number(holder.dataset.page) || current;
      else break;
    }
    if (current !== readerPage) setReaderPage(current);
  }

  function drawReaderPage(holder) {
    if (!readerDoc || holder.dataset.state === 'busy' || holder.dataset.state === 'done') return;
    const doc = readerDoc;
    const token = readerToken;
    const n = Number(holder.dataset.page) || 1;
    holder.dataset.state = 'busy';
    const spinner = document.createElement('span');
    spinner.className = 'bk-page-spin';
    holder.append(spinner);
    doc.getPage(n).then((page) => {
      if (readerDoc !== doc || token !== readerToken) return null;
      const stage = document.getElementById('bkReaderStage');
      const width = Math.max(240, Math.min(820, Math.floor((stage ? stage.clientWidth : 380) - 24)));
      const scale = width / page.getViewport({ scale: 1 }).width;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = '100%';
      canvas.style.height = 'auto';
      const ctx = canvas.getContext('2d', { alpha: false });
      return page.render({ canvasContext: ctx, viewport, transform: dpr === 1 ? null : [dpr, 0, 0, dpr, 0, 0] }).promise.then(() => {
        if (readerDoc !== doc || token !== readerToken) return;
        const old = holder.querySelector('canvas');
        if (old) old.remove();
        const spinning = holder.querySelector('.bk-page-spin');
        if (spinning) spinning.remove();
        holder.append(canvas);
        holder.dataset.state = 'done';
      });
    }).catch(() => {
      holder.dataset.state = '';
      const spinning = holder.querySelector('.bk-page-spin');
      if (spinning) spinning.remove();
    });
  }

  function releaseReaderPage(holder) {
    if (holder.dataset.state !== 'done') return;
    const canvas = holder.querySelector('canvas');
    if (canvas) canvas.remove();
    holder.dataset.state = '';
  }

  function watchReaderPages() {
    const stage = document.getElementById('bkReaderStage');
    const pages = document.getElementById('bkReaderPages');
    if (!stage || !pages) return;
    if (readerObserver) { try { readerObserver.disconnect(); } catch { /* خلاص */ } }
    readerObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) drawReaderPage(entry.target);
        else if (entry.boundingClientRect.height) {
          const gap = Math.abs(entry.boundingClientRect.top - entry.rootBounds.top);
          if (gap > entry.rootBounds.height * 3) releaseReaderPage(entry.target);
        }
      });
    }, { root: stage, rootMargin: '700px 0px', threshold: 0.01 });
    [...pages.children].forEach((holder) => readerObserver.observe(holder));
  }

  async function openReader(book) {
    const dlg = readerDialog();
    const stage = document.getElementById('bkReaderStage');
    const pages = document.getElementById('bkReaderPages');
    const status = document.getElementById('bkReaderStatus');
    const title = document.getElementById('bkReaderTitle');
    const pageLabel = document.getElementById('bkReaderPage');
    readerBook = book;
    stopReader();
    if (title) title.textContent = book.title || 'كتاب';
    if (pageLabel) pageLabel.textContent = '';
    if (pages) pages.replaceChildren();
    if (status) { status.hidden = false; status.textContent = 'بنجهّز الكتاب…'; }
    if (stage) stage.scrollTop = 0;
    if (!dlg.open) dlg.showModal();
    const token = readerToken;

    let url = '';
    try { url = publicUrl(book, false); } catch (err) {
      if (status) status.textContent = `مش قادرين نفتح الكتاب: ${err.message || err}`;
      return;
    }
    try {
      const pdfjs = await loadPdfJs();
      if (token !== readerToken || !dlg.open) return;
      const task = pdfjs.getDocument({ url, isEvalSupported: false });
      readerTask = task;
      const doc = await task.promise;
      if (token !== readerToken || !dlg.open) { try { doc.destroy(); } catch { /* خلاص */ } return; }
      readerDoc = doc;
      const first = await doc.getPage(1);
      const box = first.getViewport({ scale: 1 });
      const ratio = box.height / box.width;
      if (pages) {
        const frag = document.createDocumentFragment();
        for (let i = 1; i <= doc.numPages; i += 1) {
          const holder = document.createElement('div');
          holder.className = 'bk-page';
          holder.dataset.page = String(i);
          holder.style.aspectRatio = `1 / ${ratio.toFixed(4)}`;
          frag.append(holder);
        }
        pages.append(frag);
      }
      if (status) status.hidden = true;
      setReaderPage(1);
      watchReaderPages();
    } catch (err) {
      if (status) {
        status.hidden = false;
        status.textContent = 'مش قادرين نعرض الكتاب جوه التطبيق. تقدر تنزّله وتقراه من بره.';
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = ' افتح الملف في تاب جديد';
        status.append(link);
      }
    }
  }

  async function readBook(book) {
    const status = $('#bkSheetStatus');
    if (status) status.textContent = '';
    try {
      await openReader(book);
    } catch (err) {
      if (status) status.textContent = `مش قادرين نفتح الكتاب: ${err.message || err}`;
    }
  }

  async function downloadBook(book) {
    const status = $('#bkSheetStatus');
    status.textContent = 'بنجهّز التحميل…';
    try {
      const url = publicUrl(book, true);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeName(book.title);
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.append(a);
      a.click();
      a.remove();
      status.textContent = '';
      toast('بدأ تحميل الكتاب بصيغة PDF.');
    } catch (err) {
      status.textContent = `مش قادرين ننزّل الكتاب: ${err.message || err}`;
    }
  }

  async function deleteBook(book) {
    const dlg = $('#bkSheet');
    const status = $('#bkSheetStatus');
    if (!isOwner) { status.textContent = 'المسح لصاحب دراستي بس.'; return; }
    if (!window.confirm(`تمسح «${book.title}» من مكتبتك؟ الملف هيتشال من حسابك.`)) return;
    status.textContent = 'بنمسح…';
    const c = cloudClient();
    try {
      const del = await c.from(TABLE).delete().eq('id', book.id);
      if (del.error) throw del.error;
      try { await c.storage.from(BUCKET).remove([book.file_path]); } catch {}
      if (book.cover_path) { try { await c.storage.from(BUCKET).remove([book.cover_path]); } catch {} }
      if (dlg.open) dlg.close();
      toast('اتمسح من الرف.');
      loadedOnce = false;
      await refresh(true);
    } catch (err) {
      status.textContent = `مش قادرين نمسح: ${err.message || err}`;
    }
  }

  /* ————— تنقّل ————— */
  function setActiveNav(key) {
    document.querySelectorAll('.nav-link[data-view]').forEach((link) => {
      const on = link.dataset.view === key;
      link.classList.toggle('active', on);
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function showBooks(push) {
    if (!page) return;
    document.querySelectorAll('.app-page[data-app-page]').forEach((p) => { p.hidden = p.dataset.appPage !== 'books'; });
    setActiveNav('books');
    if (push && location.hash !== '#books') { try { history.pushState({ page: 'books' }, '', '#books'); } catch {} }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    refresh();
  }

  function hideBooks() { if (page) page.hidden = true; }

  /* ————— أدوات صغيرة ————— */
  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function build() {
    const main = document.querySelector('main.main-content');
    if (!main || document.querySelector('[data-app-page="books"]')) return;

    page = document.createElement('section');
    page.className = 'app-page books-page';
    page.dataset.appPage = 'books';
    page.hidden = true;
    page.innerHTML = `<div class="books-hero">
        <div>
          <p class="eyebrow">مكتبة دراستي</p>
          <h2>كتب على الرف</h2>
          <p>كتب بيضيفها صاحب دراستي. دوس على أي كتاب تلفّه بصباعك وتشوفه من كل ناحية، تقرا، وتنزّله PDF.</p>
        </div>
        <button class="books-add" type="button" id="bkAddBtn"><span>＋</span> أضف كتاب</button>
      </div>
      <div class="books-toolbar"><h3>الرف</h3><small id="bkCount"></small></div>
      <div class="books-shelf" id="bkShelf"></div>`;
    main.append(page);

    const sheet = document.createElement('dialog');
    sheet.id = 'bkSheet';
    sheet.className = 'bk-sheet';
    sheet.setAttribute('aria-labelledby', 'bkSheetTitle');
    sheet.innerHTML = `<div class="bk-sheet-head">
        <div><p class="eyebrow" id="bkSheetKicker">من مكتبتك</p><h2 id="bkSheetTitle">كتاب</h2></div>
        <form method="dialog"><button type="submit" aria-label="اقفل">×</button></form>
      </div>
      <div class="bk-viewer" id="bkViewer" tabindex="0" role="img" aria-label="كتاب مجسّم — اسحب لتدويره">
        <span class="bk-body" id="bkSpin" data-cover="navy">${bookFaces({ title: 'كتاب' })}</span>
      </div>
      <p class="bk-hint">اسحب الكتاب بصباعك تلفّه وتشوفه من كل ناحية — الغلاف والكعب والظهر.</p>
      <div class="bk-meta">
        <div><span>المؤلف</span><strong id="bkMetaAuthor">—</strong></div>
        <div><span>المصدر</span><strong id="bkMetaSource">—</strong></div>
        <div><span>الصفحات</span><strong id="bkMetaPages">—</strong></div>
        <div><span>الحجم</span><strong id="bkMetaSize">—</strong></div>
        <div><span>الصيغة</span><strong id="bkMetaFormat">PDF</strong></div>
        <div><span>تاريخ الإضافة</span><strong id="bkMetaDate">—</strong></div>
      </div>
      <div class="bk-actions">
        <button class="button bk-read" type="button" id="bkRead">اقرأ الكتاب</button>
        <button class="button bk-download" type="button" id="bkDownload">حمّل PDF</button>
        <button class="button bk-delete" type="button" id="bkDelete">امسح الكتاب</button>
      </div>
      <p class="bk-sheet-status" id="bkSheetStatus" role="status"></p>`;
    document.body.append(sheet);

    const add = document.createElement('dialog');
    add.id = 'bkAddDialog';
    add.setAttribute('aria-labelledby', 'bkAddTitle');
    add.innerHTML = `<div class="dialog-header"><div><p class="eyebrow">كتاب جديد</p><h2 id="bkAddTitle">أضف كتاب للرف</h2></div><form method="dialog"><button type="submit" class="close-button" aria-label="إغلاق">×</button></form></div>
      <form id="bkAddForm">
        <label>اسم الكتاب<input type="text" id="bkTitle" name="title" maxlength="120" required placeholder="مثال: كتاب البرمجة — الفصل الأول"></label>
        <label>المؤلف (اختياري)<input type="text" id="bkAuthor" name="author" maxlength="120" placeholder="اسم مؤلف الكتاب"></label>
        <label>المصدر (اختياري)<input type="text" id="bkSource" name="source" maxlength="120" placeholder="الكتاب المدرسي، المدرسة، موقع…"></label>
        <div class="bk-field"><span class="bk-field-label">الملف</span>
          <div class="bk-file-pick" id="bkFilePick" role="button" tabindex="0">
            <span class="bk-file-icon">▤</span>
            <span class="bk-file-copy"><b id="bkFileName">اختار ملف PDF أو صورة</b><small id="bkFileMeta">لحد ٢٥ ميجا</small></span>
            <span class="bk-pick-btn">اختار ملف</span>
            <input type="file" id="bkFile" accept="application/pdf,image/*">
          </div>
        </div>
        <div class="bk-field"><span class="bk-field-label">لون الغلاف</span>
          <span class="bk-swatches">
            ${COVERS.map((c, i) => `<label class="bk-swatch" title="${COVER_NAMES[c]}"><input type="radio" name="cover" value="${c}" ${i === 0 ? 'checked' : ''}><i style="background:linear-gradient(150deg,${({ navy: '#1d3f63', green: '#1e4b3d', champagne: '#c9a267', wine: '#6d2b34', teal: '#1d5560', sand: '#8c6f4a' })[c]},${({ navy: '#122a45', green: '#123027', champagne: '#a8834a', wine: '#4a1a22', teal: '#123a42', sand: '#6a5133' })[c]})"></i></label>`).join('')}
          </span>
        </div>
        <div class="bk-field"><span class="bk-field-label">صورة الغلاف (اختياري)</span>
          <div class="bk-file-pick" id="bkCoverPick" role="button" tabindex="0">
            <span class="bk-file-icon">▧</span>
            <span class="bk-file-copy"><b id="bkCoverName">اختار صورة للغلاف</b><small id="bkCoverMeta">لو مختارتهاش، هيستخدم لون الغلاف</small></span>
            <span class="bk-pick-btn">اختار صورة</span>
            <input type="file" id="bkCover" accept="image/*">
          </div>
          <div class="bk-cover-preview" id="bkCoverPreview" hidden></div>
        </div>
        <button class="button button-primary" id="bkAddSubmit" type="submit" style="width:100%;min-height:46px;margin-top:6px">أضف للرف</button>
        <p id="bkAddStatus" role="status"></p>
        <div class="bk-progress" id="bkProgress" hidden><i></i></div>
      </form>`;
    document.body.append(add);

    $('#bkAddBtn').addEventListener('click', openAdd);
    const filePick = $('#bkFilePick');
    filePick.addEventListener('click', () => $('#bkFile').click());
    filePick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#bkFile').click(); } });
    $('#bkAddForm').addEventListener('submit', submitAdd);
    const coverPick = $('#bkCoverPick');
    coverPick.addEventListener('click', () => $('#bkCover').click());
    coverPick.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#bkCover').click(); } });
    $('#bkCover').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      addCover = f || null;
      const prev = $('#bkCoverPreview');
      if (!f) {
        $('#bkCoverName').textContent = 'اختار صورة للغلاف';
        $('#bkCoverMeta').textContent = 'لو مختارتهاش، هيستخدم لون الغلاف';
        prev.hidden = true; prev.replaceChildren();
        return;
      }
      $('#bkCoverName').textContent = f.name;
      $('#bkCoverMeta').textContent = fmtSize(f.size);
      const img = document.createElement('img');
      img.alt = 'معاينة الغلاف';
      img.src = URL.createObjectURL(f);
      prev.replaceChildren(img);
      prev.hidden = false;
    });
    $('#bkFile').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      addFile = f || null;
      if (!f) { $('#bkFileName').textContent = 'اختار ملف PDF أو صورة'; $('#bkFileMeta').textContent = 'لحد ٢٥ ميجا'; return; }
      $('#bkFileName').textContent = f.name;
      $('#bkFileMeta').textContent = `${fmtSize(f.size)}${f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? '' : ' — هيتحوّل PDF'}`;
      const guessed = (f.name || '').replace(/\.(pdf|jpe?g|png|webp|heic)$/i, '').replace(/[_-]+/g, ' ').trim();
      const titleField = $('#bkTitle');
      if (!titleField.value.trim() && guessed) titleField.value = guessed.slice(0, 120);
      setAddStatus('');
    });
    $('#bkRead').addEventListener('click', () => { const b = books.find((x) => x.id === sheet.dataset.id); if (b) readBook(b); });
    $('#bkDownload').addEventListener('click', () => { const b = books.find((x) => x.id === sheet.dataset.id); if (b) downloadBook(b); });
    $('#bkDelete').addEventListener('click', () => { const b = books.find((x) => x.id === sheet.dataset.id); if (b) deleteBook(b); });

    document.addEventListener('click', (event) => {
      const link = event.target.closest('[data-view]');
      if (!link) return;
      if (link.dataset.view === 'books') { event.preventDefault(); showBooks(true); }
      else hideBooks();
    });
    window.addEventListener('popstate', () => {
      if (location.hash === '#books') showBooks(false);
      else hideBooks();
    });
    window.addEventListener('derasaty-account', () => {
      const id = currentUser()?.id || null;
      if (id !== lastUserCheck) { lastUserCheck = id; loadedOnce = false; refresh(true); }
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && page && !page.hidden) refresh(); });

    lastUserCheck = currentUser()?.id || null;
    if (location.hash === '#books') showBooks(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build, { once: true });
  else build();
})();
