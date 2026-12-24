/* دراستي — بنك أسئلة البرمجة من منهج كيرو: اختيار السنة، تصحيح فوري */
(() => {
  if (window.__dsBank) return;
  window.__dsBank = true;

  const $ = sel => document.querySelector(sel);
  const arDigits = value => String(value == null ? '' : value).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const YEAR_KEY = 'derasaty-bank-year-v1';
  const PROGRESS_KEY = 'derasaty-bank-progress-v1';

  /* السنة الأولى: أساسيات البرمجة بجافاسكريبت (منهج كيرو — الصف الأول الثانوي) */
  const YEAR1 = [
    { q: 'إيه نوع القيمة في المتغير ده؟ let age = 15;', options: ['نص (string)', 'رقم (number)', 'صح/خطأ (boolean)', 'مصفوفة (array)'], a: 1, why: '١٥ مكتوبة من غير علامات تنصيص، فهي رقم.' },
    { q: 'إيه نتيجة "5" + 2 في جافاسكريبت؟', options: ['7', '"52"', 'خطأ', 'NaN'], a: 1, why: 'لما يكون فيه نص، الجمع بيوصّل النصوص: "5" + 2 = "52".' },
    { q: 'عايز تحوّل النص "7" لرقم. إيه الصح؟', options: ['"7" + 0', 'Number("7")', 'String("7")', '"7" == 7'], a: 1, why: 'Number() بتحوّل النص لرقم فعلي، والباقي ما بيغيّرش النوع.' },
    { q: 'إيه الفرق بين == و === ؟', options: ['مفيش فرق', '== بتقارن القيمة بس، === بتقارن القيمة والنوع', '=== بتقارن النص بس', '== أسرع'], a: 1, why: '== بتعمل تحويل نوع قبل المقارنة، === بتقارن القيمة والنوع مع بعض.' },
    { q: 'إيه نتيجة 10 % 3 ؟', options: ['3', '1', '0', '3.33'], a: 1, why: 'علامة % بتجيب باقي القسمة: ١٠ على ٣ = ٣ والباقي ١.' },
    { q: 'عايز تكرر كود ٥ مرات من غير ما تكتبه ٥ مرات. تستخدم إيه؟', options: ['if', 'for', 'console.log', 'let'], a: 1, why: 'حلقة for بتكرر نفس الكود عدد مرات محدد.' },
    { q: 'for (let i = 0; i < 4; i++) — الكود اللي جوه هيتنفذ كام مرة؟', options: ['3', '4', '5', 'ما يتنفذش'], a: 1, why: 'i بتاخد ٠ و١ و٢ و٣، يعني ٤ مرات.' },
    { q: 'إزاي تعرّف دالة اسمها greet في جافاسكريبت؟', options: ['def greet():', 'function greet() {}', 'greet => function', 'make greet()'], a: 1, why: 'في جافاسكريبت بنكتب function اسم الدالة ( ) { }. وdef بتاعة بايثون.' },
    { q: 'في مصفوفة let a = [4, 8, 12]; إيه a.length ؟', options: ['2', '3', '12', '4'], a: 1, why: 'length بترجع عدد العناصر، وهما ٣.' },
    { q: 'إزاي توصل لأول عنصر في المصفوفة a ؟', options: ['a[1]', 'a[0]', 'a.first', 'a(0)'], a: 1, why: 'العدّ في المصفوفات بيبدأ من صفر، فأول عنصر هو a[0].' },
    { q: 'إيه اللي بيعمله a.push(9) ؟', options: ['بيضيف ٩ في آخر المصفوفة', 'بيضيف ٩ في أولها', 'بيحذف ٩', 'بيرتّب المصفوفة'], a: 0, why: 'push بتضيف عنصر في نهاية المصفوفة، وunshift بتضيف في الأول.' },
    { q: 'إيه typeof "مرحبا" ؟', options: ['text', 'string', 'word', 'char'], a: 1, why: 'أي نص بين علامات تنصيص نوعه string.' },
    { q: 'إيه نتيجة !true ؟', options: ['true', 'false', 'undefined', 'خطأ'], a: 1, why: 'علامة ! بتقلب القيمة المنطقية: !true = false.' },
    { q: 'عايز الشرط يتحقق لو الشرطين صح. تستخدم إيه؟', options: ['||', '&&', '!', '=='], a: 1, why: '&& معناها «و»: لازم الاتنين صح. || معناها «أو».' },
    { q: 'دالة بتقرأ إدخال من المستخدم في المتصفح اسمها إيه؟', options: ['console.log()', 'prompt()', 'alert()', 'input()'], a: 1, why: 'prompt بتسأل المستخدم وترجع اللي كتبه كنص. input() بتاعة بايثون.' },
    { q: 'إيه نوع اللي بترجعه prompt() دايمًا؟', options: ['رقم', 'نص', 'boolean', 'مصفوفة'], a: 1, why: 'prompt بترجع نص، فلو عايز رقم لازم تحوّله بـ Number().' },
    { q: 'إيه نتيجة Math.floor(4.9) ؟', options: ['5', '4', '4.9', '0'], a: 1, why: 'floor بتقرّب لتحت لأقرب عدد صحيح، فبتدي ٤.' },
    { q: 'إزاي تكتب تعليق (comment) في جافاسكريبت؟', options: ['# تعليق', '// تعليق', '<!-- تعليق -->', '** تعليق'], a: 1, why: '// لسطر واحد، و/* */ لعدة أسطر. و# بتاعة بايثون.' },
    { q: 'إيه الفرق بين let و const ؟', options: ['مفيش فرق', 'const ما ينفعش تغيّر قيمتها بعد التعريف', 'let للنصوص بس', 'const للأرقام بس'], a: 1, why: 'const قيمة ثابتة، وlet تقدر تغيّرها.' },
    { q: 'إزاي تجيب عنصر من الصفحة بالـ id بتاعه؟', options: ['document.getElement("x")', 'document.getElementById("x")', 'document.id("x")', 'document.find("x")'], a: 1, why: 'getElementById بترجع العنصر اللي الـ id بتاعه مطابق.' },
    { q: 'إيه اللي بيطبعه console.log("دراستي") ؟', options: ['رسالة على الشاشة للمستخدم', 'قيمة في كونسول المتصفح للمبرمج', 'ينزّل ملف', 'يسأل سؤال'], a: 1, why: 'console.log أداة للمبرمج يشوف القيم، مش رسالة للمستخدم.' },
    { q: 'إيه نتيجة 2 + 3 * 4 ؟', options: ['20', '14', '24', '9'], a: 1, why: 'الضرب قبل الجمع: ٣×٤=١٢، وبعدها +٢ = ١٤.' },
    { q: 'عايز تلف على كل عناصر المصفوفة من غير عدّاد. الأنسب إيه؟', options: ['for...of', 'if', 'switch', 'try'], a: 0, why: 'for (const item of arr) بتلف على العناصر واحد واحد.' },
    { q: 'إيه نتيجة "3" == 3 ؟', options: ['false', 'true', 'خطأ', 'undefined'], a: 1, why: '== بتحوّل النوع فبتشوفهم متساويين، لكن "3" === 3 بترجع false.' },
    { q: 'إزاي تطلع أول ٣ حروف من النص name ؟', options: ['name.slice(0, 3)', 'name.first(3)', 'name[3]', 'name.cut(3)'], a: 0, why: 'slice(0,3) بترجع من الحرف ٠ لحد قبل ٣.' }
  ];

  /* السنة الثانية: بايثون + تكملة جافاسكريبت (منهج كيرو — الصف الثاني الثانوي) */
  const YEAR2 = [
    { q: 'إزاي تطبع رسالة في بايثون؟', options: ['console.log("مرحبا")', 'print("مرحبا")', 'echo "مرحبا"', 'write("مرحبا")'], a: 1, why: 'print() هي دالة الطباعة في بايثون.' },
    { q: 'إيه نوع اللي بترجعه input() في بايثون؟', options: ['int', 'str', 'float', 'bool'], a: 1, why: 'input بترجع نص دايمًا، فلو عايز رقم اكتب int(input()).' },
    { q: 'إزاي تحوّل الإدخال لعدد صحيح في بايثون؟', options: ['int(input())', 'str(input())', 'float(input())', 'input(int)'], a: 0, why: 'int() بتحوّل النص لعدد صحيح، ولو الإدخال فيه كسر استخدم float().' },
    { q: 'إيه نتيجة 7 // 2 في بايثون؟', options: ['3.5', '3', '4', '1'], a: 1, why: '// قسمة صحيحة بتشيل الكسر، فبتدي ٣. و7 % 2 بتدي ١.' },
    { q: 'في بايثون، إيه اللي بيحدد الكود اللي جوه if ؟', options: ['الأقواس {}', 'المسافة البادئة (الإزاحة)', 'كلمة end', 'الفاصلة المنقوطة'], a: 1, why: 'بايثون بتعتمد على الإزاحة (٤ مسافات عادة) لتحديد البلوك.' },
    { q: 'إيه نتيجة len([10, 20, 30]) ؟', options: ['2', '3', '30', '60'], a: 1, why: 'len بترجع عدد العناصر، وهما ٣.' },
    { q: 'range(3) بتدي إيه؟', options: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3'], a: 1, why: 'range بيبدأ من صفر ويقف قبل الرقم، فبتدي ٠ و١ و٢.' },
    { q: 'for i in range(1, 4): — الحلقة هتلف كام مرة؟', options: ['4', '3', '2', '1'], a: 1, why: 'i بتاخد ١ و٢ و٣، يعني ٣ مرات (الرقم الأخير مش داخل).' },
    { q: 'إزاي تضيف عنصر في آخر قائمة في بايثون؟', options: ['list.push(x)', 'list.append(x)', 'list.add(x)', 'list + x'], a: 1, why: 'append بتضيف في آخر القائمة، وinsert بتضيف في مكان محدد.' },
    { q: 'إزاي توصل لقيمة المفتاح "name" في قاموس d ؟', options: ['d.name', 'd["name"]', 'd(0)', 'd.name()'], a: 1, why: 'القواميس بتتفتح بالمفتاح بين أقواس مربعة: d["name"].' },
    { q: 'إيه فايدة d.get("age", 0) ؟', options: ['بترجع ٠ لو المفتاح مش موجود بدل ما تعمل خطأ', 'بتحذف المفتاح', 'بتضيف المفتاح', 'بترتّب القاموس'], a: 0, why: 'get بترجع القيمة أو القيمة الافتراضية لو المفتاح مش موجود، من غير خطأ.' },
    { q: 'إيه نتيجة "3" * 2 في بايثون؟', options: ['6', '"33"', 'خطأ', '33'], a: 1, why: 'ضرب النص في رقم بيكرره: "3" * 2 = "33".' },
    { q: 'إزاي تعرّف دالة في بايثون؟', options: ['function add(a, b)', 'def add(a, b):', 'def add(a, b) {', 'fun add(a, b):'], a: 1, why: 'بايثون بتستخدم def، وبعدها نقطتين وإزاحة للسطر اللي جوه.' },
    { q: 'إيه اللي بيوقف حلقة while؟', options: ['لما الشرط يبقى False', 'لما تنتهي الأوامر', 'لما البرنامج يقفل', 'بعد ١٠ لفات'], a: 0, why: 'while بتفضل تلف طول ما الشرط True، وبتوقف أول ما يبقى False (أو مع break).' },
    { q: 'في جافاسكريبت، إيه اللي بترجعه arr.map(fn) ؟', options: ['بتعدّل نفس المصفوفة', 'مصفوفة جديدة بنفس الطول', 'أول عنصر', 'عدد العناصر'], a: 1, why: 'map بترجع مصفوفة جديدة ناتجة من تطبيق الدالة على كل عنصر.' },
    { q: 'إزاي تكتب دالة سهمية (arrow function) في جافاسكريبت؟', options: ['function () => {}', 'const f = () => {}', 'const f = function => {}', 'f() -> {}'], a: 1, why: 'الصيغة: const f = (المتغيرات) => { الكود }.' },
    { q: 'إيه نتيجة JSON.parse(\'{"a":1}\') ؟', options: ['نص', 'كائن جافاسكريبت فيه الخاصية a', 'مصفوفة', 'رقم ١'], a: 1, why: 'JSON.parse بتحوّل نص JSON لكائن تقدر تستخدمه في الكود.' },
    { q: 'إزاي تستنى ضغطة زرار في جافاسكريبت؟', options: ['addEventListener("click", fn)', 'onClick = fn', 'wait("click")', 'button.press(fn)'], a: 0, why: 'addEventListener بتربط دالة بحدث معيّن زي الضغط.' },
    { q: 'إيه typeof null في جافاسكريبت؟', options: ['null', 'object', 'undefined', 'boolean'], a: 1, why: 'دي حالة معروفة في جافاسكريبت: typeof null بترجع "object" رغم إنها مش كائن حقيقي.' },
    { q: 'إيه الكلمة الصح للربط في بايثون: لو الشرطين صح؟', options: ['&&', 'and', '||', '&'], a: 1, why: 'بايثون بتستخدم and / or / not، وجافاسكريبت && / || / !.' },
    { q: 'إيه نتيجة [1, 2, 3][1] ؟', options: ['1', '2', '3', 'undefined'], a: 1, why: 'الفهرسة تبدأ من صفر، فالعنصر رقم ١ هو التاني = ٢.' },
    { q: 'إزاي تحوّل قيمة لعدد عشري (float) في بايثون؟', options: ['int(x)', 'float(x)', 'str(x)', 'decimal(x)'], a: 1, why: 'float() بتحوّل القيمة لعدد عشري، وint() لعدد صحيح، وstr() لنص.' },
    { q: 'إيه اللي بيعمله try / except في بايثون؟', options: ['بيكرر الكود', 'بيتعامل مع الأخطاء من غير ما البرنامج يقف', 'بيوقف البرنامج', 'بيطبع النتيجة'], a: 1, why: 'try بتنفّذ، ولو حصل خطأ except بتمسكه فالتطبيق يكمل. في جافاسكريبت try / catch.' },
    { q: 'إزاي تكتب نص فيه متغير في جافاسكريبت بأسلوب حديث؟', options: ['"مرحبا " + name', '`مرحبا ${name}`', '"مرحبا {name}"', 'f"مرحبا {name}"'], a: 1, why: 'القالب النصي (backticks) بيسمح بإدخال المتغير بـ ${}. والصيغة f"..." بتاعة بايثون.' },
    { q: 'إيه نتيجة len("دراستي") ؟', options: ['6', '7', '5', 'خطأ'], a: 0, why: 'عدد الحروف ٦: د ر ا س ت ي.' },
    { q: 'إزاي تلف على عناصر قائمة في بايثون؟', options: ['for x in items:', 'for (x of items):', 'foreach x in items:', 'loop x in items:'], a: 0, why: 'الصيغة: for x in items: وبعدها إزاحة. وfor...of بتاعة جافاسكريبت.' }
  ];

  const YEARS = {
    y1: { label: 'أولى ثانوي', hint: 'أساسيات البرمجة بجافاسكريبت', questions: YEAR1 },
    y2: { label: 'تانية ثانوي', hint: 'بايثون وتكملة جافاسكريبت', questions: YEAR2 }
  };

  // متاح لباقي الأدوات (الامتحان التجريبي ومفكرة الأخطاء)
  window.__dsBankYears = YEARS;

  const readProgress = () => {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch { return {}; }
  };
  const saveProgress = value => {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(value)); } catch { /* private mode */ }
  };
  const year = () => {
    const stored = localStorage.getItem(YEAR_KEY);
    return YEARS[stored] ? stored : 'y2';
  };

  const render = () => {
    const page = document.querySelector('.app-page[data-app-page="bank"]');
    if (!page) return;
    let host = page.querySelector('.bank-body');
    if (!host) {
      host = document.createElement('div');
      host.className = 'bank-body';
      page.append(host);
    }
    const current = year();
    const set = YEARS[current];
    const progress = readProgress();
    const state = progress[current] || { index: 0, right: 0, wrong: 0, answered: false, picked: null };
    const total = set.questions.length;
    const index = Math.min(state.index, total - 1);
    const question = set.questions[index];

    const yearsBar = Object.entries(YEARS).map(([key, value]) =>
      '<button type="button" class="bank-year' + (key === current ? ' active' : '') + '" data-bank-year="' + key + '">' +
        '<strong>' + esc(value.label) + '</strong><small>' + esc(value.hint) + '</small></button>').join('');

    const options = question.options.map((option, optionIndex) => {
      let cls = 'bank-option';
      if (state.answered) {
        if (optionIndex === question.a) cls += ' correct';
        else if (optionIndex === state.picked) cls += ' wrong';
      }
      return '<button type="button" class="' + cls + '" data-bank-option="' + optionIndex + '"' + (state.answered ? ' disabled' : '') + '>' +
        '<span class="bank-option-mark">' + ['أ', 'ب', 'ج', 'د'][optionIndex] + '</span><span dir="auto">' + esc(option) + '</span></button>';
    }).join('');

    host.innerHTML =
      '<section class="card ds-card">' +
        '<div class="section-heading"><div><p class="eyebrow">من منهج كيرو</p><h2>بنك أسئلة البرمجة</h2></div><span class="soft-badge">' + arDigits(total) + ' سؤال</span></div>' +
        '<div class="bank-years">' + yearsBar + '</div>' +
        '<div class="bank-meta"><span>سؤال ' + arDigits(index + 1) + ' من ' + arDigits(total) + '</span>' +
          '<span class="bank-score">صح ' + arDigits(state.right) + ' · غلط ' + arDigits(state.wrong) + '</span></div>' +
        '<div class="bank-progress"><span style="width:' + Math.round((index + (state.answered ? 1 : 0)) / total * 100) + '%"></span></div>' +
        '<p class="bank-question" dir="auto">' + esc(question.q) + '</p>' +
        '<div class="bank-options">' + options + '</div>' +
        (state.answered
          ? '<div class="bank-feedback ' + (state.picked === question.a ? 'good' : 'bad') + '">' +
              '<strong>' + (state.picked === question.a ? 'إجابة صح' : 'الإجابة الصح: <span dir="auto">' + esc(question.options[question.a]) + '</span>') + '</strong>' +
              '<p dir="auto">' + esc(question.why) + '</p></div>' +
            '<div class="bank-actions"><button class="button button-primary" type="button" data-bank-next>' + (index + 1 >= total ? 'ابدأ من الأول' : 'السؤال التالي') + '</button>' +
            '<button class="button button-plain" type="button" data-bank-reset>صفّر النتيجة</button></div>'
          : '<p class="ds-note">اختار إجابة وهيظهرلك التصحيح فورًا مع السبب.</p>') +
      '</section>';

    host.querySelectorAll('[data-bank-year]').forEach(button => {
      button.addEventListener('click', () => {
        localStorage.setItem(YEAR_KEY, button.dataset.bankYear);
        render();
      });
    });
    host.querySelectorAll('[data-bank-option]').forEach(button => {
      button.addEventListener('click', () => {
        const picked = Number(button.dataset.bankOption);
        const store = readProgress();
        const stateNow = store[current] || { index: 0, right: 0, wrong: 0 };
        if (stateNow.answered) return;
        stateNow.answered = true;
        stateNow.picked = picked;
        if (picked === question.a) stateNow.right += 1; else stateNow.wrong += 1;
        store[current] = stateNow;
        saveProgress(store);
        render();
      });
    });
    const next = host.querySelector('[data-bank-next]');
    if (next) next.addEventListener('click', () => {
      const store = readProgress();
      const stateNow = store[current] || { index: 0, right: 0, wrong: 0 };
      stateNow.index = (stateNow.index + 1) % total;
      stateNow.answered = false;
      stateNow.picked = null;
      store[current] = stateNow;
      saveProgress(store);
      render();
    });
    const reset = host.querySelector('[data-bank-reset]');
    if (reset) reset.addEventListener('click', () => {
      const store = readProgress();
      store[current] = { index: 0, right: 0, wrong: 0, answered: false, picked: null };
      saveProgress(store);
      render();
    });
  };

  const boot = () => {
    render();
    document.addEventListener('click', event => { if (event.target.closest('[data-view]')) setTimeout(render, 90); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
