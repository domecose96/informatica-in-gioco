(() => {
  const paths = new Map([
    ['giochi/archivio-ombra/index.html', 'archivio-ombra'],
    ['giochi/programma-il-robot/index.html', 'programma-il-robot'],
    ['giochi/rete-zero/index.html', 'rete-zero'],
    ['giochi/atelier-java/index.html', 'atelier-java'],
    ['giochi/java-missions/index.html', 'java-missions'],
    ['lezioni/sql/index.html', 'sql'],
    ['lezioni/assembly/index.html', 'assembly'],
    ['exam-lab/index.html', 'exam-lab'],
    ['maturita/index.html', 'dentro-la-traccia']
  ]);
  const config = window.DOMECOSE_FEEDBACK || {};
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.supabaseUrl || '')
    && Boolean(config.publishableKey && config.turnstileSiteKey);
  const formatter = new Intl.NumberFormat('it-IT');
  const controls = new Map();
  const SUPABASE_MODULE = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm';
  const SESSION_KEY = 'domecose-arcade-feedback';
  let captchaScript;
  let sessionRequest;
  let client;
  let clientRequest;

  // The Supabase library is only needed to like a card or to read the likes
  // of a visitor who already has a session; everyone else reads the public
  // totals with a single lightweight request.
  function loadClient() {
    clientRequest ||= import(SUPABASE_MODULE).then(({ createClient }) => {
      client = createClient(config.supabaseUrl, config.publishableKey, {
        auth: { storageKey: SESSION_KEY, detectSessionInUrl: false }
      });
      return client;
    }).catch(error => {
      clientRequest = null;
      throw error;
    });
    return clientRequest;
  }

  function hasStoredSession() {
    try {
      return Boolean(localStorage.getItem(SESSION_KEY));
    } catch {
      return false;
    }
  }

  async function fetchLikeRows() {
    if (client || hasStoredSession()) {
      const { data, error } = await (await loadClient()).rpc('arcade_feedback');
      if (error) throw error;
      return data;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(`${config.supabaseUrl}/rest/v1/rpc/arcade_feedback`, {
        method: 'POST',
        headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
        body: '{}',
        credentials: 'omit',
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Mi piace non disponibili');
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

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
    control.button.querySelector('.like-count').textContent = formatter.format(row.likes);
    control.button.setAttribute('aria-label', `Mi piace · ${control.title} · ${formatter.format(row.likes)}`);
  }

  let publicCounts;

  async function fetchCounts(url, allowMissing = false) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(url, { signal: controller.signal, credentials: 'omit', cache: 'no-store' });
      if (!response.ok && !(allowMissing && response.status === 404)) return null;
      const data = await response.json();
      return response.ok || data?.count === '0' ? data : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  // Hourly snapshot of every counted page, aliases included (see
  // scripts/fetch-view-counts.py): one request instead of one per alias.
  function readPublishedCounts() {
    publicCounts ||= fetchCounts('https://raw.githubusercontent.com/domecose96/informatica-in-gioco/public-view-counts/views.json?v=20261215-1');
    return publicCounts;
  }

  const validCount = value => Number.isSafeInteger(value) && value >= 0;

  async function readLiveCount(path) {
    const endpoint = 'https://domecose.goatcounter.com/counter/';
    // GoatCounter caches each start date for hours, zeros included, and ignores
    // unknown parameters. Every hour use another start date, always long before
    // the site existed: same total, but fresh, and shared by that hour's visitors.
    const hour = Math.floor(Date.now() / 3600000);
    const start = new Date((hour % 9000) * 86400000).toISOString().slice(0, 10);
    const data = await fetchCounts(endpoint + encodeURIComponent(path) + '.json?start=' + start, true);
    const count = data?.count;
    const views = typeof count === 'string' && /^\d[\d.,\s]*$/.test(count)
      ? Number(count.replace(/\D/g, ''))
      : null;
    return Number.isSafeInteger(views) ? views : null;
  }

  async function readViews(path, element) {
    // Older addresses of the same page: the folder alias and, for games, the
    // path before they moved to /giochi/ (20/12/2026).
    const legacy = path.replace(/^\/giochi\//, '/');
    const older = [...new Set([path, legacy].map(page => page.replace(/index\.html$/, '')).concat(legacy))].filter(page => page !== path);
    const [live, published] = await Promise.all([readLiveCount(path), readPublishedCounts()]);
    // A cached 404 can still contain zero after GoatCounter has recorded visits.
    const main = validCount(live) && live > 0 ? live : validCount(published?.[path]) ? published[path] : live;
    const olderCounts = older.map(page => published?.[page]).filter(validCount);
    const previous = olderCounts.length ? olderCounts.reduce((sum, count) => sum + count, 0) : null;
    if (main === null && previous === null) return;
    element.textContent = formatter.format((main ?? 0) + (previous ?? 0));
    element.parentElement.title = 'Visite registrate da GoatCounter, inclusi gli indirizzi precedenti';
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
    stats.innerHTML = `<span class="entry-views" title="Visualizzazioni non disponibili"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg><span class="feedback-sr">Visualizzazioni: </span><span class="view-count">—</span></span><button type="button" class="entry-like" aria-pressed="false" disabled><svg class="like-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C6.8 16.8 3 13.3 3 8.9a4.9 4.9 0 0 1 9-2.7 4.9 4.9 0 0 1 9 2.7c0 4.4-3.8 7.9-9 11.6Z"/></svg><span class="like-count">—</span></button><span class="feedback-sr" role="status"></span>`;
    wrapper.append(stats);
    const button = stats.querySelector('button');
    const title = card.querySelector('h3').textContent;
    button.setAttribute('aria-label', `Mi piace · ${title}`);
    button.title = 'Mi piace non disponibili';
    controls.set(id, { button, title, status: stats.querySelector('[role=status]') });
    const viewCount = stats.querySelector('.view-count');
    if (location.protocol.startsWith('http')) {
      void readViews(new URL(card.href).pathname, viewCount);
    }
  }

  let likeRefresh;
  let likeRevision = 0;

  async function refreshLikes() {
    if (likeRefresh || [...controls.values()].some(({ button }) => button.getAttribute('aria-busy') === 'true')) return;
    const revision = likeRevision;
    likeRefresh = fetchLikeRows();
    try {
      const data = await likeRefresh;
      if (revision !== likeRevision || !Array.isArray(data)) return;
      for (const row of data) {
        const control = controls.get(row.card_id);
        if (!control) continue;
        renderLike(control, row);
        control.button.disabled = false;
        control.button.title = 'Aggiungi o rimuovi il tuo mi piace';
      }
    } finally {
      likeRefresh = null;
    }
  }

  async function startLikes() {
    if (!configured || !location.protocol.startsWith('http')) return;

    for (const [id, { button, status, title }] of controls) {
      button.addEventListener('click', async () => {
        if (button.getAttribute('aria-busy') === 'true') return;
        likeRevision++;
        button.setAttribute('aria-busy', 'true');
        status.textContent = '';
        try {
          await loadClient();
          await ensureSession();
          const result = await client.rpc('arcade_set_like', {
            p_card_id: id,
            p_liked: button.getAttribute('aria-pressed') !== 'true'
          });
          if (result.error || !result.data?.[0]) throw result.error || new Error('Risposta mancante');
          renderLike({ button, title }, result.data[0]);
          button.title = 'Aggiungi o rimuovi il tuo mi piace';
          status.textContent = result.data[0].liked ? 'Mi piace aggiunto.' : 'Mi piace rimosso.';
        } catch {
          status.textContent = 'Salvataggio non riuscito. Riprova.';
          button.title = status.textContent;
        } finally {
          button.removeAttribute('aria-busy');
        }
      });
    }

    const updateLikes = () => {
      if (!document.hidden) void refreshLikes().catch(() => {});
    };
    document.addEventListener('visibilitychange', updateLikes);
    window.addEventListener('pageshow', event => {
      if (event.persisted) updateLikes();
    });
    updateLikes();
  }

  startLikes().catch(() => { /* Keep unavailable controls disabled. */ });
})();
