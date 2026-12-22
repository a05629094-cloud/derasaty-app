/* دراستي — الدرجة المطلوبة في الامتحان عشان توصل للهدف */
(() => {
  if (window.__dsNeedGrade || typeof window.dsSheet !== 'function') return;
  window.__dsNeedGrade = true;
  const { esc, num, ar } = window.dsHelpers;

  const store = () => { if (!data.targetGrades || typeof data.targetGrades !== 'object') data.targetGrades = {}; return data.targetGrades; };

  const openSheet = () => {
    const { body } = window.dsSheet('الدرجة اللي محتاجها');
    const subjects = data.subjects || [];
    let subjectId = subjects[0] ? subjects[0].id : '';
    const saved = () => (subjectId && store()[subjectId]) || {};

    const paint = () => {
      const subject = subjects.find(item => item.id === subjectId);
      const entry = saved();
      const relatedGrades = (data.grades || []).filter(row => subject && row.name && row.name.trim() === subject.name.trim());
      const doneMark = relatedGrades.reduce((sum, row) => sum + Number(row.mark || 0), 0);
      const doneOut = relatedGrades.reduce((sum, row) => sum + Number(row.outOf || 0), 0);
      const doneWeight = relatedGrades.reduce((sum, row) => sum + Number(row.weight || 0), 0);
      const prefill = entry.mark != null ? entry : {
        mark: doneMark || '', outOf: doneOut || 100, weightDone: doneWeight || 60, target: 85
      };
      body.innerHTML =
        '<p class="ds-note">اكتب درجاتك اللي خدتها لحد دلوقتي ووزنها في المادة، والهدف اللي عايز توصله — وهقولك محتاج كام في الامتحان الجاي.</p>' +
        (subjects.length ? '<label class="ds-label">المادة<select class="ds-select" id="dsNeedSubject">' + subjects.map(s => '<option value="' + esc(s.id) + '"' + (s.id === subjectId ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></label>' : '') +
        '<label class="ds-label">مجموع درجاتك الحالية<input class="ds-input" type="number" id="dsNeedMark" value="' + esc(prefill.mark) + '" placeholder="مثال: 45"></label>' +
        '<label class="ds-label">من كام<input class="ds-input" type="number" id="dsNeedOut" value="' + esc(prefill.outOf) + '"></label>' +
        '<label class="ds-label">الدرجات دي وزنها كام في المادة (%)<input class="ds-input" type="number" id="dsNeedWeight" value="' + esc(prefill.weightDone) + '"></label>' +
        '<label class="ds-label">عايز توصل لكام في المادة (%)<input class="ds-input" type="number" id="dsNeedTarget" value="' + esc(prefill.target) + '"></label>' +
        '<div class="ds-row" style="margin-top:12px"><button class="ds-btn" type="button" id="dsNeedCalc">احسب</button></div>' +
        '<div id="dsNeedResult"></div>' +
        (relatedGrades.length ? '<p class="ds-note">جبت الدرجات دي من «حاسبة الدرجات» بتاعتك: ' + num(doneMark) + ' من ' + num(doneOut) + ' بوزن ' + num(doneWeight) + '%.</p>' : '');
      const out = body.querySelector('#dsNeedResult');
      const subjectSelect = body.querySelector('#dsNeedSubject');
      if (subjectSelect) subjectSelect.addEventListener('change', () => { subjectId = subjectSelect.value; paint(); });

      body.querySelector('#dsNeedCalc').addEventListener('click', () => {
        const mark = Number(body.querySelector('#dsNeedMark').value);
        const outOf = Number(body.querySelector('#dsNeedOut').value) || 100;
        const weightDone = Math.min(100, Math.max(0, Number(body.querySelector('#dsNeedWeight').value)));
        const target = Math.min(100, Math.max(0, Number(body.querySelector('#dsNeedTarget').value)));
        if (!outOf || weightDone >= 100) {
          out.innerHTML = '<p class="ds-note">لو الدرجات الحالية واخدة ١٠٠% من المادة، مفيش امتحان جاي يتحسب. عدّل الوزن.</p>';
          return;
        }
        const currentPct = Math.max(0, mark) / outOf * 100;
        const earned = currentPct * weightDone / 100;
        const remaining = 100 - weightDone;
        const needed = (target - earned) / remaining * 100;
        const shown = Math.max(0, Math.min(100, needed));
        const impossible = needed > 100;
        out.innerHTML =
          '<div class="ds-stat"><div><strong>' + num(currentPct.toFixed(1)) + '%</strong><span>مستواك في اللي خلص</span></div>' +
          '<div><strong>' + num(earned.toFixed(1)) + '</strong><span>نقاطك المحسوبة</span></div>' +
          '<div><strong>' + num(remaining) + '%</strong><span>وزن الامتحان الجاي</span></div></div>' +
          (impossible
            ? '<div class="ds-item"><strong>محتاج ' + num(needed.toFixed(0)) + '% في الامتحان — ده أكتر من ١٠٠% 😅</strong><small>يعني الهدف ده مش ممكن غير لو الدرجات اللي فاتت اتظبطت. لو الهدف ' + num(target) + '، أقصى حاجة توصلها = ' + num((earned + remaining).toFixed(1)) + ' نقطة من ١٠٠.</small></div>'
            : needed <= 0
              ? '<div class="ds-item"><strong>أي درجة في الامتحان توصلك للهدف ✅</strong><small>إنت بالفعل واصل ' + num(earned.toFixed(1)) + ' نقطة، وهدفك ' + num(target) + '.</small></div>'
              : '<div class="ds-item"><strong>محتاج ' + num(shown.toFixed(0)) + '% في الامتحان الجاي</strong><small>عشان توصل ' + num(target) + '% في ' + esc(subject ? subject.name : 'المادة') + '. لو جبت أقل من كده، هتكون محتاج تعوّض في اللي بعده.</small></div>');
        const entry2 = { mark, outOf, weightDone, target };
        if (subjectId) store()[subjectId] = entry2;
        if (typeof window.save === 'function') window.save();
      });
    };
    paint();
  };

  window.dsAddTool({ id: 'needed-grade', label: 'الدرجة المطلوبة', icon: '🧮', open: openSheet });
})();
