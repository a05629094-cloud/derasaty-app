/* دراستي — خريطة المنهج: رسمة توصّل دروس المادة ببعضها */
(() => {
  if (window.__dsMap || typeof window.dsSheet !== 'function') return;
  window.__dsMap = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-map{width:100%;overflow-x:auto;padding:6px 0}
  .ds-map svg{display:block;min-width:100%}
  .ds-map-node text{font-family:Cairo,Tahoma,sans-serif;font-size:11px;font-weight:700}
  `;
  document.head.append(style);

  const openSheet = () => {
    const { body } = window.dsSheet('خريطة المنهج');
    const subjects = (data.subjects || []).filter(subject => (subject.lessons || []).length);
    if (!subjects.length) { body.innerHTML = '<p class="ds-note">ضيف دروس لمادة من «المواد» الأول، وبعدها هتظهر الخريطة.</p>'; return; }
    body.innerHTML = '<label class="ds-label">المادة<select class="ds-select" id="dsMapSubject">' +
      subjects.map(subject => '<option value="' + esc(subject.id) + '">' + esc(subject.name) + ' · ' + num((subject.lessons || []).length) + ' درس</option>').join('') +
      '</select></label><div class="ds-map" id="dsMapHost"></div><p class="ds-note">الدروس المخلّصة باللون الأخضر، واللي لسه فاضلة رمادي. الخط بيوصّل الدرس اللي قبله باللي بعده.</p>';

    const host = body.querySelector('#dsMapHost');
    const paint = subjectId => {
      const subject = subjects.find(item => item.id === subjectId) || subjects[0];
      const lessons = subject.lessons || [];
      const perRow = 3;
      const nodeW = 150, nodeH = 54, gapX = 26, gapY = 30;
      const rows = Math.ceil(lessons.length / perRow);
      const width = perRow * nodeW + (perRow - 1) * gapX + 20;
      const height = rows * nodeH + (rows - 1) * gapY + 20;
      let shapes = '';
      lessons.forEach((lesson, index) => {
        const row = Math.floor(index / perRow);
        const col = index % perRow;
        const rtlCol = perRow - 1 - col;
        const x = 10 + rtlCol * (nodeW + gapX);
        const y = 10 + row * (nodeH + gapY);
        const done = Boolean(lesson.done);
        shapes += '<g class="ds-map-node">' +
          '<rect x="' + x + '" y="' + y + '" width="' + nodeW + '" height="' + nodeH + '" rx="14" fill="' + (done ? '#eaf2ee' : '#f6f2ea') + '" stroke="' + (done ? '#2f6f5e' : '#ded6c7') + '" stroke-width="1.5"></rect>' +
          '<text x="' + (x + nodeW / 2) + '" y="' + (y + nodeH / 2 + 4) + '" text-anchor="middle" fill="' + (done ? '#2f6f5e' : '#87918a') + '">' + esc(lesson.name.slice(0, 18)) + '</text>' +
          (done ? '<text x="' + (x + 12) + '" y="' + (y + 16) + '" font-size="10" fill="#2f6f5e">✓</text>' : '') +
          '</g>';
        if (index < lessons.length - 1) {
          const nextRow = Math.floor((index + 1) / perRow);
          const nextCol = perRow - 1 - ((index + 1) % perRow);
          const nx = 10 + nextCol * (nodeW + gapX);
          const ny = 10 + nextRow * (nodeH + gapY);
          if (nextRow === row) {
            const x1 = x + (nextCol > col ? nodeW : 0);
            const x2 = nextCol > col ? nx : nx + nodeW;
            shapes += '<line x1="' + x1 + '" y1="' + (y + nodeH / 2) + '" x2="' + x2 + '" y2="' + (ny + nodeH / 2) + '" stroke="#c9c0b0" stroke-width="1.5" stroke-dasharray="4 4"></line>';
          } else {
            shapes += '<path d="M ' + (x + nodeW / 2) + ' ' + (y + nodeH) + ' L ' + (x + nodeW / 2) + ' ' + (y + nodeH + gapY / 2) + ' L ' + (nx + nodeW / 2) + ' ' + (y + nodeH + gapY / 2) + ' L ' + (nx + nodeW / 2) + ' ' + ny + '" fill="none" stroke="#c9c0b0" stroke-width="1.5" stroke-dasharray="4 4"></path>';
          }
        }
      });
      host.innerHTML = '<svg viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height + '" role="img" aria-label="خريطة منهج ' + esc(subject.name) + '">' + shapes + '</svg>' +
        '<div class="ds-row" style="margin-top:8px"><span class="ds-chip">' + num(lessons.filter(l => l.done).length) + ' من ' + num(lessons.length) + ' خلصوا</span></div>';
    };
    const select = body.querySelector('#dsMapSubject');
    select.addEventListener('change', () => paint(select.value));
    paint(select.value);
  };

  window.dsAddTool({ id: 'curriculum-map', label: 'خريطة المنهج', icon: '🗺️', open: openSheet });
})();
