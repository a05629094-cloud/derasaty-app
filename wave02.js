/* دراستي — أدعية قبل المذاكرة وبعدها */
(() => {
  if (window.__dsDuas || typeof window.dsSheet !== 'function') return;
  window.__dsDuas = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-dua{margin-top:14px;padding:16px}
  .ds-dua-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
  .ds-dua-btn{display:flex;flex-direction:column;gap:4px;align-items:flex-start;text-align:right;border:1px solid var(--green-line,#cfe0d8);border-radius:16px;padding:12px;background:var(--green-soft,#eaf2ee);color:var(--ink,#263a39);cursor:pointer;font-family:inherit}
  .ds-dua-btn strong{font:800 12px/1.5 Cairo,Tahoma,sans-serif}
  .ds-dua-btn small{font:600 10px/1.6 Cairo,Tahoma,sans-serif;color:var(--muted,#87918a)}
  .ds-dua-text{font:600 17px/2.1 "Amiri",Cairo,Tahoma,sans-serif;background:var(--card-2,#faf7f1);border:1px solid var(--line,#e9e2d6);border-radius:16px;padding:14px;margin:0 0 6px;text-align:center;color:var(--ink,#263a39)}
  .ds-dua-src{font:600 10.5px/1.7 Cairo,Tahoma,sans-serif;color:var(--muted,#87918a);text-align:center;margin:0 0 14px}
  .ds-dua-amen{width:100%;margin-top:6px}
  `;
  document.head.append(style);

  const DUAS = {
    before: {
      title: 'دعاء قبل المذاكرة',
      items: [
        { text: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا', src: 'رواه ابن حبان' },
        { text: 'رَبِّ اشْرَحْ لِي صَدْرِي ۞ وَيَسِّرْ لِي أَمْرِي', src: 'سورة طه: ٢٥–٢٦' }
      ]
    },
    after: {
      title: 'دعاء بعد المذاكرة',
      items: [
        { text: 'اللَّهُمَّ إِنِّي أَسْتَوْدِعُكَ مَا قَرَأْتُ وَمَا حَفِظْتُ، فَرُدَّهُ إِلَيَّ عِنْدَ حَاجَتِي إِلَيْهِ', src: 'دعاء متداول بين الطلبة، ومش ثابت عن النبي ﷺ' }
      ]
    }
  };

  const openDua = kind => {
    const group = DUAS[kind];
    const { body } = window.dsSheet(group.title);
    body.innerHTML = group.items.map(item =>
      '<p class="ds-dua-text">' + esc(item.text) + '</p><p class="ds-dua-src">' + esc(item.src) + '</p>'
    ).join('') + '<button class="ds-btn ds-dua-amen" type="button">آمين 🤲</button><p class="ds-note">تقدر تقرا الدعاء في أي وقت من الكارت في الرئيسية.</p>';
    body.querySelector('.ds-dua-amen').addEventListener('click', event => {
      const btn = event.currentTarget;
      btn.textContent = 'تم يا رب ✨';
      btn.disabled = true;
      try {
        const key = 'derasaty-dua-' + kind + '-' + new Date().toDateString();
        localStorage.setItem(key, '1');
      } catch { /* private mode */ }
      setTimeout(() => { const dlg = body.closest('dialog'); if (dlg) dlg.close(); }, 700);
    });
  };

  const card = document.createElement('section');
  card.className = 'card ds-dua';
  card.id = 'dsDuaCard';
  card.innerHTML = '<div class="section-heading"><div><p class="eyebrow">قبل ما تبدأ</p><h2>أدعية المذاكرة</h2></div><span class="ds-chip">🤲</span></div>' +
    '<div class="ds-dua-grid">' +
    '<button class="ds-dua-btn" type="button" data-dua="before"><strong>دعاء قبل المذاكرة</strong><small>افتح قلبك قبل ما تفتح الكتاب</small></button>' +
    '<button class="ds-dua-btn" type="button" data-dua="after"><strong>دعاء بعد المذاكرة</strong><small>استودع ربنا اللي حفظته</small></button>' +
    '</div>';
  card.querySelectorAll('[data-dua]').forEach(button => button.addEventListener('click', () => openDua(button.dataset.dua)));

  const mount = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return;
    const hero = home.querySelector('#heroPanel');
    if (!hero) return;
    if (card.parentElement !== home) hero.insertAdjacentElement('afterend', card);
  };

  const base = window.render;
  if (typeof base === 'function') {
    window.render = function dsDuaRender() {
      const out = base.apply(this, arguments);
      mount();
      return out;
    };
  }
  mount();
})();
