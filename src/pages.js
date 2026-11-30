const { escapeHtml } = require('./escape');

const THEME_BOOT = `
(function () {
  try {
    var stored = localStorage.getItem('hands-on-theme') || localStorage.getItem('node-theme');
    if (stored === 'dark' || stored === 'light') {
      document.documentElement.setAttribute('data-theme', stored);
    }
  } catch (e) {}
})();
`;

const TOOL_ICONS = {
  flow: 'bi-calendar3',
  dev: 'bi-code-slash',
  test: 'bi-flask',
  rg: 'bi-stopwatch',
  jury: 'bi-clipboard-check',
  pfand: 'bi-coin',
};

function toolIcon(slug) {
  return TOOL_ICONS[slug] || 'bi-box-arrow-up-right';
}

function toolTitle(app) {
  return app.title || app.slug;
}

function toolSubtitle(app) {
  return app.subtitle || '';
}

function flash(text, kind) {
  if (!text) return '';
  const cls = kind === 'ok' ? 'flash--ok' : 'flash--err';
  return `<div class="flash is-visible ${cls} liquid-surface-inner" role="status">${escapeHtml(text)}</div>`;
}

function indexErrorMessage(error) {
  if (error === 'forbidden') return 'Kein Zugriff — die Client-Rolle handson-tools-admin fehlt.';
  if (error === 'auth_failed') return 'Anmeldung fehlgeschlagen.';
  if (error === 'logout_failed') return 'Abmelden fehlgeschlagen.';
  return '';
}

function adminErrorMessage(error) {
  if (error === 'auth_failed') return 'Anmeldung fehlgeschlagen.';
  if (error === 'logout_failed') return 'Abmelden fehlgeschlagen.';
  return '';
}

function navItem(href, icon, label, active) {
  return `
    <a href="${href}" class="glass-sidebar__item${active ? ' glass-sidebar__item--active' : ''}">
      <span class="glass-sidebar__item-icon"><i class="bi ${icon}" aria-hidden="true"></i></span>
      <span class="glass-sidebar__item-label">${escapeHtml(label)}</span>
    </a>`;
}

function jsonScript(id, value) {
  const json = JSON.stringify(value).replace(/</g, '\\u003c');
  return `<script type="application/json" id="${id}">${json}</script>`;
}

function shellLayout({ title, active, user, notices = '', main, script = '', hub = '', baseDomain = '', settingsExtra = '', mobileChrome = '' }) {
  const userLabel = user && (user.name || user.email) ? (user.name || user.email) : '';
  const identity = userLabel
    ? `
      <div class="glass-sidebar-footer__slot glass-sidebar-footer__slot--identity">
        <button type="button" class="glass-sidebar-footer__icon-btn" data-menu-btn="identity" aria-label="${escapeHtml(userLabel)}" aria-haspopup="true" aria-expanded="false">
          <i class="bi bi-person-fill" aria-hidden="true"></i>
        </button>
      </div>`
    : '';

  const identityMenu = userLabel
    ? `
      <div class="glass-sidebar-footer__menu" data-menu="identity" role="menu" aria-label="Account" hidden>
        <div class="glass-sidebar-footer__menu-header">
          <span class="glass-sidebar-footer__menu-title">${escapeHtml(userLabel)}</span>
        </div>
        <a class="glass-sidebar-footer__menu-item glass-sidebar-footer__menu-item--danger" href="/auth/logout" role="menuitem">
          <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
          <span>Logout</span>
        </a>
      </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="de"${baseDomain ? ` data-base-domain="${escapeHtml(baseDomain)}"` : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="/favicon.ico">
  <link rel="manifest" href="/manifest.webmanifest">
  <meta name="theme-color" content="#ff7a00">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="HANDS on">
  <meta name="hands-on-build" content="${escapeHtml(process.env.BUILD_ID || '')}">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <script>${THEME_BOOT}</script>
  <link rel="stylesheet" href="/icons/bootstrap-icons.css">
  <link rel="stylesheet" href="/glass/styles/index.css">
  <link rel="stylesheet" href="/glass/styles/content.css">
  <link rel="stylesheet" href="/app.css">
</head>
<body>
  <div class="glass-app liquid-surface-scope">
    <button type="button" class="glass-app__menu-toggle" data-menu-toggle aria-label="Menu" aria-expanded="false">
      <i class="bi bi-list" aria-hidden="true"></i>
    </button>
    <div class="glass-app__backdrop" aria-hidden="true"></div>

    <aside class="glass-sidebar liquid-surface">
      <button type="button" class="glass-sidebar__sheet-handle" data-sheet-close aria-label="Menü schließen">
        <span class="glass-sidebar__sheet-handle-bar" aria-hidden="true"></span>
      </button>
      <div class="glass-sidebar__sheet-scroll">
      <div class="glass-sidebar__brand-row">
        <div class="glass-sidebar__brand-slot">
          <a href="/" class="glass-sidebar__brand hot-brand">
            <img class="glass-sidebar__brand-logo" src="/hot.png" alt="handson.tools">
          </a>
        </div>
        <button type="button" class="glass-sidebar__collapse-toggle no-touch-min" data-collapse aria-label="Sidebar einklappen" aria-pressed="false" title="Sidebar einklappen">
          <i class="bi bi-chevron-left" aria-hidden="true"></i>
        </button>
      </div>

      <nav class="glass-sidebar__nav">
        ${navItem('/', 'bi-house-fill', 'Start', active === 'home')}
      </nav>
      ${settingsExtra}

      <div class="glass-sidebar__lower">
        <div class="glass-sidebar-footer">
          <div class="glass-sidebar-footer__bar">
            ${identity}
            <div class="glass-sidebar-footer__slot glass-sidebar-footer__slot--settings">
              <button type="button" class="glass-sidebar-footer__icon-btn" data-menu-btn="settings" aria-label="Einstellungen" aria-haspopup="true" aria-expanded="false">
                <i class="bi bi-gear-fill" aria-hidden="true"></i>
              </button>
            </div>
            ${identityMenu}
            <div class="glass-sidebar-footer__menu" data-menu="settings" role="menu" aria-label="Einstellungen" hidden>
              <div class="glass-sidebar-footer__prefs">
                <div class="glass-sidebar-footer__prefs-block">
                  <span class="glass-sidebar-footer__menu-label">Darstellung</span>
                  <div class="glass-sidebar-footer__prefs-row" role="group" aria-label="Darstellung">
                    <button type="button" class="glass-sidebar-footer__pref-btn" data-theme-set="light" aria-pressed="true">Hell</button>
                    <button type="button" class="glass-sidebar-footer__pref-btn" data-theme-set="dark" aria-pressed="false">Dunkel</button>
                  </div>
                </div>
              </div>
              <a class="glass-sidebar-footer__menu-item" href="/admin" role="menuitem">
                <i class="bi bi-sliders" aria-hidden="true"></i>
                <span>Apps verwalten</span>
              </a>
            </div>
          </div>
        </div>
      </div>
      </div>
    </aside>

    <main class="glass-app__main">
      <div class="glass-app__panel">
        <div class="glass-app__panel-body hot-page">
          <div class="glass-alert-warning" data-build-banner hidden>
            Neue Version bereit.
            <button type="button" class="glass-btn-accent glass-btn--sm" data-build-reload>Aktualisieren</button>
          </div>
          ${notices}
          ${main}
        </div>
      </div>
    </main>
    ${hub}
    ${mobileChrome}
  </div>
  <script src="/shell-protocol.js"></script>
  <script src="/shell.js"></script>
  ${script ? `<script>${script}</script>` : ''}
</body>
</html>`;
}

function generateIndexPage(store, baseDomain, notFoundSlug = null, query = {}, user = null) {
  const apps = (store.apps || []).filter((app) => app.listed !== false);
  const notices = [
    notFoundSlug ? flash(`Unbekannt: ${notFoundSlug}`, 'err') : '',
    flash(indexErrorMessage(query.error), 'err'),
  ].join('');

  const tools = apps.map((app) => {
    const title = toolTitle(app);
    const subtitle = toolSubtitle(app);
    const host = `${app.slug}.${baseDomain}`;
    return `
      <li>
        <a class="tool-card liquid-surface-inner" data-app-slug="${escapeHtml(app.slug)}" data-app-title="${escapeHtml(title)}" href="https://${escapeHtml(host)}/">
          <span class="tool-card__icon" aria-hidden="true"><i class="bi ${toolIcon(app.slug)}"></i></span>
          <span>
            <span class="tool-card__title">${escapeHtml(title)}</span>
            <span class="tool-card__host">${escapeHtml(host)}</span>
            ${subtitle ? `<span class="tool-card__blurb">${escapeHtml(subtitle)}</span>` : ''}
          </span>
        </a>
      </li>`;
  }).join('');

  const hubApps = apps.map((app) => ({
    slug: app.slug,
    title: toolTitle(app),
    target: app.target,
  }));

  const placeTools = apps.map((app) => `
    <button type="button" class="glass-stack-card glass-stack-card--interactive" data-open-slug="${escapeHtml(app.slug)}" data-app-title="${escapeHtml(toolTitle(app))}">
      <i class="bi ${toolIcon(app.slug)}" aria-hidden="true"></i>
      <strong>${escapeHtml(toolTitle(app))}</strong>
      ${toolSubtitle(app) ? `<span class="glass-hero__meta">${escapeHtml(toolSubtitle(app))}</span>` : ''}
    </button>`).join('');

  return shellLayout({
    title: 'handson.tools',
    active: 'home',
    user,
    baseDomain,
    notices,
    main: `
      <div data-home>
        <section class="welcome-hero liquid-surface liquid-surface--accent">
          <h1>handson.tools</h1>
          <p class="welcome-lead">Die Apps von HANDS on TECHNOLOGY.</p>
        </section>
        <section class="section">
          ${apps.length
            ? `<ul class="tool-list">${tools}</ul>`
            : '<p class="muted">Noch keine Apps.</p>'}
        </section>
      </div>
      <div data-day hidden>
        <div class="glass-day-stack" data-day-panel="heute">
          <div>
            <p class="glass-hero__kicker" data-event-date>Samstag, 28. November</p>
            <div class="glass-hero__title" data-event-name>Leipzig</div>
          </div>
          <section class="glass-hero liquid-surface liquid-surface--accent">
            <p class="glass-hero__kicker">Jetzt</p>
            <div class="glass-hero__title" data-now-title>Robot Game</div>
            <p class="glass-hero__meta" data-now-meta>Tischrunde 2 · 10:40–11:25</p>
            <button type="button" class="glass-btn-accent glass-btn--block" data-open-slug="rg" data-app-title="Robot Game">Timer öffnen</button>
          </section>
          <div class="glass-day-stack" data-now-list></div>
        </div>
        <div class="day-frame" data-day-panel="ablauf" hidden>
          <iframe class="day-plan" data-plan-frame title="Öffentlicher Zeitplan"></iframe>
        </div>
        <div class="day-frame" data-day-panel="tool" data-hub hidden>
          <header class="glass-panel-header">
            <strong data-hub-title></strong>
            <button type="button" class="glass-btn-secondary glass-btn--sm" data-hub-external>Im Browser öffnen</button>
          </header>
          <iframe class="day-plan" data-hub-frame title=""></iframe>
        </div>
        <div class="day-events" data-event-screen hidden>
          <header class="glass-panel-header">
            <button type="button" class="glass-btn-text" data-event-close>Schließen</button>
            <strong>Veranstaltung wählen</strong>
          </header>
          <label class="glass-field">
            <span class="glass-field__label">Suche</span>
            <input class="glass-input liquid-surface-control" data-event-search type="search" placeholder="Ort, Art oder Datum suchen…" autocomplete="off">
          </label>
          <div class="glass-day-stack" data-event-seasons></div>
          <p class="glass-settings-hint" data-event-status hidden></p>
          <div class="glass-list glass-surface" data-event-results></div>
        </div>
        <div data-day-panel="ort" hidden>
          <div class="glass-tile-grid">
            ${placeTools || '<div class="glass-stack-card">Noch keine Apps.</div>'}
          </div>
        </div>
      </div>`,
    mobileChrome: `
      <header class="glass-app__mobile-top">
        <div class="glass-app__mobile-top-inner">
          <div class="glass-app__mobile-top-brand">
            <img class="glass-sidebar__brand-logo" src="/hot.png" alt="HANDS on TECHNOLOGY">
          </div>
        </div>
      </header>
      <nav class="glass-app__mobile-tabs" aria-label="Eventtag">
        <span class="glass-app__tab-bubble" hidden>
          <span class="glass-app__tab-bubble-lens"></span>
        </span>
        <button type="button" class="glass-app__mobile-tab glass-app__mobile-tab--active" data-day-tab="heute" aria-selected="true">
          <i class="bi bi-sun" aria-hidden="true"></i>
          <span class="glass-app__mobile-tab-label">Heute</span>
        </button>
        <button type="button" class="glass-app__mobile-tab" data-day-tab="ablauf" aria-selected="false">
          <i class="bi bi-list-ul" aria-hidden="true"></i>
          <span class="glass-app__mobile-tab-label">Ablauf</span>
        </button>
        <button type="button" class="glass-app__mobile-tab" data-day-tab="ort" aria-selected="false">
          <i class="bi bi-geo-alt" aria-hidden="true"></i>
          <span class="glass-app__mobile-tab-label">Vor Ort</span>
        </button>
        <button type="button" class="glass-app__mobile-tab glass-app__mobile-tab--more" data-day-more aria-pressed="false">
          <i class="bi bi-three-dots" aria-hidden="true"></i>
          <span class="glass-app__mobile-tab-label">Mehr</span>
        </button>
      </nav>`,
    settingsExtra: `
      <div class="glass-settings-block" data-day-event hidden>
        <span class="glass-settings-label">Event</span>
        <p class="glass-settings-hint">Einmal wählen. Bleibt auf diesem Gerät gespeichert.</p>
        <button type="button" class="glass-btn-secondary glass-btn--block" data-event-open>Veranstaltung wählen</button>
        <div class="glass-sidebar-footer__prefs-row" role="group" aria-label="Darstellung">
          <button type="button" class="glass-sidebar-footer__pref-btn" data-theme-set="light" aria-pressed="true">Hell</button>
          <button type="button" class="glass-sidebar-footer__pref-btn" data-theme-set="dark" aria-pressed="false">Dunkel</button>
        </div>
        <button type="button" class="glass-btn-secondary glass-btn--sm" data-hub-notify>Mitteilungen einschalten</button>
      </div>`,
    hub: jsonScript('hub-config', {
      baseDomain,
      vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '',
      apps: hubApps,
    }),
  });
}

function generateAdminPage(store, baseDomain, user, query = {}) {
  const apps = store.apps || [];
  const rows = apps.map((app) => `
    <li class="app-row liquid-surface-inner">
      <div class="app-row__top">
        <div>
          <div class="app-title">${escapeHtml(toolTitle(app))}</div>
          <div class="app-host">${escapeHtml(app.slug)}.${escapeHtml(baseDomain)}</div>
          ${toolSubtitle(app) ? `<div class="app-subtitle">${escapeHtml(toolSubtitle(app))}</div>` : ''}
          <div class="app-target">→ ${escapeHtml(app.target)}</div>
        </div>
        <div class="app-row__actions">
          <span class="mode">${escapeHtml(app.mode)}</span>
          <button
            class="glass-btn-secondary glass-btn--sm listed-toggle${app.listed ? ' is-active' : ''}"
            type="button"
            data-listed="${escapeHtml(app.slug)}"
            aria-pressed="${app.listed ? 'true' : 'false'}"
          >Übersicht</button>
          <button
            class="glass-btn-secondary glass-btn--sm"
            type="button"
            data-edit
            data-slug="${escapeHtml(app.slug)}"
            data-title="${escapeHtml(toolTitle(app))}"
            data-subtitle="${escapeHtml(toolSubtitle(app))}"
            data-target="${escapeHtml(app.target)}"
            data-mode="${escapeHtml(app.mode)}"
            data-listed-on="${app.listed ? '1' : '0'}"
          >Bearbeiten</button>
          <button class="glass-btn-danger glass-btn--sm" type="button" data-delete="${escapeHtml(app.slug)}">Löschen</button>
        </div>
      </div>
    </li>`).join('');

  const script = `
    function showMessage(text, type) {
      const el = document.getElementById('message');
      el.className = 'flash is-visible liquid-surface-inner flash--' + (type === 'success' ? 'ok' : 'err');
      el.textContent = text;
    }

    const listedEl = document.getElementById('listed');
    const slugEl = document.getElementById('slug');
    let listedTouched = false;
    listedEl.addEventListener('change', () => { listedTouched = true; });
    slugEl.addEventListener('input', () => {
      if (listedTouched) return;
      const slug = slugEl.value.trim().toLowerCase();
      listedEl.checked = !/(^|-)(dev|test)(-|$)/.test(slug);
    });

    document.getElementById('addForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = {
        slug: document.getElementById('slug').value.trim(),
        title: document.getElementById('title').value.trim(),
        subtitle: document.getElementById('subtitle').value.trim(),
        target: document.getElementById('target').value.trim(),
        mode: document.getElementById('mode').value,
        listed: document.getElementById('listed').checked,
      };
      const res = await fetch('/admin/api/apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) { showMessage(data.message || 'Gespeichert', 'success'); setTimeout(() => location.reload(), 600); }
      else showMessage(data.error || 'Fehler', 'error');
    });

    document.getElementById('apexForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const res = await fetch('/admin/api/apex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: document.getElementById('apexTarget').value.trim() }),
      });
      const data = await res.json();
      if (res.ok) { showMessage(data.message || 'Gespeichert', 'success'); setTimeout(() => location.reload(), 600); }
      else showMessage(data.error || 'Fehler', 'error');
    });

    document.querySelectorAll('[data-listed]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slug = btn.getAttribute('data-listed');
        const listed = btn.getAttribute('aria-pressed') !== 'true';
        const res = await fetch('/admin/api/apps/' + encodeURIComponent(slug) + '/listed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ listed }),
        });
        const data = await res.json();
        if (res.ok) location.reload();
        else showMessage(data.error || 'Fehler', 'error');
      });
    });

    document.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        listedTouched = true;
        slugEl.value = btn.getAttribute('data-slug') || '';
        document.getElementById('title').value = btn.getAttribute('data-title') || '';
        document.getElementById('subtitle').value = btn.getAttribute('data-subtitle') || '';
        document.getElementById('target').value = btn.getAttribute('data-target') || '';
        document.getElementById('mode').value = btn.getAttribute('data-mode') || 'proxy';
        listedEl.checked = btn.getAttribute('data-listed-on') === '1';
        document.getElementById('addForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
        document.getElementById('title').focus();
      });
    });

    document.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slug = btn.getAttribute('data-delete');
        if (!confirm('«' + slug + '» löschen?')) return;
        const res = await fetch('/admin/api/apps/' + encodeURIComponent(slug), { method: 'DELETE' });
        const data = await res.json();
        if (res.ok) location.reload();
        else showMessage(data.error || 'Fehler', 'error');
      });
    });
  `;

  return shellLayout({
    title: 'Apps · handson.tools',
    active: 'admin',
    baseDomain,
    user,
    notices: flash(adminErrorMessage(query.error), 'err'),
    script,
    main: `
      <section class="welcome-hero liquid-surface liquid-surface--accent">
        <p class="welcome-kicker">Einstellungen</p>
        <h1>Apps verwalten</h1>
        <p class="welcome-lead">Subdomains, Ziele und den FLOW-One-Link für ${escapeHtml(baseDomain)}.</p>
      </section>
      <div id="message" class="flash liquid-surface-inner"></div>
      <section class="section">
        <h2>Apex / One-Link</h2>
        <p class="muted" style="margin-bottom:0.85rem">${escapeHtml(baseDomain)}/norderstedt → dieser Host (Proxy, URL bleibt).</p>
        <form id="apexForm">
          <label class="glass-field">
            <span class="glass-field__label">FLOW-Ziel</span>
            <input class="glass-input liquid-surface-control" id="apexTarget" name="apexTarget" value="${escapeHtml(store.apexTarget)}" required>
          </label>
          <div class="form-actions">
            <button class="glass-btn-accent" type="submit">Speichern</button>
          </div>
        </form>
      </section>
      <section class="section">
        <h2>App</h2>
        <form id="addForm">
          <label class="glass-field">
            <span class="glass-field__label">Slug (wird zu slug.${escapeHtml(baseDomain)})</span>
            <input class="glass-input liquid-surface-control" id="slug" name="slug" placeholder="rg" required>
          </label>
          <label class="glass-field">
            <span class="glass-field__label">Bezeichnung</span>
            <input class="glass-input liquid-surface-control" id="title" name="title" placeholder="Robot Game" required>
          </label>
          <label class="glass-field">
            <span class="glass-field__label">Untertitel</span>
            <input class="glass-input liquid-surface-control" id="subtitle" name="subtitle" placeholder="Timer an den Robot-Game-Tischen.">
          </label>
          <label class="glass-field">
            <span class="glass-field__label">Ziel</span>
            <input class="glass-input liquid-surface-control" id="target" name="target" placeholder="https://timer.hands-on-technology.org" required>
          </label>
          <label class="glass-field">
            <span class="glass-field__label">Modus</span>
            <select class="select-fancy" id="mode" name="mode">
              <option value="proxy">Proxy — Subdomain bleibt in der Adresszeile</option>
              <option value="redirect">Redirect — weiter zum Ziel-Host</option>
            </select>
          </label>
          <label class="listed-check">
            <input type="checkbox" id="listed" name="listed" checked>
            <span>In der Übersicht zeigen</span>
          </label>
          <p class="muted listed-hint">Ohne Haken bleibt der Host erreichbar, erscheint aber nicht auf der Startseite.</p>
          <div class="form-actions">
            <button class="glass-btn-accent" type="submit">Speichern</button>
          </div>
        </form>
      </section>
      <section class="section">
        <h2>Apps</h2>
        ${apps.length ? `<ul class="list">${rows}</ul>` : '<p class="muted">Noch keine Apps.</p>'}
      </section>`,
  });
}

module.exports = { generateIndexPage, generateAdminPage };
