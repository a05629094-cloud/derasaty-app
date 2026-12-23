/* دراستي — حاجتين بصريتين: برج الكتب (جلسات النهاردة) والنبتة (سلسلة الأيام)
   البرج بيتبني من data.focusLog (الجلسات اللي خلصت)، والنبتة من نفس حساب السلسلة اللي في app.js.
   كله SVG مرسوم في الملف، transform/opacity بس في الحركة، وبيحترم تقليل الحركة. */
(() => {
  if (window.__dsStudyVisuals) return;
  window.__dsStudyVisuals = true;

  const ar = v => String(v == null ? '' : v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const dayKey = date => { const d = new Date(date); d.setHours(0, 0, 0, 0); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const reduceMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const store = () => (typeof data !== 'undefined' && data) ? data : (window.data || {});

  const todaysSessions = () => {
    const log = Array.isArray(store().focusLog) ? store().focusLog : [];
    const today = dayKey(new Date());
    return log
      .filter(entry => entry && entry.finishedAt && dayKey(new Date(entry.finishedAt)) === today)
      .sort((a, b) => new Date(a.finishedAt) - new Date(b.finishedAt));
  };

  const streakDays = () => {
    try {
      if (typeof currentStudyStreak === 'function') return Number(currentStudyStreak()) || 0;
    } catch (e) {}
    const d = store();
    const active = new Set();
    Object.entries(d.week || {}).forEach(([day, count]) => { if (Number(count) > 0) active.add(day); });
    (d.focusLog || []).forEach(entry => { if (entry && entry.finishedAt) active.add(dayKey(new Date(entry.finishedAt))); });
    let cursor = new Date(); cursor.setHours(0, 0, 0, 0);
    if (!active.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    if (!active.has(dayKey(cursor))) return 0;
    let streak = 0;
    while (active.has(dayKey(cursor)) && streak < 3650) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
    return streak;
  };

  /* ---------- الستايل ---------- */
  const style = document.createElement('style');
  style.textContent = `
  .sv-tower{--sv-b1:#2c6a55;--sv-b2:#b0604a;--sv-b3:#7f6fa6;--sv-b4:#3d6b88;--sv-b5:#a8813a;--sv-b6:#59795a;--sv-desk:#d9cdb8;--sv-page:#fffdf8;padding:16px 16px 12px}
  html[data-theme="dark"] .sv-tower{--sv-b1:#4f9a7d;--sv-b2:#c67a62;--sv-b3:#a294c7;--sv-b4:#5c8bab;--sv-b5:#c6a058;--sv-b6:#7b9874;--sv-desk:#2b463c;--sv-page:#e8efe9}
  @media (prefers-color-scheme:dark){html[data-theme="auto"] .sv-tower{--sv-b1:#4f9a7d;--sv-b2:#c67a62;--sv-b3:#a294c7;--sv-b4:#5c8bab;--sv-b5:#c6a058;--sv-b6:#7b9874;--sv-desk:#2b463c;--sv-page:#e8efe9}}
  .sv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 0 6px}
  .sv-head h2{margin:0;font-size:16px}
  .sv-legend{font:700 11.5px/1.6 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f);background:var(--card-2,#fbf5ea);border:1px solid var(--line,#eae1d1);border-radius:999px;padding:4px 10px;white-space:nowrap}
  .sv-stage{display:block;width:100%;height:var(--sv-stage-h,172px)}
  .sv-stage svg{display:block;width:100%;height:100%}
  .sv-desk{fill:var(--sv-desk);opacity:.85}
  .sv-shadow{fill:#000;opacity:.06}
  html[data-theme="dark"] .sv-shadow{opacity:.28}
  .sv-book{transform-box:fill-box;transform-origin:50% 100%}
  .sv-book .sv-body{stroke:rgba(0,0,0,.14);stroke-width:1}
  .sv-book .sv-pages{opacity:.92}
    .sv-b1 .sv-body{fill:var(--sv-b1)} .sv-b2 .sv-body{fill:var(--sv-b2)} .sv-b3 .sv-body{fill:var(--sv-b3)}
  .sv-b4 .sv-body{fill:var(--sv-b4)} .sv-b5 .sv-body{fill:var(--sv-b5)} .sv-b6 .sv-body{fill:var(--sv-b6)}
  .sv-book .sv-pages{fill:var(--sv-page);opacity:.7}
  .sv-book .sv-edge{fill:#000;opacity:.16}
  .sv-book .sv-cap{fill:#000;opacity:.17}
  .sv-book .sv-tag{fill:#fff;opacity:.55}
  .sv-minutes{font:800 11.5px/1 Cairo,Tahoma,sans-serif;fill:#14322b;text-anchor:middle;direction:rtl}
  .sv-label{fill:var(--sv-page);opacity:.94}
  .sv-empty-txt{font:600 12px/1.7 Cairo,Tahoma,sans-serif;fill:var(--muted,#63776f);text-anchor:middle}
  .sv-drop{animation:svDrop .46s cubic-bezier(.22,.85,.3,1) both}
  @keyframes svDrop{0%{transform:translateY(-18px) rotate(-2.4deg);opacity:0}60%{opacity:1}100%{transform:translateY(0) rotate(0);opacity:1}}
  .sv-plant{display:inline-flex;align-items:flex-end;margin-inline-start:auto;flex:0 0 auto}
  .sv-plant svg{width:34px;height:38px;display:block;overflow:visible}
  .sv-pot{fill:#b0604a}
  html[data-theme="dark"] .sv-pot{fill:#a3654f}
  .sv-soil{fill:#6d4a35}
  .sv-stem{fill:none;stroke:var(--green-2,#2c6a55);stroke-width:2;stroke-linecap:round}
  .sv-leaf{fill:var(--green-2,#2c6a55)}
  .sv-leaf.wilt{fill:#a98a4b}
  .sv-stem.wilt{stroke:#a98a4b}
  .sv-flower{fill:#d98f6a}
  .sv-bud{fill:#c9a35a}
  @media (prefers-reduced-motion:reduce){.sv-drop{animation:none!important}}
  @media (max-width:420px){.sv-stage{height:158px}}
  /* الشمعة */
  .focus-clock-area{position:relative}
  .sv-candle{position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);width:46px;height:92px;pointer-events:none;opacity:.95}
  @media (max-width:520px){.sv-candle{width:38px;height:78px;inset-inline-end:4px;top:auto;bottom:8px;transform:none}}
  .sv-candle svg{display:block;width:100%;height:100%;overflow:visible}
  .sv-wax-g{transform-origin:50% 118px;transform:scaleY(calc(1 - var(--sv-burn,0)))}
  .sv-wax{fill:#f3e3c8;stroke:#e0cba6;stroke-width:1}
  html[data-theme="dark"] .sv-wax{fill:#e8dcc4;stroke:#c9b998}
  .sv-melt{fill:#e8d3ae}
  html[data-theme="dark"] .sv-melt{fill:#cdbb98}
  .sv-drip{fill:#f6ead3;opacity:.9}
  html[data-theme="dark"] .sv-drip{fill:#e2d4b8}
  .sv-base{fill:#cbbfa9}
  html[data-theme="dark"] .sv-base{fill:#3a544a}
  .sv-flame-g{transform:translateY(var(--sv-melt,0px))}
  .sv-flick{transform-box:fill-box;transform-origin:50% 100%}
  .sv-flame-outer{fill:#f2a23c}
  .sv-flame-inner{fill:#ffd66b}
  .sv-glow{fill:#f2a23c;opacity:.22}
  .sv-wick{stroke:#6b5443;stroke-width:2.4;stroke-linecap:round}
  .sv-smoke{fill:none;stroke:#9aa7a0;stroke-width:1.6;stroke-linecap:round;opacity:0}
  .sv-candle.is-running .sv-flick{animation:svFlick 2.4s ease-in-out infinite}
  .sv-candle.is-final .sv-flick{animation:svGutter .55s ease-in-out infinite}
  .sv-candle.is-paused .sv-flick{animation-play-state:paused}
  .sv-candle.is-idle .sv-flame-outer,.sv-candle.is-idle .sv-flame-inner,.sv-candle.is-idle .sv-glow,
  .sv-candle.is-out .sv-flame-outer,.sv-candle.is-out .sv-flame-inner,.sv-candle.is-out .sv-glow{opacity:0}
  .sv-candle.is-out .sv-smoke{animation:svSmoke 2.6s ease-out forwards}
  .sv-candle.is-idle .sv-smoke{animation:none;opacity:0}
  @keyframes svFlick{0%,100%{transform:scale(1) translateX(0)}30%{transform:scale(1.06,.95) translateX(.6px)}60%{transform:scale(.96,1.05) translateX(-.5px)}80%{transform:scale(1.03,.98) translateX(.3px)}}
  @keyframes svGutter{0%,100%{transform:scale(.9,.72) translateY(1px);opacity:.85}50%{transform:scale(1.04,.92) translateY(0);opacity:1}}
  @keyframes svSmoke{0%{opacity:.55;transform:translateY(0)}100%{opacity:0;transform:translateY(-14px)}}
  @media (prefers-reduced-motion:reduce){.sv-candle .sv-flick,.sv-candle .sv-smoke{animation:none!important}}
  `;
  document.head.append(style);

  /* ---------- برج الكتب ---------- */
  const bookClasses = ['sv-b1', 'sv-b2', 'sv-b3', 'sv-b4', 'sv-b5', 'sv-b6'];
  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const towerSvg = (list, animateTop) => {
    const W = 330, DESK_Y = 150, DESK_H = 9;
    const totalMinutes = list.reduce((sum, entry) => sum + (Number(entry.minutes) || 0), 0);
    let out = `<svg viewBox="0 0 ${W} 172" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(
      list.length ? ar(list.length) + ' جلسة مذاكرة النهاردة · ' + ar(totalMinutes) + ' دقيقة' : 'لسه مفيش جلسات مذاكرة النهاردة'
    )}">`;
    out += `<ellipse class="sv-shadow" cx="${W / 2}" cy="${DESK_Y + DESK_H + 2}" rx="${Math.min(150, 100 + list.length * 4)}" ry="6"/>`;
    out += `<rect class="sv-desk" x="${(W - 286) / 2}" y="${DESK_Y}" width="286" height="${DESK_H}" rx="4"/>`;

    if (!list.length) {
      out += `<text class="sv-empty-txt" x="${W / 2}" y="${DESK_Y - 30}">مكتبك فاضي النهاردة</text>`;
      out += `<text class="sv-empty-txt" x="${W / 2}" y="${DESK_Y - 12}" style="font-weight:500;opacity:.8">أول جلسة تركيز بتبني أول كتاب</text>`;
      return out + '</svg>';
    }

    let heights = list.map(entry => Math.max(14, Math.min(28, 13 + (Number(entry.minutes) || 25) / 4)));
    heights[heights.length - 1] = Math.min(34, heights[heights.length - 1] + 8);
    let sum = heights.reduce((a, b) => a + b, 0);
    const MAX_STACK = 132;
    if (sum > MAX_STACK) { const k = MAX_STACK / sum; heights = heights.map(h => Math.max(10, h * k)); heights[heights.length - 1] = Math.max(18, heights[heights.length - 1]); }

    let y = DESK_Y;
    list.forEach((entry, i) => {
      const h = heights[i];
      y -= h;
      const w = Math.min(296, 262 + (i % 3) * 12 + (i * 7) % 10);
      const drift = ((i % 2 ? 1 : -1) * (2 + (i * 5) % 7));
      const x = (W - w) / 2 + drift;
      const tilt = (((i * 3) % 5) - 2) * 0.32;
      const cls = bookClasses[i % bookClasses.length];
      const top = i === list.length - 1;
      out += `<g class="sv-book ${cls}${top && animateTop ? ' sv-drop' : ''}" transform="rotate(${tilt} ${x + w / 2} ${y + h / 2})">`;
      out += `<rect class="sv-body" x="${x}" y="${y}" width="${w}" height="${h}" rx="3.4"/>`;
      out += `<rect class="sv-edge" x="${x + 1.5}" y="${y + h - 2.4}" width="${w - 3}" height="1.5" rx=".75"/>`;
      if (!top) {
        out += `<rect class="sv-pages" x="${x + 8}" y="${y + 2}" width="${w - 30}" height="1.9" rx=".95"/>`;
        out += `<rect class="sv-cap" x="${x + w - 17}" y="${y + 1.6}" width="13" height="${Math.max(3, h - 3.2)}" rx="2"/>`;
        out += `<rect class="sv-tag" x="${x + w - 14.5}" y="${y + h / 2 - 1.7}" width="8" height="1.4" rx=".7"/>`;
        out += `<rect class="sv-tag" x="${x + w - 14.5}" y="${y + h / 2 + 1.5}" width="5.5" height="1.4" rx=".7"/>`;
      } else {
        const label = ar(totalMinutes) + ' دقيقة';
        const chipW = 22 + String(totalMinutes).length * 8 + 26;
        out += `<rect class="sv-label" x="${x + 9}" y="${y + h / 2 - 8}" width="${chipW}" height="16" rx="5"/>`;
        out += `<text class="sv-minutes" x="${x + 9 + chipW / 2}" y="${y + h / 2 + 4.3}">${esc(label)}</text>`;
        out += `<rect class="sv-pages" x="${x + 9 + chipW + 10}" y="${y + 2}" width="${Math.max(10, w - chipW - 48)}" height="1.9" rx=".95"/>`;
        out += `<rect class="sv-cap" x="${x + w - 17}" y="${y + 1.6}" width="13" height="${Math.max(3, h - 3.2)}" rx="2"/>`;
      }
      out += '</g>';
    });
    return out + '</svg>';
  };

  let lastCount = null;
  const towerCard = document.createElement('section');
  towerCard.className = 'sv-tower card';
  towerCard.id = 'svTowerCard';
  towerCard.setAttribute('aria-labelledby', 'svTowerTitle');
  towerCard.innerHTML =
    '<div class="sv-head"><div><p class="eyebrow">مكتبتك النهاردة</p><h2 id="svTowerTitle">برج الكتب</h2></div>' +
    '<span class="sv-legend" id="svTowerLegend"></span></div>' +
    '<div class="sv-stage" id="svStage"></div>';

  const paintTower = () => {
    const list = todaysSessions();
    const total = list.reduce((sum, entry) => sum + (Number(entry.minutes) || 0), 0);
    const legend = towerCard.querySelector('#svTowerLegend');
    if (legend) legend.textContent = ar(list.length) + ' كتب · ' + ar(total) + ' دقيقة';
    const stage = towerCard.querySelector('#svStage');
    if (!stage) return;
    const stageH = list.length ? Math.min(176, 96 + list.length * 12) : 104;
    towerCard.style.setProperty('--sv-stage-h', stageH + 'px');
    const grow = lastCount !== null && list.length > lastCount && !reduceMotion();
    const svg = towerSvg(list, grow);
    if (stage.dataset.sig !== svg) { stage.innerHTML = svg; stage.dataset.sig = svg; }
    lastCount = list.length;
  };

  const mountTower = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return false;
    paintTower();
    if (towerCard.parentElement === home) return true;
    const stats = home.querySelector('.stats-grid');
    if (stats) stats.insertAdjacentElement('afterend', towerCard);
    else {
      const tools = home.querySelector('#dsToolsCard');
      const hero = home.querySelector('#heroPanel');
      if (tools) tools.insertAdjacentElement('afterend', towerCard);
      else if (hero) hero.insertAdjacentElement('afterend', towerCard);
      else home.prepend(towerCard);
    }
    return true;
  };

  /* ---------- النبتة ---------- */
  const plantSvg = days => {
    // ٠ = ذابلة، ١-٢ برعم، ٣-٦ أربع ورقات، ٧-١٣ ست ورقات + برعم زهرة، ١٤+ زهرة مفتوحة
    const stage = days <= 0 ? 0 : days <= 2 ? 1 : days <= 6 ? 2 : days <= 13 ? 3 : 4;
    const wilt = stage === 0;
    const stemCls = 'sv-stem' + (wilt ? ' wilt' : '');
    const leafCls = 'sv-leaf' + (wilt ? ' wilt' : '');
    let out = '<svg viewBox="0 0 44 48" aria-hidden="true" focusable="false">';
    // الأصيص
    out += '<path class="sv-pot" d="M13 34h18l-2.4 11.4a2.4 2.4 0 0 1-2.36 1.6h-8.48a2.4 2.4 0 0 1-2.36-1.6z"/>';
    out += '<rect class="sv-pot" x="11" y="31.4" width="22" height="4.2" rx="1.6"/>';
    out += '<ellipse class="sv-soil" cx="22" cy="32.2" rx="9" ry="1.6"/>';
    if (wilt) {
      out += `<path class="${stemCls}" d="M22 32c0-4 1-6.6 3-8.6"/>`;
      out += `<path class="${leafCls}" d="M25 24.6c-2.4-.6-4.4.5-5.2 2.6 2.3.9 4.4.2 5.2-2.6z"/>`;
      out += `<path class="${leafCls}" d="M25.6 27.4c2 .2 3.2 1.6 3.2 3.6-2.1.1-3.4-.9-3.2-3.6z"/>`;
    } else if (stage === 1) {
      out += `<path class="${stemCls}" d="M22 32V23.5"/>`;
      out += `<path class="${leafCls}" d="M22 26.6c-3.2-.5-5.2-2.4-5.6-5 3.2-.3 5.2 1.6 5.6 5z"/>`;
      out += `<path class="${leafCls}" d="M22 24.4c2.8-.4 4.6-2.1 5-4.4-2.9-.3-4.7 1.4-5 4.4z"/>`;
    } else if (stage === 2) {
      out += `<path class="${stemCls}" d="M22 32V17"/>`;
      out += `<path class="${leafCls}" d="M22 27c-3.6-.6-5.8-2.7-6.2-5.6 3.6-.4 5.8 1.8 6.2 5.6z"/>`;
      out += `<path class="${leafCls}" d="M22 24.6c3.2-.5 5.2-2.4 5.6-5-3.3-.3-5.3 1.6-5.6 5z"/>`;
      out += `<path class="${leafCls}" d="M22 20.4c-2.8-.5-4.4-2.1-4.8-4.4 2.8-.3 4.5 1.4 4.8 4.4z"/>`;
      out += `<path class="${leafCls}" d="M22 18.6c2.4-.4 3.8-1.8 4.2-3.8-2.5-.3-3.9 1.2-4.2 3.8z"/>`;
    } else {
      out += `<path class="${stemCls}" d="M22 32V11"/>`;
      out += `<path class="${leafCls}" d="M22 27c-3.8-.6-6-2.8-6.4-5.8 3.7-.4 6 1.9 6.4 5.8z"/>`;
      out += `<path class="${leafCls}" d="M22 24.4c3.4-.5 5.4-2.5 5.8-5.2-3.4-.3-5.5 1.7-5.8 5.2z"/>`;
      out += `<path class="${leafCls}" d="M22 20c-3-.5-4.7-2.2-5.1-4.6 3-.3 4.8 1.5 5.1 4.6z"/>`;
      out += `<path class="${leafCls}" d="M22 17.6c2.6-.4 4.1-1.9 4.5-4-2.7-.3-4.2 1.3-4.5 4z"/>`;
      out += `<path class="${leafCls}" d="M22 14.4c-2.2-.4-3.4-1.6-3.7-3.4 2.2-.2 3.5 1.1 3.7 3.4z"/>`;
      out += `<path class="${leafCls}" d="M22 12.6c1.9-.3 3-1.4 3.3-2.9-2-.2-3.1 1-3.3 2.9z"/>`;
      if (stage === 3) out += '<circle class="sv-bud" cx="22" cy="8.6" r="3.1"/>';
      else {
        out += '<circle class="sv-flower" cx="22" cy="8" r="2.4"/><circle class="sv-flower" cx="18.6" cy="10.2" r="2.4"/>' +
          '<circle class="sv-flower" cx="25.4" cy="10.2" r="2.4"/><circle class="sv-flower" cx="19.4" cy="5.6" r="2.2"/>' +
          '<circle class="sv-flower" cx="24.6" cy="5.6" r="2.2"/><circle class="sv-bud" cx="22" cy="8.2" r="1.9"/>';
      }
    }
    return out + '</svg>';
  };

  const paintPlant = () => {
    const days = streakDays();
    document.querySelectorAll('.sv-plant').forEach(host => {
      const sig = String(days);
      if (host.dataset.sig === sig) return;
      host.dataset.sig = sig;
      host.innerHTML = plantSvg(days);
      host.title = days ? 'سلسلة ' + ar(days) + ' يوم' : 'السلسلة اتقطعت — النبتة ذبلت';
    });
  };

  const mountPlant = () => {
    // السلسلة بتظهر في صف «هدفي اليوم» (بيبان على الموبايل والكمبيوتر)، وكارت الإحصائيات بديل لو الصف مش موجود
    let host = null;
    const foot = document.querySelector('.app-page[data-app-page="home"] .daily-target-foot') || document.querySelector('.daily-target-foot');
    if (foot) {
      host = foot.querySelector('.sv-plant');
      if (!host) { host = document.createElement('span'); host.className = 'sv-plant'; foot.append(host); }
    } else {
      const stat = document.getElementById('homeStreakStat');
      if (stat) {
        host = stat.querySelector('.sv-plant');
        if (!host) { host = document.createElement('span'); host.className = 'sv-plant'; stat.append(host); }
      }
    }
    if (host) paintPlant();
    return !!host;
  };

  /* ---------- الشمعة ---------- */
  const candleEl = document.createElement('div');
  candleEl.className = 'sv-candle is-idle';
  candleEl.setAttribute('aria-hidden', 'true');
  candleEl.innerHTML =
    '<svg viewBox="0 0 60 130" preserveAspectRatio="xMidYMid meet">' +
    '<ellipse class="sv-base" cx="30" cy="120" rx="17" ry="4"/>' +
    '<g class="sv-wax-g">' +
    '<rect class="sv-wax" x="19" y="46" width="22" height="72" rx="3"/>' +
    '<path class="sv-melt" d="M19 48c2.4-3 5.2-2.2 7.4-.6 2.2 1.6 5 1.8 7.2-.4 1.6-1.6 4-1.8 7.4.2v3H19z"/>' +
    '<path class="sv-drip" d="M39.4 49c1.6 4.2 2.4 7 2.4 9.4 0 2-1.1 3-2.5 2.8-1.3-.2-1.7-1.4-1.4-3.2.4-2.6.9-5.6 1.5-9z"/>' +
    '<path class="sv-drip" d="M20.8 50c-1.2 3.4-1.7 5.6-1.7 7.4 0 1.6.8 2.4 1.9 2.3 1.1-.2 1.4-1.2 1.1-2.7-.3-2.1-.7-4.4-1.3-7z"/>' +
    '</g>' +
    '<g class="sv-flame-g">' +
    '<circle class="sv-glow" cx="30" cy="34" r="15"/>' +
    '<path class="sv-wick" d="M30 46v-5"/>' +
    '<g class="sv-flick">' +
    '<path class="sv-flame-outer" d="M30 18c4.6 5.4 7 9.4 7 13.2 0 4.6-3.1 7.8-7 7.8s-7-3.2-7-7.8c0-3.8 2.4-7.8 7-13.2z"/>' +
    '<path class="sv-flame-inner" d="M30 27c2.2 2.8 3.4 4.9 3.4 6.9 0 2.4-1.5 4-3.4 4s-3.4-1.6-3.4-4c0-2 1.2-4.1 3.4-6.9z"/>' +
    '</g></g>' +
    '<path class="sv-smoke" d="M30 30c3-4 1-6 3-9"/>' +
    '</svg>';

  const toLatin = text => String(text || '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

  const candleState = () => {
    const clock = document.getElementById('focusClock');
    const startBtn = document.getElementById('focusStart');
    const modeLabel = document.getElementById('focusModeLabel');
    if (!clock || !startBtn) return null;
    const label = (startBtn.textContent || '').trim();
    const studyMode = !modeLabel || /المذاكرة/.test(modeLabel.textContent || '');
    const match = toLatin(clock.textContent).match(/(\d+)\s*:\s*(\d+)/);
    const left = match ? Number(match[1]) * 60 + Number(match[2]) : 25 * 60;
    const running = label === 'إيقاف مؤقت';
    const paused = label === 'متابعة';
    return { left, running, paused, studyMode, label };
  };

  const paintCandle = () => {
    if (!candleEl.isConnected) return;
    const state = candleState();
    if (!state) return;
    const TOTAL = 25 * 60;
    const burned = Math.max(0, Math.min(1, (TOTAL - state.left) / TOTAL));
    const out = !state.studyMode || (state.left <= 0);
    const idle = !out && !state.running && !state.paused;
    const final = !out && !idle && state.left <= 60;
    candleEl.style.setProperty('--sv-burn', String((burned * 0.62).toFixed(4)));
    candleEl.style.setProperty('--sv-melt', String(Math.round(burned * 0.62 * 72)) + 'px');
    candleEl.classList.toggle('is-idle', idle);
    candleEl.classList.toggle('is-out', out);
    candleEl.classList.toggle('is-running', state.running && !out && !final);
    candleEl.classList.toggle('is-final', final);
    candleEl.classList.toggle('is-paused', state.paused && !out);
    candleEl.setAttribute('aria-hidden', 'true');
    const clockArea = candleEl.parentElement;
    if (clockArea) clockArea.dataset.candle = out ? 'out' : idle ? 'idle' : state.paused ? 'paused' : final ? 'final' : 'running';
  };

  const mountCandle = () => {
    const area = document.querySelector('.focus-clock-area');
    if (!area) return false;
    if (candleEl.parentElement !== area) area.append(candleEl);
    paintCandle();
    return true;
  };

  /* ---------- التشغيل ---------- */
  const refresh = () => { paintTower(); mountPlant(); mountCandle(); };

  const start = () => {
    mountTower();
    mountPlant();
    mountCandle();
    if (!document.getElementById('svTowerCard') || !document.querySelector('.focus-clock-area')) {
      let tries = 0;
      const timer = setInterval(() => {
        tries += 1;
        const okTower = !!document.getElementById('svTowerCard') || mountTower();
        const okCandle = !!document.querySelector('.focus-clock-area .sv-candle') || mountCandle();
        if ((okTower && okCandle) || tries > 40) clearInterval(timer);
      }, 250);
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();

  const baseRender = window.render;
  if (typeof baseRender === 'function') {
    window.render = function dsVisualsRender() {
      const out = baseRender.apply(this, arguments);
      try { refresh(); } catch (e) { console.warn('study-visuals', e); }
      return out;
    };
  }

  new MutationObserver(() => {
    if (!document.getElementById('svTowerCard') && document.querySelector('.app-page[data-app-page="home"]')) mountTower();
    if (!document.querySelector('.sv-plant')) mountPlant();
    if (!document.querySelector('.focus-clock-area .sv-candle')) mountCandle();
  }).observe(document.body, { childList: true, subtree: true });

  const baseFocusUi = window.updateFocusUi;
  if (typeof baseFocusUi === 'function') {
    window.updateFocusUi = function dsVisualsFocusUi() {
      const out = baseFocusUi.apply(this, arguments);
      try { paintCandle(); } catch (e) {}
      return out;
    };
  }
  document.addEventListener('click', event => {
    const target = event.target && event.target.closest ? event.target.closest('#focusStart, #focusReset') : null;
    if (target) setTimeout(() => { try { paintCandle(); } catch (e) {} }, 60);
  }, true);

  // تحديث السلسلة/الجلسات لما الصفحة ترجع للواجهة أو البيانات تتزامن
  window.addEventListener('focus', refresh);
  window.addEventListener('derasaty-synced', refresh);

  window.__dsVisuals = { refresh, tower: paintTower, plant: paintPlant, candle: paintCandle, streakDays, todaysSessions };
})();
