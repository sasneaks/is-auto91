/* ============================================
   IS AUTO — Chatbot devis
   State machine + knowledge base + price calculator
   ============================================ */

(function(){

  const KB = {
    services: {
      vidange:           { label:'Vidange + filtre huile',     base:89,  max:129,  duration:'1 h',         cat:'entretien' },
      revisionEss:       { label:'Révision essence',           base:189, max:259,  duration:'2 – 3 h',      cat:'entretien' },
      revisionDie:       { label:'Révision diesel',            base:249, max:329,  duration:'2 – 3 h',      cat:'entretien' },
      freinageAv:        { label:'Forfait freinage avant',     base:149, max:259,  duration:'2 h',          cat:'sécurité' },
      freinageAr:        { label:'Forfait freinage arrière',   base:129, max:229,  duration:'2 h',          cat:'sécurité' },
      freinageComplet:   { label:'Freinage avant + arrière',   base:269, max:469,  duration:'3 h',          cat:'sécurité' },
      pneusUnit:         { label:'Montage pneu (par roue)',    base:22,  max:32,   duration:'30 min / pneu', cat:'pneumatique' },
      geometrie:         { label:'Géométrie 4 roues',          base:89,  max:119,  duration:'1 h',          cat:'pneumatique' },
      climatisation:     { label:'Recharge climatisation',     base:79,  max:139,  duration:'1 h',          cat:'confort' },
      diagnostic:        { label:'Diagnostic électronique',    base:49,  max:89,   duration:'30 – 60 min',  cat:'diagnostic', note:'offert si la réparation est faite chez nous' },
      distribution:      { label:'Kit distribution complet',   base:449, max:799,  duration:'1 jour',       cat:'mécanique lourde' },
      embrayage:         { label:'Kit embrayage complet',      base:599, max:899,  duration:'1 – 2 jours',  cat:'mécanique lourde' },
      echappement:       { label:'Réparation échappement',     base:150, max:480,  duration:'1 – 2 h',      cat:'mécanique' },
      amortisseurs:      { label:'Amortisseurs (la paire)',    base:250, max:520,  duration:'2 – 3 h',      cat:'mécanique' },
      batterie:          { label:'Batterie + codage',          base:99,  max:229,  duration:'30 min',       cat:'électrique' }
    },
    categories: {
      citadine: { label:'Citadine',          mult:1.00, examples:'Clio, 208, Polo, C3, Yaris' },
      compacte: { label:'Compacte / Berline', mult:1.05, examples:'Mégane, 308, Golf, A3, Série 1' },
      suv:      { label:'SUV / Crossover',   mult:1.15, examples:'Kadjar, 3008, Tiguan, Q3, X1' },
      premium:  { label:'Berline premium',   mult:1.25, examples:'Série 3, A4, C-Class, 508' },
      sportive: { label:'Sportive / Luxe',   mult:1.40, examples:'Série 5+, A6+, E-Class, AMG, M-Sport' }
    },
    fuels: ['Essence', 'Diesel', 'Hybride', 'Électrique', 'GPL'],
    faqs: {
      horaires: {
        q:'Horaires & adresse',
        a:"L'atelier est ouvert <strong>du lundi au samedi de 9 h 30 à 18 h 30</strong>, fermé le dimanche.<br/>📍 6 bis Rue Jules Guesde, 91130 Ris-Orangis."
      },
      garantie: {
        q:'Garantie pièces & pose',
        a:"Garantie constructeur sur les pièces neuves (<strong>2 ans minimum</strong>, parfois plus).<br/>Pose couverte 2 ans sur la majorité des prestations mécaniques."
      },
      courtoisie: {
        q:'Véhicule de courtoisie',
        a:"Disponible <strong>sur demande</strong>, gratuit pour toute immobilisation supérieure à 24 h. Citadine essence ou diesel."
      },
      paiement: {
        q:'Modes de paiement',
        a:"CB, espèces, virement, chèque. Paiement en <strong>3 ou 4 fois sans frais</strong> à partir de 300 €, sur demande en caisse."
      },
      marques: {
        q:'Marques prises en charge',
        a:"Toutes marques généralistes et premium : Renault, Peugeot, Citroën, VW, Audi, BMW, Mercedes, Toyota, Ford, Opel, Fiat, Nissan, Dacia, Skoda, Seat, Hyundai, Kia, Mazda, Mini, Smart…"
      },
      delai: {
        q:'Délai d\'intervention',
        a:"Réparations courantes : <strong>24 à 48 h</strong>. Interventions lourdes (distribution, embrayage) : 1 à 2 jours. Le devis indique systématiquement le délai."
      }
    }
  };

  // ---------- HTML INJECTION ----------
  const trigger = document.createElement('div');
  trigger.className = 'cbot-trigger';
  trigger.setAttribute('aria-label', 'Ouvrir le chat');
  trigger.innerHTML = `
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
    <span class="badge">1</span>
    <span class="tip">Devis en 2 min</span>
  `;

  const panel = document.createElement('aside');
  panel.className = 'cbot';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Assistant IS Auto');
  panel.innerHTML = `
    <header class="cbot-head">
      <div class="av">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-6.6 6.6a1.5 1.5 0 0 0 0 2.1l1.5 1.5a1.5 1.5 0 0 0 2.1 0l6.6-6.6a4 4 0 0 0 5.4-5.4l-2.7 2.7-2.1-2.1z"/></svg>
      </div>
      <div class="meta">
        <strong>Assistant IS Auto</strong>
        <div class="status"><span class="dot"></span> En ligne · répond en moyenne en 30 s</div>
      </div>
      <button class="close" data-cbot-close aria-label="Fermer">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </header>

    <div class="cbot-body" data-cbot-body></div>
    <div class="cbot-quick" data-cbot-quick></div>

    <form class="cbot-input" data-cbot-input>
      <input type="text" placeholder="Tapez votre message…" data-cbot-field autocomplete="off"/>
      <button type="submit" data-cbot-send>Envoyer</button>
    </form>

    <div class="cbot-foot-tip">Réponses indicatives · Devis exact après diagnostic</div>
  `;

  document.body.appendChild(trigger);
  document.body.appendChild(panel);

  const $body = panel.querySelector('[data-cbot-body]');
  const $quick = panel.querySelector('[data-cbot-quick]');
  const $form = panel.querySelector('[data-cbot-input]');
  const $field = panel.querySelector('[data-cbot-field]');
  const $close = panel.querySelector('[data-cbot-close]');

  // ---------- STATE ----------
  let state = {
    step: null,
    veh: { brand:null, model:null, year:null, fuel:null, cat:null },
    service: null,
    detail: null,
    contact: { name:null, phone:null }
  };

  // ---------- HELPERS ----------
  function scrollDown(){ $body.scrollTop = $body.scrollHeight; }

  function botMsg(html){
    const m = document.createElement('div');
    m.className = 'cbot-msg bot';
    m.innerHTML = `
      <div class="av">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-6.6 6.6a1.5 1.5 0 0 0 0 2.1l1.5 1.5a1.5 1.5 0 0 0 2.1 0l6.6-6.6a4 4 0 0 0 5.4-5.4l-2.7 2.7-2.1-2.1z"/></svg>
      </div>
      <div class="bubble">${html}</div>
    `;
    $body.appendChild(m);
    scrollDown();
  }

  function userMsg(text){
    const m = document.createElement('div');
    m.className = 'cbot-msg user';
    m.innerHTML = `
      <div class="av"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="8" r="4"/><path d="M4 22a8 8 0 0 1 16 0"/></svg></div>
      <div class="bubble">${escapeHtml(text)}</div>
    `;
    $body.appendChild(m);
    scrollDown();
  }

  function typing(){
    const m = document.createElement('div');
    m.className = 'cbot-msg bot is-typing';
    m.innerHTML = `
      <div class="av"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-6.6 6.6a1.5 1.5 0 0 0 0 2.1l1.5 1.5a1.5 1.5 0 0 0 2.1 0l6.6-6.6a4 4 0 0 0 5.4-5.4l-2.7 2.7-2.1-2.1z"/></svg></div>
      <div class="cbot-typing"><span></span><span></span><span></span></div>
    `;
    $body.appendChild(m);
    scrollDown();
    return m;
  }

  function botThink(html, delay){
    const t = typing();
    return new Promise(res => {
      setTimeout(() => {
        t.remove();
        botMsg(html);
        res();
      }, delay || 700);
    });
  }

  function quick(options){
    $quick.innerHTML = '';
    options.forEach(opt => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = opt.label;
      b.addEventListener('click', () => {
        userMsg(opt.label);
        clearQuick();
        if(opt.value !== undefined) handleInput(opt.value, opt);
        else if(opt.handler) opt.handler();
      });
      $quick.appendChild(b);
    });
  }

  function clearQuick(){ $quick.innerHTML = ''; }

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function fmt(n){ return n.toLocaleString('fr-FR'); }

  // ---------- CONVERSATION FLOW ----------

  function start(){
    botMsg("Bonjour 👋 Je suis l'assistant IS Auto. Je peux estimer une intervention en 2 minutes ou répondre à une question.");
    setTimeout(() => {
      botMsg("Sur quoi je peux vous aider ?");
      quick([
        { label:'Faire un devis',         handler: askVehicleCat },
        { label:'Question sur un service',handler: askFaq },
        { label:'Voir les tarifs',        handler: showTarifs },
        { label:'Urgence / panne',        handler: showUrgence }
      ]);
    }, 900);
  }

  // --- Devis path ---
  function askVehicleCat(){
    state.step = 'devis-cat';
    botThink("D'accord, on va estimer ça. <strong>Quel type de véhicule</strong> conduisez-vous ?").then(() => {
      quick([
        { label:'Citadine',          handler: () => setCat('citadine') },
        { label:'Compacte / Berline',handler: () => setCat('compacte') },
        { label:'SUV',               handler: () => setCat('suv') },
        { label:'Berline premium',   handler: () => setCat('premium') },
        { label:'Sportive / Luxe',   handler: () => setCat('sportive') }
      ]);
    });
  }

  function setCat(catKey){
    state.veh.cat = catKey;
    askVehicleBrand();
  }

  function askVehicleBrand(){
    state.step = 'devis-brand';
    const cat = KB.categories[state.veh.cat];
    botThink(`OK, ${cat.label.toLowerCase()}. Donnez-moi <strong>la marque et le modèle</strong> (ex : « Renault Clio 2018 »).`).then(() => {
      $field.placeholder = 'Renault Clio 2018';
      $field.focus();
    });
  }

  function captureVehicle(text){
    state.veh.model = text;
    askService();
  }

  function askService(){
    state.step = 'devis-service';
    botThink("Très bien. <strong>Quelle intervention</strong> vous intéresse ?").then(() => {
      quick([
        { label:'Vidange / révision',     handler: () => askDetail('revision') },
        { label:'Freinage',               handler: () => askDetail('freinage') },
        { label:'Pneus',                  handler: () => askDetail('pneus') },
        { label:'Climatisation',          handler: () => quoteFor('climatisation') },
        { label:'Diagnostic',             handler: () => quoteFor('diagnostic') },
        { label:'Distribution',           handler: () => quoteFor('distribution') },
        { label:'Embrayage',              handler: () => quoteFor('embrayage') },
        { label:'Amortisseurs',           handler: () => quoteFor('amortisseurs') },
        { label:'Échappement',            handler: () => quoteFor('echappement') },
        { label:'Batterie',               handler: () => quoteFor('batterie') },
        { label:'Géométrie',              handler: () => quoteFor('geometrie') },
        { label:'Autre / je ne sais pas', handler: askFreeProblem }
      ]);
    });
  }

  function askDetail(group){
    state.step = 'devis-detail';
    if(group === 'revision'){
      botThink("Essence ou diesel ?").then(() => {
        quick([
          { label:'Essence', handler: () => quoteFor('revisionEss') },
          { label:'Diesel',  handler: () => quoteFor('revisionDie') },
          { label:'Juste vidange', handler: () => quoteFor('vidange') }
        ]);
      });
    } else if(group === 'freinage'){
      botThink("Quel essieu ?").then(() => {
        quick([
          { label:'Avant',          handler: () => quoteFor('freinageAv') },
          { label:'Arrière',        handler: () => quoteFor('freinageAr') },
          { label:'Les deux',       handler: () => quoteFor('freinageComplet') },
          { label:'Je ne sais pas', handler: () => quoteFor('freinageAv', { uncertain:true }) }
        ]);
      });
    } else if(group === 'pneus'){
      botThink("Combien de pneus à monter ?").then(() => {
        quick([
          { label:'1 pneu',  handler: () => quoteFor('pneusUnit', { qty:1 }) },
          { label:'2 pneus', handler: () => quoteFor('pneusUnit', { qty:2 }) },
          { label:'4 pneus', handler: () => quoteFor('pneusUnit', { qty:4 }) },
          { label:'+ géométrie 4 roues', handler: () => quoteFor('pneusUnit', { qty:4, addGeo:true }) }
        ]);
      });
    }
  }

  function askFreeProblem(){
    state.step = 'devis-free';
    botThink("Décrivez-moi le symptôme (bruit, voyant, comportement…). Je vais essayer d'identifier ce qu'il faut regarder.").then(() => {
      $field.placeholder = 'ex : voyant moteur allumé, bruit au freinage…';
      $field.focus();
    });
  }

  function detectFromFreeText(text){
    const t = text.toLowerCase();
    if(/(plaqu|disque|frein|pédale (mol|spongi))/.test(t)) return 'freinageAv';
    if(/(vidan|huile|filtre)/.test(t)) return 'vidange';
    if(/(clim|froid|chaud|air condition|aircon)/.test(t)) return 'climatisation';
    if(/(voyant|defaut|défaut|moteur allum|obd|diagnost)/.test(t)) return 'diagnostic';
    if(/(courroie|distribution|chaine)/.test(t)) return 'distribution';
    if(/(embrayage|patine|pédale embray|debray)/.test(t)) return 'embrayage';
    if(/(amortis|suspension|rebond|train)/.test(t)) return 'amortisseurs';
    if(/(echap|silencieux|cataly|fap|egr|fum)/.test(t)) return 'echappement';
    if(/(batterie|démar|demar|altern)/.test(t)) return 'batterie';
    if(/(pneu|jante|crevais|équilibr|equilibr)/.test(t)) return 'pneusUnit';
    if(/(parall|géom|geom|volant|tient pas la route)/.test(t)) return 'geometrie';
    if(/(rev|entret|kilom|carnet)/.test(t)) return 'revisionEss';
    return null;
  }

  function quoteFor(serviceKey, opts){
    opts = opts || {};
    const s = KB.services[serviceKey];
    const cat = KB.categories[state.veh.cat] || KB.categories.compacte;
    const mult = cat.mult;
    let lo = Math.round(s.base * mult);
    let hi = Math.round((s.max || s.base * 1.5) * mult);
    if(opts.qty){
      lo = Math.round(s.base * opts.qty * mult);
      hi = Math.round((s.max || s.base * 1.4) * opts.qty * mult);
    }
    if(opts.addGeo){
      lo += Math.round(KB.services.geometrie.base * mult);
      hi += Math.round(KB.services.geometrie.max * mult);
    }
    state.service = { key: serviceKey, label: s.label, lo, hi, qty:opts.qty, addGeo:opts.addGeo, uncertain:opts.uncertain };

    const breakdown = [];
    if(opts.qty) breakdown.push(`<li>${opts.qty} × ${s.label}</li>`);
    else breakdown.push(`<li>${s.label}</li>`);
    if(opts.addGeo) breakdown.push(`<li>Géométrie 4 roues</li>`);
    breakdown.push(`<li>Pièces qualité OE ou origine</li>`);
    breakdown.push(`<li>Garantie pièces & pose 2 ans</li>`);
    if(s.note) breakdown.push(`<li><em>${s.note}</em></li>`);

    botThink(`
      <strong>Estimation pour votre ${escapeHtml(state.veh.model || cat.label)} :</strong>
      <div class="quote-card">
        <div class="quote-title">${s.label}</div>
        <div class="price">${fmt(lo)} – ${fmt(hi)} <small>€ TTC</small></div>
        <div class="quote-meta">⏱ Durée estimée : ${s.duration}</div>
        <ul>${breakdown.join('')}</ul>
        ${opts.uncertain ? '<div class="quote-note">Devis affiné après diagnostic au pont.</div>' : ''}
      </div>
      <p style="margin-top:10px;">Je vous bloque un créneau cette semaine ?</p>
    `, 1100).then(() => {
      quick([
        { label:'Oui, prendre RDV',       handler: askContactName },
        { label:'Estimer une autre intervention', handler: askService },
        { label:'Parler à un humain',     handler: showHuman },
        { label:'Merci, c\'est tout',     handler: thankYou }
      ]);
    });
  }

  // --- Booking path ---
  function askContactName(){
    state.step = 'book-name';
    botThink("Super. <strong>Votre prénom</strong> ?").then(() => {
      $field.placeholder = 'Votre prénom';
      $field.focus();
    });
  }

  function askContactPhone(){
    state.step = 'book-phone';
    botThink(`Enchanté ${state.contact.name} 👋. <strong>Votre téléphone</strong> (ou email) pour vous rappeler ?`).then(() => {
      $field.placeholder = '06 00 00 00 00';
      $field.focus();
    });
  }

  function bookConfirm(){
    state.step = 'done';
    const s = state.service;
    const cat = KB.categories[state.veh.cat];
    botThink(`
      <strong>Demande enregistrée ✓</strong>
      <div class="quote-card">
        <div class="quote-title">Récapitulatif</div>
        <ul>
          <li><strong>Véhicule :</strong> ${escapeHtml(state.veh.model || cat.label)} (${cat.label})</li>
          <li><strong>Intervention :</strong> ${s.label}</li>
          <li><strong>Estimation :</strong> ${fmt(s.lo)} – ${fmt(s.hi)} € TTC</li>
          <li><strong>Contact :</strong> ${escapeHtml(state.contact.name)} · ${escapeHtml(state.contact.phone)}</li>
        </ul>
      </div>
      <p style="margin-top:10px;">L'atelier vous rappelle <strong>sous 2 heures</strong> en horaires d'ouverture pour confirmer un créneau.</p>
    `, 1300).then(() => {
      quick([
        { label:'Appeler maintenant',   handler: () => window.location.href = 'tel:+33172495224' },
        { label:'Voir l\'itinéraire',   handler: () => window.open('https://maps.google.com/?q=6+bis+Rue+Jules+Guesde+91130+Ris-Orangis','_blank') },
        { label:'Nouvelle demande',     handler: () => { resetState(); start(); } }
      ]);
    });
  }

  // --- FAQ path ---
  function askFaq(){
    state.step = 'faq';
    botThink("Pas de souci. <strong>Sur quoi je peux vous renseigner</strong> ?").then(() => {
      const opts = Object.keys(KB.faqs).map(k => ({
        label: KB.faqs[k].q,
        handler: () => answerFaq(k)
      }));
      opts.push({ label:'Autre question', handler: askFreeFaq });
      quick(opts);
    });
  }

  function answerFaq(key){
    const f = KB.faqs[key];
    botThink(f.a, 700).then(() => {
      quick([
        { label:'Autre question',   handler: askFaq },
        { label:'Faire un devis',   handler: askVehicleCat },
        { label:'Merci',            handler: thankYou }
      ]);
    });
  }

  function askFreeFaq(){
    state.step = 'faq-free';
    botThink("Posez votre question, je fais ce que je peux. Sinon je transfère à un humain.").then(() => {
      $field.placeholder = 'Tapez votre question…';
      $field.focus();
    });
  }

  // --- Tarifs path ---
  function showTarifs(){
    state.step = 'tarifs';
    const top = ['vidange','revisionEss','freinageAv','climatisation','diagnostic','geometrie'];
    const items = top.map(k => {
      const s = KB.services[k];
      return `<li><strong>${s.label}</strong> · à partir de <span style="color:var(--red); font-weight:600;">${s.base} €</span></li>`;
    }).join('');
    botThink(`
      <strong>Tarifs les plus demandés</strong>
      <div class="quote-card">
        <ul>${items}</ul>
      </div>
      <p style="margin-top:10px; font-size:13px; color:var(--gray-4);">Tarifs indicatifs, hors pièces additionnelles. Le devis exact dépend du véhicule et de l'usure.</p>
    `, 900).then(() => {
      quick([
        { label:'Estimer pour ma voiture', handler: askVehicleCat },
        { label:'Tarifs complets',         handler: () => window.location.href = 'tarifs.html' },
        { label:'Question',                handler: askFaq }
      ]);
    });
  }

  // --- Urgence path ---
  function showUrgence(){
    state.step = 'urgence';
    botThink(`
      <strong>Voiture en panne ?</strong>
      <p>Le plus rapide : <strong>appelez l'atelier</strong>. On évalue par téléphone et on déclenche le dépanneur partenaire si besoin.</p>
      <div class="quote-card">
        <div class="quote-title">📞 Téléphone direct</div>
        <div class="price" style="font-size:24px;">01 72 49 52 24</div>
        <div class="quote-meta">Lun – Sam · 9 h 30 – 18 h 30</div>
      </div>
    `, 700).then(() => {
      quick([
        { label:'📞 Appeler',                 handler: () => window.location.href = 'tel:+33172495224' },
        { label:'Décrire la panne par chat',  handler: askFreeProblem },
        { label:'Retour menu',                handler: () => { resetState(); start(); } }
      ]);
    });
  }

  function showHuman(){
    botThink(`
      <strong>Pas de problème.</strong> Le standard est ouvert :
      <div class="quote-card">
        <div class="price" style="font-size:22px;">01 72 49 52 24</div>
        <div class="quote-meta">contact@is-auto91.fr</div>
      </div>
    `, 600).then(() => {
      quick([
        { label:'📞 Appeler',  handler: () => window.location.href = 'tel:+33172495224' },
        { label:'Continuer le chat', handler: () => { state.step = null; start(); } }
      ]);
    });
  }

  function thankYou(){
    botThink("Avec plaisir. À bientôt à l'atelier 🔧").then(() => {
      quick([
        { label:'Recommencer',         handler: () => { resetState(); start(); } }
      ]);
    });
  }

  function resetState(){
    state = {
      step: null,
      veh: { brand:null, model:null, year:null, fuel:null, cat:null },
      service: null, detail: null,
      contact: { name:null, phone:null }
    };
    $body.innerHTML = '';
    clearQuick();
  }

  // ---------- INPUT HANDLER ----------
  function handleInput(text){
    if(!text || !text.trim()) return;
    text = text.trim();
    userMsg(text);

    switch(state.step){
      case 'devis-brand':
        captureVehicle(text);
        break;
      case 'devis-free':
        const detected = detectFromFreeText(text);
        if(detected){
          botThink(`OK, ça ressemble à un sujet de <strong>${KB.services[detected].label.toLowerCase()}</strong>. Voici une estimation :`, 600)
            .then(() => quoteFor(detected, { uncertain:true }));
        } else {
          botThink("Je n'identifie pas précisément. Un humain de l'atelier peut mieux vous aiguiller.", 600).then(showHuman);
        }
        break;
      case 'book-name':
        state.contact.name = text;
        askContactPhone();
        break;
      case 'book-phone':
        state.contact.phone = text;
        bookConfirm();
        break;
      case 'faq-free':
        botThink("Je préfère vous laisser parler à l'atelier directement pour cette question. Le standard est plus précis que moi.", 600).then(showHuman);
        break;
      default:
        const det = detectFromFreeText(text);
        if(det && state.veh.cat){
          botThink("J'ai compris, je vous estime ça.", 500).then(() => quoteFor(det, { uncertain:true }));
        } else if(det){
          botThink("Bien noté. Avant de chiffrer, j'ai besoin de quelques infos sur votre voiture.", 500).then(askVehicleCat);
        } else {
          botThink("Je ne suis pas sûr d'avoir compris. Voici les options :", 500).then(() => {
            quick([
              { label:'Faire un devis', handler: askVehicleCat },
              { label:'Question',       handler: askFaq },
              { label:'Parler à un humain', handler: showHuman }
            ]);
          });
        }
    }
    $field.value = '';
    $field.placeholder = 'Tapez votre message…';
  }

  // ---------- PUBLIC API ----------
  function openPanel(mode){
    panel.classList.add('is-open');
    trigger.classList.add('is-hidden');
    if($body.children.length === 0){
      if(mode === 'devis'){
        botMsg("Bonjour 👋 Lançons un devis express, ça prend 2 minutes.");
        setTimeout(askVehicleCat, 700);
      } else {
        start();
      }
    } else if(mode === 'devis' && state.step !== 'devis-cat'){
      // Already had a conversation: restart in devis mode
      resetState();
      botMsg("On reprend sur un devis express.");
      setTimeout(askVehicleCat, 700);
    }
  }
  window.IsAutoCbot = { open: openPanel };

  // ---------- EVENTS ----------
  trigger.addEventListener('click', () => openPanel());
  $close.addEventListener('click', () => {
    panel.classList.remove('is-open');
    trigger.classList.remove('is-hidden');
  });
  $form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleInput($field.value);
  });

  // First-load wake-up: show badge + tooltip after a moment
  setTimeout(() => trigger.classList.add('is-ready'), 1800);
})();
