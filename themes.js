/* دراستي — عشرين ثيم: كل ثيم بلوحة نهارية ونسخة ليلية، والاختيار بيتحفظ على الجهاز.
   الثيمات جوه زرار: الكارت بيوري الثيم الحالي، والزرار بيفتح قايمة الثيمات. */
(() => {
  const KEY = 'derasaty-palette';
  const THEMES = [
    { id: 'olive',    name: 'زيتوني',   note: 'الأساسي',   bg: '#F6F1E7', card: '#FFFCF7', a: '#1E4B3D', b: '#F5C495' },
    { id: 'midnight', name: 'ليلي',     note: 'أزرق هادي', bg: '#EEF1F8', card: '#FFFFFF', a: '#2A3F6B', b: '#A9C7EF' },
    { id: 'rose',     name: 'وردي',     note: 'دافي',      bg: '#FBF0F1', card: '#FFFFFF', a: '#8C3B4F', b: '#F2B9C0' },
    { id: 'sky',      name: 'سماوي',    note: 'منعش',      bg: '#EDF5FA', card: '#FFFFFF', a: '#1B6183', b: '#A9D6EA' },
    { id: 'sand',     name: 'رملي',     note: 'صحراوي',    bg: '#FAF3E6', card: '#FFFDF8', a: '#7E5227', b: '#E8C08A' },
    { id: 'violet',   name: 'بنفسجي',   note: 'هادي',      bg: '#F4F0FB', card: '#FFFFFF', a: '#544084', b: '#C7B4EA' },
    { id: 'mint',     name: 'نعناعي',   note: 'مريح للعين', bg: '#EDF7F1', card: '#FFFFFF', a: '#1A6350', b: '#A8DCC6' },
    { id: 'charcoal', name: 'فحمي',     note: 'جدي',       bg: '#F1F1EF', card: '#FFFFFF', a: '#3A3E44', b: '#E3B363' },
    { id: 'cherry',   name: 'كرزي',     note: 'جريء',      bg: '#FDF0EE', card: '#FFFFFF', a: '#96271E', b: '#F3B8A6' },
    { id: 'emerald',  name: 'زمردي',    note: 'فخم',       bg: '#EFF6F0', card: '#FFFFFF', a: '#156035', b: '#E7C97B' },
    { id: 'wine',       name: 'خمري',     note: 'غامق وأنيق', bg: '#F8EFF1', card: '#FFFFFF', a: '#6E1F33', b: '#EBB2A6' },
    { id: 'berry',      name: 'توتي',     note: 'جرئ',        bg: '#F7EEF6', card: '#FFFFFF', a: '#6F2A63', b: '#E9B4D3' },
    { id: 'indigo',     name: 'نيلي',     note: 'هادئ وقوي',  bg: '#F0F1FB', card: '#FFFFFF', a: '#3A3D8F', b: '#B7BDF0' },
    { id: 'turquoise',  name: 'تركوازي',  note: 'منعش',       bg: '#ECF6F6', card: '#FFFFFF', a: '#0E6A70', b: '#A5DCDC' },
    { id: 'lime',       name: 'ليموني',   note: 'حيوي',       bg: '#F4F7E9', card: '#FFFFFF', a: '#4E6B14', b: '#CFE08A' },
    { id: 'cocoa',      name: 'كاكاوي',   note: 'دافي وغامق', bg: '#F7F1EA', card: '#FFFFFF', a: '#5A3A26', b: '#E0BE96' },
    { id: 'terracotta', name: 'طوبي',     note: 'ترابي',      bg: '#FAF0EA', card: '#FFFFFF', a: '#A04A2B', b: '#E9B79A' },
    { id: 'steel',      name: 'فولاذي',   note: 'رمادي مزرق', bg: '#EFF3F6', card: '#FFFFFF', a: '#2F5566', b: '#AFC9D4' },
    { id: 'honey',      name: 'عسلي',     note: 'ذهبي',       bg: '#FBF4E2', card: '#FFFFFF', a: '#8A6414', b: '#EFC976' },
    { id: 'taupe',      name: 'بني دافي', note: 'رمادي دافي', bg: '#F5F1EC', card: '#FFFFFF', a: '#5E4B3C', b: '#D9C3AC' }
  ];
  const root = document.documentElement;
  const read = () => {
    const saved = localStorage.getItem(KEY);
    return THEMES.some(t => t.id === saved) ? saved : 'olive';
  };
  const byId = id => THEMES.find(t => t.id === id) || THEMES[0];
  const swatches = t =>
    '<i style="background:' + t.bg + '"></i>' +
    '<i style="background:' + t.card + '"></i>' +
    '<i style="background:' + t.a + '"></i>' +
    '<i style="background:' + t.b + '"></i>';

  const syncTrigger = id => {
    const t = byId(id);
    const box = document.getElementById('themeOpenSwatches');
    if (box) box.innerHTML = swatches(t);
    const name = document.getElementById('themeOpenName');
    if (name) name.textContent = t.name;
    const note = document.getElementById('themeOpenNote');
    if (note) note.textContent = t.note;
  };

  const apply = id => {
    root.dataset.palette = id;
    document.querySelectorAll('[data-palette-id]').forEach(card => {
      const on = card.dataset.paletteId === id;
      card.setAttribute('aria-pressed', String(on));
      const check = card.querySelector('.palette-check');
      if (check) check.textContent = on ? '✓' : '';
    });
    syncTrigger(id);
  };
  apply(read());

  const buildDialog = () => {
    if (document.getElementById('themeDialog')) return;
    const dialog = document.createElement('dialog');
    dialog.id = 'themeDialog';
    dialog.className = 'theme-dialog';
    dialog.setAttribute('aria-labelledby', 'themeDialogTitle');
    dialog.innerHTML =
      '<div class="dialog-header"><div><p class="eyebrow">دراستي</p><h2 id="themeDialogTitle">اختار الثيم</h2></div>' +
      '<button class="close-button" type="button" id="themeDialogClose" aria-label="إغلاق">×</button></div>' +
      '<p class="theme-dialog-note">عشرين ثيم، كل واحد ليه نسخة نهارية ونسخة ليلية.</p>' +
      '<div class="theme-list">' + THEMES.map(t =>
        '<button class="theme-row" type="button" data-palette-id="' + t.id + '" aria-pressed="false">' +
          '<span class="palette-swatches">' + swatches(t) + '</span>' +
          '<span class="theme-row-copy"><strong>' + t.name + '</strong><em>' + t.note + '</em></span>' +
          '<span class="palette-check"></span>' +
        '</button>').join('') + '</div>' +
      '<p class="theme-dialog-foot">الاختيار بيتحفظ على جهازك، وبيشتغل مع الوضع الليلي.</p>';
    document.body.appendChild(dialog);
    dialog.querySelector('#themeDialogClose').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const row = event.target.closest('[data-palette-id]');
      if (row) {
        localStorage.setItem(KEY, row.dataset.paletteId);
        apply(row.dataset.paletteId);
        dialog.close();
        return;
      }
      if (event.target === dialog) dialog.close();
    });
    apply(read());
  };

  const buildPicker = () => {
    buildDialog();
    if (document.getElementById('themePicker')) return;
    const profile = document.getElementById('profile');
    if (!profile || !profile.parentElement) return;
    const current = byId(read());
    const section = document.createElement('section');
    section.className = 'profile-section card';
    section.id = 'themePicker';
    section.innerHTML =
      '<div class="section-heading"><h2>الثيمات</h2><span class="soft-badge">٢٠ ثيم</span></div>' +
      '<p class="palette-note">الثيم الحالي ظاهر هنا. دوس تغيير الثيم تختار من العشرين، والاختيار بيتحفظ على جهازك.</p>' +
      '<button class="theme-open" id="themeOpen" type="button" aria-haspopup="dialog" aria-controls="themeDialog">' +
        '<span class="palette-swatches theme-open-swatches" id="themeOpenSwatches">' + swatches(current) + '</span>' +
        '<span class="theme-open-copy"><strong id="themeOpenName">' + current.name + '</strong><em id="themeOpenNote">' + current.note + '</em></span>' +
        '<span class="theme-open-action">تغيير الثيم<span class="theme-open-chev" aria-hidden="true">‹</span></span>' +
      '</button>';
    profile.parentElement.insertBefore(section, profile.nextSibling);
    section.querySelector('#themeOpen').addEventListener('click', () => {
      const dialog = document.getElementById('themeDialog');
      if (!dialog) return;
      apply(read());
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      const list = dialog.querySelector('.theme-list');
      const on = dialog.querySelector('[data-palette-id][aria-pressed="true"]');
      if (list && on) list.scrollTop = Math.max(0, on.offsetTop - list.offsetTop);
    });
    apply(read());
  };
  buildPicker();
  document.addEventListener('DOMContentLoaded', buildPicker);
})();
