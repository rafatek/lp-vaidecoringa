/* ==========================================================================
   Vai de Coringa — Bootstrap Principal (v2.1)
   Countdown tabular (15/01/2027), Ticker de Categorias e FAQ Fluido
   ========================================================================== */

(() => {
  const TICKER_ROLES = [
    'Garçom',
    'Cozinha',
    'Caixa',
    'Bar',
    'Estoque',
    'Limpeza',
    'Entrega',
    'Eventos',
    'Padaria',
    'Mercado',
    'Farmácia',
    'Restaurante',
  ];

  function initTicker() {
    const track = document.getElementById('ticker-track');
    if (!track) return;
    const items = TICKER_ROLES.map((r) => `<span class="ticker-item">${r}</span>`).join('');
    track.innerHTML = `
      <div class="ticker-group">${items}</div>
      <div class="ticker-group" aria-hidden="true">${items}</div>
    `;
  }

  function initCountdown() {
    const els = {
      d: document.getElementById('cd-d'),
      h: document.getElementById('cd-h'),
      m: document.getElementById('cd-m'),
      s: document.getElementById('cd-s'),
    };
    if (!els.d || !els.h || !els.m || !els.s) return;

    const target = new Date('2027-01-15T00:00:00-03:00').getTime();
    const prev = {};

    function setDigit(key, val) {
      if (prev[key] === val) return;
      const el = els[key];
      el.textContent = val;
      if (prev[key] !== undefined) {
        el.classList.remove('is-tick');
        void el.offsetWidth;
        el.classList.add('is-tick');
      }
      prev[key] = val;
    }

    function tick() {
      let diff = Math.max(0, target - Date.now());
      const days = String(Math.floor(diff / 86400000));
      diff %= 86400000;
      const hours = String(Math.floor(diff / 3600000)).padStart(2, '0');
      diff %= 3600000;
      const mins = String(Math.floor(diff / 60000)).padStart(2, '0');
      const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');

      setDigit('d', days);
      setDigit('h', hours);
      setDigit('m', mins);
      setDigit('s', secs);
    }

    tick();
    setInterval(tick, 1000);
  }

  function initFaq() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const btn = item.querySelector('.faq-trigger');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        items.forEach((other) => {
          if (other !== item) {
            other.classList.remove('is-open');
            other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
          }
        });
        item.classList.toggle('is-open', !isOpen);
        btn.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  function boot() {
    initTicker();
    initCountdown();
    initFaq();
    window.CoringaFlow?.init();
    window.CoringaMotion?.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
