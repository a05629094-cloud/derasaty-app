/* دراستي — زرار الإغلاق (×) في أي نافذة يقفلها من أول دوسة، من غير ما يحفظ أو يطلب ملء الحقول.
   قبل كده الزرار كان بيبعت النموذج: لو الحقول فاضية المتصفح كان يمنعه ويطلع رسالة بيضا،
   ولو مليانة كان الحفظ بيتنفّذ بدل الإلغاء. */
(() => {
  if (window.__dsDialogClose) return;
  window.__dsDialogClose = true;

  function wire(button) {
    if (!button || button.dataset.dsClose === '1') return;
    const dialog = button.closest('dialog');
    if (!dialog) return;
    button.dataset.dsClose = '1';
    button.setAttribute('formnovalidate', '');
    /* زرار إغلاق مش زرار حفظ: ما يبعتش النموذج خالص */
    if (button.type !== 'button') button.type = 'button';
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (dialog.open) dialog.close(button.value || 'cancel');
    }, true);
  }

  function patch(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (scope.matches && scope.matches('dialog .close-button')) wire(scope);
    scope.querySelectorAll('dialog .close-button').forEach(wire);
  }

  patch(document);

  const observer = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node.nodeType === 1) patch(node);
      });
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  /* شبكة أمان للنوافذ اللي بتتبني بعد كده */
  setInterval(() => patch(document), 2500);
})();
