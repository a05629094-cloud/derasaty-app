/* دراستي — inline SVG icons (no emoji in the chrome, so nothing renders as a box) */
(() => {
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2"/>',
    check: '<rect x="3" y="3" width="18" height="18" rx="5.5"/><path d="m8 12.2 2.8 2.8L16.5 9"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="4.5"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.2v5l3 2"/>',
    chart: '<path d="M4.5 20V10.5M11 20V4.5M17.5 20v-6.5M2.5 20h19"/>',
    user: '<circle cx="12" cy="8" r="3.9"/><path d="M4.5 20.5c0-3.8 3.4-5.8 7.5-5.8s7.5 2 7.5 5.8"/>',
    dots: '<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    bell: '<path d="M18 9.2a6 6 0 1 0-12 0c0 5-2 6.2-2 6.2h16s-2-1.2-2-6.2Z"/><path d="M10.4 19.6a2 2 0 0 0 3.2 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
    moon: '<path d="M20.5 14.8A8.6 8.6 0 0 1 9.2 3.5a8.6 8.6 0 1 0 11.3 11.3Z"/>',
    sparkle: '<path d="M12 3.2l1.9 5.4 5.4 1.9-5.4 1.9L12 17.8l-1.9-5.4L4.7 10.5l5.4-1.9Z"/>',
    flame: '<path d="M12 3.2c3 3.4 6 6 6 9.1a6 6 0 1 1-12 0c0-2 1-3.6 2.5-5 .3 1.5 1 2.3 2 2.6-.5-2.2 0-4.4 1.5-6.7Z"/>',
    chevron: '<path d="m14 6-6 6 6 6"/>',
    leaf: '<path d="M20 4.2c-8.4 0-14.2 4.2-14.2 10.2a5.8 5.8 0 0 0 5.8 5.8c6 0 8.4-6 8.4-16Z"/><path d="M6.4 20c2-5.2 6-8.2 10.2-9.4"/>',
    download: '<path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20.5h14"/>',
    star: '<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8Z"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.7l2.4 1.6M9.5 3h5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15.5H6.5A2.5 2.5 0 0 0 4 21Z"/><path d="M4 18.5V5.5"/>',
  };
  const icon = (name, extra = '') => `<svg class="ds-icon${extra ? ' ' + extra : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.sparkle}</svg>`;
  const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{2190}-\u{21FF}\u{FF0B}\u{FF1C}\u{FF1E}\u{2039}\u{203A}]/gu;
  const stripEmoji = value => String(value || '').replace(EMOJI, '').replace(/\s{2,}/g, ' ').trim();
  const NAV = { home: 'home', subjects: 'grid', tasks: 'check', schedule: 'calendar', focus: 'timer', progress: 'chart', profile: 'user' };
  const STAT = ['book', 'check', 'clock', 'chart', 'flame'];
  const TASK = { '📚': 'book', '✏️': 'edit', '📝': 'edit', '🧮': 'grid', '🔬': 'sparkle', '🌍': 'leaf', '🎓': 'star', '⭐': 'star' };

  const setIcon = (el, name) => {
    if (!el || el.dataset.iconName === name) return;
    el.dataset.iconName = name;
    el.innerHTML = icon(name);
  };
  const cleanText = el => {
    if (!el) return;
    [...el.childNodes].forEach(node => {
      if (node.nodeType === 3 && EMOJI.test(node.nodeValue)) { EMOJI.lastIndex = 0; node.nodeValue = stripEmoji(node.nodeValue); }
    });
  };

  const decorate = () => {
    setIcon(document.querySelector('.brand-icon'), 'book');
    document.querySelectorAll('.sidebar .nav-link[data-view]').forEach(link => {
      setIcon(link.querySelector('span'), NAV[link.dataset.view] || 'sparkle');
    });
    setIcon(document.querySelector('.sidebar .more-link span'), 'dots');
    setIcon(document.querySelector('.sidebar-note>span'), 'leaf');
    setIcon(document.querySelector('.welcome-decoration'), 'sparkle');
    setIcon(document.querySelector('.progress-emoji'), 'star');
    setIcon(document.querySelector('.motivation-emoji'), 'star');
    setIcon(document.querySelector('.daily-target-encouragement>span'), 'sparkle');
    const prefixIcon = (el, name) => {
      if (!el) return;
      if (!el.querySelector(':scope > svg.ds-icon')) el.insertAdjacentHTML('afterbegin', icon(name));
      cleanText(el);
    };
    prefixIcon(document.querySelector('#reminderButton'), 'bell');
    prefixIcon(document.querySelector('#accountButton'), 'user');
    setIcon(document.querySelector('#quickAdd'), 'plus');
    setIcon(document.querySelector('.topbar .nav-toggle'), 'dots');
    document.querySelectorAll('.page-heading .nav-toggle').forEach(el => setIcon(el, 'dots'));
    document.querySelectorAll('.stat-card .stat-icon').forEach((el, index) => setIcon(el, STAT[index] || 'star'));
    document.querySelectorAll('.home-today .text-button, .section-heading .text-button, .exams-head .text-button').forEach(el => {
      if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', icon('plus'));
      cleanText(el);
    });
    document.querySelectorAll('.button-light, .outline-button, .button-primary, .text-button, .task-filter, .subject-lessons, .subject-cards').forEach(cleanText);
    document.querySelectorAll('.hero-tag, .topbar h1 span, #studyStreak, .daily-target-encouragement strong, .daily-target-encouragement small, .eyebrow').forEach(cleanText);
    document.querySelectorAll('.task-emoji').forEach(el => {
      const name = TASK[(el.textContent || '').trim()] || 'book';
      if (el.dataset.iconName !== name) { el.dataset.iconName = name; el.innerHTML = icon(name); }
    });
    document.querySelectorAll('.welcome-dialog h2, .welcome-author').forEach(cleanText);
  };

  window.dsIcon = icon;
  window.dsDecorate = decorate;
  decorate();
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; decorate(); });
  }).observe(document.body, { childList: true, subtree: true });
})();
