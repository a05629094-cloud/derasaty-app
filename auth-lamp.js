/* دراستي — شاشة الحساب بالأباجورة (زي وِرد): اشد حبلها في أي اتجاه، أول ما تسيبه تنوّر
   ويظهر مربع الحساب الصغير جنبها. نفس شاشة الحساب القديمة، بس بشكل الأباجورة. */
(() => {
  if (window.__dsAuthLamp) return;
  window.__dsAuthLamp = true;

  /* علامة جوجل الرسمية (٤ ألوان) جوّه زرار «تسجيل بجوجل» */
  const GOOGLE_G = '<svg width="17" height="17" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.28-3.14.76-4.59l-7.97-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>' +
    '</svg>';

  const HINT = 'اشد الحبل';
  const $ = (sel, root = document) => root.querySelector(sel);

  let cord = null;
  let built = false;
  let lit = false;
  let drag = null;

  function injectStyles() {
    if (document.getElementById('dsAuthStyles')) return;
    const style = document.createElement('style');
    style.id = 'dsAuthStyles';
    style.textContent = `
      #accountDialog.ds-auth{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;border-radius:0;background:var(--bg);color:var(--ink);overflow:hidden;box-shadow:none}
      #accountDialog.ds-auth[open]{display:flex;flex-direction:column}
      #accountDialog.ds-auth::backdrop{background:#081410}
      .ds-auth-stage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:12px;padding:18px 10px;direction:ltr;overflow:auto}
      .ds-auth-stage::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .7s;background:radial-gradient(120% 85% at 16% 50%,rgba(255,226,150,.5) 0%,rgba(255,226,150,0) 62%)}
      #accountDialog.ds-lit .ds-auth-stage::before{opacity:1}
      .ds-lamp{position:relative;width:104px;height:196px;flex:0 0 auto;transition:filter .6s}
      #accountDialog.ds-lit .ds-lamp{filter:drop-shadow(0 0 34px rgba(243,182,74,.55))}
      .ds-lamp-base{position:absolute;bottom:0;left:3px;width:80px;height:14px;border-radius:9px;background:linear-gradient(180deg,#c9a35f,#6d5220);box-shadow:0 8px 18px rgba(0,0,0,.28)}
      .ds-lamp-arm{position:absolute;bottom:12px;left:41px;width:7px;height:92px;border-radius:4px;background:linear-gradient(180deg,#d7b271,#8a6a2f);transform-origin:bottom center;transform:rotate(-6deg)}
      .ds-lamp-joint{position:absolute;top:88px;left:36px;width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#e6c98a,#8a6a2f)}
      .ds-lamp-shade{position:absolute;top:28px;left:16px;width:74px;height:46px;background:linear-gradient(180deg,#e6c98a,#a8802f);clip-path:polygon(22% 0,78% 0,100% 100%,0 100%)}
      .ds-lamp-rim{position:absolute;top:70px;left:16px;width:74px;height:7px;border-radius:4px;background:#f7e3b0;opacity:.6}
      .ds-lamp-glow{position:absolute;top:74px;left:4px;width:100px;height:120px;opacity:0;transition:opacity .6s;background:linear-gradient(180deg,rgba(255,232,170,.9),rgba(255,232,170,0));clip-path:polygon(38% 0,62% 0,100% 100%,0 100%);filter:blur(1px);pointer-events:none}
      #accountDialog.ds-lit .ds-lamp-glow{opacity:1}
      .ds-cord-wrap{position:absolute;top:72px;left:0;width:104px;height:120px;pointer-events:none}
      .ds-cord-anchor{position:absolute;top:0;left:50%;width:46px;height:50px;margin-left:-23px;pointer-events:auto;cursor:grab;touch-action:none;border-radius:12px;outline:none}
      .ds-cord-anchor:active{cursor:grabbing}
      .ds-cord-anchor:focus{outline:none}
      .ds-cord-anchor.ds-kb:focus{box-shadow:0 0 0 2px var(--green-line)}
      .ds-cord{position:absolute;top:0;left:50%;width:4px;height:74px;margin-left:-2px;border-radius:2px;background:linear-gradient(180deg,#b98f45,#6f5320);transform-origin:50% 0;pointer-events:none;transition:transform .5s cubic-bezier(.2,1.7,.45,1)}
      .ds-cord-knob{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);width:13px;height:13px;border-radius:50%;background:#e0bd77;box-shadow:0 2px 6px rgba(0,0,0,.35)}
      .ds-auth-hint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 24px);margin:0;font:700 12px Cairo,Tahoma,sans-serif;color:var(--muted);letter-spacing:.2px;transition:opacity .4s;pointer-events:none}
      #accountDialog.ds-lit .ds-auth-hint{opacity:0}
      .ds-auth-panel{position:relative;box-sizing:border-box;width:min(66%,268px);max-height:84dvh;overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow);padding:14px 13px;direction:rtl;text-align:right;opacity:0;transform:translateY(16px) scale(.96);pointer-events:none;transition:opacity .5s ease,transform .5s cubic-bezier(.2,.9,.25,1)}
      #accountDialog.ds-lit .ds-auth-panel{opacity:1;transform:none;pointer-events:auto}
      #accountDialog .ds-auth-panel form{display:flex;flex-direction:column;gap:8px;margin:0}
      #accountDialog .ds-auth-panel .dialog-header{margin:0;align-items:flex-start;gap:6px}
      #accountDialog .ds-auth-panel .dialog-header h2{font-size:15px;line-height:1.35}
      #accountDialog .ds-auth-panel .eyebrow{font-size:9.5px;letter-spacing:0}
      #accountDialog .ds-auth-panel .close-button{width:30px;height:30px;border-radius:10px;font-size:15px}
      #accountDialog .ds-auth-panel .account-copy{font-size:10.5px;line-height:1.75;margin:0;color:var(--muted)}
      #accountDialog .ds-auth-panel label{display:grid;gap:4px;font-size:10.5px;font-weight:700;color:var(--ink-2);margin:0}
      #accountDialog .ds-auth-panel input{width:100%;padding:10px 11px;border:1px solid var(--line);border-radius:12px;background:var(--card-2);color:var(--ink);font:13px Cairo,Tahoma,sans-serif}
      #accountDialog .ds-auth-panel input:focus{outline:2px solid var(--green-line);outline-offset:1px}
      #accountDialog .ds-auth-panel .dialog-actions{display:flex;gap:6px;margin:0}
      #accountDialog .ds-auth-panel .dialog-actions .button{flex:1;min-height:38px;padding:0 6px;font-size:11.5px;border-radius:12px}
      #accountDialog .ds-auth-panel .text-button{font-size:10.5px;color:var(--muted);background:none;border:0;padding:0;cursor:pointer;text-align:center;font-family:inherit}
      #accountDialog .ds-auth-panel .auth-message{font-size:10.5px;line-height:1.7;min-height:0;margin:0;color:var(--danger)}
      #accountDialog .ds-auth-panel .auth-message:empty{display:none}
      #accountDialog .ds-auth-panel .sync-status{font-size:10px;line-height:1.6;color:var(--muted);margin:0}
      #accountDialog .ds-auth-panel .signout-button{color:var(--danger)}
      .ds-auth-or{display:flex;align-items:center;gap:7px;color:var(--muted);font-size:10px;margin:2px 0}
      .ds-auth-or i{flex:1;height:1px;background:var(--line)}
      .ds-auth-google{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:11px;border-radius:12px;border:1px solid var(--line);background:var(--card-2);color:var(--ink);font:800 12px Cairo,Tahoma,sans-serif;cursor:pointer;transition:background .2s}
      .ds-auth-google:hover{background:var(--card-3)}
      .ds-auth-google:disabled{opacity:.6;cursor:wait}
      .ds-auth-google svg{flex:0 0 auto;display:block}
    `;
    document.head.append(style);
  }

  function lampMarkup() {
    return `<div class="ds-lamp" id="dsLamp">
        <span class="ds-lamp-base"></span>
        <span class="ds-lamp-arm"></span>
        <span class="ds-lamp-joint"></span>
        <span class="ds-lamp-shade"></span>
        <span class="ds-lamp-rim"></span>
        <span class="ds-lamp-glow"></span>
        <span class="ds-cord-wrap">
          <span class="ds-cord-anchor" id="dsCordAnchor" role="button" tabindex="0" aria-label="اشد حبل الأباجورة تنوّر"></span>
        </span>
      </div>`;
  }

  function build() {
    const dlg = document.getElementById('accountDialog');
    const form = document.getElementById('accountForm');
    if (!dlg || !form || built) return built;
    built = true;
    injectStyles();
    dlg.classList.add('ds-auth');

    const stage = document.createElement('div');
    stage.className = 'ds-auth-stage';
    stage.innerHTML = lampMarkup();
    dlg.prepend(stage);

    const anchor = document.getElementById('dsCordAnchor');
    anchor.innerHTML = '<span class="ds-cord" id="dsCord"><span class="ds-cord-knob"></span></span>';
    cord = document.getElementById('dsCord');

    const panel = document.createElement('div');
    panel.className = 'ds-auth-panel';
    panel.id = 'dsAuthPanel';
    stage.append(panel);
    panel.append(form);

    const hint = document.createElement('p');
    hint.className = 'ds-auth-hint';
    hint.id = 'dsAuthHint';
    hint.textContent = HINT;
    dlg.append(hint);

    /* «أو» + تسجيل بجوجل، تحت «نسيت كلمة السر؟» */
    const orRow = document.createElement('div');
    orRow.className = 'ds-auth-or';
    orRow.innerHTML = '<i></i><span>أو</span><i></i>';
    const google = document.createElement('button');
    google.type = 'button';
    google.id = 'dsGoogleButton';
    google.className = 'ds-auth-google';
    google.innerHTML = '<span>تسجيل بجوجل</span>' + GOOGLE_G;
    google.addEventListener('click', googleSignIn);
    const forgot = document.getElementById('forgotAppPassword');
    if (forgot && forgot.parentElement === form) forgot.after(orRow, google);
    else form.append(orRow, google);

    /* زرار الإغلاق لازم يقفل من غير ما يطلب ملء الإيميل وكلمة السر */
    const closeBtn = form.querySelector('.close-button');
    if (closeBtn) closeBtn.setAttribute('formnovalidate', '');

    /* إنتر في الإيميل أو كلمة السر يسجّل دخول بدل ما يقفل الشاشة */
    form.addEventListener('submit', (event) => {
      const submitter = event.submitter;
      if (submitter && submitter.classList.contains('close-button')) return;
      event.preventDefault();
      const signIn = document.getElementById('signInButton');
      if (signIn) signIn.click();
    });

    anchor.addEventListener('pointerdown', (event) => { anchor.classList.remove('ds-kb'); startDrag(event); });
    anchor.addEventListener('pointermove', moveDrag);
    anchor.addEventListener('pointerup', endDrag);
    anchor.addEventListener('pointercancel', endDrag);
    anchor.addEventListener('keydown', (event) => {
      anchor.classList.add('ds-kb');
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); light(); }
    });
    dlg.addEventListener('close', resetLamp);
    return true;
  }

  function startDrag(event) {
    if (lit) return;
    drag = { x: event.clientX, y: event.clientY };
    if (cord) cord.style.transition = 'none';
    try { event.target.setPointerCapture(event.pointerId); } catch (error) { /* مش متاح */ }
    event.preventDefault();
  }

  function moveDrag(event) {
    if (!drag || !cord) return;
    let mx = (event.clientX - drag.x) * 0.55;
    let my = (event.clientY - drag.y) * 0.55;
    const len = Math.sqrt(mx * mx + my * my);
    if (len > 96) { mx = mx * 96 / len; my = my * 96 / len; }
    cord.style.transform = `translate(${mx}px,${my}px) rotate(${mx * 0.25}deg)`;
  }

  function endDrag() {
    if (!drag) return;
    drag = null;
    if (cord) {
      cord.style.transition = 'transform .5s cubic-bezier(.2,1.7,.45,1)';
      cord.style.transform = 'translate(0,0) rotate(0deg)';
    }
    setTimeout(light, 220);
  }

  function light() {
    const dlg = document.getElementById('accountDialog');
    if (!dlg || lit) return;
    lit = true;
    dlg.classList.add('ds-lit');
  }

  function resetLamp() {
    const dlg = document.getElementById('accountDialog');
    lit = false;
    drag = null;
    if (dlg) dlg.classList.remove('ds-lit');
    if (cord) {
      cord.style.transition = 'transform .35s ease';
      cord.style.transform = 'translate(0,0) rotate(0deg)';
    }
    const hint = document.getElementById('dsAuthHint');
    if (hint) hint.textContent = HINT;
    const google = document.getElementById('dsGoogleButton');
    if (google) google.disabled = false;
  }

  function say(message, isError) {
    const status = document.getElementById('authMessage');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('error', Boolean(isError));
  }

  async function googleSignIn() {
    const client = window.derasatyCloud && window.derasatyCloud.client;
    const button = document.getElementById('dsGoogleButton');
    if (!client) { say('المزامنة لسه بتجهز، جرّب تاني بعد لحظة.', true); return; }
    if (navigator.onLine === false) { say('مفيش نت دلوقتي. جرّب تسجيل جوجل لما الشبكة ترجع.', true); return; }
    if (button) button.disabled = true;
    say('بنجهّز تسجيل الدخول بجوجل…');
    try {
      const back = location.origin + location.pathname;
      const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back } });
      if (error) throw error;
    } catch (error) {
      say('مش قادرين نفتح تسجيل جوجل: ' + (error && error.message ? error.message : error), true);
      if (button) button.disabled = false;
    }
  }

  const start = () => {
    build();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  /* لو الشاشة بتتفتح قبل ما نبني (نادر)، نبني أول ما تفتح */
  const observer = new MutationObserver(() => {
    if (!built && document.getElementById('accountDialog')) build();
  });
  observer.observe(document.body, { childList: true, subtree: false });
  setInterval(() => { if (!built) build(); }, 2000);

  window.dsAuthLamp = { light, googleSignIn };
})();
