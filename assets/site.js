/* They Live in a Sim — the single navigation of the website, in English and in French.
   Every page loads this file. The menu has four groups: the island, the platform, the experiments, about.
   Only the group of the current page is open; the sections of the current page are listed under its entry. */
(function () {
  if (window.self !== window.top) { document.documentElement.classList.add("st-embed"); return; }   // embedded (statistics inside a session page)
  var FR = /\/fr\//.test(location.pathname), B = FR ? "../" : "";
  var file = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  /* English page name -> French page name (null: the page exists in English only) */
  var PAIR = { index: "index", island: "ile", platform: "plateforme", experiments: "experiences", sessions: "parties", session: "partie", journal: "journal", chronicle: "histoire",
               rules: "wiki", "how-they-think": "cerveau", stats: "stats", live: "direct", costs: "couts", docs: null };
  var key = file;
  if (FR) { key = "index"; for (var k in PAIR) if (PAIR[k] === file) key = k; }
  var page = key;                                   // the page itself, for the language switch
  if (key === "session" || key === "stats") key = "sessions";
  if (key === "docs") key = "doc:" + (new URLSearchParams(location.search).get("p") || "README");

  var EN = " <small>(EN)</small>";
  var T = FR ? {
    index: "Accueil", gi: "L'île", gp: "La plateforme", ge: "Les expériences", ga: "À propos",
    island: "Présentation", live: "En direct", rules: "Les règles du monde", "how-they-think": "Comment ils pensent", costs: "Coût d'une partie",
    "doc:getting-started": "Lancer une partie" + EN, "doc:how-it-works": "Fonctionnement détaillé" + EN, "doc:configuration": "Réglages" + EN, "doc:use-cases": "Cas d'usage de l'île" + EN,
    platform: "Présentation", "doc:platform-use-cases": "Cas d'usage" + EN, "doc:platform": "Guide" + EN, "doc:scenario-format": "Format de scénario" + EN, "doc:import": "Importer une équipe" + EN,
    experiments: "Tous les résultats", audit: "Audit : le guichet des remboursements" + EN, sessions: "Les parties de l'île", journal: "Journal de bord", chronicle: "Chronique d'une partie", "doc:the-experiment": "Méthode et limites" + EN,
    "doc:who-is-it-for": "À qui cela sert" + EN, "doc:roadmap": "Feuille de route" + EN, "doc:README": "Toute la documentation" + EN, github: "GitHub",
    menu: "Menu", foot: "Une expérience ouverte. La documentation détaillée est en anglais."
  } : {
    index: "Home", gi: "The island", gp: "The platform", ge: "Experiments", ga: "About",
    island: "Overview", live: "Live", rules: "Rules of the world", "how-they-think": "How they think", costs: "Cost of a session",
    "doc:getting-started": "Run it yourself", "doc:how-it-works": "How it works, in detail", "doc:configuration": "Configuration", "doc:use-cases": "Island use cases",
    platform: "Overview", "doc:platform-use-cases": "Use cases", "doc:platform": "Guide", "doc:scenario-format": "Scenario format", "doc:import": "Importing a team",
    experiments: "All results", audit: "Audit: the refund desk", sessions: "Island sessions", journal: "Journal", chronicle: "Chronicle of a session", "doc:the-experiment": "Method and limits",
    "doc:who-is-it-for": "Who is it for", "doc:roadmap": "Roadmap", "doc:README": "All documentation", github: "GitHub",
    menu: "Menu", foot: "An open experiment. The island runs in French; what is shown here is translated from the recordings."
  };
  var NAV = [
    ["gi", ["island", "live", "rules", "how-they-think", "costs", "doc:getting-started", "doc:how-it-works", "doc:configuration", "doc:use-cases"]],
    ["gp", ["platform", "doc:platform-use-cases", "doc:platform", "doc:scenario-format", "doc:import"]],
    ["ge", ["experiments", "audit", "sessions", "journal", "chronicle", "doc:the-experiment"]],
    ["ga", ["doc:who-is-it-for", "doc:roadmap", "doc:README", "github"]]
  ];
  function href(k) {
    if (k === "github") return "https://github.com/Theyliveinasim";
    if (k === "audit") return B + "audits/refund-desk/audit.html";
    if (k.indexOf("doc:") === 0) return B + "docs.html?p=" + k.slice(4);
    return (FR ? PAIR[k] : k) + ".html";
  }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function lien(k) {
    return '<a class="st-l' + (k === key ? " st-ici" : "") + '" href="' + href(k) + '"' + (k === key ? ' aria-current="page"' : "") + ">" + T[k] + "</a>"
      + (k === key ? '<div class="st-sub" id="st-sub"></div>' : "");
  }

  var autre = FR ? (PAIR[page] === null ? B + "index.html" : B + page + ".html" + location.search) : (PAIR[page] ? "fr/" + PAIR[page] + ".html" + location.search : "fr/index.html");
  var side = document.createElement("aside");
  side.className = "st-side";
  side.setAttribute("aria-label", "Site");
  var h = '<button class="st-menu" type="button" aria-expanded="false">' + T.menu + '</button>'
    + '<a class="st-logo" href="' + href("index") + '"><span class="st-dots" aria-hidden="true"><i style="background:#4285f4"></i><i style="background:#ea4335"></i><i style="background:#fbbc04"></i><i style="background:#34a853"></i></span>They Live in a Sim</a>'
    + '<div class="st-body"><nav>' + lien("index");
  NAV.forEach(function (g) {
    var ouvert = g[1].indexOf(key) >= 0;
    h += '<a class="st-l st-g' + (ouvert ? " st-on" : "") + '" href="' + href(g[1][0]) + '">' + T[g[0]] + "</a>";
    if (ouvert) h += '<div class="st-kids">' + g[1].map(lien).join("") + "</div>";
  });
  h += '</nav><div class="st-sep"></div>'
    + '<div class="st-lang">' + (FR ? '<a href="' + autre + '" lang="en" hreflang="en">English</a><b>Français</b>' : '<b>English</b><a href="' + autre + '" lang="fr" hreflang="fr">Français</a>') + "</div>"
    + '<p class="st-foot">' + T.foot + "</p></div>";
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
    if (out !== vu) { vu = out; sub.innerHTML = out; sub.style.display = out ? "" : "none"; }
  }

  if (document.body) monter(); else document.addEventListener("DOMContentLoaded", monter);
})();
