(function(){
  'use strict';
  // Single unified consent banner for Quick Earn Guide.
  // Older pages also contain an inline #qegConsent banner; hide it so
  // visitors only ever see (and answer) one banner. Accepting here sets
  // qeg-consent=accepted and loads Google Analytics via __qegLoadGA().
  function get(key){ try{ return localStorage.getItem(key); }catch(e){ return null; } }
  function set(key, value){ try{ localStorage.setItem(key, value); }catch(e){} }
  function hideInlineBanner(){
    var inline = document.getElementById('qegConsent');
    if(inline){ inline.hidden = true; }
  }
  function loadGA(){ if(window.__qegLoadGA){ window.__qegLoadGA(); } }

  hideInlineBanner();

  var choice = get('qeg-consent');
  if(choice === 'accepted'){
    set('cookie-ok', '1');
    loadGA();
    return;
  }
  if(choice === 'declined'){
    set('cookie-ok', '1');
    return;
  }
  // Visitors who accepted the old cookie.js banner already consented to
  // cookies; migrate them so Analytics starts working for them too.
  if(get('cookie-ok')){
    set('qeg-consent', 'accepted');
    loadGA();
    return;
  }

  function showBanner(){
    hideInlineBanner();
    if(document.getElementById('qegCookieBanner')){ return; }
    var d = document.createElement('div');
    d.id = 'qegCookieBanner';
    d.setAttribute('role', 'region');
    d.setAttribute('aria-label', 'Cookie consent');
    d.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#222;color:#fff;padding:14px 18px;font-family:sans-serif;font-size:14px;line-height:1.5;z-index:9999;display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap';
    d.innerHTML = '<span>We use cookies, including Google Analytics, to see which guides and tools readers use most and to show relevant ads. Analytics stays off unless you accept. <a href="/quick-earn-guide/privacy-policy.html" style="color:#f5b301">Privacy Policy</a></span>' +
      '<button type="button" id="ck-ok" style="background:#f5b301;border:0;padding:8px 20px;border-radius:20px;font-weight:bold;cursor:pointer">Accept</button>' +
      '<button type="button" id="ck-no" style="background:transparent;color:#fff;border:1px solid #888;padding:8px 20px;border-radius:20px;cursor:pointer">Decline</button>';
    document.body.appendChild(d);
    document.getElementById('ck-ok').onclick = function(){
      set('cookie-ok', '1');
      set('qeg-consent', 'accepted');
      d.remove();
      hideInlineBanner();
      loadGA();
    };
    document.getElementById('ck-no').onclick = function(){
      set('cookie-ok', '1');
      set('qeg-consent', 'declined');
      d.remove();
      hideInlineBanner();
    };
  }

  if(document.body){ showBanner(); }
  else{ document.addEventListener('DOMContentLoaded', showBanner); }
})();

/* Share-link fix: rebuild share URLs with properly encoded title + canonical
   URL. Older pages shipped raw spaces / unencoded params that broke sharing. */
(function(){
  'use strict';
  function fix(){
    var canon=document.querySelector('link[rel="canonical"]');
    var url=(canon&&canon.href)||window.location.href.split('#')[0];
    var title=document.title||'';
    var links=document.querySelectorAll('a[href*="wa.me/"],a[href*="facebook.com/sharer"],a[href*="twitter.com/intent"],a[href*="x.com/intent"],a[href*="t.me/share"]');
    Array.prototype.forEach.call(links,function(a){
      try{
        var u=new URL(a.href);
        if(u.hostname==='wa.me'){ u.search=''; u.searchParams.set('text',title+' \u2014 '+url); }
        else if(u.hostname.indexOf('facebook.com')>-1){ u.search=''; u.searchParams.set('u',url); }
        else if(u.hostname==='t.me'){ u.search=''; u.searchParams.set('url',url); u.searchParams.set('text',title); }
        else { u.search=''; u.searchParams.set('text',title); u.searchParams.set('url',url); }
        a.href=u.toString();
      }catch(e){}
    });
  }
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',fix); } else { fix(); }
})();
