/* دراستي — آلة حاسبة عادية، شغالة من غير نت */
(() => {
  if (window.__dsCalc) return;
  window.__dsCalc = true;

  const arDigits = value => String(value == null ? '' : value).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const toLatin = value => String(value).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const HISTORY_KEY = 'derasaty-calc-history-v1';

  /* ---------- حساب آمن بدون eval ---------- */
  const tokenize = input => {
    const tokens = [];
    let index = 0;
    while (index < input.length) {
      const char = input[index];
      if (char === ' ') { index += 1; continue; }
      if (/[0-9.]/.test(char)) {
        let number = '';
        while (index < input.length && /[0-9.]/.test(input[index])) { number += input[index]; index += 1; }
        if ((number.match(/\./g) || []).length > 1) return null;
        tokens.push({ type: 'num', value: Number(number) });
        continue;
      }
      if ('+-×÷%'.includes(char)) { tokens.push({ type: 'op', value: char }); index += 1; continue; }
      if (char === '(' || char === ')') { tokens.push({ type: char }); index += 1; continue; }
      return null;
    }
    return tokens;
  };

  const applyOp = (a, op, b) => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? null : a / b;
      case '%': return b === 0 ? null : a % b;
      default: return null;
    }
  };

  const evaluate = expression => {
    const tokens = tokenize(toLatin(expression).replace(/×/g, '×').replace(/\*/g, '×').replace(/\//g, '÷').replace(/x/g, '×'));
    if (!tokens || !tokens.length) return { error: 'اكتب أرقام الأول' };
    // unary minus/plus at the start or after an operator or "("
    const fixed = [];
    tokens.forEach((token, position) => {
      const prev = fixed[fixed.length - 1];
      if (token.type === 'op' && (token.value === '-' || token.value === '+') && (!prev || prev.type === 'op' || prev.type === '(')) {
        fixed.push({ type: 'num', value: 0 });
      }
      fixed.push(token);
    });
    // two passes: × ÷ % first, then + -
    let list = fixed.slice();
    for (const level of [['×', '÷', '%'], ['+', '-']]) {
      const next = [];
      for (let i = 0; i < list.length; i += 1) {
        const token = list[i];
        if (token.type === 'op' && level.includes(token.value)) {
          const left = next.pop();
          const right = list[i + 1];
          if (!left || left.type !== 'num' || !right || right.type !== 'num') return { error: 'الصيغة مش مظبوطة' };
          const result = applyOp(left.value, token.value, right.value);
          if (result === null) return { error: token.value === '÷' ? 'ما ينفعش القسمة على صفر' : 'ما ينفعش القسمة على صفر' };
          next.push({ type: 'num', value: result });
          i += 1;
        } else {
          next.push(token);
        }
      }
      list = next;
    }
    if (list.length !== 1 || list[0].type !== 'num') return { error: 'الصيغة مش مظبوطة' };
    const value = list[0].value;
    if (!Number.isFinite(value)) return { error: 'الناتج مش رقم' };
    const rounded = Math.round(value * 1e10) / 1e10;
    return { value: rounded };
  };

  const readHistory = () => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
  };
  const writeHistory = list => {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 6))); } catch { /* private mode */ }
  };

  const render = () => {
    const page = document.querySelector('.app-page[data-app-page="calc"]');
    if (!page) return;
    let host = page.querySelector('.calc-body');
    if (!host) {
      host = document.createElement('div');
      host.className = 'calc-body';
      page.append(host);
    }
    const state = (host._state = host._state || { expression: '', result: '', error: '', history: readHistory() });

    const keys = [
      { label: 'C', kind: 'fn', action: 'clear' },
      { label: '⌫', kind: 'fn', action: 'back' },
      { label: '%', kind: 'op', value: '%' },
      { label: '÷', kind: 'op', value: '÷' },
      { label: '٧', value: '7' }, { label: '٨', value: '8' }, { label: '٩', value: '9' }, { label: '×', kind: 'op', value: '×' },
      { label: '٤', value: '4' }, { label: '٥', value: '5' }, { label: '٦', value: '6' }, { label: '-', kind: 'op', value: '-' },
      { label: '١', value: '1' }, { label: '٢', value: '2' }, { label: '٣', value: '3' }, { label: '+', kind: 'op', value: '+' },
      { label: '±', kind: 'fn', action: 'sign' }, { label: '٠', value: '0' }, { label: '.', value: '.' }, { label: '=', kind: 'equals', action: 'equals' }
    ];

    host.innerHTML =
      '<section class="card ds-card calc-card">' +
        '<div class="section-heading"><div><p class="eyebrow">حساب سريع</p><h2>الآلة الحاسبة</h2></div><button class="text-button" type="button" data-calc-clear-history>امسح السجل</button></div>' +
        '<div class="calc-screen">' +
          '<div class="calc-expression" dir="ltr">' + (state.expression ? arDigits(state.expression) : '<span class="calc-placeholder">٠</span>') + '</div>' +
          '<div class="calc-result" dir="ltr">' + (state.error ? '<span class="calc-error">' + state.error + '</span>' : (state.result !== '' ? '= ' + arDigits(state.result) : '')) + '</div>' +
        '</div>' +
        '<div class="calc-keys">' + keys.map((key, index) =>
          '<button type="button" class="calc-key' + (key.kind ? ' ' + key.kind : '') + '" data-calc-key="' + index + '">' + key.label + '</button>').join('') + '</div>' +
        (state.history.length
          ? '<div class="calc-history"><p class="eyebrow">آخر العمليات</p><ul>' + state.history.map(item =>
              '<li><button type="button" data-calc-reuse="' + encodeURIComponent(item.expression) + '"><span dir="ltr">' + arDigits(item.expression) + '</span><strong dir="ltr">= ' + arDigits(item.result) + '</strong></button></li>').join('') + '</ul></div>'
          : '') +
        '<p class="ds-note">شغالة من غير نت، وتقدر تكتب من الكيبورد كمان.</p>' +
      '</section>';

    const press = key => {
      if (key.action === 'clear') { state.expression = ''; state.result = ''; state.error = ''; }
      else if (key.action === 'back') { state.expression = state.expression.slice(0, -1); state.error = ''; }
      else if (key.action === 'sign') {
        if (!state.expression) state.expression = '-';
        else if (state.expression.startsWith('-')) state.expression = state.expression.slice(1);
        else state.expression = '-' + state.expression;
      } else if (key.action === 'equals') {
        const outcome = evaluate(state.expression);
        if (outcome.error) { state.error = outcome.error; state.result = ''; }
        else {
          state.error = '';
          state.result = String(outcome.value);
          state.history = [{ expression: toLatin(state.expression), result: outcome.value }].concat(state.history).slice(0, 6);
          writeHistory(state.history);
        }
      } else if (key.value) {
        state.error = '';
        if (state.result !== '' && !/[+\-×÷%]$/.test(state.expression) && !/[0-9.]$/.test(key.value) === false && state.result !== '') {
          // typing a digit right after "=" starts fresh unless it is an operator
        }
        if (state.result !== '' && /[+\-×÷%]/.test(key.value)) { state.expression = state.result + key.value; state.result = ''; }
        else if (state.result !== '') { state.expression = key.value; state.result = ''; }
        else state.expression += key.value;
      }
      render();
    };

    host.querySelectorAll('[data-calc-key]').forEach(button => {
      button.addEventListener('click', () => press(keys[Number(button.dataset.calcKey)]));
    });
    host.querySelectorAll('[data-calc-reuse]').forEach(button => {
      button.addEventListener('click', () => {
        state.expression = decodeURIComponent(button.dataset.calcReuse);
        state.result = '';
        state.error = '';
        render();
      });
    });
    const clearHistory = host.querySelector('[data-calc-clear-history]');
    if (clearHistory) clearHistory.addEventListener('click', () => {
      state.history = [];
      writeHistory([]);
      render();
    });
  };

  const onKey = event => {
    const page = document.querySelector('.app-page[data-app-page="calc"]');
    if (!page || page.hidden) return;
    if (event.target && /input|textarea|select/i.test(event.target.tagName)) return;
    const host = page.querySelector('.calc-body');
    if (!host || !host._state) return;
    const state = host._state;
    const key = event.key;
    if (/^[0-9]$/.test(key) || key === '.' || '+-'.includes(key)) { event.preventDefault(); state.expression += key; state.result = ''; state.error = ''; render(); return; }
    if (key === '*' || key === 'x' || key === 'X') { event.preventDefault(); state.expression += '×'; render(); return; }
    if (key === '/') { event.preventDefault(); state.expression += '÷'; render(); return; }
    if (key === '%') { event.preventDefault(); state.expression += '%'; render(); return; }
    if (key === 'Backspace') { event.preventDefault(); state.expression = state.expression.slice(0, -1); render(); return; }
    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      const outcome = evaluate(state.expression);
      if (outcome.error) { state.error = outcome.error; state.result = ''; }
      else {
        state.error = '';
        state.result = String(outcome.value);
        state.history = [{ expression: toLatin(state.expression), result: outcome.value }].concat(state.history).slice(0, 6);
        writeHistory(state.history);
      }
      render();
      return;
    }
    if (key === 'Escape') { event.preventDefault(); state.expression = ''; state.result = ''; state.error = ''; render(); }
  };

  const ensureMoreItem = () => {
    const list = document.querySelector('#moreDialog .more-list');
    if (!list || list.querySelector('[data-go="calc"]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'more-item';
    button.dataset.go = 'calc';
    button.innerHTML = '<span>+</span> الآلة الحاسبة';
    const anchor = list.querySelector('[data-go="bank"]') || list.querySelector('[data-go="analysis"]');
    if (anchor) anchor.after(button); else list.prepend(button);
  };

  const boot = () => {
    render();
    document.addEventListener('click', event => {
      if (event.target.closest('[data-view]')) setTimeout(render, 90);
      if (event.target.closest('.more-link')) setTimeout(ensureMoreItem, 60);
    });
    document.addEventListener('keydown', onKey);
    ensureMoreItem();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
