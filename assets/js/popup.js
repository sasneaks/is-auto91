/* ============================================
   IS AUTO — Welcome popup
   First-visit promo: diagnostic offert
   ============================================ */

(function(){
  const KEY = 'isauto_welcome_v1';
  const FORCE = /[?&]reset=1/.test(location.search);

  // Reset: clear storage so banner + popup appear again
  if(FORCE){
    localStorage.removeItem('isauto_cookies_v1');
    localStorage.removeItem(KEY);
  }

  // Skip if already seen, or on contact page (user already engaged)
  if(!FORCE && localStorage.getItem(KEY)) return;
  if(!FORCE && /contact\.html$/.test(location.pathname)) return;

  const popup = document.createElement('div');
  popup.className = 'popup-overlay';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.setAttribute('aria-label', 'Offre de bienvenue');
  popup.innerHTML = `
    <div class="popup-card">
      <button class="popup-close" aria-label="Fermer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
      <div class="popup-photo" style="background-image:url('assets/img/auto-mechanic-checking-car.jpg');">
        <div class="popup-photo-badge">Offre nouveaux clients</div>
      </div>
      <div class="popup-body">
        <div class="popup-tag">Bienvenue chez IS Auto</div>
        <h2 class="popup-title">Diagnostic <span class="red">offert</span><br/>pour votre 1<sup>re</sup> visite</h2>
        <p class="popup-sub">Une seule visite à l'atelier suffit pour comprendre pourquoi nos clients reviennent. Le diagnostic électronique est offert si la réparation est faite chez nous.</p>
        <div class="popup-code">
          <div class="popup-code-side">
            <div class="lab">Code à mentionner</div>
            <div class="code">BIENVENUE</div>
            <div class="popup-meta">Valable 30 jours · Une fois par client</div>
          </div>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="popup-code-ico"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        </div>
        <div class="popup-actions">
          <a href="contact.html?promo=BIENVENUE" class="btn btn-red btn-lg popup-cta">
            J'en profite, je prends RDV
            <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
          </a>
          <button class="popup-no" type="button">Non merci, peut-être plus tard</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(popup);

  const card = popup.querySelector('.popup-card');
  const closeBtn = popup.querySelector('.popup-close');
  const noBtn = popup.querySelector('.popup-no');
  const ctaBtn = popup.querySelector('.popup-cta');

  function show(){
    popup.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeBtn.focus(), 400);
  }
  function hide(){
    popup.classList.remove('is-open');
    document.body.style.overflow = '';
    localStorage.setItem(KEY, String(Date.now()));
  }

  closeBtn.addEventListener('click', hide);
  noBtn.addEventListener('click', hide);
  popup.addEventListener('click', (e) => { if(e.target === popup) hide(); });
  ctaBtn.addEventListener('click', () => {
    localStorage.setItem(KEY, String(Date.now()));
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && popup.classList.contains('is-open')) hide();
  });

  // Trigger: 800ms after cookie decision, or 6s as fallback
  let triggered = false;
  function tryShow(){
    if(triggered) return;
    triggered = true;
    setTimeout(show, 800);
  }
  function watchCookies(){
    if(localStorage.getItem('isauto_cookies_v1')) { tryShow(); return; }
    const i = setInterval(() => {
      if(localStorage.getItem('isauto_cookies_v1')) { clearInterval(i); tryShow(); }
    }, 300);
    setTimeout(() => { clearInterval(i); tryShow(); }, 6000);
  }
  if(FORCE){ setTimeout(show, 200); }
  else { setTimeout(watchCookies, 2500); }
})();
