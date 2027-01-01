(function () {
  "use strict";

  var config = window.MEDART_CONFIG || { site: {}, projects: [] };
  var site = config.site || {};
  var projects = Array.isArray(config.projects) ? config.projects : [];

  var state = {
    activeRoute: "overview", // "overview" or canonical project.id (e.g. "DIR")
    activeCategory: "All",
    bibtexOpen: false,
    unknownHash: ""
  };

  var el = {
    heroEyebrow: document.getElementById("hero-eyebrow"),
    heroTitle: document.getElementById("hero-title"),
    heroDualMeanings: document.getElementById("hero-dual-meanings"),
    heroTagline: document.getElementById("hero-tagline"),
    footerTagline: document.getElementById("footer-tagline"),
    heroPrimaryCta: document.getElementById("hero-primary-cta"),
    heroLabCta: document.getElementById("hero-lab-cta"),
    navOverview: document.getElementById("nav-overview"),
    navGithub: document.getElementById("nav-github"),
    navLab: document.getElementById("nav-lab"),
    tablist: document.getElementById("series-tablist"),
    stagePanel: document.getElementById("stage-panel"),
    copyCurrentHash: document.getElementById("copy-current-hash"),
    currentHashLabel: document.getElementById("current-hash-label"),
    unknownBanner: document.getElementById("unknown-hash-banner"),
    unknownCode: document.getElementById("unknown-hash-code"),
    dismissUnknown: document.getElementById("dismiss-unknown-hash"),
    footerExplore: document.getElementById("footer-explore-links"),
    footerContact: document.getElementById("footer-contact-links"),
    footerCopyright: document.getElementById("footer-copyright"),
    themeToggle: document.getElementById("theme-toggle"),
    backToTop: document.getElementById("back-to-top"),
    toast: document.getElementById("toast")
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function findProjectByTag(rawTag) {
    var needle = String(rawTag || "").trim().toLowerCase();
    if (!needle) return null;
    for (var i = 0; i < projects.length; i++) {
      var p = projects[i];
      if (p.id && p.id.toLowerCase() === needle) return p;
      if (p.code && p.code.toLowerCase() === needle) return p;
    }
    return null;
  }

  function resolveHashToState() {
    var raw = (window.location.hash || "").replace(/^#/, "").trim();
    if (!raw || raw.toLowerCase() === "overview" || raw.toLowerCase() === "projects-stage") {
      state.activeRoute = "overview";
      state.unknownHash = "";
      state.bibtexOpen = false;
      return;
    }
    var match = findProjectByTag(raw);
    if (match) {
      state.activeRoute = match.id;
      state.unknownHash = "";
      state.bibtexOpen = false;
      return;
    }
    state.activeRoute = "overview";
    state.unknownHash = "#" + raw;
    state.bibtexOpen = false;
  }

  function buildShareUrl(routeId) {
    var hash = routeId && routeId !== "overview" ? "#" + routeId : "#overview";
    if (window.location.protocol === "file:" || !window.location.host) {
      var base = (site.canonicalBaseUrl || "https://medapt.cn/MedART").replace(/\/+$/, "");
      return base + "/" + (routeId && routeId !== "overview" ? "#" + routeId : "");
    }
    var cleanPath = (window.location.pathname || "/").replace(/index\.html$/, "").replace(/\/?$/, "/");
    return window.location.origin + cleanPath + (routeId && routeId !== "overview" ? hash : "");
  }

  function navigateTo(routeId, scrollIntoStage) {
    var targetHash = routeId && routeId !== "overview" ? "#" + routeId : "#overview";
    if (window.location.hash !== targetHash) {
      if (window.history && window.history.pushState) {
        window.history.pushState(null, "", targetHash);
      } else {
        window.location.hash = targetHash;
      }
    }
    state.activeRoute = routeId || "overview";
    state.unknownHash = "";
    state.bibtexOpen = false;
    renderAll();

    if (scrollIntoStage) {
      var stage = document.getElementById("projects-stage");
      if (stage) {
        var rect = stage.getBoundingClientRect();
        if (rect.top < 72 || rect.top > window.innerHeight * 0.75) {
          stage.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }
  }

  var toastTimer = null;
  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toast.classList.remove("show");
    }, 2200);
  }

  function copyText(text, okMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(okMessage || "Copied to clipboard"); },
        function () { fallbackCopy(text, okMessage); }
      );
    } else {
      fallbackCopy(text, okMessage);
    }
  }

  function fallbackCopy(text, okMessage) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast(okMessage || "Copied to clipboard");
    } catch (err) {
      showToast("Copy failed — please copy manually");
    }
    document.body.removeChild(area);
  }

  /* ========================================================================
     Bespoke Vector Schematics (Iris-Blue + Coral, zero external assets needed)
     ======================================================================== */
  function renderSchematicSvg(type, label) {
    var safeLabel = escapeHtml(label || "MedART");
    if (type === "dir") {
      return (
        '<svg viewBox="0 0 400 250" role="img" aria-label="' + safeLabel + ' schematic" xmlns="http://www.w3.org/2000/svg">' +
        '<rect width="400" height="250" fill="var(--medapt-surface-soft)"/>' +
        '<g stroke="var(--medapt-line)" stroke-width="1">' +
        '<path d="M40 45 H175 M40 85 H175 M40 125 H175 M40 165 H175 M40 205 H175"/>' +
        '<path d="M55 30 V220 M95 30 V220 M135 30 V220 M165 30 V220"/>' +
        '</g>' +
        '<ellipse cx="105" cy="125" rx="44" ry="58" fill="var(--medapt-primary-soft)" stroke="var(--medapt-iris)" stroke-width="2"/>' +
        '<circle cx="105" cy="118" r="16" fill="var(--medapt-coral-soft)" stroke="var(--medapt-coral)" stroke-width="1.8"/>' +
        '<path d="M188 125 H216" stroke="var(--medapt-primary)" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<polygon points="216,120 225,125 216,130" fill="var(--medapt-coral)"/>' +
        '<g stroke="var(--medapt-line-strong)" stroke-width="1" fill="none">' +
        '<path d="M235 45 Q305 32 365 52 M235 85 Q305 70 365 92 M235 125 Q305 118 365 130 M235 165 Q305 178 365 166 M235 205 Q305 216 365 202"/>' +
        '<path d="M250 30 Q260 125 246 220 M290 30 Q306 125 288 220 M330 30 Q342 125 326 220 M358 30 Q368 125 355 220"/>' +
        '</g>' +
        '<path d="M298 68 C332 68 352 96 346 132 C341 164 322 184 294 182 C266 180 255 152 258 120 C261 88 274 68 298 68 Z" fill="var(--medapt-primary-soft)" stroke="var(--medapt-iris)" stroke-width="2.2"/>' +
        '<circle cx="305" cy="122" r="15" fill="var(--medapt-coral-soft)" stroke="var(--medapt-coral)" stroke-width="2"/>' +
        '<text x="20" y="22" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="var(--medapt-primary)">DEFORMABLE FIELD φ(x)</text>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 400 250" role="img" aria-label="' + safeLabel + ' schematic" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="400" height="250" fill="var(--medapt-surface-soft)"/>' +
      '<rect x="44" y="48" width="312" height="154" rx="10" fill="var(--medapt-surface)" stroke="var(--medapt-line-strong)" stroke-width="1.5"/>' +
      '<ellipse cx="200" cy="126" rx="70" ry="48" fill="var(--medapt-primary-soft)" stroke="var(--medapt-iris)" stroke-width="2"/>' +
      '<circle cx="210" cy="122" r="14" fill="var(--medapt-coral-soft)" stroke="var(--medapt-coral)" stroke-width="2"/>' +
      '<text x="20" y="22" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="var(--medapt-primary)">MEDART ADAPTIVE PIPELINE</text>' +
      '</svg>'
    );
  }

  function renderVisualMarkup(project) {
    if (project.teaser) {
      var fallback = escapeHtml(renderSchematicSvg(project.visualType, project.code));
      return (
        '<img src="' +
        escapeHtml(project.teaser) +
        '" alt="' +
        escapeHtml(project.code) +
        ' teaser" loading="lazy" onerror="this.outerHTML=\'' +
        fallback.replace(/'/g, "\\'") +
        '\'">'
      );
    }
    return renderSchematicSvg(project.visualType, project.code);
  }

  function renderStatusBadge(project) {
    if (project.status === "near-completion") {
      return '<span class="medart-status-featured">' + escapeHtml(project.statusLabel || "Near Completion") + "</span>";
    }
    if (project.status === "in-development") {
      return '<span class="medart-status-normal">' + escapeHtml(project.statusLabel || "In Development") + "</span>";
    }
    if (project.featured) {
      return '<span class="medart-status-featured">Featured</span>';
    }
    if (project.status === "coming-soon") {
      return '<span class="medart-status-soon">Coming Soon</span>';
    }
    if (project.status === "preprint") {
      return '<span class="medart-status-normal">Preprint</span>';
    }
    return '<span class="medart-status-normal">' + escapeHtml(project.venue || "Published") + "</span>";
  }

  function linkIcon(kind) {
    if (kind === "project") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
    }
    if (kind === "code") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
    }
    if (kind === "paper") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';
    }
    if (kind === "copy") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
  }

  /* ========================================================================
     Renderers
     ======================================================================== */
  function renderHeroAndChrome() {
    if (site.eyebrow && el.heroEyebrow) el.heroEyebrow.textContent = site.eyebrow;
    if (site.brand && el.heroTitle) {
      el.heroTitle.innerHTML =
        '<span class="hero-accent">' + escapeHtml(site.brand) + "</span> Research Series";
    }
    if (el.heroDualMeanings && Array.isArray(site.dualMeanings) && site.dualMeanings.length) {
      var dmHtml = "";
      for (var d = 0; d < site.dualMeanings.length; d++) {
        var dm = site.dualMeanings[d];
        var toneClass = dm.accent === "coral" ? " is-coral" : " is-iris";
        dmHtml +=
          '<span class="dual-meaning-pill' +
          toneClass +
          '"><span class="dual-meaning-key">' +
          escapeHtml(dm.label) +
          '</span><span class="dual-meaning-val">' +
          escapeHtml(dm.text) +
          "</span></span>";
      }
      el.heroDualMeanings.innerHTML = dmHtml;
    }
    if (site.tagline && el.heroTagline) el.heroTagline.textContent = site.tagline;
    if (el.footerTagline) {
      el.footerTagline.textContent =
        "MedART — Medical Adaptive Reconstruction & Tracking / Medical Adaptive RadioTherapy, by " +
        (site.labName || "MedAPT Group") +
        " @ SJTU.";
    }
    if (site.labUrl) {
      if (el.heroLabCta) el.heroLabCta.href = site.labUrl;
      if (el.navLab) el.navLab.href = site.labUrl;
    }
    if (site.githubOrgUrl && el.navGithub) el.navGithub.href = site.githubOrgUrl;

    if (projects.length && el.heroPrimaryCta) {
      var featured = projects[0];
      el.heroPrimaryCta.href = "#" + featured.id;
      el.heroPrimaryCta.setAttribute("data-route", featured.id);
      el.heroPrimaryCta.textContent = "Explore " + featured.code;
    }

    if (el.footerExplore) {
      var exploreHtml = '<li><a href="#overview" data-route="overview">All Subprojects</a></li>';
      for (var i = 0; i < projects.length; i++) {
        var p = projects[i];
        exploreHtml +=
          '<li><a href="#' +
          escapeHtml(p.id) +
          '" data-route="' +
          escapeHtml(p.id) +
          '">' +
          escapeHtml(p.code) +
          " (#" +
          escapeHtml(p.id) +
          ")</a></li>";
      }
      el.footerExplore.innerHTML = exploreHtml;
    }

    if (el.footerContact) {
      var email = site.contactEmail || "xia.li@sjtu.edu.cn";
      el.footerContact.innerHTML =
        '<li><a href="mailto:' + escapeHtml(email) + '">' + escapeHtml(email) + "</a></li>" +
        '<li><a href="' + escapeHtml(site.labUrl || "https://medapt.cn/") + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(site.labName || "MedAPT Group") + " &#8599;</a></li>" +
        '<li><a href="' + escapeHtml(site.githubOrgUrl || "https://github.com/MedAPT-group") + '" target="_blank" rel="noopener noreferrer">GitHub Organization &#8599;</a></li>' +
        "<li>" + escapeHtml(site.affiliation || "Shanghai Jiao Tong University") + "</li>";
    }

    if (el.footerCopyright) {
      el.footerCopyright.textContent =
        "© " + (site.copyrightYear || "2026") + " " + (site.labName || "MedAPT Group") + " · Shanghai Jiao Tong University";
    }
  }

  function renderTabs() {
    if (!el.tablist) return;
    var html =
      '<button class="series-tab" role="tab" type="button" data-route="overview" aria-selected="' +
      (state.activeRoute === "overview" ? "true" : "false") +
      '"><span>Overview</span><span class="tab-tag-code">' +
      projects.length +
      "</span></button>";

    for (var i = 0; i < projects.length; i++) {
      var p = projects[i];
      var selected = state.activeRoute === p.id ? "true" : "false";
      var dotClass = p.status === "near-completion" ? "tab-status-dot is-near" : "tab-status-dot";
      html +=
        '<button class="series-tab" role="tab" type="button" data-route="' +
        escapeHtml(p.id) +
        '" aria-selected="' +
        selected +
        '" title="' +
        escapeHtml(p.code) +
        '"><span class="' +
        dotClass +
        '" aria-hidden="true"></span><span>' +
        escapeHtml(p.shortLabel || p.id) +
        '</span><span class="tab-tag-code">#' +
        escapeHtml(p.id) +
        "</span></button>";
    }
    el.tablist.innerHTML = html;

    if (el.currentHashLabel) {
      el.currentHashLabel.textContent =
        state.activeRoute === "overview" ? "#overview" : "#" + state.activeRoute;
    }

    if (el.navOverview) {
      el.navOverview.classList.toggle("active", state.activeRoute === "overview");
    }

    if (el.unknownBanner && el.unknownCode) {
      if (state.unknownHash) {
        el.unknownCode.textContent = state.unknownHash;
        el.unknownBanner.hidden = false;
      } else {
        el.unknownBanner.hidden = true;
      }
    }
  }

  function renderSpotlight(project) {
    var links = project.links || {};
    var fallbackStatusText =
      project.status === "near-completion"
        ? "Project Page & Code Releasing Soon"
        : "In Active Development";
    var primaryCta = links.projectPage
      ? '<a class="medart-btn-primary" href="' +
        escapeHtml(links.projectPage) +
        '" target="_blank" rel="noopener noreferrer">Full Project Page &#8599;</a>'
      : '<span class="medart-btn-secondary" style="opacity:0.8;cursor:default;">' +
        fallbackStatusText +
        "</span>";

    var codeBtn = links.code
      ? '<a class="medart-btn-secondary" href="' +
        escapeHtml(links.code) +
        '" target="_blank" rel="noopener noreferrer">Public Code &#8599;</a>'
      : "";

    var pills = "";
    if (links.paper) {
      pills +=
        '<a class="medart-pill" href="' +
        escapeHtml(links.paper) +
        '" target="_blank" rel="noopener noreferrer">' +
        linkIcon("paper") +
        "<span>Paper</span></a>";
    }
    if (links.dataset) {
      pills +=
        '<a class="medart-pill" href="' +
        escapeHtml(links.dataset) +
        '" target="_blank" rel="noopener noreferrer">' +
        linkIcon("project") +
        "<span>Dataset</span></a>";
    }
    if (project.bibtex) {
      pills +=
        '<button class="medart-pill" type="button" id="toggle-bibtex">' +
        linkIcon("bibtex") +
        "<span>BibTeX</span></button>";
    }
    pills +=
      '<button class="medart-pill" type="button" id="copy-spotlight-link">' +
      linkIcon("copy") +
      "<span>Copy #" +
      escapeHtml(project.id) +
      " Link</span></button>";

    var highlightsHtml = "";
    if (Array.isArray(project.highlights) && project.highlights.length) {
      highlightsHtml = '<ul class="spotlight-highlights">';
      for (var i = 0; i < project.highlights.length; i++) {
        highlightsHtml += "<li>" + escapeHtml(project.highlights[i]) + "</li>";
      }
      highlightsHtml += "</ul>";
    }

    var tagsHtml = "";
    if (Array.isArray(project.tags) && project.tags.length) {
      tagsHtml = '<div class="spotlight-tags">';
      for (var t = 0; t < project.tags.length; t++) {
        tagsHtml += '<span class="medart-tag-chip">' + escapeHtml(project.tags[t]) + "</span>";
      }
      tagsHtml += "</div>";
    }

    var bibtexDrawer = "";
    if (project.bibtex) {
      bibtexDrawer =
        '<div class="bibtex-drawer" id="bibtex-drawer" ' +
        (state.bibtexOpen ? "" : "hidden") +
        ">" +
        '<div class="bibtex-drawer-head">' +
        "<span>BibTeX Citation</span>" +
        '<button class="medart-pill" type="button" id="copy-bibtex-btn">Copy BibTeX</button>' +
        "</div>" +
        '<pre class="bibtex-pre">' +
        escapeHtml(project.bibtex) +
        "</pre>" +
        "</div>";
    }

    // Sibling cross-promotion cards (every other project in MedART)
    var siblings = projects.filter(function (p) {
      return p.id !== project.id;
    });
    var siblingsHtml = "";
    if (siblings.length) {
      siblingsHtml +=
        '<div class="series-section-head">' +
        "<h2>More in the MedART Series</h2>" +
        '<a class="series-section-link" href="#overview" data-route="overview">View all (' +
        projects.length +
        ") &rarr;</a>" +
        "</div>" +
        '<div class="siblings-grid">';

      for (var s = 0; s < siblings.length; s++) {
        var sib = siblings[s];
        siblingsHtml +=
          '<button class="sibling-card" type="button" data-route="' +
          escapeHtml(sib.id) +
          '">' +
          '<div>' +
          '<div class="sibling-card-top">' +
          '<span class="code-badge">' +
          escapeHtml(sib.code) +
          "</span>" +
          '<span class="sibling-arrow">&rarr;</span>' +
          "</div>" +
          '<h3 style="margin-top:0.55rem;">' +
          escapeHtml(sib.title) +
          "</h3>" +
          '<p style="margin-top:0.35rem;">' +
          escapeHtml(sib.summary) +
          "</p>" +
          "</div>" +
          '<div class="sibling-card-meta">' +
          "<span>" +
          escapeHtml(sib.category) +
          "</span>" +
          "<span>#" +
          escapeHtml(sib.id) +
          "</span>" +
          "</div>" +
          "</button>";
      }
      siblingsHtml += "</div>";
    } else {
      siblingsHtml =
        '<div class="series-section-head">' +
        "<h2>More in the MedART Series</h2>" +
        '<a class="series-section-link" href="' +
        escapeHtml(site.labUrl || "https://medapt.cn/") +
        '" target="_blank" rel="noopener noreferrer">MedAPT Group &#8599;</a>' +
        "</div>" +
        '<div class="series-upcoming-card">' +
        "<p>Additional subprojects in the MedART series are currently in preparation and will be added here upon public release.</p>" +
        '<div class="series-upcoming-links">' +
        '<a class="medart-pill" href="' +
        escapeHtml(site.labUrl || "https://medapt.cn/") +
        '" target="_blank" rel="noopener noreferrer">' +
        linkIcon("project") +
        "<span>MedAPT Group</span></a>" +
        '<a class="medart-pill" href="' +
        escapeHtml(site.githubOrgUrl || "https://github.com/MedAPT-group") +
        '" target="_blank" rel="noopener noreferrer">' +
        linkIcon("code") +
        "<span>GitHub Organization</span></a>" +
        "</div>" +
        "</div>";
    }

    return (
      '<article class="spotlight-card">' +
      '<div class="spotlight-meta-row">' +
      '<div class="spotlight-badges">' +
      '<span class="code-badge">' +
      escapeHtml(project.code) +
      "</span>" +
      renderStatusBadge(project) +
      '<span class="medart-tag-chip">' +
      escapeHtml(project.category) +
      " · " +
      escapeHtml(project.year) +
      "</span>" +
      "</div>" +
      '<button class="medart-pill" type="button" data-route="overview">All Projects</button>' +
      "</div>" +
      '<div class="spotlight-layout">' +
      '<div class="spotlight-visual">' +
      renderVisualMarkup(project) +
      "</div>" +
      "<div>" +
      '<h2 class="spotlight-title">' +
      escapeHtml(project.title) +
      "</h2>" +
      '<p class="spotlight-authors">' +
      escapeHtml(project.authors) +
      "</p>" +
      '<p class="spotlight-summary">' +
      escapeHtml(project.summary) +
      "</p>" +
      highlightsHtml +
      tagsHtml +
      '<div class="spotlight-cta-row">' +
      primaryCta +
      codeBtn +
      "</div>" +
      '<div class="spotlight-pills-row">' +
      pills +
      "</div>" +
      bibtexDrawer +
      "</div>" +
      "</div>" +
      "</article>" +
      siblingsHtml
    );
  }

  function renderOverview() {
    var categories = ["All"];
    for (var i = 0; i < projects.length; i++) {
      var c = projects[i].category;
      if (c && categories.indexOf(c) === -1) categories.push(c);
    }

    var filtered = projects.filter(function (p) {
      return state.activeCategory === "All" || p.category === state.activeCategory;
    });

    var filterHtml = '<div class="overview-toolbar"><div class="filter-pills" role="group" aria-label="Filter by task">';
    for (var f = 0; f < categories.length; f++) {
      var cat = categories[f];
      filterHtml +=
        '<button class="filter-pill' +
        (state.activeCategory === cat ? " active" : "") +
        '" type="button" data-category="' +
        escapeHtml(cat) +
        '">' +
        escapeHtml(cat) +
        "</button>";
    }
    filterHtml +=
      '</div><span class="overview-count">' +
      filtered.length +
      " subproject" +
      (filtered.length === 1 ? " · more coming soon" : "s") +
      "</span></div>";

    var listHtml = '<div class="overview-list">';
    for (var j = 0; j < filtered.length; j++) {
      var p = filtered[j];
      var links = p.links || {};
      var actionPills =
        '<button class="medart-pill" type="button" data-route="' +
        escapeHtml(p.id) +
        '"><span>Open #' +
        escapeHtml(p.id) +
        " Tab</span></button>";
      if (links.projectPage) {
        actionPills +=
          '<a class="medart-pill" href="' +
          escapeHtml(links.projectPage) +
          '" target="_blank" rel="noopener noreferrer">' +
          linkIcon("project") +
          "<span>Project</span></a>";
      }
      if (links.code) {
        actionPills +=
          '<a class="medart-pill" href="' +
          escapeHtml(links.code) +
          '" target="_blank" rel="noopener noreferrer">' +
          linkIcon("code") +
          "<span>Code</span></a>";
      }
      if (links.paper) {
        actionPills +=
          '<a class="medart-pill" href="' +
          escapeHtml(links.paper) +
          '" target="_blank" rel="noopener noreferrer">' +
          linkIcon("paper") +
          "<span>Paper</span></a>";
      }

      listHtml +=
        '<article class="project-list-card">' +
        '<a class="project-thumb" href="#' +
        escapeHtml(p.id) +
        '" data-route="' +
        escapeHtml(p.id) +
        '" aria-label="Open ' +
        escapeHtml(p.code) +
        ' tab">' +
        renderVisualMarkup(p) +
        "</a>" +
        '<div class="project-card-body">' +
        "<div>" +
        '<div class="project-card-header">' +
        '<span class="code-badge">' +
        escapeHtml(p.code) +
        "</span>" +
        renderStatusBadge(p) +
        '<span class="medart-tag-chip">' +
        escapeHtml(p.category) +
        " · " +
        escapeHtml(p.year) +
        "</span>" +
        "</div>" +
        '<h2 class="project-card-title" style="margin-top:0.45rem;" data-route="' +
        escapeHtml(p.id) +
        '">' +
        escapeHtml(p.title) +
        "</h2>" +
        '<p class="project-card-authors" style="margin-top:0.25rem;">' +
        escapeHtml(p.authors) +
        "</p>" +
        '<p class="project-card-desc" style="margin-top:0.42rem;">' +
        escapeHtml(p.summary) +
        "</p>" +
        "</div>" +
        '<div class="project-card-actions">' +
        actionPills +
        "</div>" +
        "</div>" +
        "</article>";
    }
    listHtml += "</div>";

    return filterHtml + listHtml;
  }

  function renderStage() {
    if (!el.stagePanel) return;
    if (state.activeRoute !== "overview") {
      var proj = findProjectByTag(state.activeRoute);
      if (proj) {
        el.stagePanel.innerHTML = renderSpotlight(proj);
        document.title = proj.code + " — " + (site.brand || "MedART") + " | " + (site.labName || "MedAPT Group");
        return;
      }
    }
    el.stagePanel.innerHTML = renderOverview();
    document.title = (site.brand || "MedART") + " — Medical Adaptive Reconstruction & Tracking / RadioTherapy";
  }

  function renderAll() {
    renderTabs();
    renderStage();
  }

  /* ========================================================================
     Event Wiring
     ======================================================================== */
  document.addEventListener("click", function (event) {
    var routeEl = event.target.closest("[data-route]");
    if (routeEl) {
      event.preventDefault();
      var target = routeEl.getAttribute("data-route");
      navigateTo(target, true);
      return;
    }

    var catEl = event.target.closest("[data-category]");
    if (catEl) {
      state.activeCategory = catEl.getAttribute("data-category") || "All";
      renderStage();
      return;
    }

    if (event.target.closest("#toggle-bibtex")) {
      state.bibtexOpen = !state.bibtexOpen;
      var drawer = document.getElementById("bibtex-drawer");
      if (drawer) drawer.hidden = !state.bibtexOpen;
      return;
    }

    if (event.target.closest("#copy-bibtex-btn")) {
      var currentProj = findProjectByTag(state.activeRoute);
      if (currentProj && currentProj.bibtex) {
        copyText(currentProj.bibtex, "Copied BibTeX for " + currentProj.code);
      }
      return;
    }

    if (event.target.closest("#copy-spotlight-link") || event.target.closest("#copy-current-hash")) {
      var shareUrl = buildShareUrl(state.activeRoute);
      copyText(shareUrl, "Copied " + shareUrl);
    }
  });

  if (el.tablist) {
    el.tablist.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      var tabs = Array.prototype.slice.call(el.tablist.querySelectorAll('[role="tab"]'));
      var idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      event.preventDefault();
      var nextIdx = event.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
      var nextTab = tabs[nextIdx];
      nextTab.focus();
      navigateTo(nextTab.getAttribute("data-route"), false);
    });
  }

  if (el.dismissUnknown) {
    el.dismissUnknown.addEventListener("click", function () {
      state.unknownHash = "";
      if (el.unknownBanner) el.unknownBanner.hidden = true;
    });
  }

  if (el.themeToggle) {
    el.themeToggle.addEventListener("click", function () {
      var isDark = document.documentElement.classList.toggle("dark");
      var mode = isDark ? "dark" : "light";
      document.documentElement.style.colorScheme = mode;
      try {
        localStorage.setItem("wc-color-theme", mode);
      } catch (e) {}
    });
  }

  if (el.backToTop) {
    window.addEventListener(
      "scroll",
      function () {
        el.backToTop.classList.toggle("visible", window.scrollY > 360);
      },
      { passive: true }
    );
    el.backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener("hashchange", function () {
    resolveHashToState();
    renderAll();
  });

  renderHeroAndChrome();
  resolveHashToState();
  renderAll();
})();
