/* دراستي — أدوات إضافية: الأساس المشترك + شبكة الأدوات */
(() => {
  if (window.__dsTools) return;
  window.__dsTools = true;

  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => new Intl.NumberFormat('ar-EG').format(Number(v) || 0);
  const ar = v => String(v == null ? '' : v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

  const style = document.createElement('style');
  style.id = 'ds-tools-style';
  style.textContent = `
  .ds-tools{margin-top:14px;padding:16px}
  .ds-tools-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:12px}
  .ds-tool{display:flex;flex-direction:column;align-items:center;gap:6px;padding:11px 6px;border:1px solid var(--line,#e9e2d6);border-radius:14px;background:var(--card-2,#faf7f1);color:var(--ink,#263a39);font:700 11px/1.4 Cairo,Tahoma,sans-serif;cursor:pointer;text-align:center}
  .ds-tool:active{transform:scale(.97)}
  .ds-tool i{font-style:normal;font-size:19px;line-height:1}
  .ds-sheet{border:0;padding:0;border-radius:20px;width:min(94vw,470px);max-height:88vh;background:var(--card,#fffdf8);color:var(--ink,#263a39);box-shadow:0 24px 60px rgba(0,0,0,.28);direction:rtl;overflow:hidden}
  .ds-sheet::backdrop{background:rgba(18,32,30,.45);backdrop-filter:blur(3px)}
  .ds-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line,#e9e2d6);position:sticky;top:0;background:var(--card,#fffdf8);z-index:2}
  .ds-sheet-head h3{margin:0;font:800 14px/1.4 Cairo,Tahoma,sans-serif}
  .ds-sheet-close{border:0;background:transparent;font-size:20px;line-height:1;color:var(--muted,#87918a);cursor:pointer;padding:4px 8px;outline:none}
  .ds-sheet-close:focus-visible{outline:2px solid var(--green-line,#cfe0d8);border-radius:8px}
  .ds-sheet-body{padding:14px 16px 20px;overflow:auto;max-height:calc(88vh - 56px)}
  .ds-btn{border:1px solid var(--green,#2f6f5e);background:var(--green,#2f6f5e);color:#fff;border-radius:12px;padding:10px 14px;font:700 12px Cairo,Tahoma,sans-serif;cursor:pointer}
  .ds-btn.ghost{background:transparent;color:var(--ink,#263a39);border-color:var(--line,#e9e2d6)}
  .ds-btn:disabled{opacity:.5;cursor:default}
  .ds-input,.ds-select,.ds-textarea{width:100%;border:1px solid var(--line,#e9e2d6);border-radius:12px;padding:10px 12px;background:var(--card,#fffdf8);color:var(--ink,#263a39);font:600 12px Cairo,Tahoma,sans-serif;box-sizing:border-box}
  .ds-textarea{min-height:96px;resize:vertical;line-height:1.8}
  .ds-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0}
  .ds-label{display:block;margin:10px 0 0;font:700 11px/1.6 Cairo,Tahoma,sans-serif;color:var(--ink-2,#42514f)}
  .ds-note{margin:8px 0 0;color:var(--muted,#87918a);font-size:11px;line-height:1.8}
  .ds-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;background:var(--green-soft,#eaf2ee);color:var(--green,#2f6f5e);font:700 10px Cairo,Tahoma,sans-serif}
  .ds-list{display:flex;flex-direction:column;gap:8px;margin:10px 0 0}
  .ds-item{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 12px;background:var(--card-2,#faf7f1)}
  .ds-item strong{display:block;font:700 12px/1.5 Cairo,Tahoma,sans-serif}
  .ds-item small{display:block;color:var(--muted,#87918a);font-size:10.5px;margin-top:3px;line-height:1.8}
  .ds-stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:8px;margin:12px 0}
  .ds-stat div{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 8px;text-align:center;background:var(--card-2,#faf7f1)}
  .ds-stat strong{display:block;font:800 17px/1.2 Cairo,Tahoma,sans-serif;color:var(--green,#2f6f5e)}
  .ds-stat span{display:block;font-size:10px;color:var(--muted,#87918a);margin-top:4px}
  `;
  document.head.append(style);

  const sheet = title => {
    const dlg = document.createElement('dialog');
    dlg.className = 'ds-sheet';
    dlg.innerHTML = '<div class="ds-sheet-head"><h3>' + esc(title) + '</h3><button class="ds-sheet-close" type="button" aria-label="إغلاق">×</button></div><div class="ds-sheet-body"></div>';
    document.body.append(dlg);
    dlg.querySelector('.ds-sheet-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => dlg.remove());
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    return { dialog: dlg, body: dlg.querySelector('.ds-sheet-body') };
  };

  const tools = [];
  const card = document.createElement('section');
  card.className = 'card ds-tools';
  card.id = 'dsToolsCard';
  card.innerHTML = '<div class="section-heading"><div><p class="eyebrow">أدوات على مزاجك</p><h2>أدواتك الإضافية</h2></div><span class="ds-chip" id="dsToolsCount"></span></div><div class="ds-tools-grid" id="dsToolsGrid"></div>';

  const paint = () => {
    const grid = card.querySelector('#dsToolsGrid');
    if (!grid) return;
    grid.replaceChildren();
    tools.forEach(tool => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ds-tool';
      b.dataset.tool = tool.id;
      b.innerHTML = '<i>' + tool.icon + '</i><span>' + esc(tool.label) + '</span>';
      b.addEventListener('click', () => { try { tool.open(); } catch (error) { console.warn('ds tool failed', tool.id, error); } });
      grid.append(b);
    });
    const count = card.querySelector('#dsToolsCount');
    if (count) count.textContent = num(tools.length) + ' أداة';
  };

  window.dsAddTool = tool => {
    if (!tool || tools.some(item => item.id === tool.id)) return;
    tools.push(tool);
    paint();
  };
  window.dsSheet = sheet;
  window.dsHelpers = { $, esc, num, ar };

  const mount = () => {
    const home = document.querySelector('.app-page[data-app-page="home"]');
    if (!home) return;
    if (card.parentElement !== home) {
      const footer = home.querySelector('footer');
      if (footer) home.insertBefore(card, footer); else home.append(card);
    }
  };

  const base = window.render;
  if (typeof base === 'function') {
    window.render = function dsToolsRender() {
      const out = base.apply(this, arguments);
      mount();
      return out;
    };
  }
  mount();
  document.addEventListener('click', event => { if (event.target.closest('[data-view]')) setTimeout(mount, 120); });
})();
