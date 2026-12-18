/* دراستي — أشكال المواد: رسم لكل مادة، تلات ستايلات، والطالب يختار شكل مادته */
(() => {
  if (window.__dsSubjectIcons) return;
  window.__dsSubjectIcons = true;

  /* ---------------- الرسم الأساسي لكل مادة (خطوط) ---------------- */
  const GLYPHS = {
    arabic: '<path d="M5 10.4 6.2 5.6l2.9 2.4L12 4.2l2.9 3.8 2.9-2.4 1.2 4.8"/><g transform="translate(4.6,8.8) scale(0.76)"><path d="M5 19c2.6 0 3.4-2.6 3.4-6.2 0-2.6 1.2-4.1 3.1-4.1 1.6 0 2.5 1.1 2.5 2.6 0 1.6-1 2.6-2.4 2.6-.9 0-1.5-.4-1.8-1"/><path d="M17.4 7.2v5.2c0 2.9 1 4.6 2.6 4.6"/></g>',
    english: '<path d="M4 6.5h8.5M8.2 6.5V19"/><path d="M13.6 19V9.8h2.9c1.6 0 2.6.9 2.6 2.3 0 1.5-1 2.4-2.6 2.4h-2.9"/><path d="M13.6 14.5h3.1c1.7 0 2.8 1 2.8 2.3 0 1.4-1.1 2.2-2.8 2.2h-3.1"/>',
    french: '<path d="M8 19V5.5h9"/><path d="M8 12h7"/>',
    german: '<path d="M17 8.4a5.4 5.4 0 1 0 0 7.2h1.6v-3.6h-3.2"/>',
    math: '<path d="M17.5 6H7.5l5.6 6-5.6 6h10"/>',
    physics: '<circle cx="12" cy="12" r="2.1"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)"/>',
    chemistry: '<path d="M9.4 3.5h5.2M10.6 3.5v5.2L5.8 17c-.9 1.6.2 3.5 2 3.5h8.4c1.8 0 2.9-1.9 2-3.5l-4.8-8.3V3.5"/><path d="M7.6 14.2h8.8"/>',
    biology: '<path d="M20 4.2c-8.4 0-14.2 4.2-14.2 10.2a5.8 5.8 0 0 0 5.8 5.8c6 0 8.4-6 8.4-16Z"/><path d="M6.4 20c2-5.2 6-8.2 10.2-9.4"/>',
    history: '<path d="M3.4 20h17.2"/><path d="M5.2 20V9.6l2.4-1.8 2.4 1.8V20"/><path d="M14 20V9.6l2.4-1.8 2.4 1.8V20"/><path d="M10.4 20v-4.6h3.2V20"/><path d="M6.6 4.6h10.8"/>',
    geography: '<path d="M12 21s7-6.4 7-11.2A7 7 0 1 0 5 9.8C5 14.6 12 21 12 21Z"/><circle cx="12" cy="9.6" r="2.6"/>',
    philosophy: '<path d="M12 4.2a4 4 0 0 0-4 3.9c-1.8.4-3.1 1.9-3.1 3.8 0 2.2 1.8 4 4 4H12"/><path d="M12 4.2a4 4 0 0 1 4 3.9c1.8.4 3.1 1.9 3.1 3.8 0 2.2-1.8 4-4 4H12"/><path d="M12 4.2v11.5M12 15.7v4.1"/>',
    psychology: '<circle cx="12" cy="12" r="8.6"/><path d="M12 8.3a3.7 3.7 0 1 0 0 7.4 2.1 2.1 0 0 0 0-4.2"/>',
    geology: '<path d="M3 8.6c3.6 2.8 6-2.6 9 0s5.4 2.6 9 0M3 14.4c3.6 2.8 6-2.6 9 0s5.4 2.6 9 0M4 19.6h16"/>',
    code: '<path d="m8.5 8.5-4 3.5 4 3.5M15.5 8.5l4 3.5-4 3.5"/><path d="M13.4 5.5 10.6 18.5"/>',
    religion: '<path d="M6 19.5v-6a6 6 0 0 1 12 0v6"/><path d="M3.6 19.5h16.8M12 4.6v2.2"/>',
    national: '<path d="M6.4 3v18"/><path d="M6.4 4.4h11l-2.2 4 2.2 4h-11"/>',
    statistics: '<path d="M4.4 20v-6.4M9.2 20V8.6M14 20v-4.6M18.8 20V5.2M2.6 20h19"/>'
  };

  const SUBJECT_LABELS = {
    arabic: 'العربي', english: 'الإنجليزي', french: 'الفرنساوي', german: 'الألماني', math: 'الرياضيات',
    physics: 'الفيزياء', chemistry: 'الكيمياء', biology: 'الأحياء', history: 'التاريخ', geography: 'الجغرافيا',
    philosophy: 'الفلسفة', psychology: 'علم النفس', geology: 'الجيولوجيا', code: 'البرمجة',
    religion: 'التربية الدينية', national: 'التربية الوطنية', statistics: 'الإحصاء'
  };

  /* ---------------- تلات ستايلات (إطار مختلف حوالين نفس الرسم) ---------------- */
  const FRAMES = {
    style1: { name: 'خطوط رقيقة', wrap: inner => inner, attrs: 'fill="none" stroke="currentColor" stroke-width="1.6"' },
    style2: { name: 'أشكال مصمتة', wrap: inner => '<circle cx="12" cy="12" r="10.4" fill="currentColor" stroke="none"/><g stroke="var(--card,#fffdf8)" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g>', attrs: 'fill="none" stroke="currentColor"' },
    style3: { name: 'هندسي مستقيم', wrap: inner => '<rect x="1.8" y="1.8" width="20.4" height="20.4" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g>', attrs: 'fill="none" stroke="currentColor"' }
  };

  const STYLES = FRAMES;
  window.DS_ICON_STYLES = Object.keys(FRAMES).map(key => ({ key, name: FRAMES[key].name }));

  const ACTIVE = 'style1';

  const svgFor = (styleKey, glyphKey) => {
    const frame = FRAMES[styleKey] || FRAMES[ACTIVE];
    const glyph = GLYPHS[glyphKey];
    if (!glyph) return '';
    return '<svg class="subject-mark-svg" viewBox="0 0 24 24" ' + frame.attrs + ' aria-hidden="true">' + frame.wrap(glyph) + '</svg>';
  };

  const CHOICES = [];
  Object.keys(FRAMES).forEach(styleKey => {
    Object.keys(GLYPHS).forEach(glyphKey => {
      CHOICES.push({ key: styleKey + ':' + glyphKey, style: styleKey, glyph: glyphKey, label: SUBJECT_LABELS[glyphKey] + ' — ' + FRAMES[styleKey].name });
    });
  });
  const choiceMap = new Map(CHOICES.map(choice => [choice.key, choice]));
  window.DS_ICON_CHOICES = CHOICES.map(choice => ({ key: choice.key, label: choice.label }));
  window.DS_ICON_SVG = key => {
    const choice = choiceMap.get(key);
    return choice ? svgFor(choice.style, choice.glyph) : '';
  };

  /* ---------------- مطابقة الاسم لشكل افتراضي ---------------- */
  const RULES = [
    [/عرب/, 'arabic'],
    [/انجل|إنجل|english/i, 'english'],
    [/فرنس|fran[çc]|french/i, 'french'],
    [/ألمان|المان|german|deutsch/i, 'german'],
    [/رياض|حساب|math|algebra|geometry/i, 'math'],
    [/فيزيا|physics/i, 'physics'],
    [/كيميا|chemistry/i, 'chemistry'],
    [/أحياء|احياء|biology/i, 'biology'],
    [/تاريخ|history/i, 'history'],
    [/جغراف|geo/i, 'geography'],
    [/فلسف|philosoph/i, 'philosophy'],
    [/نفس|psych/i, 'psychology'],
    [/جيولوج|geolog/i, 'geology'],
    [/برمج|كمبيوتر|حاسب|programming|code/i, 'code'],
    [/دين|دينية|relig/i, 'religion'],
    [/وطن|national|civic/i, 'national'],
    [/إحصاء|احصاء|statistic/i, 'statistics']
  ];
  const match = text => {
    const value = String(text || '');
    for (const [pattern, glyph] of RULES) if (pattern.test(value)) return glyph;
    return '';
  };
  const resolveIcon = subject => {
    const byName = match(subject && subject.name);
    if (byName) return ACTIVE + ':' + byName;
    const stored = String((subject && subject.icon) || '');
    if (choiceMap.has(stored)) return stored;
    return '';
  };

  /* ---------------- القائمة الكاملة للمواد ---------------- */
  window.DS_defaultGlyph = name => match(name);

  window.DS_SUBJECT_PRESET = [
    'اللغة العربية', 'اللغة الإنجليزية', 'اللغة الفرنسية', 'اللغة الألمانية',
    'الرياضيات', 'الفيزياء', 'الكيمياء', 'الأحياء',
    'التاريخ', 'الجغرافيا', 'الفلسفة', 'علم النفس', 'الجيولوجيا',
    'البرمجة', 'التربية الدينية', 'التربية الوطنية', 'الإحصاء'
  ];

  /* ---------------- الرسم على الكروت ---------------- */
  const decorate = () => {
    if (typeof data === 'undefined' || !Array.isArray(data.subjects)) return;
    document.querySelectorAll('#subjectList .subject-card').forEach(card => {
      const subject = data.subjects.find(item => item.id === card.dataset.subjectId);
      const mark = card.querySelector('.subject-mark');
      if (!subject || !mark) return;
      const key = resolveIcon(subject);
      if (!key) {
        if (mark.dataset.iconName) { mark.innerHTML = ''; mark.textContent = subject.icon || '•'; delete mark.dataset.iconName; }
        return;
      }
      if (mark.dataset.iconName === key) return;
      mark.dataset.iconName = key;
      mark.innerHTML = window.DS_ICON_SVG(key);
    });
  };

  /* ---------------- معاينة (بتتنادى بس) ---------------- */
  const preview = () => {
    const page = document.querySelector('.app-page[data-app-page="subjects"]');
    if (!page) return 'no subjects page';
    let host = document.getElementById('iconStylePreview');
    if (!host) {
      host = document.createElement('section');
      host.id = 'iconStylePreview';
      host.className = 'card ds-card';
      const anchor = page.querySelector('#subjects');
      if (anchor && anchor.parentElement === page) page.insertBefore(host, anchor); else page.append(host);
    }
    host.innerHTML = '<div class="section-heading"><div><p class="eyebrow">كل الأشكال</p><h2>أشكال المواد</h2></div></div>' +
      Object.keys(FRAMES).map((styleKey, index) =>
        '<div class="isp-row"><span class="isp-num">' + ['١', '٢', '٣'][index] + '</span><div><div class="isp-name">' + FRAMES[styleKey].name + '</div>' +
        '<div class="isp-items">' + Object.keys(GLYPHS).map(glyph => '<span class="isp-item"><span class="isp-mark">' + svgFor(styleKey, glyph) + '</span>' + SUBJECT_LABELS[glyph] + '</span>').join('') + '</div></div></div>').join('');
    return 'ok';
  };
  window.DS_previewIcons = preview;

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; try { decorate(); } catch { /* keep the app alive */ } });
  };

  const boot = () => {
    schedule();
    const list = document.getElementById('subjectList');
    if (list) new MutationObserver(schedule).observe(list, { childList: true, subtree: true });
    document.addEventListener('click', () => setTimeout(schedule, 120));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
