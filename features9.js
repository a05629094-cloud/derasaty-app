/* دراستي — أيقونات المواد: ثلاث ستايلات × ست مواد (تاريخ، عربي، رياضة، إنجليزي، برمجة، علوم) */
(() => {
  if (window.__dsSubjectIcons) return;
  window.__dsSubjectIcons = true;

  /* ستايل ١ — خطوط رقيقة (الستايل الحالي على الموقع) */
  const STYLE_1 = {
    history: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/><circle cx="12" cy="12" r="9"/>',
    arabic: '<path d="M5 19c2.6 0 3.4-2.6 3.4-6.2 0-2.6 1.2-4.1 3.1-4.1 1.6 0 2.5 1.1 2.5 2.6 0 1.6-1 2.6-2.4 2.6-.9 0-1.5-.4-1.8-1"/><path d="M17.4 7.2v5.2c0 2.9 1 4.6 2.6 4.6"/>',
    sport: '<circle cx="12" cy="12" r="9"/><path d="M12 3.2c2.4 2.6 3.6 5.6 3.6 8.8S14.4 18.2 12 20.8M12 3.2C9.6 5.8 8.4 8.8 8.4 12s1.2 6.2 3.6 8.8M3.4 9.4c2.4 1.4 5.2 2.1 8.6 2.1s6.2-.7 8.6-2.1M3.4 14.6c2.4-1.4 5.2-2.1 8.6-2.1s6.2.7 8.6 2.1"/>',
    english: '<path d="M4 6.5h8.5M8.2 6.5V19"/><path d="M13.6 19V9.8h2.9c1.6 0 2.6.9 2.6 2.3 0 1.5-1 2.4-2.6 2.4h-2.9"/><path d="M13.6 14.5h3.1c1.7 0 2.8 1 2.8 2.3 0 1.4-1.1 2.2-2.8 2.2h-3.1"/>',
    code: '<path d="m8.5 8.5-4 3.5 4 3.5M15.5 8.5l4 3.5-4 3.5"/><path d="M13.4 5.5 10.6 18.5"/>',
    science: '<path d="M9.4 3.5h5.2M10.6 3.5v5.2L5.8 17c-.9 1.6.2 3.5 2 3.5h8.4c1.8 0 2.9-1.9 2-3.5l-4.8-8.3V3.5"/><path d="M7.6 14.2h8.8"/>'
  };

  /* ستايل ٢ — أشكال مصمتة (تعبئة كاملة) */
  const STYLE_2 = {
    history: '<path d="M6 3.5h12v2.2H6z" fill="currentColor" stroke="none"/><path d="M6.6 6.4h10.8v1.8H6.6z" fill="currentColor" stroke="none"/><path d="M8 8.9h8v1.6H8z" fill="currentColor" stroke="none"/><path d="M5 19.5c1.6-3.6 4-5.4 7-5.4s5.4 1.8 7 5.4H5Z" fill="currentColor" stroke="none"/>',
    arabic: '<path d="M12 3.2c2.9 2.4 4.6 4.8 4.6 7.3 0 2.9-2 4.9-4.6 4.9s-4.6-2-4.6-4.9c0-2.5 1.7-4.9 4.6-7.3Z" fill="currentColor" stroke="none"/><circle cx="12" cy="18.8" r="2.1" fill="currentColor" stroke="none"/>',
    sport: '<circle cx="12" cy="12" r="8.6" fill="currentColor" stroke="none"/><path d="M12 6.6 16.6 10l-1.8 5.4h-5.6L7.4 10 12 6.6Z" fill="none" stroke="var(--card,#fffdf8)" stroke-width="1.5"/>',
    english: '<path d="M4 5.5h16v10.2H11.4L7 19.6v-3.9H4V5.5Z" fill="currentColor" stroke="none"/><path d="M8.4 12.6 10.6 7l2.2 5.6M9.2 11h2.8" fill="none" stroke="var(--card,#fffdf8)" stroke-width="1.4" stroke-linecap="round"/>',
    code: '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="4" fill="currentColor" stroke="none"/><path d="m9.6 9.4-2.6 2.6 2.6 2.6M14.4 9.4l2.6 2.6-2.6 2.6" fill="none" stroke="var(--card,#fffdf8)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    science: '<path d="M9.6 3.4h4.8v4.9l4.4 7.6c.8 1.4-.2 3-1.8 3H7c-1.6 0-2.6-1.6-1.8-3l4.4-7.6V3.4Z" fill="currentColor" stroke="none"/><path d="M8.6 14.6h6.8" stroke="var(--card,#fffdf8)" stroke-width="1.5"/>'
  };

  /* ستايل ٣ — هندسي مستقيم (زوايا بدون منحنيات) */
  const STYLE_3 = {
    history: '<path d="M4 19.5h16M6.5 19.5v-5h11v5M9 14.5v-5h6v5M11 9.5v-5h2v5"/>',
    arabic: '<path d="M5.5 13.5h9V9h4.5v5.5H9.5v4H5.5v-5Z"/><circle cx="7.2" cy="7" r="1.3" fill="currentColor" stroke="none"/>',
    sport: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6v16.8M3.6 12h16.8"/>',
    english: '<path d="M5 19.5 12 4l7 15.5"/><path d="M8.2 14.2h7.6"/>',
    code: '<path d="M8.8 6.5h-3v11h3M15.2 6.5h3v11h-3"/><path d="m13.4 7.4-2.8 9.2"/>',
    science: '<path d="M12 3.4 19.4 7.7v8.6L12 20.6 4.6 16.3V7.7L12 3.4Z"/><path d="M12 9.4v5.2M9.4 12h5.2"/>'
  };

  const STYLES = {
    style1: { name: 'خطوط رقيقة', inner: STYLE_1, attrs: 'fill="none" stroke="currentColor" stroke-width="1.6"' },
    style2: { name: 'أشكال مصمتة', inner: STYLE_2, attrs: 'fill="none" stroke="currentColor" stroke-width="1.6"' },
    style3: { name: 'هندسي مستقيم', inner: STYLE_3, attrs: 'fill="none" stroke="currentColor" stroke-width="1.7"' }
  };

  const ACTIVE = 'style1';
  window.DS_ICON_STYLES = Object.keys(STYLES).map(key => ({ key, name: STYLES[key].name }));

  const SUBJECTS = [
    { key: 'history', label: 'التاريخ' },
    { key: 'arabic', label: 'العربي' },
    { key: 'sport', label: 'الرياضة' },
    { key: 'english', label: 'الإنجليزي' },
    { key: 'code', label: 'البرمجة' },
    { key: 'science', label: 'العلوم' }
  ];

  const RULES = [
    [/تاريخ|جغراف/, 'history'],
    [/عرب/, 'arabic'],
    [/رياض/, 'sport'],
    [/انجل|إنجل|english/i, 'english'],
    [/برمج|كمبيوتر|حاسب|programming|code/i, 'code'],
    [/علوم|فيزيا|كيميا|أحياء|احياء|science|biology|physics|chemistry/i, 'science']
  ];

  const svg = (styleKey, iconKey) => {
    const style = STYLES[styleKey] || STYLES[ACTIVE];
    const body = style.inner[iconKey];
    if (!body) return '';
    return '<svg class="subject-mark-svg" viewBox="0 0 24 24" ' + style.attrs + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  };

  /* كل الأشكال الثمانية عشر: ست مواد × تلات ستايلات */
  const CHOICES = [];
  Object.keys(STYLES).forEach(styleKey => {
    SUBJECTS.forEach(subject => {
      CHOICES.push({ key: styleKey + ':' + subject.key, style: styleKey, subject: subject.key, label: subject.label, styleName: STYLES[styleKey].name });
    });
  });
  const choiceMap = new Map(CHOICES.map(choice => [choice.key, choice]));
  window.DS_ICON_CHOICES = CHOICES.map(choice => ({ key: choice.key, label: choice.label + ' — ' + choice.styleName }));
  window.DS_ICON_SVG = key => {
    const choice = choiceMap.get(key);
    return choice ? svg(choice.style, choice.subject) : '';
  };

  const resolveIcon = subject => {
    const stored = String((subject && subject.icon) || '');
    if (choiceMap.has(stored)) return stored;
    const byName = match(subject && subject.name);
    if (byName) return ACTIVE + ':' + byName;
    return '';
  };

  const match = text => {
    const value = String(text || '');
    for (const [pattern, name] of RULES) if (pattern.test(value)) return name;
    return null;
  };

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

  /* معاينة الستايلات الثلاثة — بتتنادى بس، ومش بتغيّر حاجة على الموقع */
  const preview = () => {
    const page = document.querySelector('.app-page[data-app-page="subjects"]');
    if (!page) return 'no subjects page';
    let host = document.getElementById('iconStylePreview');
    if (!host) {
      host = document.createElement('section');
      host.id = 'iconStylePreview';
      host.className = 'card ds-card';
      const anchor = page.querySelector('#subjects') || page.lastElementChild;
      if (anchor && anchor.parentElement === page) page.insertBefore(host, anchor); else page.append(host);
      if (!document.getElementById('iconStylePreviewStyles')) {
        const style = document.createElement('style');
        style.id = 'iconStylePreviewStyles';
        style.textContent =
          '#iconStylePreview .isp-row{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line,#e9e2d6)}' +
          '#iconStylePreview .isp-row:last-of-type{border-bottom:0}' +
          '#iconStylePreview .isp-num{width:26px;height:26px;display:grid;place-items:center;border-radius:9px;background:var(--green,#244f43);color:#fff;font:800 12px Cairo,Tahoma,sans-serif}' +
          '#iconStylePreview .isp-items{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}' +
          '#iconStylePreview .isp-item{display:grid;justify-items:center;gap:4px;font-size:8.5px;color:var(--muted,#87918a)}' +
          '#iconStylePreview .isp-mark{width:34px;height:34px;display:grid;place-items:center;border-radius:12px;background:var(--soft,#e8eee7);color:var(--green,#244f43)}' +
          '#iconStylePreview .isp-mark svg{width:19px;height:19px}' +
          '#iconStylePreview .isp-name{font-size:10px;color:var(--ink,#263a39);font-weight:700}';
        document.head.append(style);
      }
    }
    host.innerHTML =
      '<div class="section-heading"><div><p class="eyebrow">اختار اللي يعجبك</p><h2>ستايل أيقونات المواد</h2></div></div>' +
      Object.keys(STYLES).map((styleKey, index) =>
        '<div class="isp-row"><span class="isp-num">' + ['١', '٢', '٣'][index] + '</span>' +
          '<div><div class="isp-name">' + STYLES[styleKey].name + '</div><div class="isp-items">' +
            SUBJECTS.map(subject => '<span class="isp-item"><span class="isp-mark">' + svg(styleKey, subject.key) + '</span>' + subject.label + '</span>').join('') +
          '</div></div></div>').join('') +
      '<p class="ds-note">الستايل الحالي على الموقع هو ١. قول الرقم وأنا أحوّل كل موادك للستايل اللي تختاره.</p>';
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
