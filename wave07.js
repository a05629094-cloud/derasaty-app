/* دراستي — اشرح لي: شرح مبسط للمفاهيم الصعبة من منهج البرمجة */
(() => {
  if (window.__dsExplain || typeof window.dsSheet !== 'function') return;
  window.__dsExplain = true;
  const { esc, num } = window.dsHelpers;

  const style = document.createElement('style');
  style.textContent = `
  .ds-exp{border:1px solid var(--line,#e9e2d6);border-radius:14px;padding:10px 12px;background:var(--card-2,#faf7f1);margin:0 0 8px;cursor:pointer}
  .ds-exp strong{display:block;font:700 12.5px/1.6 Cairo,Tahoma,sans-serif}
  .ds-exp small{display:block;color:var(--muted,#87918a);font-size:10.5px;line-height:1.7;margin-top:2px}
  .ds-exp-body{font:600 12.5px/2 Cairo,Tahoma,sans-serif;background:var(--green-soft,#eaf2ee);border:1px solid var(--green-line,#cfe0d8);border-radius:14px;padding:12px;margin:10px 0}
  .ds-exp-code{display:block;direction:ltr;text-align:left;font:600 11.5px/1.9 "Courier New",monospace;background:var(--card,#fffdf8);border:1px solid var(--line,#e9e2d6);border-radius:10px;padding:8px 10px;margin-top:8px;white-space:pre-wrap}
  `;
  document.head.append(style);

  const CONCEPTS = [
    { t: 'المتغير', k: 'let x = 5', d: 'المتغير صندوق ليه اسم، بتحط فيه قيمة وتغيّرها بعدين. let في جافاسكريبت، وx = 5 في بايثون. الاسم بيبدأ بحرف ومفيهوش مسافات.' },
    { t: 'const و let', k: 'const pi = 3.14', d: 'const معناها القيمة دي مش هتتغير. let تقدر تغيّرها. لو محتاج تحفظ قيمة ثابتة استخدم const، ولو هتحسب وتغيّر استخدم let.' },
    { t: 'النص (string)', k: 'let name = "علي"', d: 'أي حاجة بين علامات تنصيص اسمها نص. الجمع + بين نص ورقم بيوصّلهم: "5" + 2 = "52"، مش 7.' },
    { t: 'الرقم (number)', k: 'let age = 15', d: 'من غير علامات تنصيص = رقم. عايز تحوّل نص لرقم؟ Number("7") في جافاسكريبت، وint("7") في بايثون.' },
    { t: 'صح/خطأ (boolean)', k: 'let ok = true', d: 'قيمتين بس: true أو false. بتطلع من المقارنات: 5 > 3 ترجع true. وعلامة ! بتقلبها.' },
    { t: 'المصفوفة (array)', k: 'let a = [1, 2, 3]', d: 'قائمة مرتّبة من قيم. العدّ يبدأ من صفر، فأول عنصر a[0]. a.length عدد العناصر، وa.push(4) بتضيف في الآخر.' },
    { t: 'الكائن (object)', k: 'let s = {name: "علي", age: 15}', d: 'بيجمع بيانات ليها أسماء (مفتاح وقيمة). توصل للقيمة بـ s.name أو s["name"]. في بايثون اسمه dictionary.' },
    { t: 'الدالة (function)', k: 'function greet(name) { return "أهلا " + name }', d: 'كود ليه اسم، بينفّذ لما تناديه. name جوه الأقواس اسمها parameter، واللي بتبعته وقت النداء اسمه argument. return بترجّع النتيجة.' },
    { t: 'الشرط if / else', k: 'if (score >= 50) { ... } else { ... }', d: 'لو الشرط صح نفّذ اللي جوه if، ولو غلط نفّذ else. في بايثون مفيش أقواس، الإزاحة (المسافة البادئة) هي اللي بتحدد البلوك.' },
    { t: 'حلقة for', k: 'for (let i = 0; i < 5; i++) {}', d: 'بتكرر الكود عدد مرات. i بيبدأ من صفر، وكل لفة بيزيد واحد، وبيقف لما الشرط يبقى غلط. عدد اللفات = 5.' },
    { t: 'حلقة while', k: 'while (x < 10) { x++ }', d: 'بتفضل تلف طول ما الشرط صح. خلي بالك تغيّر الشرط جوه الحلقة، وإلا هتلف للأبد.' },
    { t: 'الطريقة % (باقي القسمة)', k: '10 % 3  // 1', d: 'بترجع الباقي بعد القسمة. بتستخدمها تعرف الرقم زوجي ولا فردي: لو x % 2 == 0 يبقى زوجي.' },
    { t: '== و ===', k: '"5" == 5  // true\n"5" === 5 // false', d: '== بتقارن القيمة بعد تحويل النوع، === بتقارن القيمة والنوع مع بعض. استخدم === عشان تتجنب مفاجآت.' },
    { t: 'typeof', k: 'typeof "علي" // "string"', d: 'بتقولك نوع القيمة: string أو number أو boolean أو object أو undefined. مفيدة وقت التشخيص.' },
    { t: 'console.log', k: 'console.log(x)', d: 'بتطبع قيمة في كونسول المتصفح للمبرمج، مش رسالة للمستخدم. في بايثون نفس الفكرة اسمها print.' },
    { t: 'prompt و input', k: 'let n = prompt("اسمك؟")', d: 'prompt في المتصفح بتسأل المستخدم وترجع اللي كتبه كنص دايمًا. في بايثون input() وبترجع نص برضه.' },
    { t: 'التعليق (comment)', k: '// تعليق\n# تعليق بايثون', d: 'كود مش بيتنفّذ، بتكتبه توضيح لنفسك. // لسطر في جافاسكريبت، و# في بايثون، و/* */ لعدة أسطر.' },
    { t: 'الأخطاء try / catch', k: 'try { risky() } catch (e) { console.log(e) }', d: 'لو حصل خطأ جوه try، البرنامج مايقفش وينط لـ catch. في بايثون try / except.' },
    { t: 'النطاق (scope)', k: 'let x = 1; { let x = 2 }', d: 'المتغير اللي جوه بلوك { } بيتشاف جواه بس. لو عايزه بره، عرّفه بره البلوك.' },
    { t: 'getElementById', k: 'document.getElementById("x")', d: 'بترجع العنصر اللي الـ id بتاعه x من الصفحة. بعدها تقدر تغيّر النص بـ .textContent أو الستايل بـ .style.' },
    { t: 'addEventListener', k: 'btn.addEventListener("click", fn)', d: 'بتخلي عنصر يستنى حدث (دوسة، كتابة، تحميل) وينفّذ دالة لما يحصل.' },
    { t: 'الطباعة في بايثون', k: 'print("مرحبا")', d: 'في بايثون الطباعة بـ print، وليس console.log. وعلامة الجمع بين نص ورقم لازم تحوّل الرقم: print("عندي " + str(5)) أو print(f"عندي {5}").' },
    { t: 'الإزاحة في بايثون', k: 'if x > 0:\n    print("موجب")', d: 'بايثون بتعتمد على المسافة البادئة (٤ مسافات) لتحديد الكود اللي جوه if. من غيرها بيطلع خطأ IndentationError.' },
    { t: 'len و length', k: 'len("دراستي") // 6', d: 'len في بايثون و .length في جافاسكريبت بيرجعوا عدد الحروف أو العناصر.' },
    { t: 'القوائم في بايثون', k: 'a = [1, 2, 3]\na.append(4)', d: 'نفس فكرة المصفوفة. الإضافة بـ append، والحذف بـ remove، والعدّ من صفر زي جافاسكريبت.' }
  ];

  const openConcept = concept => {
    const { body } = window.dsSheet(concept.t);
    body.innerHTML = '<div class="ds-exp-body">' + esc(concept.d) + '</div>' +
      (concept.k ? '<span class="ds-exp-code">' + esc(concept.k) + '</span>' : '') +
      '<p class="ds-note">شرح مبسط مكتوب من منهج البرمجة بتاعك — مش شرح مولّد من ذكاء اصطناعي، فلو حاجة مش واضحة قولّي وأوضحها.</p>';
  };

  const openSheet = () => {
    const { body } = window.dsSheet('اشرح لي');
    body.innerHTML = '<p class="ds-note">اكتب اسم المفهوم الصعب، وهتلاقي شرح مبسط بالعربي ومثال كود.</p>' +
      '<input class="ds-input" id="dsExpSearch" placeholder="دوّر على مفهوم… مثال: حلقة، دالة، مصفوفة" style="margin-top:10px">' +
      '<div id="dsExpList" style="margin-top:12px"></div>';
    const input = body.querySelector('#dsExpSearch');
    const list = body.querySelector('#dsExpList');
    const paint = () => {
      const query = (input.value || '').trim();
      const items = query ? CONCEPTS.filter(item => (item.t + ' ' + item.d).includes(query)) : CONCEPTS;
      list.innerHTML = items.length
        ? items.map((item, index) => '<div class="ds-exp" data-exp="' + CONCEPTS.indexOf(item) + '"><strong>' + esc(item.t) + '</strong><small>' + esc(item.d.slice(0, 62)) + '…</small></div>').join('')
        : '<p class="ds-note">مفيش مفهوم بالاسم ده. جرّب كلمة تانية.</p>';
      list.querySelectorAll('[data-exp]').forEach(card => card.addEventListener('click', () => openConcept(CONCEPTS[Number(card.dataset.exp)])));
    };
    input.addEventListener('input', paint);
    paint();
  };

  window.dsAddTool({ id: 'explain', label: 'اشرح لي', icon: '💡', open: openSheet });
})();
