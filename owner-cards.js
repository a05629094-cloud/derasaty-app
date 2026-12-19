(() => {
  'use strict';
  const hero = document.getElementById('heroPanel');
  const slot = document.getElementById('ownerMessageSlot');
  const cardTemplate = document.getElementById('ownerMessageTemplate');
  const launch = document.getElementById('ownerSendButton');
  const dialog = document.getElementById('ownerSendDialog');
  const form = document.getElementById('ownerSendForm');
  if (!hero || !slot || !cardTemplate || !launch || !dialog || !form) return;
  hero.after(slot);
  const status = document.getElementById('ownerSendStatus');
  const search = document.getElementById('ownerRecipientSearch');
  const recipient = document.getElementById('ownerRecipient');
  const broadcast = document.getElementById('ownerBroadcast');
  const send = document.getElementById('ownerSubmitCard');
  let client, userId, ready=false, own=false, refreshId=0, lastRefresh=0, listingId=0, cards=[];
  let dismissed=new Set();
  const dismissalKey='derasaty-owner-cards-dismissed-v1';

  function render() {
    const item=cards.find(row => !dismissed.has(row.id) && (!row.expires_at || Date.parse(row.expires_at)>Date.now()));
    if (!item || !userId) { slot.replaceChildren(); slot.hidden=true; return; }
    const block=cardTemplate.content.cloneNode(true);
    block.querySelector('[data-card-title]').textContent=item.title;
    block.querySelector('[data-card-body]').textContent=item.body;
    block.querySelector('[data-card-close]').addEventListener('click',() => {
      dismissed.add(item.id);
      try { localStorage.setItem(dismissalKey,JSON.stringify([...dismissed].slice(-200))); } catch { /* in-memory dismissal still works */ }
      render();
    });
    slot.replaceChildren(block);
    slot.hidden=false;
  }

  async function refresh(force=false) {
    if (!userId || !client || navigator.onLine===false || (!force && Date.now()-lastRefresh<30000)) return;
    lastRefresh=Date.now();
    const generation=++refreshId;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8000);
    try {
      const result=await client.from('derasaty_owner_cards').select('id,title,body,expires_at').order('created_at',{ascending:false}).limit(30).abortSignal(controller.signal);
      if (generation!==refreshId || !userId) return;
      cards=result.error || !Array.isArray(result.data)?[]:result.data;
      render();
    } catch { if (generation===refreshId) { cards=[]; render(); } }
    finally { clearTimeout(timer); }
  }

  async function checkOwner() {
    const selected=userId;
    if (!selected) return;
    try {
      const result=await client.rpc('derasaty_can_send_cards');
      if (selected!==userId) return;
      own=!result.error && result.data===true;
      launch.hidden=!own;
    } catch { /* no owner controls when not authorized */ }
  }

  function setSession(session) {
    const next=session?.user?.is_anonymous ? null : session?.user?.id || null;
    if (!ready || next!==userId) {
      ready=true; userId=next; own=false; launch.hidden=true; refreshId++; listingId++; lastRefresh=0;
      cards=[]; render(); form.reset(); recipient.replaceChildren(new Option('اختار مستخدم','')); status.textContent='';
      if (dialog.open) dialog.close();
      if (userId) { void refresh(true); void checkOwner(); }
    }
  }

  function connect() {
    if (client || typeof cloud==='undefined' || !cloud) return;
    client=cloud;
    try { client.auth.onAuthStateChange((_event,session)=>setTimeout(()=>setSession(session),0)); }
    catch { client=null; }
  }
  connect();
  window.addEventListener('derasaty-supabase-ready',connect,{once:true});
  try { const saved=JSON.parse(localStorage.getItem(dismissalKey)||'[]'); if (Array.isArray(saved)) dismissed=new Set(saved.filter(id=>typeof id==='string').slice(-200)); } catch { /* optional storage */ }
  window.addEventListener('online',()=>{void refresh(true);void checkOwner();});
  window.addEventListener('focus',()=>void refresh());
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden)void refresh(); });
  document.addEventListener('click',event=>{if(event.target.closest('[data-view="home"]'))void refresh();});

  async function lookup() {
    if (!own || !dialog.open || broadcast.checked) return;
    const id=++listingId;
    recipient.disabled=true;
    recipient.replaceChildren(new Option('جاري البحث…',''));
    try{
      const result=await client.rpc('derasaty_card_recipients',{p_query:search.value.trim()});
      if (id!==listingId || !own || !dialog.open || broadcast.checked) return;
      if(result.error)throw new Error('search');
      recipient.replaceChildren(new Option(result.data?.length?'اختار مستخدم':'مفيش حسابات مطابقة',''));
      for(const row of result.data||[])recipient.append(new Option(row.email,row.user_id));
    }catch{ if(id===listingId)recipient.replaceChildren(new Option('مش قادرين نجيب الحسابات دلوقتي','')); }
    finally { if(id===listingId&&!broadcast.checked)recipient.disabled=false; }
  }

  launch.addEventListener('click',()=>{
    if(!own || dialog.open)return;
    form.reset();status.textContent='';search.disabled=false;recipient.disabled=false;
    dialog.showModal();void lookup();
  });
  document.getElementById('ownerFindRecipient').addEventListener('click',()=>void lookup());
  search.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();void lookup();}});
  broadcast.addEventListener('change',()=>{
    listingId++;search.disabled=broadcast.checked;recipient.disabled=broadcast.checked;
    if(broadcast.checked)recipient.value='';else void lookup();
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!own||send.disabled)return;
    if(recipient.disabled&&!broadcast.checked){status.textContent='استنى نتيجة البحث واختار مستخدم.';return;}
    const target=recipient.value;
    const label=recipient.selectedOptions[0]?.textContent;
    const all=broadcast.checked;
    const title=form.elements.cardTitle.value.trim();
    const body=form.elements.cardBody.value.trim();
    const until=form.elements.expires.value;
    if((!target&&!all)||!title||!body){status.textContent='اختار المستلم واكتب العنوان والرسالة.';return;}
    if(!window.confirm(all?'تبعت الرسالة لكل المستخدمين اللي سجلوا الدخول؟':`تبعت الرسالة إلى ${label} بس؟`))return;
    const expiry=until?new Date(until+'T23:59:59'):null;
    if(expiry && (!Number.isFinite(+expiry)||expiry<=new Date())){status.textContent='اختار تاريخ انتهاء جاي.';return;}
    const sender=userId;
    send.disabled=true;status.textContent='جاري الإرسال…';
    try {
      const result=await client.rpc('derasaty_send_card',{p_recipient:all?null:target,p_broadcast:all,p_title:title,p_body:body,p_expires:expiry?.toISOString()||null});
      if(sender!==userId)return;
      if(result.error||!result.data)throw new Error('send');
      form.reset();search.disabled=false;recipient.disabled=false;
      recipient.replaceChildren(new Option('اختار مستخدم',''));
      status.textContent='اتسجّلت الرسالة. هتظهر للمستلم وهو مسجّل الدخول ويفتح التطبيق.';
      if(all||target===userId)void refresh(true);
    }catch{ if(sender===userId)status.textContent='مقدرناش نتأكد إن الرسالة اتبعت. ما تبعتهاش تاني فورًا.'; }
    finally{send.disabled=false;}
  });
})();
