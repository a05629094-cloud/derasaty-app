/* دراستي — آلة حاسبة علمية: معادلات، أقواس، قوى وجذور، مثلثات، لوغاريتمات، مضروب، π و e، ذاكرة، سجل */
(() => {
  if (window.__dsCalc2) return;
  window.__dsCalc2 = true;

  const arDigits = value => String(value == null ? '' : value).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const toLatin = value => String(value).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const HISTORY_KEY = 'derasaty-calc-history-v2';
  const MODE_KEY = 'derasaty-calc-angle-v2';
  const MEM_KEY = 'derasaty-calc-mem-v2';

  /* ---------------- tokenizer ---------------- */
  const tokenize = source => {
    const input = toLatin(source)
      .replace(/[×✕]/g, '*').replace(/[÷∕]/g, '/').replace(/−/g, '-')
      .replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/[٬,]/g, '')
      .replace(/\s+/g, '');
    const tokens = [];
    let index = 0;
    while (index < input.length) {
      const char = input[index];
      if (/[0-9.]/.test(char)) {
        let number = '';
        while (index < input.length && /[0-9.]/.test(input[index])) { number += input[index]; index += 1; }
        if ((number.match(/\./g) || []).length > 1) throw new Error('رقم فيه نقطتين');
        tokens.push({ type: 'num', value: Number(number) });
        continue;
      }
      if (/[a-zA-Z]/.test(char)) {
        let name = '';
        while (index < input.length && /[a-zA-Z]/.test(input[index])) { name += input[index]; index += 1; }
        tokens.push({ type: 'name', value: name.toLowerCase() });
        continue;
      }
      if ('+-*/^!%()'.includes(char)) { tokens.push({ type: char }); index += 1; continue; }
      throw new Error('رمز غير معروف: ' + char);
    }
    return tokens;
  };

  const factorial = n => {
    if (n < 0 || !Number.isInteger(n)) throw new Error('المضروب للأعداد الصحيحة الموجبة بس');
    if (n > 170) return Infinity;
    let result = 1;
    for (let i = 2; i <= n; i += 1) result *= i;
    return result;
  };

  /* ---------------- parser (recursive descent) ---------------- */
  const makeParser = (tokens, options) => {
    let position = 0;
    const peek = () => tokens[position];
    const next = () => tokens[position++];
    const toRad = value => options.angle === 'deg' ? value * Math.PI / 180 : value;
    const fromRad = value => options.angle === 'deg' ? value * 180 / Math.PI : value;

    const FUNCTIONS = {
      sin: value => Math.sin(toRad(value)),
      cos: value => Math.cos(toRad(value)),
      tan: value => Math.tan(toRad(value)),
      asin: value => fromRad(Math.asin(value)),
      acos: value => fromRad(Math.acos(value)),
      atan: value => fromRad(Math.atan(value)),
      log: value => Math.log10(value),
      ln: value => Math.log(value),
      sqrt: value => Math.sqrt(value),
      abs: value => Math.abs(value),
      exp: value => Math.exp(value)
    };

    const parsePrimary = () => {
      const token = peek();
      if (!token) throw new Error('المعادلة ناقصة');
      if (token.type === 'num') { next(); return token.value; }
      if (token.type === '(') { next(); const value = parseAdd(); if (!peek() || peek().type !== ')') throw new Error('قوس مش مقفول'); next(); return value; }
      if (token.type === 'name') {
        next();
        const name = token.value;
        if (name === 'pi') return Math.PI;
        if (name === 'e') return Math.E;
        if (name === 'ans') return options.ans || 0;
        if (name === 'm') return options.memory || 0;
        if (FUNCTIONS[name]) {
          let argument;
          if (peek() && peek().type === '(') { next(); argument = parseAdd(); if (!peek() || peek().type !== ')') throw new Error('قوس مش مقفول'); next(); }
          else argument = parseUnary();
          return FUNCTIONS[name](argument);
        }
        throw new Error('اسم مش معروف: ' + name);
      }
      throw new Error('المعادلة مش مظبوطة');
    };

    const parsePostfix = () => {
      let value = parsePrimary();
      for (;;) {
        const token = peek();
        if (!token) break;
        if (token.type === '!') { next(); value = factorial(value); continue; }
        if (token.type === '%') { next(); value = value / 100; continue; }
        break;
      }
      return value;
    };

    const parseUnary = () => {
      const token = peek();
      if (token && token.type === '-') { next(); return -parseUnary(); }
      if (token && token.type === '+') { next(); return parseUnary(); }
      return parsePower();
    };

    const parsePower = () => {
      const base = parsePostfix();
      const token = peek();
      if (token && token.type === '^') { next(); return Math.pow(base, parseUnary()); }
      return base;
    };

    const startsValue = token => token && (token.type === 'num' || token.type === 'name' || token.type === '(');

    const parseMul = () => {
      let value = parseUnary();
      for (;;) {
        const token = peek();
        if (!token) break;
        if (token.type === '*' || token.type === '/') {
          next();
          const right = parseUnary();
          if (token.type === '/' && right === 0) throw new Error('ما ينفعش القسمة على صفر');
          value = token.type === '*' ? value * right : value / right;
          continue;
        }
        if (startsValue(token)) { value *= parseUnary(); continue; } // 2π أو 3(4+1)
        break;
      }
      return value;
    };

    const parseAdd = () => {
      let value = parseMul();
      for (;;) {
        const token = peek();
        if (!token || (token.type !== '+' && token.type !== '-')) break;
        next();
        const right = parseMul();
        value = token.type === '+' ? value + right : value - right;
      }
      return value;
    };

    return () => {
      if (!tokens.length) throw new Error('اكتب معادلة الأول');
      const value = parseAdd();
      if (position < tokens.length) throw new Error('المعادلة مش مظبوطة');
      return value;
    };
  };

  const evaluate = (source, options) => {
    try {
      const tokens = tokenize(source);
      const run = makeParser(tokens, options);
      const value = run();
      if (!Number.isFinite(value)) throw new Error('الناتج مش رقم');
      return { value: Math.round(value * 1e12) / 1e12 };
    } catch (error) {
      return { error: error.message || 'مش قادر أحسبها' };
    }
  };

  const readHistory = () => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; } };
  const writeHistory = list => { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 12))); } catch { /* private */ } };
  const angleMode = () => localStorage.getItem(MODE_KEY) === 'rad' ? 'rad' : 'deg';
  const memory = () => Number(localStorage.getItem(MEM_KEY) || 0);

  const SCI_KEYS = [
    { label: 'sin', insert: 'sin(' }, { label: 'cos', insert: 'cos(' }, { label: 'tan', insert: 'tan(' },
    { label: '√', insert: 'sqrt(' }, { label: 'x^y', insert: '^' }, { label: 'x!', insert: '!' },
    { label: 'log', insert: 'log(' }, { label: 'ln', insert: 'ln(' }, { label: 'π', insert: 'π' },
    { label: 'e', insert: 'e' }, { label: '(', insert: '(' }, { label: ')', insert: ')' }
  ];
  const MAIN_KEYS = [
    { label: '7', insert: '7' }, { label: '8', insert: '8' }, { label: '9', insert: '9' }, { label: '÷', insert: '÷', kind: 'op' },
    { label: '4', insert: '4' }, { label: '5', insert: '5' }, { label: '6', insert: '6' }, { label: '×', insert: '×', kind: 'op' },
    { label: '1', insert: '1' }, { label: '2', insert: '2' }, { label: '3', insert: '3' }, { label: '-', insert: '-', kind: 'op' },
    { label: '0', insert: '0' }, { label: '.', insert: '.' }, { label: 'Ans', insert: 'Ans' }, { label: '+', insert: '+', kind: 'op' },
    { label: '%', insert: '%' }, { label: 'C', action: 'clear', kind: 'fn' }, { label: '⌫', action: 'back', kind: 'fn' },
    { label: '=', action: 'equals', kind: 'equals' }
  ];
  const KEYS = SCI_KEYS.concat(MAIN_KEYS);

  const render = () => {
    const page = document.querySelector('.app-page[data-app-page="calc"]');
    if (!page) return;
    let host = page.querySelector('.calc-body');
    if (!host) { host = document.createElement('div'); host.className = 'calc-body'; page.append(host); }
    const state = host._state = host._state || { expression: '', result: '', error: '', history: readHistory() };
    const mode = angleMode();

    host.innerHTML =
      '<section class="card ds-card calc-card">' +
        '<div class="section-heading"><div><p class="eyebrow">حساب علمي</p><h2>الآلة الحاسبة</h2></div>' +
          '<button class="text-button" type="button" data-calc-angle>' + (mode === 'deg' ? 'درجات DEG' : 'راديان RAD') + '</button></div>' +
        '<input class="calc-input" id="calcInput" type="text" dir="ltr" inputmode="text" autocomplete="off" spellcheck="false" placeholder="2^3 + sqrt(16) × sin(30)" value="' + state.expression.replace(/"/g, '&quot;') + '">' +
        '<div class="calc-screen">' +
          '<div class="calc-result" dir="ltr">' + (state.error ? '<span class="calc-error">' + state.error + '</span>' : (state.result !== '' ? '= ' + arDigits(state.result) : '<span class="calc-placeholder">=</span>')) + '</div>' +
          '<div class="calc-memory">الذاكرة: <b dir="ltr">' + arDigits(memory()) + '</b></div>' +
        '</div>' +
        '<div class="calc-keys calc-keys-sci">' + SCI_KEYS.map((key, index) =>
          '<button type="button" class="calc-key' + (key.kind ? ' ' + key.kind : '') + '" data-calc-key="' + index + '">' + key.label + '</button>').join('') + '</div>' +
        '<div class="calc-keys calc-keys-main">' + MAIN_KEYS.map((key, index) =>
          '<button type="button" class="calc-key' + (key.kind ? ' ' + key.kind : '') + '" data-calc-key="' + (index + SCI_KEYS.length) + '">' + key.label + '</button>').join('') + '</div>' +
        '<div class="calc-mem-row">' +
          '<button class="button button-plain" type="button" data-calc-mem="add">M+</button>' +
          '<button class="button button-plain" type="button" data-calc-mem="sub">M−</button>' +
          '<button class="button button-plain" type="button" data-calc-mem="recall">MR</button>' +
          '<button class="button button-plain" type="button" data-calc-mem="clear">MC</button>' +
        '</div>' +
        (state.history.length
          ? '<div class="calc-history"><p class="eyebrow">السجل — دوس على أي عملية تعيدها</p><ul>' + state.history.map((item, index) =>
              '<li><button type="button" data-calc-reuse="' + index + '"><span dir="ltr">' + arDigits(item.expression) + '</span><strong dir="ltr">= ' + arDigits(item.result) + '</strong></button></li>').join('') + '</ul></div>'
          : '') +
        '<p class="ds-note">شغالة من غير نت. تقدر تكتب المعادلة كلها بإيدك وتعدّلها قبل ما تدوس =، وMath.pow وsqrt وsin وcos وtan وlog وln و! وπ وe كلهم مدعومين.</p>' +
      '</section>';

    const input = host.querySelector('#calcInput');
    const syncFromInput = () => { state.expression = input.value; };
    input.addEventListener('input', syncFromInput);

    const insert = text => {
      const start = input.selectionStart == null ? input.value.length : input.selectionStart;
      const end = input.selectionEnd == null ? input.value.length : input.selectionEnd;
      input.value = input.value.slice(0, start) + text + input.value.slice(end);
      const caret = start + text.length;
      input.focus();
      input.setSelectionRange(caret, caret);
      syncFromInput();
    };

    const runEquals = () => {
      syncFromInput();
      if (!state.expression.trim()) { state.error = 'اكتب معادلة الأول'; state.result = ''; render(); return; }
      const outcome = evaluate(state.expression, { angle: angleMode(), ans: Number(state.lastValue) || 0, memory: memory() });
      if (outcome.error) { state.error = outcome.error; state.result = ''; }
      else {
        state.error = '';
        state.result = String(outcome.value);
        state.lastValue = outcome.value;
        state.history = [{ expression: toLatin(state.expression), result: outcome.value }].concat(state.history).slice(0, 12);
        writeHistory(state.history);
      }
      render();
    };

    host.querySelectorAll('[data-calc-key]').forEach(button => {
      button.addEventListener('click', () => {
        const key = KEYS[Number(button.dataset.calcKey)];
        if (key.action === 'clear') { state.expression = ''; state.result = ''; state.error = ''; render(); return; }
        if (key.action === 'back') {
          const value = input.value;
          const start = input.selectionStart == null ? value.length : input.selectionStart;
          if (start > 0) input.value = value.slice(0, start - 1) + value.slice(input.selectionEnd == null ? start : input.selectionEnd);
          input.focus();
          syncFromInput();
          return;
        }
        if (key.action === 'equals') { runEquals(); return; }
        if (key.insert) insert(key.insert);
      });
    });

    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); runEquals(); }
    });

    host.querySelectorAll('[data-calc-reuse]').forEach(button => {
      button.addEventListener('click', () => {
        const item = state.history[Number(button.dataset.calcReuse)];
        if (!item) return;
        state.expression = item.expression;
        state.result = '';
        state.error = '';
        render();
      });
    });

    host.querySelectorAll('[data-calc-mem]').forEach(button => {
      button.addEventListener('click', () => {
        const action = button.dataset.calcMem;
        const current = memory();
        if (action === 'clear') localStorage.setItem(MEM_KEY, '0');
        else if (action === 'recall') { insert(String(current)); return; }
        else {
          const source = input.value || state.result;
          const outcome = evaluate(source, { angle: angleMode(), ans: Number(state.lastValue) || 0, memory: current });
          const value = outcome.error ? 0 : outcome.value;
          localStorage.setItem(MEM_KEY, String(action === 'add' ? current + value : current - value));
        }
        render();
      });
    });

    const angleButton = host.querySelector('[data-calc-angle]');
    if (angleButton) angleButton.addEventListener('click', () => {
      localStorage.setItem(MODE_KEY, angleMode() === 'deg' ? 'rad' : 'deg');
      render();
    });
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
    ensureMoreItem();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
