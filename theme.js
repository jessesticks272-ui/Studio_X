/* LyTune Studio X shared theme manager.
 * Persists the selected theme, applies it before first paint, and normalizes
 * light-mode colors on pages that still contain legacy hard-coded dark styles.
 */
(function () {
  "use strict";
  const STORAGE_KEY = "lytune-theme";
  const root = document.documentElement;

  function safeRead() {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  }
  function safeWrite(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch { /* storage may be blocked */ }
  }
  function systemPrefersLight() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches);
  }
  function updateToggleIcon(theme) {
    const moon = document.getElementById("themeIconMoon");
    const sun = document.getElementById("themeIconSun");
    if (!moon || !sun) {
      const fallback = document.getElementById("lytuneThemeFallbackToggle");
      if (fallback) fallback.textContent = theme === "light" ? "☾" : "☀";
      return;
    }
    moon.style.display = theme === "light" ? "none" : "";
    sun.style.display = theme === "light" ? "" : "none";
  }
  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function applyTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    if (next === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    root.style.colorScheme = next;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", next === "light" ? "#ffffff" : "#050505");
    updateToggleIcon(next);
    window.dispatchEvent(new CustomEvent("lytune:themechange", { detail: { theme: next } }));
  }

  function installThemeCompatibilityStyles() {
    if (document.getElementById("lytune-theme-compat")) return;
    const style = document.createElement("style");
    style.id = "lytune-theme-compat";
    style.textContent = `
      :root[data-theme="light"] {
        color-scheme: light;
        --bg-1:#f4f7ff; --bg-2:#e7edff; --bg-3:#eef1ff; --bg-4:#fff;
        --text-primary:#0b1030; --text-secondary:#3c4258; --text-muted:#6b7086;
        --surface:rgba(10,20,60,.045); --surface-strong:rgba(10,20,60,.08);
        --border-soft:rgba(10,20,60,.12); --border-color:rgba(10,20,60,.14);
        --border-hover:rgba(0,123,255,.4); --shadow:0 8px 28px rgba(20,35,80,.1);
        --bg-primary:#f4f7ff; --bg-secondary:rgba(229,235,250,.9);
        --bg-card:rgba(255,255,255,.84);
        --bg:#f4f7ff; --panel:#fff; --panel2:#edf1fb; --text:#0b1030;
        --muted:#59627a; --line:rgba(10,20,60,.13);
        --ps-bg:#f4f7ff; --ps-panel:#fff; --ps-text:#0b1030;
        --ps-muted:#59627a; --ps-line:rgba(10,20,60,.13);
      }
      :root[data-theme="light"] body {
        background:#f4f7ff !important;
        background-image:
          radial-gradient(circle at top left,rgba(25,215,255,.09),transparent 36%),
          radial-gradient(circle at bottom right,rgba(155,46,255,.07),transparent 36%) !important;
        background-attachment:fixed !important;
        animation:none !important;
        color:var(--text-primary,#0b1030) !important;
      }
      /* Normalize common legacy dark surfaces across every page in light mode. */
      :root[data-theme="light"] .panel,
      :root[data-theme="light"] .card,
      :root[data-theme="light"] .feature-card,
      :root[data-theme="light"] .stat-card,
      :root[data-theme="light"] .dashboard-card,
      :root[data-theme="light"] .form-card,
      :root[data-theme="light"] .creator-card,
      :root[data-theme="light"] .beat-card,
      :root[data-theme="light"] .market-card,
      :root[data-theme="light"] .profile-card,
      :root[data-theme="light"] .content-card,
      :root[data-theme="light"] .drop-zone,
      :root[data-theme="light"] .catalog-row,
      :root[data-theme="light"] .release-row,
      :root[data-theme="light"] .message-panel,
      :root[data-theme="light"] .message-list,
      :root[data-theme="light"] .faq-item,
      :root[data-theme="light"] .audience-card,
      :root[data-theme="light"] .genre-spotlight-card,
      :root[data-theme="light"] .profile-preview-card,
      :root[data-theme="light"] .success-card,
      :root[data-theme="light"] .calc-controls,
      :root[data-theme="light"] .calc-result {
        background-color:rgba(255,255,255,.92);
        color:#0b1030;
        border-color:rgba(10,20,60,.13);
        box-shadow:0 8px 28px rgba(20,35,80,.08);
      }
      :root[data-theme="light"] h1,
      :root[data-theme="light"] h2,
      :root[data-theme="light"] h3,
      :root[data-theme="light"] h4,
      :root[data-theme="light"] label,
      :root[data-theme="light"] legend {
        color:#0b1030;
      }
      :root[data-theme="light"] p,
      :root[data-theme="light"] li,
      :root[data-theme="light"] .muted,
      :root[data-theme="light"] .description,
      :root[data-theme="light"] .subtitle {
        color:#3c4258;
      }
      :root[data-theme="light"] input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
      :root[data-theme="light"] textarea,
      :root[data-theme="light"] select {
        background-color:#fff;
        color:#0b1030;
        border-color:#cbd3e5;
      }
      :root[data-theme="light"] input::placeholder,
      :root[data-theme="light"] textarea::placeholder {
        color:#737b91;
        opacity:1;
      }
      :root[data-theme="light"] .topbar,
      :root[data-theme="light"] .footer,
      :root[data-theme="light"] .site-footer {
        color:#0b1030;
      }
      :root[data-theme="light"] body::before {
        background:
          radial-gradient(circle at top left,rgba(25,215,255,.08),transparent 35%),
          radial-gradient(circle at bottom right,rgba(155,46,255,.07),transparent 35%);
      }
      :root[data-theme="light"] body::after {
        background:linear-gradient(to bottom,rgba(255,255,255,.12),rgba(255,255,255,.24));
      }
      :root[data-theme="light"] .topbar,
      :root[data-theme="light"] .ps-nav {
        background:rgba(244,247,255,.9);
        border-color:rgba(10,20,60,.12);
      }
      :root[data-theme="light"] .hero h1 {
        background:linear-gradient(90deg,#0b1030,#007bff,#7b2de2);
        -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
      }
      :root[data-theme="light"] .showcase-overlay { background:rgba(244,247,255,.58); }
      :root[data-theme="light"] .showcase-content h2,
      :root[data-theme="light"] .showcase-content p { color:#0b1030; }
      :root[data-theme="light"] .main-btn,
      :root[data-theme="light"] .search-btn,
      :root[data-theme="light"] .submit-btn,
      :root[data-theme="light"] .ps-btn { color:#fff; }
      :root[data-theme="light"] input,
      :root[data-theme="light"] textarea,
      :root[data-theme="light"] select {
        color:var(--text-primary,#0b1030);
      }
      :root[data-theme="light"] .ps-card,
      :root[data-theme="light"] .ps-article,
      :root[data-theme="light"] .ps-sidebar,
      :root[data-theme="light"] .ps-search,
      :root[data-theme="light"] .ps-filter,
      :root[data-theme="light"] .profile-main,
      :root[data-theme="light"] .side-card,
      :root[data-theme="light"] .content {
        background:#fff;
        color:#0b1030;
        border-color:rgba(10,20,60,.13);
      }
      :root[data-theme="light"] .ps-article p,
      :root[data-theme="light"] .ps-tagline,
      :root[data-theme="light"] .ps-quote { color:#3c4258; }
      :root[data-theme="light"] .ps-story-cover::after {
        background:linear-gradient(0deg,rgba(244,247,255,.96),transparent 90%);
      }
      :root[data-theme="light"] .auth-panel { background:#f4f7ff; border-color:rgba(10,20,60,.12); }
      :root[data-theme="light"] .auth-heading h2,
      :root[data-theme="light"] .field label,
      :root[data-theme="light"] .field-label { color:#0b1030; }
      :root[data-theme="light"] .field input {
        background:#fff; color:#0b1030; border-color:#cbd3e5;
      }
      :root[data-theme="light"] .mode-switch { background:#e9eef9; border-color:#cbd3e5; }
      :root[data-theme="light"] .mode-btn { color:#59627a; }
      :root[data-theme="light"] .mode-btn.active { background:#fff; color:#0b1030; }
      :root[data-theme="light"] .role-option { border-color:#cbd3e5; }
      :root[data-theme="light"] .role-option:has(input:checked) { background:#eaf5ff; }
      :root[data-theme="light"] .noise { opacity:.008; }
      :root[data-theme="light"] ::selection { background:rgba(0,123,255,.22); }
      :root[data-theme="light"] :focus-visible { outline-color:#006fe8; }
      /* Improve contrast for legacy pages that use fixed light-blue link colors. */
      :root[data-theme="light"] a:not(.main-btn):not(.ghost-btn):not(.search-btn):not(.submit-btn):not(.ps-btn):not(.future-btn):not(.filter-chip):not([class*="button"]) {
        color:#0756a6;
      }
      :root[data-theme="light"] a:not(.main-btn):not(.ghost-btn):not(.search-btn):not(.submit-btn):not(.ps-btn):not(.future-btn):not(.filter-chip):not([class*="button"]):hover {
        color:#003f83;
      }
      :root[data-theme="light"] .section-eyebrow,
      :root[data-theme="light"] .eyebrow,
      :root[data-theme="light"] .ps-eyebrow {
        color:#075b91;
        background-color:rgba(0,105,180,.09);
      }
      :root[data-theme="light"] .navbar-links a,
      :root[data-theme="light"] .footer a,
      :root[data-theme="light"] .site-footer a {
        color:#34415e;
      }
      :root[data-theme="light"] .navbar-links a:hover,
      :root[data-theme="light"] .footer a:hover,
      :root[data-theme="light"] .site-footer a:hover {
        color:#0756a6;
      }
      :root[data-theme="light"] .theme-toggle,
      :root[data-theme="light"] .icon-button,
      :root[data-theme="light"] .hamburger-btn {
        color:#17223d;
        border-color:rgba(10,20,60,.18);
      }
      /* Mobile app palette uses its own token names; map them into the same light palette. */
      :root[data-theme="light"] .app-shell {
        --bg:#f4f7ff; --panel:#fff; --panel2:#edf1fb;
        --line:rgba(10,20,60,.13); --text:#0b1030; --muted:#59627a;
        --cyan:#075b91;
      }
      :root[data-theme="light"] .app-shell .topbar,
      :root[data-theme="light"] .app-shell .bottom-nav {
        background:rgba(244,247,255,.96);
        border-color:rgba(10,20,60,.13);
      }
      :root[data-theme="light"] .app-shell .searchbar,
      :root[data-theme="light"] .app-shell .genre-chip,
      :root[data-theme="light"] .app-shell .studio-card,
      :root[data-theme="light"] .app-shell .link-list,
      :root[data-theme="light"] .app-shell .upload-panel,
      :root[data-theme="light"] .app-shell .sound-card,
      :root[data-theme="light"] .app-shell .feature-tile {
        background:#fff;
        color:#0b1030;
        border-color:rgba(10,20,60,.13);
      }
      :root[data-theme="light"] .app-shell .ai-panel {
        background:linear-gradient(140deg,#f0edff,#f7f9ff);
        border-color:rgba(65,65,130,.18);
      }
      :root[data-theme="light"] .app-shell .ai-form textarea {
        background:#fff; color:#0b1030; border-color:#cbd3e5;
      }
      :root[data-theme="light"] .app-shell .button-quiet {
        background:#fff; color:#17223d; border-color:#cbd3e5;
      }
      :root[data-theme="light"] .app-shell .text-link,
      :root[data-theme="light"] .app-shell .inline-link,
      :root[data-theme="light"] .app-shell .genre-chip,
      :root[data-theme="light"] .app-shell .nav-item,
      :root[data-theme="light"] .app-shell .footer a {
        color:#0756a6;
      }
      :root[data-theme="light"] .app-shell .nav-item.active { color:#0756a6; }
      :root[data-theme="light"] .app-shell .link-list small,
      :root[data-theme="light"] .app-shell .footer p,
      :root[data-theme="light"] .app-shell .footer > div {
        color:#59627a;
      }
      :root[data-theme="light"] table th {
        background:#eaf0fb;
        color:#15213c;
      }
      :root[data-theme="light"] table td {
        color:#303b55;
        border-color:rgba(10,20,60,.12);
      }
      :root[data-theme="light"] .empty-state,
      :root[data-theme="light"] .empty,
      :root[data-theme="light"] .notice,
      :root[data-theme="light"] .upload-safety-note {
        color:#35415c;
        background-color:rgba(255,255,255,.82);
        border-color:rgba(10,20,60,.13);
      }
      .lytune-theme-fallback-toggle {
        position:fixed; right:18px; bottom:18px; z-index:9999; width:46px; height:46px;
        border:1px solid rgba(25,215,255,.45); border-radius:50%;
        background:linear-gradient(135deg,#19d7ff,#007bff 55%,#9b2eff);
        color:#fff; font:700 20px/1 sans-serif; cursor:pointer;
        box-shadow:0 8px 24px rgba(0,0,0,.22); display:grid; place-items:center;
      }
      .lytune-theme-fallback-toggle:focus-visible { outline:3px solid #19d7ff; outline-offset:3px; }
      @media(max-width:600px) { .lytune-theme-fallback-toggle { right:12px; bottom:12px; } }
      @media (prefers-reduced-motion: reduce) {
        :root[data-theme="light"] *, :root[data-theme="light"] *::before, :root[data-theme="light"] *::after {
          scroll-behavior:auto !important; animation-duration:.01ms !important;
          animation-iteration-count:1 !important; transition-duration:.01ms !important;
        }
      }

      /* LyTune monochrome refresh: clean white surfaces and ink-black contrast. */
      :root {
        --accent-1:#111111; --accent-2:#555555; --accent-3:#888888;
        --gradient-main:linear-gradient(90deg,#111111,#555555,#888888);
        --border-hover:rgba(0,0,0,.28);
      }
      :root:not([data-theme="light"]) {
        --bg-1:#050505; --bg-2:#111111; --bg-3:#080808; --bg-4:#000000;
        --bg-primary:#050505; --bg-secondary:#111111; --bg-card:#151515;
        --text-primary:#ffffff; --text-secondary:#d0d0d0; --text-muted:#929292;
        --border-color:rgba(255,255,255,.12); --line:rgba(255,255,255,.12);
        --panel:#111111; --panel2:#191919; --bg:#050505; --text:#ffffff; --muted:#a0a0a0;
      }
      :root[data-theme="light"] {
        color-scheme:light;
        --bg-1:#ffffff; --bg-2:#f5f5f5; --bg-3:#eeeeee; --bg-4:#ffffff;
        --bg-primary:#ffffff; --bg-secondary:#f5f5f5; --bg-card:#ffffff;
        --text-primary:#111111; --text-secondary:#444444; --text-muted:#707070;
        --border-color:rgba(0,0,0,.12); --line:rgba(0,0,0,.12);
        --panel:#ffffff; --panel2:#f3f3f3; --bg:#ffffff; --text:#111111; --muted:#666666;
        --surface:rgba(0,0,0,.035); --surface-strong:rgba(0,0,0,.07);
        --border-soft:rgba(0,0,0,.10); --border-hover:rgba(0,0,0,.28);
      }
      :root[data-theme="light"] body,
      :root:not([data-theme="light"]) body {
        background:var(--bg-primary) !important;
        background-image:none !important;
        color:var(--text-primary) !important;
        animation:none !important;
      }
      :root[data-theme="light"] body::before,
      :root[data-theme="light"] body::after,
      :root:not([data-theme="light"]) body::before,
      :root:not([data-theme="light"]) body::after { background:none !important; }
      :root[data-theme="light"] .panel,
      :root[data-theme="light"] .card,
      :root[data-theme="light"] .feature-card,
      :root[data-theme="light"] .stat-card,
      :root[data-theme="light"] .dashboard-card,
      :root[data-theme="light"] .form-card,
      :root[data-theme="light"] .creator-card,
      :root[data-theme="light"] .beat-card,
      :root[data-theme="light"] .market-card,
      :root[data-theme="light"] .profile-card,
      :root[data-theme="light"] .content-card,
      :root[data-theme="light"] .drop-zone,
      :root[data-theme="light"] .catalog-row,
      :root[data-theme="light"] .release-row,
      :root[data-theme="light"] .message-panel,
      :root[data-theme="light"] .message-list,
      :root[data-theme="light"] .faq-item,
      :root[data-theme="light"] .audience-card,
      :root[data-theme="light"] .app-shell .studio-card,
      :root[data-theme="light"] .app-shell .sound-card,
      :root[data-theme="light"] .app-shell .feature-tile {
        background:#ffffff !important; color:#111111 !important;
        border-color:rgba(0,0,0,.12) !important;
      }
      :root[data-theme="light"] a:not(.main-btn):not(.ghost-btn):not(.search-btn):not(.submit-btn):not(.ps-btn):not(.future-btn):not(.filter-chip) {
        color:#222222;
      }
      :root[data-theme="light"] .main-btn,
      :root[data-theme="light"] .search-btn,
      :root[data-theme="light"] .submit-btn,
      :root[data-theme="light"] .ps-btn,
      :root[data-theme="light"] .future-btn,
      :root[data-theme="light"] .primary-btn,
      :root[data-theme="light"] .button-primary {
        background:#111111 !important; color:#ffffff !important; border-color:#111111 !important;
      }
      :root[data-theme="light"] .theme-toggle,
      :root[data-theme="light"] .icon-button,
      :root[data-theme="light"] .hamburger-btn {
        color:#111111 !important; border-color:rgba(0,0,0,.2) !important;
      }
      :root:not([data-theme="light"]) .panel,
      :root:not([data-theme="light"]) .card,
      :root:not([data-theme="light"]) .feature-card,
      :root:not([data-theme="light"]) .stat-card,
      :root:not([data-theme="light"]) .dashboard-card,
      :root:not([data-theme="light"]) .form-card,
      :root:not([data-theme="light"]) .creator-card,
      :root:not([data-theme="light"]) .beat-card,
      :root:not([data-theme="light"]) .market-card,
      :root:not([data-theme="light"]) .profile-card,
      :root:not([data-theme="light"]) .content-card,
      :root:not([data-theme="light"]) .drop-zone,
      :root:not([data-theme="light"]) .catalog-row,
      :root:not([data-theme="light"]) .release-row {
        background:#151515 !important; color:#ffffff !important;
        border-color:rgba(255,255,255,.12) !important;
      }
      .lytune-theme-fallback-toggle {
        border-color:rgba(0,0,0,.24) !important;
        background:#111111 !important; color:#ffffff !important;
      }
      .lytune-theme-fallback-toggle:focus-visible { outline-color:#111111 !important; }

      /* Cream + blue light theme. Dark theme tokens stay intact. */
      :root[data-theme="light"] {
        color-scheme:light;
        --bg-1:#fbf7ef; --bg-2:#f4ede0; --bg-3:#fffdf8; --bg-4:#fbf7ef;
        --bg-primary:#fbf7ef; --bg-secondary:#f4ede0; --bg-card:#fffdf8;
        --text-primary:#14110d; --text-secondary:#3f392f; --text-muted:#6b6458;
        --accent-1:#2563eb; --accent-2:#1d4ed8; --accent-3:#2563eb;
        --gradient-main:linear-gradient(90deg,#2563eb,#3b82f6);
        --border-color:#e8dfce; --border-soft:#e8dfce; --border-hover:rgba(37,99,235,.42);
        --surface:rgba(255,253,248,.82); --surface-strong:#fffdf8;
        --bg:#fbf7ef; --panel:#fffdf8; --panel2:#f4ede0;
        --text:#14110d; --muted:#6b6458; --line:#e8dfce;
        --ps-bg:#fbf7ef; --ps-panel:#fffdf8; --ps-text:#14110d;
        --ps-muted:#6b6458; --ps-line:#e8dfce;
      }
      :root[data-theme="light"] body {
        background:#fbf7ef !important; background-image:none !important; color:#14110d !important;
      }
      :root[data-theme="light"] .panel,
      :root[data-theme="light"] .card,
      :root[data-theme="light"] .feature-card,
      :root[data-theme="light"] .stat-card,
      :root[data-theme="light"] .dashboard-card,
      :root[data-theme="light"] .form-card,
      :root[data-theme="light"] .creator-card,
      :root[data-theme="light"] .beat-card,
      :root[data-theme="light"] .market-card,
      :root[data-theme="light"] .profile-card,
      :root[data-theme="light"] .content-card,
      :root[data-theme="light"] .drop-zone,
      :root[data-theme="light"] .catalog-row,
      :root[data-theme="light"] .release-row,
      :root[data-theme="light"] .app-shell .studio-card,
      :root[data-theme="light"] .app-shell .sound-card,
      :root[data-theme="light"] .app-shell .feature-tile {
        background:#fffdf8 !important; color:#14110d !important; border-color:#e8dfce !important;
      }
      :root[data-theme="light"] .hero {
        isolation:isolate;
        background:linear-gradient(120deg,#fbf7ef,#eaf1ff,#fdf0e1,#e6eeff,#fbf7ef);
        background-size:300% 300%; animation:lytuneCreamBlueShift 18s ease-in-out infinite;
      }
      :root[data-theme="light"] .hero::before {
        content:""; position:absolute; width:520px; height:520px; right:-120px; top:40px;
        border-radius:50%; background:radial-gradient(circle,rgba(37,99,235,.22),transparent 65%);
        filter:blur(30px); z-index:0; pointer-events:none;
      }
      :root[data-theme="light"] .hero-content,
      :root[data-theme="light"] .hero-visual { position:relative; z-index:1; }
      :root[data-theme="light"] .hero h1 {
        background:linear-gradient(90deg,#14110d,#2563eb,#3b82f6) !important;
        -webkit-background-clip:text !important; background-clip:text !important;
        -webkit-text-fill-color:transparent !important;
      }
      :root[data-theme="light"] .main-btn,
      :root[data-theme="light"] .search-btn,
      :root[data-theme="light"] .submit-btn,
      :root[data-theme="light"] .ps-btn,
      :root[data-theme="light"] .future-btn,
      :root[data-theme="light"] .primary-btn,
      :root[data-theme="light"] .button-primary {
        background:#2563eb !important; color:#fff !important; border-color:#2563eb !important;
        box-shadow:0 6px 20px rgba(37,99,235,.22);
      }
      :root[data-theme="light"] .main-btn:hover,
      :root[data-theme="light"] .search-btn:hover,
      :root[data-theme="light"] .submit-btn:hover,
      :root[data-theme="light"] .ps-btn:hover,
      :root[data-theme="light"] .future-btn:hover,
      :root[data-theme="light"] .primary-btn:hover,
      :root[data-theme="light"] .button-primary:hover {
        background:#1d4ed8 !important; border-color:#1d4ed8 !important;
      }
      :root[data-theme="light"] .ghost-btn {
        background:rgba(255,253,248,.78); color:#14110d; border-color:#e8dfce;
      }
      @keyframes lytuneCreamBlueShift {
        0%,100% { background-position:0% 50%; }
        50% { background-position:100% 50%; }
      }
      :root:not([data-theme="light"]) .hero {
        background:linear-gradient(120deg,#0a0a0b,#0d1a33,#0a0a0b,#0b1427,#0a0a0b);
        background-size:300% 300%;
      }
      @media (prefers-reduced-motion: reduce) {
        :root[data-theme="light"] .hero { animation:none; }
      }

    `;
    (document.head || root).appendChild(style);
  }

  // Install overrides while still in the head so custom pages do not flash dark
  // before their saved light theme becomes visible.
  installThemeCompatibilityStyles();
  const stored = safeRead();
  applyTheme(stored === "light" || stored === "dark" ? stored : "light");
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }

  function initialize() {
    installThemeCompatibilityStyles();
    if (!document.getElementById("themeToggle") && document.body) {
      const fallback = document.createElement("button");
      fallback.id = "lytuneThemeFallbackToggle";
      fallback.type = "button";
      fallback.className = "lytune-theme-fallback-toggle";
      fallback.setAttribute("aria-label", "Switch color theme");
      fallback.setAttribute("title", "Switch color theme");
      document.body.appendChild(fallback);
    }
    updateToggleIcon(currentTheme());
    document.querySelectorAll("#themeToggle, #lytuneThemeFallbackToggle").forEach((toggle) => {
      if (toggle.dataset.themeBound === "true") return;
      toggle.dataset.themeBound = "true";
      toggle.setAttribute("aria-label", "Switch to " + (currentTheme() === "light" ? "dark" : "light") + " theme");
      toggle.setAttribute("title", "Switch to " + (currentTheme() === "light" ? "dark" : "light") + " theme");
      toggle.addEventListener("click", () => {
        const next = currentTheme() === "light" ? "dark" : "light";
        applyTheme(next);
        safeWrite(next);
        document.querySelectorAll("#themeToggle, #lytuneThemeFallbackToggle").forEach((button) => {
          button.setAttribute("aria-label", "Switch to " + (next === "light" ? "dark" : "light") + " theme");
          button.setAttribute("title", "Switch to " + (next === "light" ? "dark" : "light") + " theme");
        });
      });
    });
  }
})();
