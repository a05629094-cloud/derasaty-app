/* دراستي — أيقونات المواد (تاريخ، عربي، رياضة، إنجليزي، برمجة، علوم) */
(() => {
  if (window.__dsSubjectIcons) return;
  window.__dsSubjectIcons = true;

  const P = {
    history: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/><circle cx="12" cy="12" r="9"/>',
    arabic: '<path d="M5 19c2.6 0 3.4-2.6 3.4-6.2 0-2.6 1.2-4.1 3.1-4.1 1.6 0 2.5 1.1 2.5 2.6 0 1.6-1 2.6-2.4 2.6-.9 0-1.5-.4-1.8-1"/><path d="M17.4 7.2v5.2c0 2.9 1 4.6 2.6 4.6"/>',
    sport: '<circle cx="12" cy="12" r="9"/><path d="M12 3.2c2.4 2.6 3.6 5.6 3.6 8.8S14.4 18.2 12 20.8M12 3.2C9.6 5.8 8.4 8.8 8.4 12s1.2 6.2 3.6 8.8M3.4 9.4c2.4 1.4 5.2 2.1 8.6 2.1s6.2-.7 8.6-2.1M3.4 14.6c2.4-1.4 5.2-2.1 8.6-2.1s6.2.7 8.6 2.1"/>',
    english: '<path d="M4 6.5h8.5M8.2 6.5V19"/><path d="M13.6 19V9.8h2.9c1.6 0 2.6.9 2.6 2.3 0 1.5-1 2.4-2.6 2.4h-2.9"/><path d="M13.6 14.5h3.1c1.7 0 2.8 1 2.8 2.3 0 1.4-1.1 2.2-2.8 2.2h-3.1"/>',
    code: '<path d="m8.5 8.5-4 3.5 4 3.5M15.5 8.5l4 3.5-4 3.5"/><path d="M13.4 5.5 10.6 18.5"/>',
    science: '<path d="M9.4 3.5h5.2M10.6 3.5v5.2L5.8 17c-.9 1.6.2 3.5 2 3.5h8.4c1.8 0 2.9-1.9 2-3.5l-4.8-8.3V3.5"/><path d="M7.6 14.2h8.8"/>'
  };
  const RULES = [
    [/تاريخ|جغراف/, 'history'],
    [/عرب/, 'arabic'],
    [/رياض/, 'sport'],
    [/انجل|إنجل|english|لغة\s*اول|لغة\s*أول/i, 'english'],
    [/برمج|كمبيوتر|حاسب|programming|code/i, 'code'],
    [/علوم|فيزيا|كيميا|أحياء|احياء|science|biology|physics|chemistry/i, 'science']
  ];
  const icon = name => '<svg class="subject-mark-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[name] + '</svg>';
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
      const name = match(subject.name);
      if (!name) { if (mark.dataset.iconName) { mark.innerHTML = ''; mark.textContent = subject.icon || '•'; delete mark.dataset.iconName; } return; }
      if (mark.dataset.iconName === name) return;
      mark.dataset.iconName = name;
      mark.innerHTML = icon(name);
    });
  };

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
