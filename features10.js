/* دراستي — الملف الشخصي كلونة: أبجورة مطفية، اسحب حبلها تنوّر ويبان اللي جواها */
(() => {
  if (window.__dsLamp) return;
  window.__dsLamp = true;

  const PAGE = '.app-page[data-app-page="profile"]';
  const prefersReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LAMP_SVG = `
    <svg class="lamp-art" viewBox="0 0 220 260" aria-hidden="true">
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="58%" r="50%">
          <stop offset="0%" stop-color="#ffd79a" stop-opacity=".95"/>
          <stop offset="55%" stop-color="#f0b866" stop-opacity=".35"/>
          <stop offset="100%" stop-color="#f0b866" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="lampShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3d5a4c"/>
          <stop offset="100%" stop-color="#244f43"/>
        </linearGradient>
      </defs>
      <circle class="lamp-halo" cx="110" cy="150" r="95" fill="url(#lampGlow)"/>
      <rect x="106" y="24" width="8" height="18" rx="3" fill="#2b3d35"/>
      <path class="lamp-shade" d="M110 40 68 96h84L110 40Z" fill="url(#lampShade)"/>
      <ellipse cx="110" cy="97" rx="42" ry="7" fill="#1c3a31"/>
      <circle class="lamp-bulb" cx="110" cy="112" r="11" fill="#e9e3d4"/>
      <path class="lamp-pole" d="M110 118v46" stroke="#2b3d35" stroke-width="6" stroke-linecap="round"/>
      <ellipse class="lamp-base" cx="110" cy="170" rx="34" ry="8" fill="#2b3d35"/>
      <g class="lamp-cord-group">
        <path class="lamp-cord" d="M148 100v46" stroke="#c9a86a" stroke-width="2.6" stroke-linecap="round"/>
        <circle class="lamp-bead" cx="148" cy="150" r="7" fill="#e9b65a"/>
      </g>
    </svg>`;

  const stage = () => {
    const page = document.querySelector(PAGE);
    if (!page || page.querySelector('.lamp-room')) return page && page.querySelector('.lamp-room');
    const room = document.createElement('div');
    room.className = 'lamp-room';
    room.innerHTML =
      '<div class="lamp-stage" role="group" aria-label="أبجورة الملف الشخصي">' +
        LAMP_SVG +
        '<p class="lamp-hint">اسحب الحبل لتحت، أو دوس عليه، عشان تنوّر الأبجورة وتشوف ملفك</p>' +
        '<button class="lamp-button" type="button" data-lamp-toggle>شغّل النور</button>' +
      '</div>';
    page.insertBefore(room, page.firstChild);
    page.classList.add('lamp-off');

    const cord = room.querySelector('.lamp-cord-group');
    const hit = room.querySelector('.lamp-bead');
    let dragging = false;
    let startY = 0;
    let offset = 0;
    let justDragged = false;

    const setOffset = value => {
      const clamped = Math.max(-6, Math.min(70, value));
      offset = clamped;
      cord.style.transform = 'translateY(' + clamped + 'px)';
    };

    const light = () => {
      if (!page.classList.contains('lamp-off')) return;
      page.classList.remove('lamp-off');
      page.classList.add('lamp-lit', 'lamp-flicker');
      room.classList.add('is-on');
      setTimeout(() => page.classList.remove('lamp-flicker'), 900);
      setOffset(0);
    };

    const toggle = () => {
      if (page.classList.contains('lamp-off')) light();
      else {
        page.classList.add('lamp-off');
        page.classList.remove('lamp-lit');
        room.classList.remove('is-on');
      }
    };

    const onDown = event => {
      dragging = true;
      justDragged = false;
      startY = event.clientY;
      hit.setPointerCapture?.(event.pointerId);
      cord.style.transition = 'none';
      event.preventDefault();
    };
    const onMove = event => {
      if (!dragging) return;
      setOffset(event.clientY - startY);
      event.preventDefault();
    };
    const onUp = event => {
      if (!dragging) return;
      dragging = false;
      cord.style.transition = 'transform .35s cubic-bezier(.2,1.6,.4,1)';
      if (offset > 34) { justDragged = true; light(); }
      else { justDragged = offset > 6; setOffset(0); }
      event.preventDefault();
    };

    room.querySelector('.lamp-bead').addEventListener('pointerdown', onDown);
    room.addEventListener('pointermove', onMove);
    room.addEventListener('pointerup', onUp);
    room.addEventListener('pointercancel', onUp);
    room.querySelector('.lamp-bead').addEventListener('click', event => {
      event.stopPropagation();
      if (dragging) return;
      if (justDragged) { justDragged = false; return; }
      toggle();
    });
    room.querySelector('[data-lamp-toggle]').addEventListener('click', event => { event.stopPropagation(); toggle(); });

    if (prefersReduced()) {
      room.querySelector('.lamp-hint').textContent = 'دوس على الزرار تشوف ملفك';
      room.querySelector('[data-lamp-toggle]').focus();
    }
    return room;
  };

  const boot = () => {
    stage();
    document.addEventListener('click', event => {
      if (event.target.closest('[data-view]')) setTimeout(stage, 120);
    });
    const observer = new MutationObserver(() => stage());
    const main = document.querySelector('main.main-content');
    if (main) observer.observe(main, { childList: true, subtree: false });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
