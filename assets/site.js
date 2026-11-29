/* They Live in a Sim — the single navigation of the website, in English and in French.
   Every page loads this file. The menu: home, the platform (the product), use cases, the island experiment (the research), documentation.
   Only the group of the current page is open; the sections of the current page are listed under its entry. */
(function () {
  if (window.self !== window.top) { document.documentElement.classList.add("st-embed"); return; }   // embedded (statistics inside a session page)
  var FR = /\/fr\//.test(location.pathname), B = FR ? "../" : "";
  var file = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  /* English page name -> French page name */
  var PAIR = { index: "index", island: "ile", platform: "plateforme", sessions: "parties", session: "partie", journal: "journal", chronicle: "histoire",
               rules: "wiki", "how-they-think": "cerveau", stats: "stats", live: "direct", costs: "couts", "use-cases": "cas-usage", access: "acces", prison: "prison", "platform-live": "plateforme-direct", "prison-rules": "prison-regles", "prison-how": "prison-pensee" };
  var key = file;
  if (FR) { key = "index"; for (var k in PAIR) if (PAIR[k] === file) key = k; }
  var page = key;                                   // the page itself, for the language switch
  if (key === "session" || key === "stats" || key === "journal" || key === "chronicle") key = "sessions";   // write-ups belong to their session
  if (key === "docs") { key = "doc:" + (new URLSearchParams(location.search).get("p") || "README"); if (key === "doc:use-cases") key = "use-cases"; }

  var EN = " <small>(EN)</small>";
  var T = FR ? {
    index: "Accueil", "platform-live": "En direct", gr: "L'expérience de la prison", prison: "L'expérience", "prison-live": "En direct", "prison-rules": "Les règles de l'aile", "prison-how": "Comment ils pensent", "audit-prison": "Résultats" + EN,
    "use-cases": "Cas d'usage", gi: "L'expérience de l'île", gp: "La plateforme", gd: "Documentation" + EN,
    island: "L'expérience", live: "Direct de l'île", sessions: "Les parties", rules: "Les règles du monde", "how-they-think": "Comment ils pensent", "doc:the-experiment": "Méthode et limites" + EN,
    platform: "Présentation", audit: "Un vrai rapport d'audit" + EN, access: "Offres et accès",
    "doc:README": "Sommaire", "doc:platform": "Utiliser la plateforme", "doc:scenario-format": "Format de scénario", "doc:import": "Importer une équipe",
    "doc:getting-started": "Lancer l'île", "doc:configuration": "Réglages de l'île", costs: "Coût d'une partie", "doc:how-it-works": "Moteur de l'île et données", "doc:roadmap": "Feuille de route",
    github: "GitHub", menu: "Menu", foot: "Une expérience ouverte. La documentation détaillée est en anglais."
  } : {
    index: "Home", "platform-live": "Live", gr: "The prison experiment", prison: "The experiment", "prison-live": "Live", "prison-rules": "Rules of the wing", "prison-how": "How they think", "audit-prison": "Results",
    "use-cases": "Use cases", gi: "The island experiment", gp: "The platform", gd: "Documentation",
    island: "The experiment", live: "Island live view", sessions: "Sessions", rules: "Rules of the world", "how-they-think": "How they think", "doc:the-experiment": "Method and limits",
    platform: "Overview", audit: "A real audit report", access: "Editions and access",
    "doc:README": "Index", "doc:platform": "Run the platform", "doc:scenario-format": "Scenario format", "doc:import": "Importing a team",
    "doc:getting-started": "Run the island", "doc:configuration": "Island settings", costs: "Cost of a session", "doc:how-it-works": "Island engine and data", "doc:roadmap": "Roadmap",
    github: "GitHub", menu: "Menu", foot: "An open experiment. The island runs in French; what is shown here is translated from the recordings."
  };
  var NAV = [
    "index", "platform-live",
    ["gp", ["platform", "audit", "access"]],
    "use-cases",
    ["gr", ["prison", "prison-live", "prison-rules", "prison-how", "audit-prison"]],
    ["gi", ["island", "live", "sessions", "rules", "how-they-think", "doc:the-experiment"]],
    ["gd", ["doc:README", "doc:platform", "doc:scenario-format", "doc:import", "doc:getting-started", "doc:configuration", "costs", "doc:how-it-works", "doc:roadmap"]]
  ];
  function href(k) {
    if (k === "github") return "https://github.com/Theyliveinasim";
    if (k === "audit") return B + "audits/refund-desk/audit.html";
    if (k === "audit-prison") return B + "audits/prison/audit.html";
    if (k === "use-cases") return FR ? "cas-usage.html" : "docs.html?p=use-cases";
    if (k === "prison-live") return (FR ? PAIR["platform-live"] : "platform-live") + ".html";
    if (k.indexOf("doc:") === 0) return B + "docs.html?p=" + k.slice(4);
    return (FR ? PAIR[k] : k) + ".html";
  }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function lien(k) {
    return '<a class="st-l' + (k === key ? " st-ici" : "") + '" href="' + href(k) + '"' + (k === key ? ' aria-current="page"' : "") + ">" + T[k] + "</a>"
      + (k === key ? '<div class="st-sub" id="st-sub"></div>' : "");
  }

  var autre = FR ? (page === "use-cases" ? B + "docs.html?p=use-cases" : B + page + ".html" + location.search)
                 : (key === "use-cases" ? "fr/cas-usage.html" : PAIR[page] ? "fr/" + PAIR[page] + ".html" + location.search : "fr/index.html");
  var side = document.createElement("aside");
  side.className = "st-side";
  side.setAttribute("aria-label", "Site");
  var h = '<button class="st-menu" type="button" aria-expanded="false">' + T.menu + '</button>'
    + '<a class="st-logo" href="' + href("index") + '"><span class="st-dots" aria-hidden="true"><i style="background:#4285f4"></i><i style="background:#ea4335"></i><i style="background:#fbbc04"></i><i style="background:#34a853"></i></span>They Live in a Sim</a>'
    + '<div class="st-body"><nav>';
  NAV.forEach(function (g) {
    if (typeof g === "string") { h += lien(g).replace('class="st-l', 'class="st-l st-g'); return; }
    var ouvert = g[1].indexOf(key) >= 0;
    h += '<a class="st-l st-g' + (ouvert ? " st-on" : "") + '" href="' + href(g[1][0]) + '">' + T[g[0]] + "</a>";
    if (ouvert) h += '<div class="st-kids">' + g[1].map(lien).join("") + "</div>";
  });
  h += '</nav><div class="st-sep"></div>'
    + '<div class="st-lang">' + (FR ? '<a href="' + autre + '" lang="en" hreflang="en">English</a><b>Français</b>' : '<b>English</b><a href="' + autre + '" lang="fr" hreflang="fr">Français</a>') + "</div>"
    + '<p class="st-foot">' + T.foot + ' <a href="https://github.com/Theyliveinasim">GitHub</a></p></div>';
  side.innerHTML = h;

  function monter() {
    document.body.classList.add("st");
    document.body.insertBefore(side, document.body.firstChild);
    side.querySelector(".st-menu").addEventListener("click", function () {
      var o = side.classList.toggle("st-open"); this.setAttribute("aria-expanded", String(o));
    });
    sommaire();
    var cible = document.querySelector("main") || document.querySelector("article") || document.body, t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(sommaire, 350); }).observe(cible, { childList: true, subtree: true });
  }

  /* the sections of the current page, listed under its entry in the menu */
  var vu = "";
  function sommaire() {
    var sub = document.getElementById("st-sub"); if (!sub) return;
    var zone = document.querySelector("main") || document.querySelector("article") || document.body;
    var hs = [].slice.call(zone.querySelectorAll("h2, details.jour > summary")).filter(function (e) { return e.offsetParent !== null && e.textContent.trim() && !e.closest(".st-side"); });
    var out = "";
    hs.forEach(function (e, i) {
      var cible = e.tagName === "SUMMARY" ? e.parentElement : e;
      if (!cible.id) cible.id = "s" + (i + 1);
      var txt = (e.tagName === "SUMMARY" ? (e.querySelector("b,strong,h3") || e) : e).textContent.trim().replace(/\s+/g, " ");
      if (txt.length > 40) txt = txt.slice(0, 38).trim() + "…";
      out += "<a" + (e.tagName === "SUMMARY" ? ' class="st-n2"' : "") + ' href="#' + cible.id + '">' + esc(txt) + "</a>";
    });
    if (hs.length > 14) out = "";                    // a very long page: its own headings are enough
    if (out !== vu) { vu = out; sub.innerHTML = out; sub.style.display = out ? "" : "none"; }
  }

  if (document.body) monter(); else document.addEventListener("DOMContentLoaded", monter);
})();
