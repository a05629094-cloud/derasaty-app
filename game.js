/* دراستي — طبقة اللعبة: نقاط ومستويات وشارات وتحديات وترتيب + لعبة الأبواب
   كل النقاط بتتأخد من فعل حقيقي (جلسة خلصت، هدف اليوم، سلسلة، امتحان، بطاقة، باب صح).
   البيانات بتتحفظ في data.game جوه نفس ملف البيانات، فبتتزامن مع الحساب زي باقي التطبيق. */
(() => {
  if (window.__dsGame) return;
  window.__dsGame = true;

  const ar = v => String(v == null ? '' : v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = () => (typeof data !== 'undefined' && data ? data : (window.data || null));
  const dayKey = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const todayKey = () => dayKey(new Date());
  const saveNow = () => { try { if (typeof save === 'function') save(); } catch (e) {} };
  const toast = msg => { try { if (typeof showToast === 'function') showToast(msg); } catch (e) {} };

  /* ---------- المخزن ---------- */
  const G = () => {
    const d = store();
    if (!d) return null;
    if (!d.game || typeof d.game !== 'object') d.game = {};
    const g = d.game;
    g.xp = Number(g.xp) || 0;
    g.badges = g.badges && typeof g.badges === 'object' ? g.badges : {};
    g.challenges = Array.isArray(g.challenges) ? g.challenges : [];
    g.counters = Object.assign({ sessions: 0, cards: 0, quizzes: 0, questions: 0, lessons: 0 }, g.counters || {});
    g.best = g.best && typeof g.best === 'object' ? g.best : {};
    g.days = g.days && typeof g.days === 'object' ? g.days : {};
    g.log = Array.isArray(g.log) ? g.log : [];
    return g;
  };

  /* ---------- المستويات ---------- */
  const LEVELS = [0, 120, 320, 620, 1020, 1520, 2120, 2820, 3620, 4520, 5520, 6620];
  const levelInfo = xp => {
    let level = 1;
    for (let i = 0; i < LEVELS.length; i += 1) if (xp >= LEVELS[i]) level = i + 1;
    const floorXp = LEVELS[level - 1];
    const nextXp = LEVELS[level] != null ? LEVELS[level] : null;
    const span = nextXp != null ? nextXp - floorXp : 1;
    const into = xp - floorXp;
    return { level, floorXp, nextXp, into, span, pct: nextXp != null ? Math.min(100, Math.round(into / span * 100)) : 100, toNext: nextXp != null ? Math.max(0, nextXp - xp) : 0 };
  };

  /* ---------- النقاط ---------- */
  const XP = { session: 20, goal: 30, streak: 15, quiz: 25, card: 3, question: 5, door: 6 };
  let pendingLevel = 0;

  const addXp = (amount, reason) => {
    const g = G();
    if (!g || !amount) return;
    const before = levelInfo(g.xp).level;
    g.xp += amount;
    g.log.unshift({ at: new Date().toISOString(), xp: amount, reason });
    g.log = g.log.slice(0, 40);
    const after = levelInfo(g.xp).level;
    if (after > before) pendingLevel = after;
  };

  /* ---------- بيانات حقيقية للحساب ---------- */
  const totals = () => {
    const d = store() || {};
    const log = Array.isArray(d.focusLog) ? d.focusLog : [];
    const minutes = log.reduce((sum, e) => sum + (Number(e.minutes) || 0), 0);
    const cards = (d.subjects || []).reduce((sum, s) => sum + (Array.isArray(s.flashcards) ? s.flashcards.length : 0), 0);
    const lessonsDone = (d.subjects || []).reduce((sum, s) => sum + (Array.isArray(s.lessons) ? s.lessons.filter(l => l && l.done).length : 0), 0);
    return { log, minutes, cards, lessonsDone, sessions: log.length };
  };

  const todayStats = () => {
    const d = store() || {};
    const t = todayKey();
    const log = (Array.isArray(d.focusLog) ? d.focusLog : []).filter(e => e && e.finishedAt && dayKey(new Date(e.finishedAt)) === t);
    return { sessions: log.length, minutes: log.reduce((sum, e) => sum + (Number(e.minutes) || 0), 0), log };
  };

  const streakDays = () => {
    try { if (typeof currentStudyStreak === 'function') return Number(currentStudyStreak()) || 0; } catch (e) {}
    const d = store() || {};
    const active = new Set();
    Object.entries(d.week || {}).forEach(([k, v]) => { if (Number(v) > 0) active.add(k); });
    (d.focusLog || []).forEach(e => { if (e && e.finishedAt) active.add(dayKey(new Date(e.finishedAt))); });
    let c = new Date(); c.setHours(0, 0, 0, 0);
    if (!active.has(dayKey(c))) c.setDate(c.getDate() - 1);
    if (!active.has(dayKey(c))) return 0;
    let n = 0;
    while (active.has(dayKey(c)) && n < 3650) { n += 1; c.setDate(c.getDate() - 1); }
    return n;
  };

  /* ---------- الشارات ---------- */
  const BADGES = [
    { id: 'first-session', name: 'أول جلسة', hint: 'خلّص جلسة تركيز واحدة', icon: '🌱', test: s => s.totals.sessions >= 1 },
    { id: 'ten-sessions', name: 'عشرة جلسات', hint: 'خلّص ١٠ جلسات تركيز', icon: '📚', test: s => s.totals.sessions >= 10 },
    { id: 'streak-7', name: 'سبعة أيام ورا بعض', hint: 'حافظ على سلسلة ٧ أيام', icon: '🔥', test: s => s.streak >= 7 },
    { id: 'streak-30', name: 'شهر كامل', hint: 'سلسلة ٣٠ يوم متواصل', icon: '🏆', test: s => s.streak >= 30 },
    { id: 'hours-10', name: '١٠ ساعات مذاكرة', hint: 'اجمع ٦٠٠ دقيقة تركيز', icon: '⏳', test: s => s.totals.minutes >= 600 },
    { id: 'questions-100', name: '١٠٠ سؤال', hint: 'جاوب ١٠٠ سؤال في الامتحانات والأبواب', icon: '❓', test: s => s.counters.questions >= 100 },
    { id: 'night-owl', name: 'بومة الليل', hint: 'خلّص جلسة بعد الساعة ١١ بالليل', icon: '🌙', test: s => s.nightOwl },
    { id: 'early-bird', name: 'طير الصبح', hint: 'خلّص جلسة قبل الساعة ٧ الصبح', icon: '🌅', test: s => s.earlyBird },
    { id: 'cards-50', name: '٥٠ بطاقة', hint: 'اجمع ٥٠ بطاقة مراجعة', icon: '🃏', test: s => s.totals.cards >= 50 },
    { id: 'lessons-20', name: '٢٠ درس خلصوا', hint: 'علّم على ٢٠ درس كمكتمل', icon: '✅', test: s => s.totals.lessonsDone >= 20 },
    { id: 'quiz-10', name: '١٠ امتحانات', hint: 'خلّص ١٠ امتحانات تجريبية', icon: '🧪', test: s => s.counters.quizzes >= 10 },
    { id: 'door-25', name: 'عبرة ٢٥ باب', hint: 'عدّي ٢٥ باب صح في لعبة الأبواب', icon: '🚪', test: s => (s.g.doorCorrect || 0) >= 25 }
  ];

  const badgeState = () => {
    const g = G();
    const t = totals();
    const log = t.log;
    const nightOwl = log.some(e => { const h = new Date(e.finishedAt).getHours(); return h >= 23 || h < 2; });
    const earlyBird = log.some(e => new Date(e.finishedAt).getHours() < 7);
    const ctx = { totals: t, streak: streakDays(), counters: g.counters, g, nightOwl, earlyBird };
    return BADGES.map(b => ({ ...b, earned: !!g.badges[b.id], when: g.badges[b.id] || null, ok: !!b.test(ctx) }));
  };

  const checkBadges = (silentAward) => {
    const g = G();
    const earned = [];
    badgeState().forEach(b => {
      if (!b.earned && b.ok) { g.badges[b.id] = new Date().toISOString(); earned.push(b); }
    });
    if (earned.length) {
      const last = earned[earned.length - 1];
      if (!silentAward) {
        addXp(40 * earned.length, 'شارة: ' + last.name);
        toast('🏅 شارة جديدة: ' + last.name);
      }
    }
    return earned;
  };

  /* ---------- التزامن مع الأفعال الحقيقية ---------- */
  let syncing = false;
  const sync = (silent) => {
    if (syncing) return;
    syncing = true;
    try {
    const g = G();
    if (!g) return;
    const t = totals();
    // أول مرة اللعبة تشتغل: بناخد الوضع الحالي كخط أساس من غير ما ندي نقاط عن شغل قديم
    if (!g.initialized) {
      g.initialized = true;
      g.counters.sessions = t.sessions;
      g.counters.cards = t.cards;
      g.counters.lessons = t.lessonsDone;
      const tGoal = Math.max(15, Number((store() || {}).dailyGoalMinutes) || 60);
      const tToday = todayStats();
      const seen = g.days[todayKey()] || (g.days[todayKey()] = {});
      seen.goal = tToday.minutes >= tGoal;
      seen.streak = streakDays() || undefined;
      try { localStorage.setItem('derasaty-game-awarded-v1', JSON.stringify(g.counters)); } catch (e) {}
      checkBadges(true);
      saveNow();
      paintLine();
      return { g, changed: false };
    }
    // خط أساس محفوظ كمان في مفتاح مستقل، عشان ما نديش نقاط لنفس الجلسة مرتين لو البيانات اتزامنت أو اتعادت كتابتها
    let mirror = {};
    try { mirror = JSON.parse(localStorage.getItem('derasaty-game-awarded-v1') || '{}') || {}; } catch (e) { mirror = {}; }
    const c = g.counters;
    ['sessions', 'cards', 'lessons', 'quizzes', 'questions'].forEach(k => {
      c[k] = Math.max(Number(c[k]) || 0, Number(mirror[k]) || 0);
    });
    const writeMirror = () => { try { localStorage.setItem('derasaty-game-awarded-v1', JSON.stringify(c)); } catch (e) {} };
    let changed = false;
    if (t.sessions > c.sessions) { addXp(XP.session * (t.sessions - c.sessions), 'جلسة تركيز'); c.sessions = t.sessions; changed = true; }
    if (t.cards > c.cards) { addXp(XP.card * (t.cards - c.cards), 'بطاقات مراجعة'); c.cards = t.cards; changed = true; }
    if (t.lessonsDone > c.lessons) { c.lessons = t.lessonsDone; changed = true; }
    const today = todayStats();
    const goal = Math.max(15, Number((store() || {}).dailyGoalMinutes) || 60);
    const day = g.days[todayKey()] || (g.days[todayKey()] = {});
    if (!day.goal && today.minutes >= goal) { day.goal = true; addXp(XP.goal, 'هدف اليوم'); changed = true; }
    const streak = streakDays();
    if (streak > 0 && day.streak !== streak) {
      if (day.streak == null) addXp(XP.streak, 'سلسلة اليوم');
      day.streak = streak; changed = true;
    }
    const keys = Object.keys(g.days).sort();
    if (keys.length > 60) keys.slice(0, keys.length - 60).forEach(k => delete g.days[k]);
    const earned = checkBadges();
    writeMirror();
    if (changed || earned.length) saveNow();
    if (!silent && changed) paintLine();
    if (pendingLevel) {
      const lvl = pendingLevel; pendingLevel = 0;
      toast('🎉 وصلت للمستوى ' + ar(lvl) + '!');
      paintLine();
    }
    return { g, changed };
    } finally {
      syncing = false;
    }
  };

  /* ---------- التحديات ---------- */
  const CHALLENGES = [
    { id: 'three-sessions', name: '٣ جلسات النهاردة', hint: 'خلّص ٣ جلسات تركيز', xp: 40, target: 3, read: s => s.today.sessions },
    { id: 'hour-focus', name: 'ساعة تركيز', hint: 'اجمع ٦٠ دقيقة تركيز النهاردة', xp: 50, target: 60, read: s => s.today.minutes },
    { id: 'ten-questions', name: '١٠ أسئلة', hint: 'جاوب ١٠ أسئلة النهاردة (امتحان أو أبواب)', xp: 30, target: 10, read: s => (s.g.days[todayKey()] || {}).q || 0 }
  ];

  const challengeView = () => {
    const g = G();
    const today = todayStats();
    const ctx = { today, g };
    return CHALLENGES.map(c => {
      const active = g.challenges.find(x => x.id === c.id && x.date === todayKey());
      const progress = Math.min(c.target, Number(c.read(ctx)) || 0);
      const done = progress >= c.target;
      return { ...c, active: !!active, progress, done, claimed: !!(active && active.claimed) };
    });
  };

  const startChallenge = id => {
    const g = G();
    const c = CHALLENGES.find(x => x.id === id);
    if (!g || !c) return;
    g.challenges = g.challenges.filter(x => x.date === todayKey());
    if (!g.challenges.some(x => x.id === id)) g.challenges.push({ id, date: todayKey(), startedAt: new Date().toISOString(), claimed: false });
    saveNow(); toast('بدأنا التحدي: ' + c.name);
  };

  const claimChallenges = () => {
    const g = G();
    let paid = 0;
    challengeView().forEach(v => {
      if (v.active && v.done && !v.claimed) {
        const rec = g.challenges.find(x => x.id === v.id && x.date === todayKey());
        if (rec) { rec.claimed = true; addXp(v.xp, 'تحدي: ' + v.name); paid += v.xp; }
      }
    });
    if (paid) { saveNow(); toast('+' + ar(paid) + ' نقطة من التحديات'); }
    return paid;
  };

  /* ---------- الترتيب الأسبوعي ---------- */
  const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); const day = d.getDay(); d.setDate(d.getDate() - ((day + 1) % 7)); return d; };
  const weekMinutes = offset => {
    const d = store() || {};
    const start = weekStart(); start.setDate(start.getDate() + offset * 7);
    const end = new Date(start); end.setDate(end.getDate() + 7);
    return (Array.isArray(d.focusLog) ? d.focusLog : []).filter(e => {
      if (!e || !e.finishedAt) return false;
      const t = new Date(e.finishedAt);
      return t >= start && t < end;
    }).reduce((sum, e) => sum + (Number(e.minutes) || 0), 0);
  };

  const rankingView = () => {
    const mine = weekMinutes(0);
    const last = weekMinutes(-1);
    return { mine, last, diff: mine - last, solo: true };
  };

  /* ---------- ستايل ---------- */
  const style = document.createElement('style');
  style.textContent = `
  .gm-xp{display:flex;align-items:center;gap:8px;font:700 12px/1.6 Cairo,Tahoma,sans-serif;color:var(--ink-2,#3d584e)}
  .gm-line{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 0;padding:9px 12px;border:1px solid var(--line,#eae1d1);border-radius:14px;background:var(--card-2,#fbf5ea)}
  .gm-line b{font:800 13px/1.4 Cairo,Tahoma,sans-serif;color:var(--green,#1e4b3d)}
  .gm-line small{font:600 11px/1.5 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f)}
  .gm-line .gm-mini{flex:1;max-width:120px;height:6px;border-radius:99px;background:var(--line,#eae1d1);overflow:hidden}
  .gm-line .gm-mini i{display:block;height:100%;background:var(--green,#1e4b3d);border-radius:99px;transition:width .3s}
  .gm-hero{padding:14px;border-radius:16px;background:var(--green-soft,#e3ede6);border:1px solid var(--green-line,#cbddd0);margin:0 0 12px}
  .gm-hero b{display:block;font:800 26px/1.2 Cairo,Tahoma,sans-serif;color:var(--green,#1e4b3d)}
  .gm-hero span{font:600 12px/1.7 Cairo,Tahoma,sans-serif;color:var(--ink-2,#3d584e)}
  .gm-bar{height:9px;border-radius:99px;background:rgba(0,0,0,.08);overflow:hidden;margin:10px 0 6px}
  .gm-bar i{display:block;height:100%;background:var(--green,#1e4b3d);border-radius:99px;transition:width .35s}
  .gm-h{font:800 13px/1.6 Cairo,Tahoma,sans-serif;color:var(--ink,#14322b);margin:14px 0 8px}
  .gm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .gm-badge{display:flex;gap:9px;align-items:center;padding:9px 10px;border:1px solid var(--line,#eae1d1);border-radius:13px;background:var(--card-2,#fbf5ea)}
  .gm-badge i{font-style:normal;font-size:19px;filter:grayscale(1);opacity:.45}
  .gm-badge.on i{filter:none;opacity:1}
  .gm-badge.on{border-color:var(--green-line,#cbddd0);background:var(--green-soft,#e3ede6)}
  .gm-badge strong{display:block;font:700 11.5px/1.5 Cairo,Tahoma,sans-serif;color:var(--ink,#14322b)}
  .gm-badge small{display:block;font:600 10px/1.5 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f)}
  .gm-ch{display:flex;align-items:center;gap:10px;padding:10px 11px;border:1px solid var(--line,#eae1d1);border-radius:13px;margin:0 0 7px;background:var(--card-2,#fbf5ea)}
  .gm-ch div{flex:1;min-width:0}
  .gm-ch strong{display:block;font:700 12px/1.5 Cairo,Tahoma,sans-serif;color:var(--ink,#14322b)}
  .gm-ch small{display:block;font:600 10.5px/1.5 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f)}
  .gm-ch button{border:0;border-radius:10px;padding:7px 11px;background:var(--green,#1e4b3d);color:#fff;font:700 11px Cairo,Tahoma,sans-serif;cursor:pointer}
  .gm-ch button[disabled]{background:var(--line,#eae1d1);color:var(--muted,#63776f);cursor:default}
  .gm-rank{display:grid;grid-template-columns:1fr auto;gap:6px 10px;padding:11px 12px;border:1px solid var(--line,#eae1d1);border-radius:13px;background:var(--card-2,#fbf5ea)}
  .gm-rank b{font:800 15px/1.4 Cairo,Tahoma,sans-serif;color:var(--green,#1e4b3d)}
  .gm-rank small{font:600 10.5px/1.5 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f)}
  .gm-note{font:600 11px/1.8 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f);margin:8px 0 0}
  /* لعبة الأبواب */
  .dr-stage{position:relative;padding:6px 0 0}
  .dr-q{font:800 15px/1.85 Cairo,Tahoma,sans-serif;color:var(--ink,#14322b);margin:0 0 12px;text-align:center;white-space:pre-wrap}
  .dr-doors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .dr-door{position:relative;border:0;background:none;padding:0;cursor:pointer;display:block;text-align:center}
  .dr-door svg{display:block;width:100%;height:auto}
  .dr-door span{display:block;font:700 11px/1.5 Cairo,Tahoma,sans-serif;color:var(--ink,#14322b);margin:6px 2px 0;word-break:break-word}
  .dr-door[disabled]{cursor:default}
  .dr-door .dr-leaf{transition:transform .35s ease}
  .dr-door.open .dr-leaf{transform:translateX(-52%) rotateY(0)}
  .dr-door.wrong .dr-leaf{animation:drShake .3s ease 2}
  .dr-door.right{outline:0}
  .dr-door.right span{color:var(--green,#1e4b3d);font-weight:800}
  .dr-door.right{outline:3px solid var(--green,#1e4b3d);outline-offset:4px;border-radius:10px}
  .dr-door.wrong span{color:#b44343}
  @keyframes drShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
  .dr-fb{margin:12px 0 0;padding:11px 12px;border-radius:13px;font:600 12px/1.8 Cairo,Tahoma,sans-serif}
  .dr-fb.ok{background:var(--green-soft,#e3ede6);color:var(--green,#1e4b3d)}
  .dr-fb.no{background:#fbeceb;color:#9c3a2c}
  .dr-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;font:700 11.5px/1.6 Cairo,Tahoma,sans-serif;color:var(--muted,#63776f)}
  .dr-actions{display:flex;gap:8px;margin:12px 0 0}
  .dr-actions button{flex:1;min-height:42px;border:0;border-radius:12px;font:700 12.5px Cairo,Tahoma,sans-serif;cursor:pointer}
  .dr-actions .primary{background:var(--green,#1e4b3d);color:#fff}
  .dr-actions .ghost{background:var(--card-2,#fbf5ea);color:var(--ink,#14322b);border:1px solid var(--line,#eae1d1)}
  @media (prefers-reduced-motion:reduce){.dr-door .dr-leaf{transition:none}.dr-door.wrong .dr-leaf{animation:none}}
  @media (max-width:360px){.dr-doors{gap:5px}.dr-door span{font-size:10px}}
  `;
  document.head.append(style);

  /* ---------- سطر النقاط الصغير ---------- */
  const line = document.createElement('div');
  line.className = 'gm-line';
  line.id = 'gmPointsLine';
  const paintLine = () => {
    const g = G();
    if (!g) return;
    const info = levelInfo(g.xp);
    line.innerHTML =
      '<b>⚡ ' + esc(ar(g.xp)) + ' نقطة</b>' +
      '<span class="gm-mini"><i style="width:' + info.pct + '%"></i></span>' +
      '<small>' + (info.nextXp != null ? 'المستوى ' + esc(ar(info.level)) + ' · باقي ' + esc(ar(info.toNext)) + ' نقطة' : 'المستوى ' + esc(ar(info.level)) + ' · آخر مستوى') + '</small>';
  };

  const mountLine = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return false;
    paintLine();
    if (line.parentElement) return true;
    const stats = home.querySelector('.stats-grid');
    if (stats) stats.insertAdjacentElement('afterend', line);
    else {
      const tower = document.getElementById('svTowerCard');
      if (tower) tower.insertAdjacentElement('beforebegin', line);
      else home.prepend(line);
    }
    return true;
  };

  /* ---------- شاشة اللعبة ---------- */
  const openGame = () => {
    const sheet = window.dsSheet;
    if (typeof sheet !== 'function') return;
    const { body } = sheet('اللعبة');
    const paint = () => {
      const g = G();
      const info = levelInfo(g.xp);
      const badges = badgeState();
      const earned = badges.filter(b => b.earned).length;
      const chs = challengeView();
      const rank = rankingView();
      body.innerHTML =
        '<div class="gm-hero"><b>المستوى ' + esc(ar(info.level)) + '</b>' +
        '<span>' + esc(ar(g.xp)) + ' نقطة' + (info.nextXp != null ? ' · باقي ' + esc(ar(info.toNext)) + ' نقطة للمستوى ' + esc(ar(info.level + 1)) : ' · وصلت لآخر مستوى') + '</span>' +
        '<div class="gm-bar"><i style="width:' + info.pct + '%"></i></div></div>' +
        '<div class="dr-actions"><button class="primary" type="button" id="gmPlayDoors">🚪 العب لعبة الأبواب</button><button class="ghost" type="button" id="gmClaim">لمّ النقاط</button></div>' +
        '<h3 class="gm-h">الشارات (' + esc(ar(earned)) + ' من ' + esc(ar(badges.length)) + ')</h3>' +
        '<div class="gm-grid">' + badges.map(b =>
          '<div class="gm-badge' + (b.earned ? ' on' : '') + '"><i>' + b.icon + '</i><div><strong>' + esc(b.name) + '</strong><small>' +
          (b.earned ? 'اتفتحت ' + esc(ar(new Date(b.when).toLocaleDateString('ar-EG'))) : esc(b.hint)) + '</small></div></div>'
        ).join('') + '</div>' +
        '<h3 class="gm-h">تحديات النهاردة</h3>' +
        chs.map(c =>
          '<div class="gm-ch"><div><strong>' + esc(c.name) + '</strong><small>' +
          (c.active ? esc(ar(c.progress)) + ' من ' + esc(ar(c.target)) + (c.claimed ? ' · اتقبضت' : c.done ? ' · جاهزة' : '') : esc(c.hint) + ' · +' + esc(ar(c.xp)) + ' نقطة') +
          '</small></div><button type="button" data-ch="' + c.id + '"' + (c.active ? ' disabled' : '') + '>' + (c.active ? (c.claimed ? 'خلص' : c.done ? 'جاهز' : 'شغال') : 'ابدأ') + '</button></div>'
        ).join('') +
        '<h3 class="gm-h">ترتيبك الأسبوعي</h3>' +
        '<div class="gm-rank"><b>' + esc(ar(rank.mine)) + ' دقيقة</b><small>الأسبوع ده</small>' +
        '<b>' + esc(ar(rank.last)) + ' دقيقة</b><small>الأسبوع اللي فات</small></div>' +
        '<p class="gm-note">' + (rank.last ? (rank.diff >= 0 ? 'إنت كده أحسن من الأسبوع اللي فات بـ ' + esc(ar(Math.abs(rank.diff))) + ' دقيقة. ' : 'الأسبوع ده أقل من اللي فات بـ ' + esc(ar(Math.abs(rank.diff))) + ' دقيقة — لسه فيه وقت. ') : 'ده أول أسبوع ليك على دراستي، فالترتيب هنا بينك وبين نفسك. ') +
        'مفيش عندك أصحاب متزامنين في التطبيق لسه، فبنقارنك بأسبوعك اللي فات بدل ما نخترع لاعبين وهميين.</p>';

      body.querySelectorAll('[data-ch]').forEach(btn => btn.addEventListener('click', () => { startChallenge(btn.dataset.ch); paint(); }));
      const play = body.querySelector('#gmPlayDoors');
      if (play) play.addEventListener('click', () => openDoors());
      const claim = body.querySelector('#gmClaim');
      if (claim) claim.addEventListener('click', () => { const paid = claimChallenges(); sync(true); paint(); if (!paid) toast('مفيش نقاط جديدة دلوقتي'); });
    };
    sync(true);
    paint();
    return { body, paint };
  };

  /* ---------- بنك الأسئلة للأبواب ---------- */
  const norm = t => String(t || '').replace(/[\s\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
  const ambiguous = opts => {
    const ns = opts.map(norm);
    for (let i = 0; i < ns.length; i += 1) {
      if (!ns[i]) return true;
      for (let j = i + 1; j < ns.length; j += 1) {
        if (!ns[j]) return true;
        if (ns[i] === ns[j]) return true;
        if (ns[i].includes(ns[j]) || ns[j].includes(ns[i])) return true;
      }
    }
    return false;
  };
  const shuffle = list => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  const doorPool = subjectId => {
    const d = store() || {};
    const subject = (d.subjects || []).find(s => s.id === subjectId);
    const out = [];
    // بنك الأسئلة (منهج كيرو) — كل سؤال فيه إجابة واحدة واضحة
    const bank = window.__dsBankYears;
    if (bank) {
      const bankItems = [bank.y1, bank.y2].filter(Boolean).reduce((all, year) => all.concat(year.questions || []), []);
      bankItems.forEach(item => {
        if (!item || !item.q || !Array.isArray(item.options) || item.options.length < 3) return;
        if (typeof item.a !== 'number' || !item.options[item.a]) return;
        const correct = String(item.options[item.a]).trim();
        const wrong = item.options.filter((o, i) => i !== item.a).map(o => String(o).trim());
        out.push({ q: item.q, a: correct, wrong, why: item.why || '', from: 'بنك الأسئلة' });
      });
    }
    // بطاقات وملاحظات المادة
    if (subject) {
      const cards = (subject.flashcards || []).filter(c => c && String(c.question || '').trim() && String(c.answer || '').trim());
      cards.forEach(card => {
        const wrong = cards.filter(o => o !== card).map(o => String(o.answer).trim());
        if (wrong.length >= 2) out.push({ q: String(card.question).trim(), a: String(card.answer).trim(), wrong, why: '', from: 'بطاقات المراجعة' });
      });
      (subject.lessons || []).forEach(lesson => {
        const notes = String(lesson.notes || '').split(/[.؟!\n]+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 5);
        notes.forEach(sentence => {
          const words = sentence.split(/\s+/);
          let best = '';
          words.forEach(w => { if (w.length > best.length) best = w; });
          if (best.length < 4) return;
          const q = sentence.replace(best, '______');
          const wrong = notes.filter(o => o !== sentence).map(o => { let b = ''; o.split(/\s+/).forEach(w => { if (w.length > b.length) b = w; }); return b; }).filter(Boolean);
          if (wrong.length >= 2) out.push({ q: 'كمّل: ' + q, a: best, wrong, why: sentence, from: lesson.name || 'ملاحظات' });
        });
      });
    }
    // فلترة الغامض: لازم ٣ أبواب بإجابات مختلفة تمامًا
    const clean = [];
    out.forEach(item => {
      const options = shuffle([item.a].concat(shuffle(item.wrong).slice(0, 2)));
      if (options.length !== 3) return;
      if (ambiguous(options)) return;
      if (norm(item.a).length < 2) return;
      clean.push({ ...item, options, correct: options.indexOf(item.a) });
    });
    return shuffle(clean);
  };

  /* ---------- لعبة الأبواب ---------- */
  const doorSvg = (label, idx) => {
    const colors = ['#2c6a55', '#b0604a', '#3d6b88'];
    return '<svg viewBox="0 0 80 116" aria-hidden="true">' +
      '<rect x="2" y="2" width="76" height="112" rx="8" fill="' + colors[idx % 3] + '" opacity=".18"/>' +
      '<rect x="6" y="6" width="68" height="104" rx="6" fill="none" stroke="' + colors[idx % 3] + '" stroke-width="3"/>' +
      '<g class="dr-leaf"><rect x="9" y="9" width="62" height="98" rx="4" fill="' + colors[idx % 3] + '"/>' +
      '<circle cx="62" cy="60" r="3.4" fill="#fff" opacity=".85"/></g></svg>';
  };

  const openDoors = subjectId => {
    const sheet = window.dsSheet;
    if (typeof sheet !== 'function') return;
    const d = store() || {};
    const subjects = (d.subjects || []);
    let subject = subjects.find(s => s.id === subjectId) || null;
    const g = G();
    let pool = doorPool(subject ? subject.id : null);
    if (!pool.length && subjects.length) {
      for (const s of subjects) { const p = doorPool(s.id); if (p.length) { subject = s; pool = p; break; } }
    }
    const { body } = sheet('لعبة الأبواب');
    if (!pool.length) {
      body.innerHTML = '<div class="gm-hero"><b>مفيش أسئلة كفاية لسه</b><span>لعبة الأبواب بتحتاج أسئلة بإجابة واحدة واضحة: من بنك الأسئلة أو من بطاقاتك وملاحظات دروسك. ضيف بطاقات أو ملاحظات لمادة، أو افتح بنك الأسئلة، وبعدها ارجع هنا.</span></div>';
      return;
    }
    const state = { index: 0, q: null, picked: null, answered: false, score: 0, streak: 0, best: 0, key: subject ? subject.id : 'bank' };
    state.best = Number((g.best[state.key] || {}).streak) || 0;

    const next = () => {
      if (state.index >= pool.length) { render(true); return; }
      state.q = pool[state.index];
      state.picked = null; state.answered = false;
      render();
    };

    const recordAnswer = correct => {
      const g2 = G();
      const day = g2.days[todayKey()] || (g2.days[todayKey()] = {});
      day.q = (Number(day.q) || 0) + 1;
      g2.counters.questions = (Number(g2.counters.questions) || 0) + 1;
      if (correct) {
        g2.doorCorrect = (Number(g2.doorCorrect) || 0) + 1;
        state.score += 1; state.streak += 1;
        if (state.streak > state.best) {
          state.best = state.streak;
          g2.best[state.key] = { streak: state.best, at: new Date().toISOString() };
        }
        addXp(XP.door, 'باب صح');
      } else {
        state.streak = 0;
      }
      saveNow();
      sync(true);
    };

    const render = finished => {
      const g2 = G();
      if (finished) {
        body.innerHTML = '<div class="gm-hero"><b>' + esc(ar(state.score)) + ' صح</b><span>أطول سلسلة في الجولة: ' + esc(ar(state.best)) + ' · مجموع نقاطك: ' + esc(ar(g2.xp)) + '</span></div>' +
          '<div class="dr-actions"><button class="primary" type="button" id="drAgain">جولة تانية</button><button class="ghost" type="button" id="drClose">تمام</button></div>';
        body.querySelector('#drAgain').addEventListener('click', () => { state.index = 0; state.score = 0; state.streak = 0; pool = doorPool(subject ? subject.id : null); if (!pool.length) return openDoors(); next(); });
        body.querySelector('#drClose').addEventListener('click', () => { const dlg = body.closest('dialog'); if (dlg) dlg.close(); });
        return;
      }
      const q = state.q;
      body.innerHTML =
        '<div class="dr-top"><span>' + esc(subject ? subject.name : 'بنك الأسئلة') + '</span><span>سؤال ' + esc(ar(state.index + 1)) + ' · صح ' + esc(ar(state.score)) + ' · سلسلة ' + esc(ar(state.streak)) + '</span></div>' +
        '<p class="dr-q">' + esc(q.q) + '</p>' +
        '<div class="dr-doors" id="drDoors">' + q.options.map((opt, i) =>
          '<button class="dr-door" type="button" data-i="' + i + '" aria-label="باب ' + esc(ar(i + 1)) + ': ' + esc(opt) + '">' + doorSvg(opt, i) + '<span>' + esc(opt) + '</span></button>'
        ).join('') + '</div>' +
        '<div id="drFb"></div>' +
        (state.answered && state.picked !== q.correct ? '<div class="dr-actions"><button class="ghost" type="button" id="drRetry">جرّب تاني</button><button class="primary" type="button" id="drNext">كمّل</button></div>' : '');
      const doors = [...body.querySelectorAll('.dr-door')];
      const fb = body.querySelector('#drFb');
      if (state.answered) {
        doors.forEach((btn, i) => {
          btn.disabled = true;
          if (i === q.correct) btn.classList.add('right');
          if (i === state.picked) btn.classList.add('wrong');
        });
        fb.innerHTML = '<div class="dr-fb ' + (state.picked === q.correct ? 'ok' : 'no') + '">' +
          (state.picked === q.correct ? '✓ الباب اتفتح — الإجابة صح.' : '✗ الباب ده ما اتفتحش. الصح: ' + esc(q.a)) +
          (q.why ? '<br><small>' + esc(q.why) + '</small>' : '') + '</div>';
        const retry = body.querySelector('#drRetry');
        if (retry) retry.addEventListener('click', () => { state.answered = false; state.picked = null; render(); });
        const nx = body.querySelector('#drNext');
        if (nx) nx.addEventListener('click', () => { state.index += 1; next(); });
      } else {
        doors.forEach(btn => btn.addEventListener('click', () => walk(Number(btn.dataset.i))));
      }
      const walk = i => {
        if (state.answered) return;
        state.picked = i; state.answered = true;
        const correct = i === q.correct;
        recordAnswer(correct);
        const btn = doors[i];
        if (correct) {
          btn.classList.add('open');
          setTimeout(() => { state.index += 1; next(); }, 620);
        }
        render();
        if (correct) {
          const opened = body.querySelector('.dr-door[data-i="' + i + '"]');
          if (opened) opened.classList.add('open');
        }
      };
      body.onkeydown = event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const step = event.key === 'ArrowRight' ? -1 : 1;
          state.focusIdx = Math.max(0, Math.min(2, (state.focusIdx == null ? 1 : state.focusIdx) + step));
          doors[state.focusIdx].focus();
        }
      };
    };

    window.__dsGameApi.doorState = () => ({ correct: state.q ? state.q.correct : -1, index: state.index, score: state.score, streak: state.streak, answered: state.answered, options: state.q ? state.q.options : [] });
    next();
  };

  /* ---------- التركيب في التطبيق ---------- */
  const registerTools = () => {
    if (typeof window.dsAddTool !== 'function') return false;
    window.dsAddTool({ id: 'doors-game', icon: '🚪', label: 'لعبة الأبواب', open: () => openDoors() });
    return true;
  };

  const start = () => {
    mountLine();
    sync(true);
    if (!registerTools()) {
      let tries = 0;
      const t = setInterval(() => { tries += 1; if (registerTools() || tries > 40) clearInterval(t); }, 250);
    }
    if (!document.getElementById('gmPointsLine')) {
      let tries = 0;
      const t = setInterval(() => { tries += 1; if (mountLine() || tries > 40) clearInterval(t); }, 250);
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();

  const baseRender = window.render;
  if (typeof baseRender === 'function') {
    window.render = function dsGameRender() {
      const out = baseRender.apply(this, arguments);
      try { sync(true); paintLine(); mountLine(); } catch (e) { console.warn('game', e); }
      return out;
    };
  }

  new MutationObserver(() => {
    if (!document.getElementById('gmPointsLine') && document.querySelector('.app-page[data-app-page="home"]')) mountLine();
    if (typeof window.dsAddTool === 'function' && !document.querySelector('#dsToolsGrid [data-tool="doors-game"]')) registerTools();
  }).observe(document.body, { childList: true, subtree: true });

  line.addEventListener('click', () => openGame());
  line.style.cursor = 'pointer';
  line.setAttribute('role', 'button');
  line.setAttribute('tabindex', '0');
  line.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGame(); } });

  /* واجهة للاختبارات وللأدوات التانية (زي امتحان تجريبي) */
  window.__dsGameApi = { openGame, openDoors, sync, addXp, levelInfo, badgeState, challengeView, rankingView, startChallenge, claimChallenges, XP };
})();
