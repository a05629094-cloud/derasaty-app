/* دراستي — عشر ثيمات: كل ثيم بلوحة نهارية ونسخة ليلية، والاختيار بيتحفظ على الجهاز */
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
    { id: 'emerald',  name: 'زمردي',    note: 'فخم',       bg: '#EFF6F0', card: '#FFFFFF', a: '#156035', b: '#E7C97B' }
  ];
  const root = document.documentElement;
  const read = () => {
    const saved = localStorage.getItem(KEY);
    return THEMES.some(t => t.id === saved) ? saved : 'olive';
  };
  const apply = id => {
    root.dataset.palette = id;
    document.querySelectorAll('[data-palette-id]').forEach(card => {
      const on = card.dataset.paletteId === id;
      card.setAttribute('aria-pressed', String(on));
      const check = card.querySelector('.palette-check');
      if (check) check.textContent = on ? '✓' : '';
    });
  };
  apply(read());

  const buildPicker = () => {
    if (document.getElementById('themePicker')) return;
    const profile = document.getElementById('profile');
    if (!profile || !profile.parentElement) return;
    const section = document.createElement('section');
    section.className = 'profile-section card';
    section.id = 'themePicker';
    section.innerHTML = '<div class="section-heading"><h2>الثيمات</h2><span class="soft-badge">١٠ ثيمات</span></div>' +
      '<p class="palette-note">كل ثيم ليه نسخة نهارية ونسخة ليلية. اختار اللي يريحك، والاختيار بيتحفظ على جهازك.</p>' +
      '<div class="palette-grid">' + THEMES.map(t =>
        '<button class="palette-card" type="button" data-palette-id="' + t.id + '" aria-pressed="false">' +
          '<span class="palette-swatches">' +
            '<i style="background:' + t.bg + '"></i>' +
            '<i style="background:' + t.card + '"></i>' +
            '<i style="background:' + t.a + '"></i>' +
            '<i style="background:' + t.b + '"></i>' +
          '</span>' +
          '<span class="palette-name">' + t.name + '<em>' + t.note + '</em><span class="palette-check"></span></span>' +
        '</button>').join('') + '</div>';
    profile.parentElement.insertBefore(section, profile.nextSibling);
    section.addEventListener('click', event => {
      const card = event.target.closest('[data-palette-id]');
      if (!card) return;
      localStorage.setItem(KEY, card.dataset.paletteId);
      apply(card.dataset.paletteId);
    });
    apply(read());
  };
  buildPicker();
  document.addEventListener('DOMContentLoaded', buildPicker);
})();
