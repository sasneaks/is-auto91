/* ============================================
   IS AUTO — main.js
   Shared interactions across all pages
   ============================================ */

(function(){
  // ---------- Year ----------
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  // ---------- Mobile menu ----------
  const burger = document.querySelector('[data-burger]');
  const menu = document.querySelector('[data-mobile-menu]');
  const close = document.querySelector('[data-menu-close]');
  function openMenu(){ menu && menu.classList.add('is-open'); document.body.style.overflow='hidden'; }
  function closeMenu(){ menu && menu.classList.remove('is-open'); document.body.style.overflow=''; }
  if(burger) burger.addEventListener('click', openMenu);
  if(close) close.addEventListener('click', closeMenu);
  if(menu) menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  // ---------- Active nav link ----------
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav-links] a, [data-mobile-menu] a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path || (path === '' && href === 'index.html')){
      a.classList.add('is-active');
    }
  });

  // ---------- Reveal on scroll ----------
  const reveal = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold:.15, rootMargin:'0px 0px -8% 0px' });
    reveal.forEach(el => io.observe(el));
  } else {
    reveal.forEach(el => el.classList.add('is-in'));
  }

  // ---------- Counters ----------
  const counters = document.querySelectorAll('[data-count]');
  if('IntersectionObserver' in window){
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const dur = parseInt(el.dataset.dur || '1800', 10);
        const start = performance.now();
        const startVal = 0;
        function frame(now){
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          const v = startVal + (target - startVal) * eased;
          el.textContent = (target % 1 === 0 ? Math.round(v) : v.toFixed(1)) + suffix;
          if(t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        io2.unobserve(el);
      });
    }, { threshold:.4 });
    counters.forEach(el => io2.observe(el));
  }

  // ---------- Accordion ----------
  document.querySelectorAll('[data-acc]').forEach(acc => {
    acc.querySelectorAll('.acc-item').forEach(item => {
      const q = item.querySelector('.acc-q');
      q.addEventListener('click', () => {
        const open = item.classList.contains('is-open');
        if(acc.dataset.exclusive === 'true'){
          acc.querySelectorAll('.acc-item.is-open').forEach(o => o.classList.remove('is-open'));
        }
        item.classList.toggle('is-open', !open);
      });
    });
  });

  // ---------- Chips ----------
  document.querySelectorAll('.chip').forEach(c => {
    const input = c.querySelector('input');
    c.addEventListener('click', (e) => {
      if(e.target !== input){
        if(input) input.checked = !input.checked;
      }
      c.classList.toggle('is-on', input ? input.checked : !c.classList.contains('is-on'));
    });
  });

  // ---------- Gallery filters ----------
  document.querySelectorAll('[data-filters]').forEach(filterRow => {
    const targetSel = filterRow.dataset.target;
    const target = document.querySelector(targetSel);
    if(!target) return;
    filterRow.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        filterRow.querySelectorAll('button').forEach(b => b.classList.remove('is-on'));
        btn.classList.add('is-on');
        const f = btn.dataset.filter;
        target.querySelectorAll('[data-cat]').forEach(item => {
          const show = f === 'all' || item.dataset.cat === f;
          item.style.display = show ? '' : 'none';
        });
      });
    });
  });

  // ---------- Lightbox ----------
  const lb = document.querySelector('[data-lightbox]');
  if(lb){
    const lbImg = lb.querySelector('img');
    const lbClose = lb.querySelector('.close');
    document.querySelectorAll('[data-lb-trigger]').forEach(el => {
      el.addEventListener('click', () => {
        const src = el.dataset.lbTrigger;
        if(!src) return;
        lbImg.src = src;
        lb.classList.add('is-open');
      });
    });
    lbClose.addEventListener('click', () => lb.classList.remove('is-open'));
    lb.addEventListener('click', (e) => { if(e.target === lb) lb.classList.remove('is-open'); });
  }

  // ---------- Multi-step quote form ----------
  document.querySelectorAll('[data-quote]').forEach(form => {
    const steps = form.querySelectorAll('.q-step');
    const stepper = form.querySelector('.stepper');
    let i = 0;
    function show(n){
      steps.forEach((s, idx) => s.classList.toggle('is-on', idx === n));
      if(stepper){
        stepper.querySelectorAll('.s').forEach((s, idx) => s.classList.toggle('is-on', idx <= n));
      }
      i = n;
    }
    form.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => { if(i < steps.length-1) show(i+1); }));
    form.querySelectorAll('[data-prev]').forEach(b => b.addEventListener('click', () => { if(i > 0) show(i-1); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      show(steps.length-1);
    });
    show(0);
  });

  // ---------- Devis Express: rotating tooltip + open chatbot ----------
  const expressMessages = [
    '⚡ <span class="accent">30 secondes</span> chrono',
    'Pas de formulaire ennuyeux',
    'Réponse en moins de <span class="accent">2 min</span>',
    'Sans inscription, sans email',
    'Plus rapide qu\'un café ☕',
    '<span class="accent">Devis estimé</span> tout de suite'
  ];
  document.querySelectorAll('[data-rotator]').forEach(rot => {
    const msg = rot.querySelector('.msg');
    if(!msg) return;
    let i = 0;
    setTimeout(() => rot.classList.add('is-shown'), 1200);
    setInterval(() => {
      msg.classList.add('is-out');
      setTimeout(() => {
        i = (i + 1) % expressMessages.length;
        msg.innerHTML = expressMessages[i];
        msg.classList.remove('is-out');
      }, 320);
    }, 2800);
  });

  document.querySelectorAll('[data-open-cbot]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const mode = el.dataset.cbotMode || 'devis';
      function tryOpen(){
        if(window.IsAutoCbot){ window.IsAutoCbot.open(mode); return true; }
        const t = document.querySelector('.cbot-trigger');
        if(t){ t.click(); return true; }
        return false;
      }
      if(!tryOpen()) setTimeout(tryOpen, 400);
    });
  });

  // ---------- TOC active link (article) ----------
  const toc = document.querySelector('[data-toc]');
  if(toc){
    const links = toc.querySelectorAll('a[href^="#"]');
    const headings = Array.from(links).map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const setActive = () => {
      let cur = headings[0];
      const y = window.scrollY + 120;
      headings.forEach(h => { if(h.offsetTop <= y) cur = h; });
      links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + (cur && cur.id)));
    };
    window.addEventListener('scroll', setActive, { passive:true });
    setActive();
  }
})();
