/* =========================================================
   VIRUS.EXE v4 — compteur de visites
   Utilise le service gratuit CounterAPI (v2, compteur public).
   Réglages : window.COUNTER en haut de js/content.js
   - 1 visite = 1 navigateur par jour (mémorisé dans localStorage)
   - aucune donnée personnelle envoyée : juste « +1 »
   - si le service ne répond pas, le site marche quand même (« ---- »)
   ========================================================= */
window.VISITS = (() => {
  'use strict';
  const el = document.querySelector('#visits-count');
  let count = null;
  const pad = (n) => String(n).padStart(4, '0');
  const show = () => { if (el) el.textContent = count === null ? '----' : pad(count); };

  // la réponse du service peut ranger le nombre à différents endroits selon la route
  const pick = (j) => {
    const d = (j && j.data) || j || {};
    const n = d.up_count ?? d.count ?? d.value;
    return typeof n === 'number' ? n : null;
  };

  async function load() {
    const cfg = window.COUNTER || {};
    if (!cfg.workspace) { show(); return; }
    const base = `https://api.counterapi.dev/v2/${encodeURIComponent(cfg.workspace)}/${encodeURIComponent(cfg.compteur || 'visites')}`;
    const today = new Date().toISOString().slice(0, 10);
    let seen = null;
    try { seen = localStorage.getItem('vx_visit_day'); } catch { /* ignore */ }
    const first = seen !== today;
    try {
      // « ?t= » évite de recevoir une ancienne valeur gardée en cache
      const r = await fetch(`${first ? `${base}/up` : base}?t=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      count = pick(await r.json());
      if (first && count !== null) {
        // le service met à jour son chiffre avec un peu de retard : on ajoute la visite en cours
        count += 1;
        try { localStorage.setItem('vx_visit_day', today); } catch { /* ignore */ }
      }
    } catch { count = null; }
    show();
  }

  show();
  load();
  return { get count() { return count; } };
})();
