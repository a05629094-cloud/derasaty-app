/* دراستي — shell: theme (auto/light/dark), tablet drawer, phone "more" sheet */
(() => {
  const body = document.body;
  if (!body || body.dataset.shellReady === 'true') return;
  body.dataset.shellReady = 'true';

  const intro = document.getElementById('seoIntro');
  if (intro) { intro.hidden = true; intro.style.display = 'none'; }

  /* ---------------- theme ---------------- */
  const THEME_KEY = 'derasaty-theme-mode';
  const modes = ['auto', 'light', 'dark'];
  const labels = { auto: 'تلقائي', light: 'نهاري', dark: 'ليلي' };
  const readMode = () => {
    const saved = localStorage.getItem(THEME_KEY);
    return modes.includes(saved) ? saved : 'auto';
  };
  const applyMode = mode => {
    document.documentElement.dataset.theme = mode;
    document.querySelectorAll('[data-theme-mode]').forEach(button => {
      button.classList.toggle('active', button.dataset.themeMode === mode);
      button.setAttribute('aria-pressed', String(button.dataset.themeMode === mode));
    });
    const toggle = document.getElementById('themeToggle');
    if (toggle) {
      const effective = mode === 'auto'
        ? (window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')
        : mode;
      toggle.innerHTML = window.dsIcon ? window.dsIcon(effective === 'dark' ? 'sun' : 'moon') : (effective === 'dark' ? 'نهاري' : 'ليلي');
      toggle.setAttribute('aria-label', effective === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');
      toggle.dataset.current = effective;
    }
  };
  const setMode = mode => {
    localStorage.setItem(THEME_KEY, mode);
    applyMode(mode);
  };
  applyMode(readMode());
  window.matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change', () => {
    if (readMode() === 'auto') applyMode('auto');
  });

  /* ---------------- drawer toggle (tablet) ---------------- */
  document.addEventListener('click', event => {
    if (!event.target.closest('#aboutButton, [data-about]')) return;
    const dlg = document.getElementById('aboutDialog');
    if (dlg && !dlg.open) dlg.showModal();
  });

  const backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  body.append(backdrop);

  const setOpen = open => {
    body.classList.toggle('nav-open', open);
    document.querySelectorAll('.nav-toggle').forEach(button => button.setAttribute('aria-expanded', String(open)));
  };
  const makeToggle = () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nav-toggle';
    button.setAttribute('aria-label', 'القائمة');
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = '<i></i><i></i><i></i>';
    button.addEventListener('click', () => setOpen(!body.classList.contains('nav-open')));
    return button;
  };
  const attachToggle = root => {
    if (!root || root.querySelector(':scope > .nav-toggle')) return;
    root.prepend(makeToggle());
  };
  attachToggle(document.querySelector('.topbar'));
  document.querySelectorAll('.page-heading').forEach(attachToggle);
  backdrop.addEventListener('click', () => setOpen(false));
  document.addEventListener('click', event => {
    if (body.classList.contains('nav-open') && event.target.closest('.sidebar .nav-link, .sidebar .brand, .sidebar .profile-trigger')) setOpen(false);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
  const wide = window.matchMedia('(min-width:1101px)');
  const onWide = () => { if (wide.matches) setOpen(false); };
  wide.addEventListener ? wide.addEventListener('change', onWide) : wide.addListener?.(onWide);

  /* ---------------- theme button in the header ---------------- */
  const toggleButton = document.createElement('button');
  toggleButton.type = 'button';
  toggleButton.id = 'themeToggle';
  toggleButton.className = 'theme-toggle';
  toggleButton.addEventListener('click', () => {
    const current = toggleButton.dataset.current === 'dark' ? 'light' : 'dark';
    setMode(current);
  });
  const actions = document.querySelector('.topbar-actions');
  if (actions) actions.prepend(toggleButton);
  applyMode(readMode());

  /* ---------------- phone: "more" sheet ---------------- */
  const nav = document.querySelector('.sidebar nav');
  let moreDialog = null;
  const buildMore = () => {
    if (moreDialog) return moreDialog;
    moreDialog = document.createElement('dialog');
    moreDialog.id = 'moreDialog';
    moreDialog.className = 'more-dialog';
    moreDialog.innerHTML = `
      <div class="dialog-header"><div><p class="eyebrow">دراستي</p><h2>المزيد</h2></div><button class="close-button" type="button" data-close aria-label="إغلاق">×</button></div>
      <div class="more-list">
        <button class="more-item" type="button" data-go="focus"><span>◌</span> جلسة التركيز</button>
        <button class="more-item" type="button" data-go="progress"><span>↗</span> تقدمي وبطاقات المراجعة</button>
        <button class="more-item" type="button" data-go="profile"><span>♙</span> ملفي الشخصي <small id="moreProfileName"></small></button>
        <button class="more-item" type="button" data-about>عن التطبيق</button>
        <button class="more-item" type="button" data-account><span>👤</span> تسجيل الدخول والمزامنة</button>
        <button class="more-item" type="button" data-export><span>⬇</span> تصدير الجدول للتقويم <small>.ics</small></button>
        <div class="more-item" style="cursor:default;display:grid;gap:8px">
          <span style="display:flex;align-items:center;gap:11px"><span>☾</span> الوضع</span>
          <div class="theme-seg">
            <button type="button" data-theme-mode="auto">تلقائي</button>
            <button type="button" data-theme-mode="light">نهاري</button>
            <button type="button" data-theme-mode="dark">ليلي</button>
          </div>
        </div>
      </div>`;
    document.body.append(moreDialog);
    moreDialog.addEventListener('click', event => {
      if (event.target.closest('[data-close]')) { moreDialog.close(); return; }
      const modeButton = event.target.closest('[data-theme-mode]');
      if (modeButton) { setMode(modeButton.dataset.themeMode); return; }
      if (event.target.closest('[data-account]')) {
        moreDialog.close();
        document.getElementById('accountButton')?.click();
        return;
      }
      if (event.target.closest('[data-export]')) {
        document.getElementById('exportCalendar')?.click();
        moreDialog.close();
        return;
      }
      const go = event.target.closest('[data-go]');
      if (go) {
        moreDialog.close();
        document.querySelector(`.sidebar .nav-link[data-view="${go.dataset.go}"]`)?.click();
      }
    });
    return moreDialog;
  };
  if (nav) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'nav-link more-link';
    more.innerHTML = '<span>⋯</span> المزيد';
    more.addEventListener('click', () => {
      const dialog = buildMore();
      const name = document.getElementById('sidebarProfileName')?.textContent?.trim();
      const target = dialog.querySelector('#moreProfileName');
      if (target) target.textContent = name || '';
      applyMode(readMode());
      dialog.showModal();
    });
    nav.append(more);
  }
})();
