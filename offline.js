/* Offline support: keeps the app usable with no network and says so quietly. */
(function(){
  const ID='offlineBanner';
  function ensureBanner(){
    let el=document.getElementById(ID);
    if(el)return el;
    el=document.createElement('div');
    el.id=ID;
    el.setAttribute('role','status');
    el.setAttribute('aria-live','polite');
    el.dir='rtl';
    el.style.cssText=[
      'position:fixed','bottom:56px','left:0','right:0','transform:translateY(100%)',
      'display:none','align-items:center','justify-content:center','gap:7px',
      'padding:5px 12px','border:0','border-top:1px solid var(--line,#e9e2d6)',
      'background:var(--card,#fffdf8)','color:var(--ink,#263a39)',
      'font:700 10.5px/1.5 Cairo,Tahoma,sans-serif','box-shadow:0 -6px 18px #1f302a14',
      'opacity:0','pointer-events:none','transition:opacity .2s,transform .2s','z-index:29',
      'text-align:center','white-space:nowrap','overflow:hidden'
    ].join(';');
    const dot=document.createElement('span');
    dot.style.cssText='width:8px;height:8px;border-radius:50%;flex:0 0 auto;background:#c98a4b';
    const text=document.createElement('span');
    text.dataset.offlineText='';
    el.append(dot,text);
    document.body.appendChild(el);
    return el;
  }
  function update(){
    const el=ensureBanner();
    const text=el.querySelector('[data-offline-text]');
    const offline=navigator.onLine===false;
    window.DARASTY_OFFLINE=offline;
    if(offline){
      text.textContent='بدون نت — بياناتك محفوظة على جهازك';
      el.style.display='flex';
      requestAnimationFrame(()=>{el.style.opacity='1';el.style.transform='translateY(0)';});
      clearTimeout(el._hideTimer);
      el._hideTimer=setTimeout(()=>{if(navigator.onLine===false){el.style.opacity='0';el.style.transform='translateY(100%)';setTimeout(()=>{if(navigator.onLine===false)el.style.display='none';},220);}},7000);
    }else{
      el.style.opacity='0';
      el.style.transform='translateY(100%)';
      setTimeout(()=>{if(navigator.onLine!==false)el.style.display='none';},220);
    }
    document.documentElement.dataset.offline=offline?'true':'false';
    window.dispatchEvent(new CustomEvent('derasaty-connection',{detail:{online:!offline}}));
  }
  window.addEventListener('online',update);
  window.addEventListener('offline',update);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update);
  else update();

  /* Anything that truly needs the network reports it in place instead of hanging. */
  const originalFetch=window.fetch;
  if(originalFetch){
    window.fetch=function(input,init){
      return originalFetch.apply(this,arguments).catch(error=>{
        if(navigator.onLine===false){
          window.dispatchEvent(new CustomEvent('derasaty-offline-request',{detail:{url:String(input&&input.url||input||'')}}));
        }
        throw error;
      });
    };
  }
})();
