/* ==========================================================================
   Vai de Coringa — Cadastro em Etapas v2 (Sheet Modal + A11y + Vercel Ready)
   ========================================================================== */

(() => {
  const FLOWS = {
    empresa: {
      title: 'Quero contratar',
      steps: [
        {
          q: 'Quem é você?',
          hint: 'Seu nome e o nome do estabelecimento.',
          fields: [
            { k: 'nome', label: 'Seu nome', ph: 'Ex.: Mariana Silva', auto: 'name' },
            { k: 'empresa', label: 'Nome da empresa', ph: 'Ex.: Padaria Bom Dia', auto: 'organization' },
          ],
        },
        {
          q: 'Seu WhatsApp',
          hint: 'É por ele que chamamos você na estreia em 15 de janeiro.',
          fields: [{ k: 'whatsapp', label: 'WhatsApp com DDD', ph: '(00) 00000-0000', tel: true, auto: 'tel' }],
        },
        {
          q: 'Em qual cidade?',
          hint: 'A estreia é por cidade — a sua entra no nosso mapa.',
          fields: [{ k: 'cidade', label: 'Cidade / UF', ph: 'Ex.: São Paulo / SP', auto: 'address-level2' }],
        },
        {
          q: 'Qual o seu segmento?',
          hint: 'Toque em uma opção para avançar.',
          opts: ['Restaurante', 'Bar', 'Padaria', 'Mercado', 'Farmácia', 'Hotel / Eventos', 'Outro'],
          k: 'segmento',
        },
        {
          q: 'Quantos turnos por semana?',
          hint: 'Estimativa sem compromisso — só para dimensionar a reserva da sua cidade.',
          opts: ['1–2 por semana', '3–5 por semana', '6–10 por semana', '10+ por semana'],
          k: 'demanda_semana',
        },
        {
          q: 'Quais funções mais faltam?',
          hint: 'Pode marcar todas as que fazem sentido.',
          opts: ['Garçom', 'Cozinha', 'Caixa', 'Bar', 'Estoque', 'Limpeza', 'Entrega', 'Atendimento'],
          k: 'funcoes',
          multi: true,
        },
        {
          q: 'Qual a urgência?',
          hint: 'Ajuda a priorizar o contato na sua cidade.',
          opts: ['Preciso já em janeiro', 'Nas próximas semanas', 'Só quero conhecer'],
          k: 'urgencia',
        },
      ],
    },
    profissional: {
      title: 'Sou coringa',
      steps: [
        {
          q: 'Como você se chama?',
          hint: 'Seu nome, do jeito que quer ser chamado.',
          fields: [{ k: 'nome', label: 'Seu nome', ph: 'Ex.: Carlos Eduardo', auto: 'name' }],
        },
        {
          q: 'Seu WhatsApp',
          hint: 'É por ele que os turnos perto de você vão chegar.',
          fields: [{ k: 'whatsapp', label: 'WhatsApp com DDD', ph: '(00) 00000-0000', tel: true, auto: 'tel' }],
        },
        {
          q: 'Em qual cidade você mora?',
          hint: 'Turno bom é turno perto de casa.',
          fields: [{ k: 'cidade', label: 'Cidade / UF', ph: 'Ex.: Curitiba / PR', auto: 'address-level2' }],
        },
        {
          q: 'O que você já faz ou quer fazer?',
          hint: 'Pode marcar várias categorias.',
          opts: ['Restaurante', 'Bar', 'Cozinha', 'Caixa', 'Estoque', 'Limpeza', 'Entrega', 'Evento', 'Outro'],
          k: 'categorias',
          multi: true,
        },
        {
          q: 'Sua experiência',
          hint: 'Todo coringa começou em algum lugar.',
          opts: ['Já trabalho na área', 'Já fiz extras', 'Estou começando'],
          k: 'experiencia',
        },
        {
          q: 'Quando você está livre?',
          hint: 'Pode marcar vários horários.',
          opts: ['Dias de semana', 'Fins de semana', 'Noites', 'Madrugadas', 'Folgas do emprego fixo'],
          k: 'disponibilidade',
          multi: true,
        },
        {
          q: 'Sua situação hoje',
          hint: 'Só para indicar os turnos que combinam com a sua rotina.',
          opts: ['Tenho emprego fixo e quero extra', 'Trabalho por conta', 'Estou sem trabalho'],
          k: 'situacao',
        },
      ],
    },
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function maskPhone(v) {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length > 10) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length > 6) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    if (d.length > 2) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return d;
  }

  const CROWN_SVG = `
    <svg class="crown-signet is-formed" viewBox="0 0 100 100" width="76" height="76" aria-hidden="true">
      <rect width="100" height="100" rx="24" fill="#101010"/>
      <path class="cr-base" d="M18 72V38l18 16 14-28 14 28 18-16v34z" fill="#F6F3EE"/>
      <circle class="cr-dot cr-dot-1" cx="18" cy="32" r="6" fill="#B08D3E"/>
      <circle class="cr-dot cr-dot-2" cx="50" cy="20" r="6" fill="#B08D3E"/>
      <circle class="cr-dot cr-dot-3" cx="82" cy="32" r="6" fill="#B08D3E"/>
    </svg>
  `;

  /* Captura UTMs e referrer logo na chegada para atribuir origem de anúncios */
  const UTM_STORAGE_KEY = 'vdc_utm_v1';
  function captureUtm() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = {
        source: params.get('utm_source') || '',
        medium: params.get('utm_medium') || '',
        campaign: params.get('utm_campaign') || '',
        content: params.get('utm_content') || '',
        term: params.get('utm_term') || '',
      };
      const hasAny = Object.values(fromUrl).some(Boolean);
      if (hasAny) {
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl));
        return fromUrl;
      }
      const saved = sessionStorage.getItem(UTM_STORAGE_KEY);
      return saved ? JSON.parse(saved) : fromUrl;
    } catch {
      return { source: '', medium: '', campaign: '', content: '', term: '' };
    }
  }
  const initialUtm = captureUtm();
  const initialReferrer = (() => {
    try {
      return document.referrer || '';
    } catch {
      return '';
    }
  })();

  function initFlow() {
    const overlay = document.getElementById('overlay');
    if (!overlay) return;

    const titleEl = document.getElementById('flow-title');
    const barFill = document.getElementById('bar-fill');
    const stepLabel = document.getElementById('step-label');
    const bodyEl = document.getElementById('step-body');
    const errEl = document.getElementById('sheet-err');
    const navEl = document.getElementById('sheet-nav');
    const backBtn = document.getElementById('back-btn');
    const nextBtn = document.getElementById('next-btn');
    const closeBtn = document.getElementById('sheet-close');

    let flow = null;
    let step = 0;
    let dir = 'next';
    let data = {};
    let lastTrigger = null;
    let autoTimer = null;
    let isSubmitting = false;

    function open(type, triggerEl) {
      if (!FLOWS[type]) return;
      flow = type;
      step = 0;
      dir = 'next';
      data = { tipo: type };
      lastTrigger = triggerEl || document.activeElement;

      titleEl.textContent = FLOWS[type].title;
      navEl.style.display = 'flex';
      isSubmitting = false;
      nextBtn.disabled = false;
      backBtn.disabled = false;
      const hp = document.getElementById('lead-honeypot');
      if (hp) hp.value = '';
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      render();
      setTimeout(() => {
        const firstField = bodyEl.querySelector('.field');
        if (firstField) firstField.focus();
        else closeBtn.focus();
      }, 280);
    }

    function close() {
      clearTimeout(autoTimer);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    function render() {
      const steps = FLOWS[flow].steps;
      const s = steps[step];
      errEl.textContent = '';

      barFill.style.width = `${Math.round(((step + 1) / steps.length) * 100)}%`;
      stepLabel.textContent = `Passo ${step + 1} de ${steps.length}`;
      backBtn.style.visibility = step > 0 ? 'visible' : 'hidden';
      nextBtn.textContent = step === steps.length - 1 ? 'Entrar na lista de espera' : 'Continuar →';

      let html = `<div class="${dir === 'next' ? 'step-anim-next' : 'step-anim-prev'}">`;
      html += `<h3 class="step-q">${escapeHtml(s.q)}</h3>`;
      html += `<p class="step-hint">${escapeHtml(s.hint)}</p>`;

      if (s.fields) {
        html += `<div class="field-group">`;
        s.fields.forEach((f) => {
          const val = escapeHtml(data[f.k] || '');
          const attrs = [
            f.tel ? 'inputmode="tel"' : '',
            f.auto ? `autocomplete="${f.auto}"` : '',
          ]
            .filter(Boolean)
            .join(' ');
          html += `
            <label class="field-label" for="f-${f.k}">
              <span>${escapeHtml(f.label)}</span>
              <input class="field" id="f-${f.k}" type="text" placeholder="${escapeHtml(f.ph)}" value="${val}" ${attrs}>
            </label>
          `;
        });
        html += `</div>`;
      }

      if (s.opts) {
        const currentSel = data[s.k] || (s.multi ? [] : '');
        html += `<div class="opts">`;
        s.opts.forEach((opt) => {
          const isSelected = s.multi ? currentSel.includes(opt) : currentSel === opt;
          html += `
            <button type="button" class="opt ${isSelected ? 'sel' : ''}" data-opt="${escapeHtml(opt)}" aria-pressed="${isSelected}">
              <span>${escapeHtml(opt)}</span>
              <span class="opt-check" aria-hidden="true">${isSelected ? '✓' : ''}</span>
            </button>
          `;
        });
        html += `</div>`;
      }

      if (step === steps.length - 1) {
        html += `
          <p class="sheet-consent">
            Ao entrar na lista, você concorda em receber avisos da estreia e novidades do Vai de Coringa pelo WhatsApp.
          </p>
        `;
      }

      html += `</div>`;
      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('.field').forEach((inp) => {
        if (inp.inputMode === 'tel') {
          inp.addEventListener('input', () => {
            inp.value = maskPhone(inp.value);
          });
        }
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            next();
          }
        });
      });

      bodyEl.querySelectorAll('.opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.opt;
          if (s.multi) {
            data[s.k] = data[s.k] || [];
            const idx = data[s.k].indexOf(val);
            if (idx >= 0) data[s.k].splice(idx, 1);
            else data[s.k].push(val);

            const selected = data[s.k].includes(val);
            btn.classList.toggle('sel', selected);
            btn.setAttribute('aria-pressed', String(selected));
            btn.querySelector('.opt-check').textContent = selected ? '✓' : '';
            errEl.textContent = '';
          } else {
            data[s.k] = val;
            bodyEl.querySelectorAll('.opt').forEach((b) => {
              const active = b === btn;
              b.classList.toggle('sel', active);
              b.setAttribute('aria-pressed', String(active));
              b.querySelector('.opt-check').textContent = active ? '✓' : '';
            });
            errEl.textContent = '';
            clearTimeout(autoTimer);
            autoTimer = setTimeout(next, 240);
          }
        });
      });
    }

    function collect() {
      const s = FLOWS[flow].steps[step];
      if (s.fields) {
        for (const f of s.fields) {
          const input = document.getElementById(`f-${f.k}`);
          const v = (input ? input.value : '').trim();
          if (!v) return 'Preencha este campo para continuar.';
          if (f.tel && v.replace(/\D/g, '').length < 10) return 'Confira o WhatsApp com DDD.';
          data[f.k] = v;
        }
      }
      if (s.opts && !s.multi && !data[s.k]) return 'Toque em uma opção para continuar.';
      if (s.opts && s.multi && !(data[s.k] || []).length) return 'Marque pelo menos uma opção.';
      return '';
    }

    function setSubmitting(active) {
      isSubmitting = active;
      nextBtn.disabled = active;
      backBtn.disabled = active;
      nextBtn.textContent = active
        ? 'Salvando...'
        : step === FLOWS[flow].steps.length - 1
          ? 'Entrar na lista de espera'
          : 'Continuar →';
    }

    function next() {
      if (isSubmitting) return;
      clearTimeout(autoTimer);
      const err = collect();
      if (err) {
        errEl.textContent = err;
        return;
      }
      if (step < FLOWS[flow].steps.length - 1) {
        step += 1;
        dir = 'next';
        render();
        setTimeout(() => bodyEl.querySelector('.field')?.focus(), 200);
      } else {
        finish();
      }
    }

    function prev() {
      if (isSubmitting) return;
      clearTimeout(autoTimer);
      if (step > 0) {
        step -= 1;
        dir = 'prev';
        render();
      }
    }

    async function finish() {
      errEl.textContent = '';
      setSubmitting(true);

      const honeypotEl = document.getElementById('lead-honeypot');
      const payload = {
        ...data,
        website: honeypotEl ? honeypotEl.value : '',
        utm: initialUtm,
        referrer: initialReferrer,
      };

      const isLocalPreview =
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === 'localhost';

      try {
        const res = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        let result = null;
        try {
          result = await res.json();
        } catch {
          result = null;
        }

        if (!res.ok || (result && result.ok === false)) {
          // Em servidor estático local (sem `vercel dev`), mostra aviso claro e permite testar a tela final
          if (isLocalPreview && (res.status === 404 || res.status === 405)) {
            console.info('Lead (modo preview local — /api/lead indisponível sem Vercel):', payload);
          } else {
            errEl.textContent =
              (result && result.error) ||
              'Não foi possível salvar seu cadastro agora. Tente novamente em instantes.';
            setSubmitting(false);
            return;
          }
        }
      } catch (networkErr) {
        if (isLocalPreview) {
          console.info('Lead (modo preview local — /api/lead indisponível sem Vercel):', payload);
        } else {
          console.error('Erro de envio /api/lead:', networkErr);
          errEl.textContent = 'Sem conexão para enviar agora. Confira sua internet e tente novamente.';
          setSubmitting(false);
          return;
        }
      }

      setSubmitting(false);
      renderSuccess();
    }

    function renderSuccess() {
      barFill.style.width = '100%';
      stepLabel.textContent = 'Lista de espera · estreia 15 de janeiro';
      navEl.style.display = 'none';
      errEl.textContent = '';

      const firstName = escapeHtml((data.nome || '').split(' ')[0] || 'por aqui');
      const perfil = data.tipo === 'empresa' ? 'Empresa' : 'Profissional coringa';
      const detail =
        data.tipo === 'empresa'
          ? data.segmento || data.empresa || '—'
          : (data.categorias || []).slice(0, 3).join(', ') || '—';

      bodyEl.innerHTML = `
        <div class="success-box step-anim-next">
          <div class="crown-wrap">${CROWN_SVG}</div>
          <h3>Você está na lista, ${firstName}.</h3>
          <p class="step-hint" style="margin-inline:auto;max-width:42ch">
            O aplicativo estreia em <strong>15 de janeiro de 2027</strong>. Avisamos no WhatsApp quando abrirmos na sua cidade.
          </p>
          <div class="success-summary">
            <div><span>Cadastro</span><strong>${escapeHtml(perfil)}</strong></div>
            <div><span>WhatsApp</span><strong class="tabular">${escapeHtml(data.whatsapp || '')}</strong></div>
            <div><span>Cidade</span><strong>${escapeHtml(data.cidade || '')}</strong></div>
            <div><span>${data.tipo === 'empresa' ? 'Segmento' : 'Áreas'}</span><strong>${escapeHtml(detail)}</strong></div>
          </div>
          <div class="cta-row" style="justify-content:center">
            <a class="btn btn--dark" href="https://instagram.com/vaidecoringa" target="_blank" rel="noopener">Seguir @vaidecoringa</a>
            <button type="button" class="btn btn--ghost" id="done-close-btn">Fechar</button>
          </div>
        </div>
      `;

      document.getElementById('done-close-btn')?.addEventListener('click', close);
    }

    // Delegação global para abrir qualquer botão com [data-flow]
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-flow]');
      if (!btn) return;
      e.preventDefault();
      open(btn.dataset.flow, btn);
    });

    closeBtn.addEventListener('click', close);
    backBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });

    // Teclado: Esc fecha + Focus Trap dentro do modal
    document.addEventListener('keydown', (e) => {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = overlay.querySelectorAll(
          'button:not([disabled]):not([style*="visibility: hidden"]), a[href], input:not([disabled])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  window.CoringaFlow = { init: initFlow };
})();
