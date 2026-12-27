(() => {
  'use strict';
  const ID = 'G-1HP789HE44';
  const KEY = 'hwbt_analytics_consent_v1';
  const DENIED = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  const words = {
    fr:['Statistiques de fréquentation','Avec ton accord, Google Analytics mesure les visites et les clics pour améliorer le site. Aucun suivi publicitaire.','Accepter','Refuser','Préférences statistiques','Confidentialité'],
    nl:['Bezoekersstatistieken','Met jouw toestemming meet Google Analytics bezoeken en klikken om de website te verbeteren. Geen advertentietracking.','Accepteren','Weigeren','Statistiekvoorkeuren','Privacy'],
    en:['Visitor analytics','With your permission, Google Analytics measures visits and clicks to improve this site. No advertising tracking.','Accept','Decline','Analytics preferences','Privacy']
  };
  let choice;
  try { choice = localStorage.getItem(KEY); } catch {}
  let started = false, panel, controls;
  const lang = () => words[document.documentElement.lang.slice(0,2)] || words.fr;
  function start() {
    if (started || choice !== 'yes') return;
    started = true;
    window['ga-disable-'+ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    gtag('consent','default',DENIED);
    gtag('consent','update',{...DENIED,analytics_storage:'granted'});
    gtag('js',new Date());
    // Keep only campaign parameters useful for acquisition reporting; never send arbitrary query strings.
    const url = new URL(location.href);
    const clean = new URL(url.origin + url.pathname);
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      const value = url.searchParams.get(key);
      if (value && /^[a-zA-Z0-9._ -]{1,80}$/.test(value)) clean.searchParams.set(key,value);
    }
    let referrer = '';
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch {}
    gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:clean.href,page_referrer:referrer,send_page_view:true});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.append(script);
  }
  function track(action, context) {
    if (choice !== 'yes' || !started || typeof window.gtag !== 'function') return;
    if (!['whatsapp_click','racket_center_click'].includes(action)) return;
    const valid = ['contact','tarifs','shop','shop-raquettes','equipement','racket-center','navigation','form'];
    gtag('event',action,{send_to:ID,section:valid.includes(context)?context:'navigation'});
  }
  window.hwbtAnalytics = {track};
  function clearCookies() {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ['', ';domain='+location.hostname,';domain=hwbtacademy.be',';domain=.hwbtacademy.be']) {
        document.cookie = name+'=;Max-Age=0;path=/'+domain;
      }
    }
  }
  function decide(value) {
    const wasStarted = started;
    choice = value;
    try { localStorage.setItem(KEY,value); } catch {}
    panel.hidden = true;
    if (value === 'yes') start();
    else {
      window['ga-disable-'+ID] = true;
      clearCookies();
      // Remove the already-loaded tag by navigating only after an explicit withdrawal.
      if (wasStarted) location.reload();
    }
    controls.focus({preventScroll:true});
  }
  function mount() {
    const css = document.createElement('style');
    css.textContent = '#hwbt-consent[hidden]{display:none!important}#hwbt-consent{position:fixed;z-index:10000;right:16px;bottom:16px;width:min(410px,calc(100% - 32px));box-sizing:border-box;background:#0B0B0F;border:1px solid #A67C52;color:#fff;padding:18px;font:14px/1.5 Arial,sans-serif;box-shadow:0 12px 40px #0009;text-align:left}#hwbt-consent strong{font-size:17px;color:#e3ba71}#hwbt-consent p{margin:8px 0 14px;color:#eee}#hwbt-consent a{color:#e3ba71;text-decoration:underline}#hwbt-consent .choices{display:flex;gap:8px;margin-top:12px}#hwbt-consent button{flex:1;background:#151519;color:#fff;border:1px solid #C79A3B;padding:12px;min-height:44px;font:600 14px Arial,sans-serif;cursor:pointer}#hwbt-consent button:focus-visible,#hwbt-analytics-settings:focus-visible{outline:2px solid #e3ba71;outline-offset:3px}#hwbt-analytics-settings{background:none;border:0;color:#e3ba71;font:13px Arial,sans-serif;text-decoration:underline;cursor:pointer;padding:12px;min-height:44px}@media(max-width:768px){#hwbt-consent{bottom:calc(76px + env(safe-area-inset-bottom));right:12px;width:calc(100% - 24px)}}';
    document.head.append(css);
    panel = document.createElement('aside');
    panel.id = 'hwbt-consent';
    panel.setAttribute('aria-labelledby','hwbt-consent-title');
    panel.innerHTML = '<strong id="hwbt-consent-title"></strong><p></p><a href="/confidentialite.html"></a><div class="choices"><button type="button" data-choice="no"></button><button type="button" data-choice="yes"></button></div>';
    panel.hidden = choice === 'yes' || choice === 'no';
    document.body.append(panel);
    controls = document.createElement('button');
    controls.type = 'button';
    controls.id = 'hwbt-analytics-settings';
    controls.addEventListener('click',() => { panel.hidden = false; panel.querySelector('button').focus(); });
    (document.querySelector('footer') || document.querySelector('main') || document.body).append(controls);
    function translate() {
      const t = lang();
      panel.querySelector('strong').textContent = t[0];
      panel.querySelector('p').textContent = t[1];
      panel.querySelector('[data-choice=yes]').textContent = t[2];
      panel.querySelector('[data-choice=no]').textContent = t[3];
      controls.textContent = t[4];
      panel.querySelector('a').textContent = t[5];
    }
    translate();
    new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    panel.querySelectorAll('button').forEach(button => button.addEventListener('click',() => decide(button.dataset.choice)));
    if (choice === 'yes') start();
    document.addEventListener('click',e => {
      const a = e.target.closest?.('a[href]');
      if (!a) return;
      let u; try { u = new URL(a.href); } catch { return; }
      if (['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname)) {
        const section = location.pathname.startsWith('/racket-center')?'racket-center':a.closest('#shop-raquettes')?'shop-raquettes':a.closest('#shop')?'shop':a.closest('#tarifs')?'tarifs':a.closest('#equipement')?'equipement':a.closest('#contact')?'contact':'navigation';
        track('whatsapp_click',section);
      } else if (u.origin === location.origin && u.pathname.startsWith('/racket-center') && !location.pathname.startsWith('/racket-center')) track('racket_center_click','navigation');
    },true);
    document.addEventListener('submit',e => { if(e.target.matches('form.c-form')) track('whatsapp_click','form'); },true);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();
