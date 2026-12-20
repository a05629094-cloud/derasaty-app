/* دراستي — مذاكرة جماعية: غرفة بكود، مؤقت واحد للكل، ومين شغال دلوقتي */
(() => {
  if (window.__dsRoom || typeof window.dsSheet !== 'function') return;
  window.__dsRoom = true;
  const { esc, num, ar } = window.dsHelpers;

  const cfg = window.DARASTY_SUPABASE || {};
  const client = (window.supabase && typeof window.supabase.createClient === 'function' && cfg.url && cfg.publishableKey)
    ? window.supabase.createClient(cfg.url, cfg.publishableKey) : null;
  const me = {
    id: 'u' + Math.random().toString(36).slice(2, 9),
    name: ((data.profile && data.profile.name) || 'طالب')
  };
  const codeFromLink = () => {
    const match = String(location.hash || '').match(/dsroom=([A-Za-z0-9]{4,8})/);
    return match ? match[1].toUpperCase() : '';
  };
  const makeCode = () => {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 5; i += 1) out += letters[Math.floor(Math.random() * letters.length)];
    return out;
  };
  const clockText = ms => {
    const total = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return ar(String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  };

  const openRoom = code => {
    const { dialog, body } = window.dsSheet('مذاكرة جماعية · ' + code);
    let channel = null;
    let peers = {};
    let state = { startAt: 0, minutes: 25, by: '' };
    let ticker = null;
    let connected = false;

    const paintPeers = () => {
      const host = body.querySelector('#dsRoomPeers');
      if (!host) return;
      const list = Object.values(peers).flat();
      host.innerHTML = list.length
        ? list.map(person => '<span class="ds-chip">👤 ' + esc(person.name || 'طالب') + '</span>').join(' ')
        : '<span class="ds-note">مفيش حد ظاهر لسه.</span>';
    };
    const paintTimer = () => {
      const host = body.querySelector('#dsRoomClock');
      if (!host) return;
      if (!state.startAt) { host.textContent = 'لسه ما بدأنا'; return; }
      const left = state.startAt + state.minutes * 60000 - Date.now();
      host.textContent = left > 0 ? clockText(left) : 'خلص الوقت ✅';
      host.classList.toggle('late', left <= 0);
    };
    const send = payload => { if (channel) { try { channel.send({ type: 'broadcast', event: 'timer', payload }); } catch { /* ignore */ } } };

    body.innerHTML =
      '<p class="ds-note">ابعت الكود لصاحبك، وهو يدخل بيه من نفس الأداة. المؤقت واحد عند الكل، وتشوفوا مين شغال دلوقتي.</p>' +
      '<div class="ds-row" style="margin-top:10px"><span class="ds-chip" style="font-size:14px;padding:10px 14px">كود الغرفة: ' + esc(code) + '</span><button class="ds-btn ghost" type="button" id="dsRoomCopy">انسخ اللينك</button></div>' +
      '<p class="ds-exam-clock" id="dsRoomClock" style="display:block;text-align:center;margin:14px 0 6px">لسه ما بدأنا</p>' +
      '<div class="ds-row" style="justify-content:center"><button class="ds-btn" type="button" id="dsRoomStart25">٢٥ دقيقة</button><button class="ds-btn ghost" type="button" id="dsRoomStart45">٤٥ دقيقة</button><button class="ds-btn ghost" type="button" id="dsRoomStart60">ساعة</button></div>' +
      '<div class="ds-row" style="margin-top:14px"><strong style="font:700 12px Cairo,Tahoma,sans-serif">مين شغال دلوقتي</strong></div>' +
      '<div class="ds-row" id="dsRoomPeers"></div>' +
      '<p class="ds-note" id="dsRoomState"></p>';

    const stateLabel = body.querySelector('#dsRoomState');
    const copyButton = body.querySelector('#dsRoomCopy');
    if (copyButton) copyButton.addEventListener('click', async () => {
      const link = location.origin + location.pathname + '#dsroom=' + code;
      try { await navigator.clipboard.writeText(link); copyButton.textContent = 'اتنسخ ✅'; }
      catch { copyButton.textContent = link; }
    });

    const startWith = minutes => {
      state = { startAt: Date.now(), minutes, by: me.name };
      send(state);
      paintTimer();
    };
    ['25', '45', '60'].forEach(minutes => {
      const button = body.querySelector('#dsRoomStart' + minutes);
      if (button) button.addEventListener('click', () => startWith(Number(minutes)));
    });

    if (!client) {
      if (stateLabel) stateLabel.textContent = 'الغرفة شغالة عندك بس دلوقتي (الإنترنت أو المزامنة مش متاحة)، والمؤقت هيمشي عندك لوحدك.';
      ticker = setInterval(paintTimer, 1000);
      dialog.addEventListener('close', () => clearInterval(ticker));
      return;
    }

    try {
      channel = client.channel('ds-study-room-' + code, { config: { presence: { key: me.id }, broadcast: { self: false } } });
      channel.on('presence', { event: 'sync' }, () => { peers = channel.presenceState() || {}; paintPeers(); });
      channel.on('broadcast', { event: 'timer' }, ({ payload }) => { if (payload) { state = payload; paintTimer(); } });
      channel.on('broadcast', { event: 'ask' }, () => { if (state.startAt) send(state); });
      channel.subscribe(status => {
        connected = status === 'SUBSCRIBED';
        if (stateLabel) stateLabel.textContent = connected ? 'متصل — أي حد يدخل بالكود هيشوف نفس المؤقت.' : 'بيحاول يتصل…';
        if (connected) {
          channel.track({ name: me.name, since: Date.now() }).catch(() => null);
          channel.send({ type: 'broadcast', event: 'ask', payload: { from: me.id } });
        }
      });
    } catch (error) {
      if (stateLabel) stateLabel.textContent = 'الغرفة شغالة عندك بس دلوقتي.';
    }
    ticker = setInterval(paintTimer, 1000);
    dialog.addEventListener('close', () => {
      clearInterval(ticker);
      try { channel && channel.unsubscribe(); } catch { /* ignore */ }
    });
  };

  const openSheet = () => {
    const preset = codeFromLink();
    if (preset) { openRoom(preset); return; }
    const { body } = window.dsSheet('مذاكرة جماعية');
    body.innerHTML =
      '<p class="ds-note">غرفة واحدة ليك ولصاحبك: مؤقت واحد بيعد عند الاتنين، وتشوفوا مين فاتح وشغال.</p>' +
      '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsRoomNew">اعمل غرفة جديدة</button></div>' +
      '<label class="ds-label">أو ادخل بكود<input class="ds-input" id="dsRoomCode" placeholder="مثال: K7M2P" maxlength="8" style="margin-top:6px"></label>' +
      '<div class="ds-row"><button class="ds-btn ghost" type="button" id="dsRoomJoin">دخول</button></div>' +
      '<p class="ds-note">الكود بيشتغل على أي جهاز مفتوح على التطبيق.</p>';
    body.querySelector('#dsRoomNew').addEventListener('click', () => {
      const code = makeCode();
      body.closest('dialog').close();
      setTimeout(() => openRoom(code), 120);
    });
    body.querySelector('#dsRoomJoin').addEventListener('click', () => {
      const code = (body.querySelector('#dsRoomCode').value || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) { alert('اكتب كود صحيح (٤ حروف أو أرقام على الأقل).'); return; }
      body.closest('dialog').close();
      setTimeout(() => openRoom(code), 120);
    });
  };

  window.dsAddTool({ id: 'study-room', label: 'مذاكرة جماعية', icon: '👥', open: openSheet });
  if (codeFromLink()) setTimeout(openSheet, 1800);
})();
