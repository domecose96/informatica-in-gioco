(() => {
  const paths = new Map([
    ['archivio-ombra/index.html', 'archivio-ombra'],
    ['programma-il-robot/index.html', 'programma-il-robot'],
    ['rete-zero/index.html', 'rete-zero'],
    ['atelier-java/index.html', 'atelier-java'],
    ['lezioni/sql/index.html', 'sql'],
    ['exam-lab/index.html', 'exam-lab']
  ]);
  const config = window.DOMECOSE_FEEDBACK || {};
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.supabaseUrl || '')
    && Boolean(config.publishableKey && config.turnstileSiteKey);
  const formatter = new Intl.NumberFormat('it-IT');
  // Public GoatCounter counts checked on 10 December 2026.
  const savedViews = new Map([
    ['archivio-ombra', 0],
    ['programma-il-robot', 5],
    ['rete-zero', 0],
    ['atelier-java', 1],
    ['sql', 2],
    ['exam-lab', 3]
  ]);
  const controls = new Map();
  let captchaScript;
  let sessionRequest;
  let client;

  function loadCaptcha() {
    if (window.turnstile) return Promise.resolve();
    captchaScript ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('Verifica antispam non disponibile.'));
      };
      document.head.append(script);
    }).catch(error => {
      captchaScript = null;
      throw error;
    });
    return captchaScript;
  }

  async function captchaToken() {
    await loadCaptcha();
    return new Promise((resolve, reject) => {
      const dialog = document.createElement('dialog');
      dialog.className = 'feedback-verification';
      dialog.setAttribute('aria-label', 'Verifica antispam');
      dialog.innerHTML = '<p>Verifica antispam per salvare il mi piace</p><div></div><form method="dialog"><button>Annulla</button></form>';
      document.body.append(dialog);
      dialog.addEventListener('close', () => {
        if (widget !== undefined) window.turnstile.remove(widget);
        dialog.remove();
        reject(new Error('Verifica annullata.'));
      }, { once: true });
      let widget;
      dialog.showModal();
      try {
        widget = window.turnstile.render(dialog.querySelector('div'), {
          sitekey: config.turnstileSiteKey,
          size: 'flexible',
          callback: token => { resolve(token); dialog.close(); },
          'error-callback': () => { reject(new Error('Verifica antispam non riuscita.')); dialog.close(); }
        });
      } catch (error) {
        reject(error);
        dialog.close();
      }
    });
  }

  function ensureSession() {
    sessionRequest ||= (async () => {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (data.session) return;
      const captcha = await captchaToken();
      const result = await client.auth.signInAnonymously({ options: { captchaToken: captcha } });
      if (result.error) throw result.error;
    })().finally(() => { sessionRequest = null; });
    return sessionRequest;
  }

  function renderLike(control, row) {
    control.button.setAttribute('aria-pressed', String(row.liked));
    control.button.querySelector('.like-icon').textContent = row.liked ? '♥' : '♡';
    control.button.querySelector('.like-count').textContent = formatter.format(row.likes);
    control.button.setAttribute('aria-label', `Mi piace · ${control.title} · ${formatter.format(row.likes)}`);
  }

  function showSavedViews(id, element) {
    const recorded = savedViews.get(id);
    if (recorded === undefined) return;
    const label = 'Ultimo conteggio disponibile, rilevato il 10 dicembre 2026';
    element.textContent = '≈' + formatter.format(recorded);
    element.parentElement.title = label;
    element.setAttribute('aria-label', formatter.format(recorded) + '. ' + label);
  }

  async function readViews(path, element, id) {
    const deadline = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? { signal: AbortSignal.timeout(8000) }
      : {};
    try {
      const response = await fetch(`https://domecose.goatcounter.com/counter/${encodeURIComponent(path)}.json`, deadline);
      if (!response.ok && response.status !== 404) return showSavedViews(id, element);
      const { count } = await response.json();
      if (typeof count !== 'string' || !/^\d[\d.,\s]*$/.test(count)) return showSavedViews(id, element);
      const views = Number(count.replace(/\D/g, ''));
      // GoatCounter returns a JSON count of zero with 404 for unrecorded paths.
      if (response.status === 404 && views !== 0) return showSavedViews(id, element);
      element.textContent = formatter.format(views);
      element.parentElement.title = 'Visualizzazioni registrate da GoatCounter';
    } catch {
      showSavedViews(id, element);
    }
  }

  for (const card of document.querySelectorAll('a.entry[href]')) {
    const path = card.getAttribute('href');
    const id = paths.get(path);
    if (!id) continue;

    const wrapper = document.createElement('div');
    wrapper.className = 'entry-feedback-card';
    card.before(wrapper);
    wrapper.append(card);
    const stats = document.createElement('div');
    stats.className = 'entry-stats';
    stats.innerHTML = `<span class="entry-views" title="Visualizzazioni non disponibili"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg><span class="feedback-sr">Visualizzazioni: </span><span class="view-count">—</span></span><button type="button" class="entry-like" aria-pressed="false" disabled><span class="like-icon" aria-hidden="true">♡</span><span class="like-count">—</span></button><span class="feedback-sr" role="status"></span>`;
    wrapper.append(stats);
    const button = stats.querySelector('button');
    const title = card.querySelector('h3').textContent;
    button.setAttribute('aria-label', `Mi piace · ${title}`);
    button.title = 'Mi piace non disponibili';
    controls.set(id, { button, title, status: stats.querySelector('[role=status]') });
    const viewCount = stats.querySelector('.view-count');
    if (location.protocol.startsWith('http')) {
      void readViews(new URL(card.href).pathname, viewCount, id);
    } else {
      showSavedViews(id, viewCount);
    }
  }

  async function startLikes() {
    if (!configured || !location.protocol.startsWith('http')) return;
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
    client = createClient(config.supabaseUrl, config.publishableKey, {
      auth: { storageKey: 'domecose-arcade-feedback', detectSessionInUrl: false }
    });
    const { data, error } = await client.rpc('arcade_feedback');
    if (error) throw error;
    for (const row of data) {
      const control = controls.get(row.card_id);
      if (!control) continue;
      renderLike(control, row);
      control.button.disabled = false;
      control.button.title = 'Aggiungi o rimuovi il tuo mi piace';
      control.button.addEventListener('click', async () => {
        const { button, status } = control;
        if (button.getAttribute('aria-busy') === 'true') return;
        button.setAttribute('aria-busy', 'true');
        status.textContent = '';
        try {
          await ensureSession();
          const result = await client.rpc('arcade_set_like', {
            p_card_id: row.card_id,
            p_liked: button.getAttribute('aria-pressed') !== 'true'
          });
          if (result.error || !result.data?.[0]) throw result.error || new Error('Risposta mancante');
          renderLike(control, result.data[0]);
          status.textContent = result.data[0].liked ? 'Mi piace aggiunto.' : 'Mi piace rimosso.';
        } catch {
          status.textContent = 'Salvataggio non riuscito. Riprova.';
          button.title = status.textContent;
        } finally {
          button.removeAttribute('aria-busy');
        }
      });
    }
  }

  startLikes().catch(() => { /* Keep unavailable controls disabled. */ });
})();
