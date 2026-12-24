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
  /* لعبة الأبواب — عدّاء، صفحة كاملة، شكل واقعي */
  html.dr-lock{overflow:hidden!important;position:fixed!important;inset:0;width:100%;height:100%;overscroll-behavior:none}
  html.dr-lock body{overflow:hidden!important;overscroll-behavior:none}
  .dr-full{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;gap:7px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 8px);box-sizing:border-box;direction:rtl;background:radial-gradient(120% 70% at 50% -10%,#4a8a6c 0%,#2b6049 42%,#12332a 100%);touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
  .dr-bar{display:flex;align-items:flex-start;gap:8px}
  .dr-x{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(199,154,42,.5);background:linear-gradient(#1b4638,#123a2e);color:#fdf7e6;font:700 15px/1 Cairo,Tahoma,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.35)}
  .dr-q{flex:1;unicode-bidi:plaintext;font:800 19px/1.55 Cairo,Tahoma,sans-serif;color:#fdf7e6;margin:0;padding:9px 11px;border-radius:14px;background:linear-gradient(#1b4638,#143a2f);border:1px solid rgba(199,154,42,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 6px 16px rgba(0,0,0,.3);text-align:center;white-space:pre-wrap;text-shadow:0 1px 2px rgba(0,0,0,.5)}
  .dr-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font:700 12px/1.6 Cairo,Tahoma,sans-serif;color:#a9c9b9}
  .dr-arena{position:relative;flex:1;min-height:0;border-radius:18px;overflow:hidden;background:linear-gradient(#4d8d6e 0%,#2f6b54 21.8%,#1b4638 22.2%,#0e2a23 100%);box-shadow:inset 0 0 70px rgba(0,0,0,.45),0 10px 24px rgba(0,0,0,.35);touch-action:none;user-select:none;-webkit-user-select:none;outline:0}
  .dr-arena:focus-visible{box-shadow:inset 0 0 60px rgba(40,30,70,.16),0 0 0 3px var(--green-line,#cbddd0)}
  .dr-arena::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:70;background:radial-gradient(90% 55% at 50% 2%,rgba(255,236,180,.3),rgba(255,236,180,0) 60%),radial-gradient(110% 55% at 50% 108%,rgba(0,0,0,.5),rgba(0,0,0,0) 65%)}
  .dr-sky{position:absolute;inset:0 0 auto;height:22%;background:radial-gradient(70% 140% at 50% 0%,rgba(255,238,190,.55),rgba(255,238,190,0) 60%),linear-gradient(#54996f,#2f6b54);box-shadow:0 10px 22px rgba(0,0,0,.38),inset 0 -3px 0 rgba(199,154,42,.35)}
  .dr-prop{position:absolute;border-radius:4px}
  .dr-ground{position:absolute;inset:0}
  .dr-track{position:absolute;inset:0;width:100%;height:100%;display:block}
  .dr-glow{position:absolute;left:50%;top:20%;width:120px;height:60px;margin-left:-60px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.9),rgba(255,255,255,0));pointer-events:none}
  .dr-rung{position:absolute;height:3px;border-radius:99px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.75),rgba(255,255,255,0))}
  .dr-gate{position:absolute;width:120px;min-height:118px;padding:8px 6px 9px;border-radius:16px 16px 7px 7px;border:4px solid #c79a2a;background:radial-gradient(120% 70% at 50% 0%,rgba(255,255,255,.12),rgba(255,255,255,0) 62%),linear-gradient(#2a2036,#100b18 74%);box-shadow:inset 0 0 34px rgba(0,0,0,.85),inset 0 3px 0 rgba(255,255,255,.18);filter:drop-shadow(0 16px 12px rgba(0,0,0,.5));display:flex;align-items:flex-end;justify-content:center;text-align:center;transform-origin:50% 50%;will-change:transform,left,top;box-sizing:border-box;overflow:hidden}
  .dr-gate::before{content:'';position:absolute;inset:5px;border-radius:11px 11px 4px 4px;border:1px solid rgba(255,255,255,.22);pointer-events:none}
  .dr-gate::after{content:'';position:absolute;left:50%;top:7px;width:11px;height:11px;margin-left:-5.5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.55),rgba(255,255,255,.12));pointer-events:none}
  .dr-gate b{position:relative;z-index:2;direction:ltr;unicode-bidi:plaintext;text-align:center;font:800 13px/1.3 Cairo,Tahoma,sans-serif;max-height:4.2em;overflow:hidden;color:#123a2e;background:linear-gradient(#fdf7e6,#f0e4c8);border-radius:7px;padding:3px 6px;word-break:break-word;max-width:100%;box-shadow:0 2px 6px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.9)}
  .dr-gate.d1{border-color:#7fb894}
  .dr-gate.d2{border-color:#8fa8d8}
  .dr-gate.open{border-color:#3f9d74;background:radial-gradient(120% 90% at 50% 100%,#d8f7e4,#4c9d74 55%,#22553f 100%);box-shadow:0 0 0 3px rgba(47,125,94,.32),0 0 34px rgba(96,224,166,.55),inset 0 0 26px rgba(255,255,255,.4);animation:drOpen .42s ease}
  .dr-gate.right{border-color:#3f9d74;box-shadow:0 0 0 3px rgba(30,75,61,.3),0 0 22px rgba(96,224,166,.4)}
  .dr-gate.wrong{border-color:#b44343;background:radial-gradient(120% 70% at 50% 0%,rgba(255,255,255,.12),rgba(255,255,255,0) 60%),linear-gradient(#6d3a35,#2a1614 75%);animation:drShake .32s ease 2}
  .dr-hurdle{position:absolute;width:84px;height:52px;transform-origin:50% 50%;display:flex;flex-direction:column-reverse;gap:2px;align-items:center;will-change:transform,left,top;filter:drop-shadow(0 12px 9px rgba(0,0,0,.45))}
  .dr-hurdle::after{content:'';position:absolute;left:50%;bottom:-7px;width:96%;height:12px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(40,25,60,.42),rgba(40,25,60,.12) 70%,rgba(40,25,60,0))}
  .dr-hurdle i{display:block;height:15px;border-radius:3px 5px 5px 3px;width:100%;border-right:7px solid #f7ecd2;box-shadow:0 6px 10px rgba(0,0,0,.4),inset 0 -3px 0 rgba(0,0,0,.22),inset 0 2px 0 rgba(255,255,255,.4)}
  .dr-hurdle i:nth-child(2){width:92%}
  .dr-hurdle i:nth-child(3){width:97%}
  .dr-hurdle.hit i{background-image:linear-gradient(#d98a80,#a8483d)!important;background-color:#a8483d!important}
  .dr-shadow{position:absolute;width:42px;height:13px;border-radius:50%;background:radial-gradient(closest-side,rgba(35,20,60,.45),rgba(35,20,60,.16) 68%,rgba(35,20,60,0));transform:translateX(-50%);z-index:55;pointer-events:none;filter:blur(1.5px)}
  .dr-char{position:absolute;z-index:60;width:90px;height:108px;transform-origin:50% 86.7%;background-image:url(vio-sprites.png?v=vio1);background-size:990px 108px;background-repeat:no-repeat;background-position:0 0;transform:translateX(-50%);will-change:left,top,background-position;filter:drop-shadow(0 6px 8px rgba(0,0,0,.55)) drop-shadow(0 0 8px rgba(196,150,255,.45))}
  .dr-arena.hit{animation:drHit .32s ease 2}
  .dr-flash{position:absolute;inset:0;background:radial-gradient(80% 60% at 50% 80%,rgba(190,60,50,.22),rgba(190,60,50,.05));opacity:0;pointer-events:none;transition:opacity .25s}
  .dr-arena.hit .dr-flash{opacity:1}
.dr-go{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:75;font:800 20px/1.2 Cairo,Tahoma,sans-serif;color:#fdf7e6;background:rgba(10,38,30,.86);border:1px solid rgba(199,154,42,.6);border-radius:16px;padding:12px 18px;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.45);pointer-events:none}
  .dr-go small{display:block;font:700 11px/1.7 Cairo,Tahoma,sans-serif;color:#a9c9b9;margin-top:5px}
  .dr-pts{position:absolute;left:50%;top:50%;transform:translateX(-50%);font:800 16px/1 Cairo,Tahoma,sans-serif;color:#1e7a52;text-shadow:0 2px 6px rgba(255,255,255,.85),0 0 12px rgba(120,240,180,.6);opacity:0;pointer-events:none}
  .dr-pts.on{animation:drPts .8s ease forwards}
  @keyframes drOpen{0%,100%{margin-top:0}45%{margin-top:-7px}}
  @keyframes drShake{0%,100%{margin-left:0}25%{margin-left:-4px}75%{margin-left:4px}}
  @keyframes drHit{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
  @keyframes drPts{0%{opacity:0;margin-top:0}25%{opacity:1}100%{opacity:0;margin-top:-30px}}
  .dr-steer{display:flex;direction:ltr;gap:8px;margin:2px 0 0}
  .dr-steer button{flex:1;min-height:44px;border:1px solid rgba(199,154,42,.45);background:linear-gradient(#fdf7e6,#efe2c6);border-radius:13px;font:800 17px Cairo,Tahoma,sans-serif;color:#123a2e;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.35)}
  .dr-steer button:active{background:linear-gradient(#eef7f0,#e0ece4)}
  .dr-steer #drJump{flex:1.4}
  .dr-hint{font:600 11px/1.7 Cairo,Tahoma,sans-serif;color:#a9c9b9;text-align:center;margin:2px 0 0}
  .dr-fb{margin:2px 0 0;padding:11px 12px;border-radius:14px;font:600 12px/1.8 Cairo,Tahoma,sans-serif;box-shadow:0 4px 12px rgba(40,30,70,.1)}
  .dr-fb.ok{background:linear-gradient(#eaf6ee,#dcece2);color:var(--green,#1e4b3d)}
  .dr-fb.no{background:linear-gradient(#fceeec,#f8e2df);color:#9c3a2c}
  .dr-actions{display:flex;gap:8px;margin:2px 0 0}
  .dr-actions button{flex:1;min-height:44px;border:0;border-radius:13px;font:700 12.5px Cairo,Tahoma,sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(40,30,70,.14)}
  .dr-actions .primary{background:linear-gradient(#2a6a53,#1e4b3d);color:#fff}
  .dr-actions .ghost{background:linear-gradient(#fff,#f3f0e7);color:var(--ink,#14322b);border:1px solid rgba(30,75,61,.16)}
  @media (prefers-reduced-motion:reduce){.dr-arena.hit{animation:none}.dr-gate.open,.dr-gate.wrong{animation:none}.dr-pts.on{animation:none;opacity:1}}
  @media (max-width:360px){.dr-gate{width:88px}.dr-gate b{font-size:10px}.dr-q{font-size:14px}}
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
    const isProgramming = !subject || /برمج|حاسب|كود|coding|program/i.test(subject.name || '');
    if (bank && isProgramming) {
      const bankItems = [bank.y1, bank.y2].filter(Boolean).reduce((all, year) => all.concat(year.questions || []), []);
      bankItems.forEach(item => {
        if (!item || !item.q || !Array.isArray(item.options) || item.options.length < 3) return;
        if (typeof item.a !== 'number' || !item.options[item.a]) return;
        const correct = String(item.options[item.a]).trim();
        const wrong = item.options.filter((o, i) => i !== item.a).map(o => String(o).trim());
        out.push({ q: item.q, a: correct, wrong, why: item.why || '', from: 'بنك الأسئلة' });
      });
    }
    // بطاقات المادة: بس اللي إجابتها قصيرة ومحددة، عشان الأبواب تبقى إجابات مش جمل
    if (subject) {
      const cards = (subject.flashcards || [])
        .filter(c => c && String(c.question || '').trim() && String(c.answer || '').trim())
        .filter(c => { const a = String(c.answer).trim(); return a.length >= 2 && a.length <= 40; });
      cards.forEach(card => {
        const wrong = cards.filter(o => o !== card)
          .map(o => String(o.answer).trim())
          .filter(a => a.length <= 40);
        if (wrong.length >= 2) out.push({ q: String(card.question).trim(), a: String(card.answer).trim(), wrong, why: '', from: 'بطاقات المراجعة' });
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

  /* ---------- لعبة الأبواب (عدّاء) ---------- */
  const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  const openDoors = subjectId => {
    const sheet = window.dsSheet;
    if (typeof sheet !== 'function') return;
    const d = store() || {};
    const subjects = (d.subjects || []);
    let subject = subjects.find(s => s.id === subjectId) || null;
    const g = G();
    let pool = subject ? doorPool(subject.id) : [];
    if (!pool.length) {
      // من غير مادة محددة: نبدأ بالمادة اللي عندها أسئلة أكتر، ولو مفيش نرجع لبنك الأسئلة
      let best = null, bestPool = [];
      subjects.forEach(candidate => {
        const p = doorPool(candidate.id);
        if (p.length > bestPool.length) { best = candidate; bestPool = p; }
      });
      if (bestPool.length >= 1) { subject = best; pool = bestPool; }
      else if (subjects.length) { subject = null; pool = []; }
      else { subject = null; pool = doorPool(null); }
    }
    const overlay = document.createElement('div');
    overlay.className = 'dr-full';
    overlay.id = 'drOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'لعبة الأبواب');
    overlay.tabIndex = -1;
    document.documentElement.append(overlay);
    const startScroll = window.scrollY || 0;
    const hiddenChrome = [];
    const killBanner = () => {
      document.querySelectorAll('[data-ali-migrate],.insta-ov,.migrate-banner').forEach(el => {
        if (el.style.display === 'none') return;
        hiddenChrome.push([el, el.style.display]);
        el.style.display = 'none';
      });
    };
    killBanner();
    let chromeWatch = null;
    try { chromeWatch = new MutationObserver(killBanner); chromeWatch.observe(document.documentElement, { childList: true }); } catch (e) {}
    document.documentElement.classList.add('dr-lock');
    const body = overlay;
    let closed = false;
    let raf = 0;
    let onKey = null;
    const close = () => {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('dr-lock');
      if (onKey) window.removeEventListener('keydown', onKey);
      overlay.remove();
      if (chromeWatch) chromeWatch.disconnect();
      hiddenChrome.forEach(([el, d]) => { try { el.style.display = d; } catch (e) {} });
      try { window.scrollTo(0, startScroll); } catch (e) {}
    };
    if (!pool.length) {
      overlay.innerHTML = '<div class="dr-bar"><button class="dr-x" type="button" id="drCloseX" aria-label="اقفل">✕</button><p class="dr-q">لعبة الأبواب</p></div>' +
        '<div class="gm-hero"><b>مفيش أبواب جاهزة للمواد دي</b><span>لعبة الأبواب محتاجة كل سؤال بـ ٣ إجابات مختلفة تمامًا، عشان الإجابة الصح تبقى واحدة بس. ضيف بطاقات مراجعة إجاباتها قصيرة ومختلفة عن بعضها في المادة، أو افتح «بنك الأسئلة» لو المادة برمجة، وبعدها ارجع هنا.</span></div>';
      overlay.querySelector('#drCloseX').addEventListener('click', close);
      return;
    }

    const ROUND = Math.min(pool.length, 10);
    const state = { index: 0, total: ROUND, q: null, lane: 1, vis: 1, prog: 0, mode: 'run', score: 0, streak: 0, best: 0, key: subject ? subject.id : 'bank', picked: -1, hurdles: [1], jump: 0, vy: 0, air: false, hurdleDone: false, hitKind: '', enterT: 0, anim: 0, hitT: 0, wait: 2000 };
    state.best = Number((g.best[state.key] || {}).streak) || 0;

    body.innerHTML =
      '<div class="dr-bar"><button class="dr-x" type="button" id="drClose" aria-label="اقفل">✕</button><p class="dr-q" id="drQ"></p></div>' +
      '<div class="dr-top"><span>' + esc(subject ? subject.name : 'بنك الأسئلة') + '</span><span id="drMeta"></span></div>' +
      '<div class="dr-arena" id="drArena" tabindex="0" role="application" aria-label="مسار اللعبة: اسحب يمين وشمال عشان تدخل باب الإجابة الصح، ولفوق عشان تنط">' +
        '<div class="dr-sky" aria-hidden="true">' +
          '<i class="dr-prop" style="left:5%;top:14px;width:46px;height:62px;border-radius:5px;background:repeating-linear-gradient(90deg,#cfe3d6 0 4px,#e7c9a0 4px 7px,#b6d2c2 7px 10px),linear-gradient(160deg,#e6cfae,#b98f66);box-shadow:inset 0 0 0 2px rgba(255,255,255,.28),0 10px 14px rgba(60,40,60,.22)"></i>' +
          '<i class="dr-prop" style="right:8%;top:10px;width:20px;height:42px;border-radius:9px;background:linear-gradient(160deg,#9ed3a8,#4e8f63);box-shadow:inset -2px -3px 6px rgba(20,60,35,.35),0 8px 10px rgba(40,60,40,.22)"></i>' +
          '<i class="dr-prop" style="right:7%;top:54px;width:24px;height:13px;border-radius:3px 3px 5px 5px;background:linear-gradient(#d59a6f,#a9613c);box-shadow:0 6px 10px rgba(60,40,30,.25)"></i>' +
          '<i class="dr-prop" style="left:3.5%;top:82px;width:50px;height:11px;border-radius:2px;background:repeating-linear-gradient(90deg,#e0b3c7 0 7px,#9fc0dd 7px 14px,#e6d79a 14px 21px);box-shadow:0 6px 9px rgba(60,40,60,.22)"></i>' +
          '<i class="dr-glow"></i>' +
        '</div>' +
        '<div class="dr-ground" aria-hidden="true">' +
          '<svg class="dr-track" viewBox="0 0 100 100" preserveAspectRatio="none">' +
            '<defs>' +
              '<linearGradient id="drSideG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#215542"></stop><stop offset="100%" stop-color="#0d2a22"></stop></linearGradient>' +
              '<linearGradient id="drPathG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e8c9"></stop><stop offset="55%" stop-color="#e2cda4"></stop><stop offset="100%" stop-color="#c3a877"></stop></linearGradient>' +
            '</defs>' +
            '<polygon points="0,100 100,100 64,22 36,22" fill="url(#drSideG)"></polygon>' +
            '<polygon points="0,100 100,100 62,22 38,22" fill="url(#drPathG)"></polygon>' +
            '<polygon points="0,100 6,100 38,22 36,22" fill="rgba(0,0,0,.3)"></polygon>' +
            '<polygon points="100,100 94,100 64,22 62,22" fill="rgba(0,0,0,.3)"></polygon>' +
            '<polygon points="0,100 100,100 100,94 0,94" fill="rgba(0,0,0,.22)"></polygon>' +
            '<line x1="41.4" y1="22" x2="31" y2="100" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="1.6 3.4" opacity=".62"></line>' +
            '<line x1="58.6" y1="22" x2="69" y2="100" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="1.6 3.4" opacity=".62"></line>' +
          '</svg>' +
          '<div id="drRungs" aria-hidden="true"></div>' +
        '</div>' +
        '<div id="drHurdles" aria-hidden="true"></div>' +
        '<div id="drGates"></div>' +
        '<div class="dr-shadow" id="drShadow" aria-hidden="true"></div>' +
        '<div class="dr-char" id="drChar" aria-hidden="true"></div>' +
        '<div class="dr-flash" aria-hidden="true"></div>' +
        '<div class="dr-go" id="drGo" style="display:none">استعد…</div>' +
        '<div class="dr-pts" id="drPts">+٦</div>' +
      '</div>' +
      '<div class="dr-steer"><button type="button" id="drLeft" aria-label="اتحرك شمال">◀</button><button type="button" id="drJump" aria-label="نط فوق الكتب">نط ⤒</button><button type="button" id="drRight" aria-label="اتحرك يمين">▶</button></div>' +
      '<p class="dr-hint">اسحب في أي حتة على الشاشة: يمين وشمال يغيّر الحارة، ولفوق ينط فوق الكتب.</p>' +
      '<div id="drFb" aria-live="polite"></div>' +
      '<div id="drActions"></div>';

    const arena = body.querySelector('#drArena');
    const gatesWrap = body.querySelector('#drGates');
    const rungsWrap = body.querySelector('#drRungs');
    const charEl = body.querySelector('#drChar');
    const metaEl = body.querySelector('#drMeta');
    const qEl = body.querySelector('#drQ');
    const fbEl = body.querySelector('#drFb');
    const actEl = body.querySelector('#drActions');
    const ptsEl = body.querySelector('#drPts');
    const hurdlesWrap = body.querySelector('#drHurdles');
    const shadowEl = body.querySelector('#drShadow');
    const goEl = body.querySelector('#drGo');

    const still = reducedMotion();
    const rungs = [];
    if (!still) {
      for (let i = 0; i < 5; i += 1) {
        const el = document.createElement('i');
        el.className = 'dr-rung';
        rungsWrap.append(el);
        rungs.push({ el, phase: i / 5 });
      }
    }

    let gateEls = [];
    let hurdleEls = [];
    let lastTs = 0;
    let rungOffset = 0;

    const GEO = () => {
      const W = arena.clientWidth || 320;
      const H = arena.clientHeight || 286;
      return { W, H, cx: W / 2, hy: H * 0.22, py: H * 0.84 };
    };
    const depth = t => Math.pow(Math.max(0, Math.min(1, t)), 1.15);
    const spread = t => 0.06 + 0.285 * depth(t);
    const HURDLE_K = 1.6;
    const HURDLE_AT = 0.93 / HURDLE_K;

    const sprite = frame => {
      charEl.style.backgroundPositionX = (-frame * 90) + 'px';
    };

    const paint = () => {
      const { W, cx, hy, py } = GEO();
      const d = depth(state.prog);
      const y = hy + (py - hy) * d;
      const s = 0.42 + 0.58 * d;
      gateEls.forEach((el, i) => {
        el.style.left = (cx + (i - 1) * spread(state.prog) * W) + 'px';
        el.style.top = y + 'px';
        el.style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
        el.style.opacity = String(0.4 + 0.6 * d);
        el.style.zIndex = String(10 + Math.round(d * 40));
      });
      const charX = cx + (state.vis - 1) * 0.345 * W;
      charEl.style.left = charX + 'px';
      ptsEl.style.left = charX + 'px';
      shadowEl.style.left = charX + 'px';
      shadowEl.style.top = (py + 21) + 'px';
      shadowEl.style.transform = 'translateX(-50%) scale(' + (1 - Math.min(0.42, state.jump / 150)).toFixed(2) + ')';
      shadowEl.style.opacity = String(1 - Math.min(0.55, state.jump / 170));
      if (state.mode === 'pass' && state.q) {
        const k = Math.min(1, state.enterT / 620);
        const tx = cx + (state.q.correct - 1) * spread(state.prog) * W;
        const fromTop = py + 22 - 93.6 - state.jump;
        const intoTop = y - 30;
        charEl.style.top = (fromTop + (intoTop - fromTop) * k) + 'px';
        charEl.style.left = (charX + (tx - charX) * k) + 'px';
        charEl.style.transform = 'translateX(-50%) scale(' + (1 - 0.62 * k).toFixed(2) + ')';
        charEl.style.opacity = String(k < 0.45 ? 1 : Math.max(0, 1 - (k - 0.45) / 0.45));
        shadowEl.style.opacity = '0';
      } else {
        charEl.style.top = (py + 22 - 93.6 - state.jump) + 'px';
        charEl.style.transform = 'translateX(-50%) scale(1)';
        charEl.style.opacity = '1';
      }
      const hp = state.prog * HURDLE_K;
      hurdleEls.forEach((el, i) => {
        if (hp > 1.02) { el.style.display = 'none'; return; }
        el.style.display = 'flex';
        const hd = depth(hp);
        el.style.left = (cx + (state.hurdles[i] - 1) * spread(hp) * W) + 'px';
        el.style.top = (hy + (py - hy) * hd) + 'px';
        el.style.transform = 'translate(-50%,-50%) scale(' + (0.38 + 0.62 * hd).toFixed(3) + ')';
        el.style.opacity = String(0.5 + 0.5 * hd);
        el.style.zIndex = String(12 + Math.round(hd * 38));
      });
      rungs.forEach(r => {
        const t = (r.phase + rungOffset) % 1;
        const dd = depth(t);
        const half = (0.06 + 0.285 * dd) * W * 1.5;
        r.el.style.top = (hy + (py + 16 - hy) * dd) + 'px';
        r.el.style.left = (cx - half) + 'px';
        r.el.style.width = (half * 2) + 'px';
        r.el.style.opacity = String(0.12 + 0.5 * dd);
      });
    };

    const speedMs = () => {
      const lv = levelInfo((G() || {}).xp || 0).level;
      return Math.max(3000, 5200 - (lv - 1) * 260);
    };

    const recordAnswer = correct => {
      const g2 = G();
      const day = g2.days[todayKey()] || (g2.days[todayKey()] = {});
      day.q = (Number(day.q) || 0) + 1;
      g2.counters.questions = (Number(g2.counters.questions) || 0) + 1;
      if (correct) {
        g2.doorCorrect = (Number(g2.doorCorrect) || 0) + 1;
        state.score += 1;
        state.streak += 1;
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

    const meta = () => {
      metaEl.textContent = 'باب ' + ar(state.index + 1) + ' من ' + ar(state.total) + ' · صح ' + ar(state.score) + ' · سلسلة ' + ar(state.streak);
    };

    const jump = () => {
      if (state.mode !== 'run' || state.air) return;
      state.air = true;
      state.vy = -0.332;
      state.jump = 0.1;
    };

    const hurdleHit = lane => {
      state.mode = 'stop';
      state.hitKind = 'hurdle';
      state.picked = lane;
      arena.classList.add('hit');
      const hIdx = state.hurdles.indexOf(lane);
      if (hIdx !== -1 && hurdleEls[hIdx]) hurdleEls[hIdx].classList.add('hit');
      fbEl.innerHTML = '<div class="dr-fb no">✗ خبطت في الكتب. نط فوق الكتب — اسحب لفوق أو دوس «نط».</div>';
      actEl.innerHTML = '<div class="dr-actions"><button class="ghost" type="button" id="drRetry">جرّب تاني</button><button class="primary" type="button" id="drNext">كمّل</button></div>';
      actEl.querySelector('#drRetry').addEventListener('click', retry);
      actEl.querySelector('#drNext').addEventListener('click', () => { state.index += 1; next(); });
      meta();
    };

    const judge = () => {
      const q = state.q;
      state.prog = 0.93;
      const hit = state.lane === q.correct;
      state.picked = state.lane;
      recordAnswer(hit);
      if (hit) {
        state.mode = 'pass';
        state.enterT = 0;
        gateEls[q.correct].classList.add('open');
        fbEl.innerHTML = '<div class="dr-fb ok">✓ الباب اتفتح — «' + esc(q.a) + '» صح.' + (q.why ? '<br><small>' + esc(q.why) + '</small>' : '') + '</div>';
        ptsEl.classList.remove('on');
        void ptsEl.offsetWidth;
        ptsEl.classList.add('on');
        meta();
        setTimeout(() => { if (state.mode === 'pass') { state.index += 1; next(); } }, 1000);
      } else {
        state.mode = 'stop';
        arena.classList.add('hit');
        gateEls[state.lane].classList.add('wrong');
        gateEls[q.correct].classList.add('right');
        fbEl.innerHTML = '<div class="dr-fb no">✗ الباب ده مقفل. الصح: ' + esc(q.a) + (q.why ? '<br><small>' + esc(q.why) + '</small>' : '') + '</div>';
        actEl.innerHTML = '<div class="dr-actions"><button class="ghost" type="button" id="drRetry">جرّب تاني</button><button class="primary" type="button" id="drNext">كمّل</button></div>';
        actEl.querySelector('#drRetry').addEventListener('click', retry);
        actEl.querySelector('#drNext').addEventListener('click', () => { state.index += 1; next(); });
        meta();
      }
    };

    const tick = ts => {
      if (!body.isConnected) { cancelAnimationFrame(raf); return; }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(60, ts - lastTs);
      lastTs = ts;
      if (state.mode === 'pass') state.enterT += dt;
      if (state.mode === 'stop') state.hitT += dt;
      state.anim += dt;
      if (state.mode === 'stop') sprite(state.hitT > 260 ? 10 : 9);
      else if (state.air) sprite(state.vy < 0 ? 7 : 8);
      else sprite(1 + Math.floor(state.anim / 70) % 6);
      if (state.mode === 'run' && state.wait > 0) {
        state.wait -= dt;
        const left = Math.max(1, Math.ceil(state.wait / 1000));
        goEl.style.display = 'block';
        goEl.innerHTML = 'استعد… ' + esc(ar(left)) + '<small>اقرا السؤال قبل ما تجري</small>';
        sprite(0);
        paint();
        raf = requestAnimationFrame(tick);
        return;
      }
      if (goEl.style.display !== 'none') goEl.style.display = 'none';
      if (state.mode === 'run') {
        state.prog += dt / speedMs();
        if (!still) rungOffset = (rungOffset + dt / 900) % 1;
        state.vis += (state.lane - state.vis) * Math.min(1, dt / 85);
        if (state.air) {
          state.vy += 0.00102 * dt;
          state.jump -= state.vy * dt;
          if (state.jump <= 0) { state.jump = 0; state.vy = 0; state.air = false; }
        }
        if (!state.hurdleDone && state.prog >= HURDLE_AT) {
          state.hurdleDone = true;
          const laneNow = Math.max(0, Math.min(2, Math.round(state.vis)));
          if (state.hurdles.indexOf(laneNow) !== -1 && state.jump < 18) hurdleHit(laneNow);
        }
        if (state.mode === 'run' && state.prog >= 0.93) judge();
      }
      paint();
      raf = requestAnimationFrame(tick);
    };

    const paintQuestion = () => {
      const q = state.q;
      qEl.textContent = q.q;
      meta();
      gatesWrap.innerHTML = '';
      gateEls = q.options.map((opt, i) => {
        const el = document.createElement('div');
        el.className = 'dr-gate d' + i;
        el.dataset.i = String(i);
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', 'باب ' + ar(i + 1) + ': ' + opt);
        el.innerHTML = '<b>' + esc(opt) + '</b>';
        gatesWrap.append(el);
        return el;
      });
      paint();
    };

    const retry = () => {
      state.lane = 1; state.vis = 1; state.prog = 0; state.mode = 'run'; state.picked = -1;
      state.jump = 0; state.vy = 0; state.air = false; state.hurdleDone = false; state.hitKind = ''; state.enterT = 0; state.anim = 0; state.hitT = 0; state.wait = 700;
      arena.classList.remove('hit');
      gateEls.forEach(el => el.classList.remove('wrong', 'right', 'open'));
      hurdleEls.forEach(el => el.classList.remove('hit'));
      fbEl.innerHTML = '';
      actEl.innerHTML = '';
      paint();
      try { arena.focus({ preventScroll: true }); } catch (e) {}
    };

    const finish = () => {
      const g2 = G();
      body.innerHTML = '<div class="gm-hero"><b>' + esc(ar(state.score)) + ' من ' + esc(ar(state.total)) + '</b><span>أطول سلسلة في الجولة: ' + esc(ar(state.best)) + ' · مجموع نقاطك: ' + esc(ar(g2.xp)) + '</span></div>' +
        '<div class="dr-actions"><button class="primary" type="button" id="drAgain">جولة تانية</button><button class="ghost" type="button" id="drClose2">تمام</button></div>';
      body.querySelector('#drAgain').addEventListener('click', () => { openDoors(subject ? subject.id : null); });
      body.querySelector('#drClose2').addEventListener('click', close);
    };

    const next = () => {
      cancelAnimationFrame(raf);
      if (state.index >= state.total) { finish(); return; }
      state.q = pool[state.index];
      state.lane = 1; state.vis = 1; state.prog = 0; state.mode = 'run'; state.picked = -1;
      state.jump = 0; state.vy = 0; state.air = false; state.hurdleDone = false; state.hitKind = ''; state.enterT = 0; state.anim = 0; state.hitT = 0; state.wait = 2000;
      state.hurdles = [Math.floor(Math.random() * 3)];
      hurdlesWrap.innerHTML = '';
      hurdleEls = state.hurdles.map(lane => {
        const el = document.createElement('div');
        el.className = 'dr-hurdle';
        el.dataset.lane = String(lane);
        el.innerHTML = '<i style="background:#e3b3c8"></i><i style="background:#9fc0dd"></i><i style="background:#e6d79a"></i>';
        hurdlesWrap.append(el);
        return el;
      });
      arena.classList.remove('hit');
      fbEl.innerHTML = '';
      actEl.innerHTML = '';
      paintQuestion();
      lastTs = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    const steer = dir => {
      if (state.mode !== 'run') return;
      state.lane = Math.max(0, Math.min(2, state.lane + dir));
    };

    body.querySelector('#drClose').addEventListener('click', close);
    body.querySelector('#drLeft').addEventListener('click', () => steer(-1));
    body.querySelector('#drRight').addEventListener('click', () => steer(1));
    body.querySelector('#drJump').addEventListener('click', () => jump());

    let px0 = null, py0 = null;
    const onDown = e => {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      px0 = e.clientX; py0 = e.clientY;
      try { overlay.setPointerCapture(e.pointerId); } catch (err) {}
    };
    const onMove = e => {
      if (px0 == null) return;
      const dx = e.clientX - px0;
      const dy = e.clientY - py0;
      if (dy <= -26 && Math.abs(dy) > Math.abs(dx)) { jump(); px0 = e.clientX; py0 = e.clientY; return; }
      if (Math.abs(dx) >= 26) { steer(dx > 0 ? 1 : -1); px0 = e.clientX; py0 = e.clientY; }
    };
    const onUp = () => { px0 = null; py0 = null; };
    overlay.addEventListener('pointerdown', onDown);
    overlay.addEventListener('pointermove', onMove);
    overlay.addEventListener('pointerup', onUp);
    overlay.addEventListener('pointercancel', onUp);
    overlay.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

    onKey = e => {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); steer(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); steer(-1); }
      else if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); jump(); }
    };
    window.addEventListener('keydown', onKey);
    try { overlay.focus({ preventScroll: true }); } catch (e) {}

    window.__dsGameApi.doorState = () => ({ correct: state.q ? state.q.correct : -1, index: state.index, total: state.total, score: state.score, streak: state.streak, answered: state.mode !== 'run', lane: state.lane, prog: state.prog, mode: state.mode, hitKind: state.hitKind, jump: Math.round(state.jump), air: state.air, enterT: Math.round(state.enterT), wait: Math.round(state.wait), hurdles: state.hurdles.slice(), hurdleDone: state.hurdleDone, options: state.q ? state.q.options : [] });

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
