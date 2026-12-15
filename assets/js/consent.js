/* Cookie consent for Google Tag Manager (Google Consent Mode) and the Meta Pixel.
   The consent defaults are set inline in <head> before GTM loads: everything denied.
   This file shows the banner, saves the choice in localStorage ('av-consent'),
   updates Google consent, and loads the Meta Pixel only after the visitor accepts.
   A "Cookie settings" link is added to the footer so the choice can be changed. */
(() => {
  const KEY = 'av-consent';
  const PIXEL_ID = '1162048639906745';
  const GRANTED = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
  const DENIED = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };

  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const gtag = window.gtag || function () { (window.dataLayer = window.dataLayer || []).push(arguments); };

  let pixelLoaded = false;
  const loadPixel = () => {
    if (pixelLoaded) { window.fbq('consent', 'grant'); return; }
    pixelLoaded = true;
    /* Standard Meta Pixel base code */
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  };

  // Remove analytics and pixel cookies that were set before the visitor said no.
  const clearCookies = () => {
    const host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').map(c => c.split('=')[0].trim())
      .filter(n => /^(_ga|_gid|_gat|_fbp|_fbc)/.test(n))
      .forEach(n => ['', host, '.' + host].forEach(d => {
        document.cookie = `${n}=; Max-Age=0; path=/${d ? '; domain=' + d : ''}`;
      }));
  };

  const apply = (choice, fromUser) => {
    if (choice === 'granted') {
      if (fromUser) gtag('consent', 'update', GRANTED); // a saved yes is already applied in <head>
      loadPixel();
    } else if (fromUser) {
      gtag('consent', 'update', DENIED);
      if (pixelLoaded) window.fbq('consent', 'revoke');
      clearCookies();
    }
    if (fromUser) (window.dataLayer = window.dataLayer || []).push({ event: 'consent_update', consent: choice });
  };

  /* ---------- banner ---------- */
  let banner, opener;
  const build = () => {
    banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('aria-labelledby', 'consent-title');
    banner.innerHTML = `
      <h2 class="title-4" id="consent-title">Cookies on this site</h2>
      <p class="body-6 muted">I'd like to use Google Analytics and the Meta Pixel to see how people find this site and to measure my ads. They only set cookies if you accept. <a href="/privacy.html">Read the privacy page</a></p>
      <div class="consent-actions">
        <button class="btn btn-ghost button-sm" type="button" data-choice="denied">Reject</button>
        <button class="btn btn-ghost button-sm" type="button" data-choice="granted">Accept</button>
      </div>`;
    banner.addEventListener('click', e => {
      const b = e.target.closest('[data-choice]'); if (!b) return;
      save(b.dataset.choice);
      apply(b.dataset.choice, true);
      hide();
    });
    document.body.append(banner);
  };
  const show = focus => {
    if (!banner) build();
    banner.hidden = false;
    void banner.offsetWidth; // commit the hidden state so the fade in runs
    banner.classList.add('open');
    if (focus) banner.querySelector('button').focus({ preventScroll: true });
  };
  const hide = () => {
    banner.classList.remove('open');
    setTimeout(() => { if (!banner.classList.contains('open')) banner.hidden = true; }, 500);
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  };

  const init = () => {
    // "Cookie settings" in the footer, so the choice can be changed at any time
    const list = document.querySelector('.footer nav ul');
    if (list) {
      const li = document.createElement('li');
      li.innerHTML = '<button class="consent-link" type="button">Cookie settings</button>';
      li.firstChild.addEventListener('click', e => { opener = e.currentTarget; show(true); });
      list.append(li);
    }
    const choice = read();
    if (choice) apply(choice, false); else show(false);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
