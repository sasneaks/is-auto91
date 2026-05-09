/* ============================================
   IS AUTO — Cookies banner (RGPD)
   ============================================ */

(function(){
  const KEY = 'isauto_cookies_v1';
  if(localStorage.getItem(KEY)) return;

  const bar = document.createElement('div');
  bar.className = 'cookies-bar';
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', 'Préférences cookies');
  bar.innerHTML = `
    <div class="cookies-text">
      <div class="cookies-ico">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10c0-.5-.04-1-.11-1.47a5.4 5.4 0 0 1-4.39-5.05 5.4 5.4 0 0 1-2.04-.41A5.4 5.4 0 0 1 12 2z"/><circle cx="8.5" cy="10.5" r=".9" fill="currentColor"/><circle cx="14.5" cy="13" r=".9" fill="currentColor"/><circle cx="10.5" cy="16" r=".9" fill="currentColor"/></svg>
      </div>
      <div class="cookies-msg">
        <strong>Cookies &amp; vie privée.</strong>
        <span>On utilise des cookies pour mesurer la fréquentation. Aucune publicité, aucun traçage tiers. <a href="#" tabindex="-1">En savoir plus</a></span>
      </div>
    </div>
    <div class="cookies-actions">
      <button class="cookies-btn refuse" type="button">Refuser</button>
      <button class="cookies-btn accept" type="button">
        Tout accepter
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
      </button>
    </div>
  `;
  document.body.appendChild(bar);
  requestAnimationFrame(() => setTimeout(() => bar.classList.add('is-open'), 600));

  function decide(value){
    localStorage.setItem(KEY, value + '|' + Date.now());
    bar.classList.remove('is-open');
    setTimeout(() => bar.remove(), 500);
  }
  bar.querySelector('.accept').addEventListener('click', () => decide('accepted'));
  bar.querySelector('.refuse').addEventListener('click', () => decide('refused'));
})();
