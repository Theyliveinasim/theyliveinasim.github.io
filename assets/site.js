/* They Live in a Sim — the single navigation of the website, in English and in French.
   Every page loads this file; it builds the side menu, the list of sections of the current page, and the language switch. */
(function () {
  if (window.self !== window.top) { document.documentElement.classList.add("st-embed"); return; }   // embedded (statistics inside a session page)
  var FR = /\/fr\//.test(location.pathname), B = FR ? "../" : "";
  var file = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  /* English page name -> French page name */
  var PAIR = { index: "index", sessions: "parties", session: "partie", journal: "journal", chronicle: "histoire", rules: "wiki", "how-they-think": "cerveau", stats: "stats", live: "direct", costs: "couts", docs: null };
  var key = file;
  if (FR) { key = "index"; for (var k in PAIR) if (PAIR[k] === file) key = k; }
  var T = FR ? {
    index: "Accueil", live: "En direct", costs: "Coût d'une partie", sessions: "Les parties", journal: "Journal de bord", chronicle: "Chronique d'une partie", rules: "Les règles du monde",
    "how-they-think": "Comment ils pensent", docs: "Documentation (en anglais)", github: "Organisation sur GitHub", here: "Sur cette page", menu: "Menu",
    foot: "Une expérience ouverte. La simulation tourne en français ; le site existe en deux langues."
  } : {
    index: "Home", live: "Live", costs: "Cost of a session", sessions: "Sessions", journal: "Journal", chronicle: "Chronicle of a session", rules: "Rules of the world",
    "how-they-think": "How they think", docs: "Documentation", github: "Organisation on GitHub", here: "On this page", menu: "Menu",
    foot: "An open experiment. The simulation runs in French; everything here is translated from the recordings."
  };
  var DOCS = [["README", "Overview"], ["getting-started", "Getting started"], ["how-it-works", "How it works"], ["the-experiment", "The experiment"], ["platform", "The platform"], ["import", "Importing a team"], ["scenario-format", "Scenario format"],
              ["platform-use-cases", "Platform use cases"], ["use-cases", "Island use cases"], ["who-is-it-for", "Who is it for"], ["roadmap", "Roadmap"], ["configuration", "Configuration"], ["hosting", "Hosting the website"]];
  function href(k) { return k === "docs" ? B + "docs.html" : (FR ? PAIR[k] : k) + ".html"; }
  var actif = (key === "session" || key === "stats") ? "sessions" : key;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var autre = FR ? B + key + ".html" + location.search : "fr/" + (PAIR[key] || "index") + ".html" + (PAIR[key] ? location.search : "");
  var side = document.createElement("aside");
  side.className = "st-side";
  side.setAttribute("aria-label", "Site");
  var h = '<button class="st-menu" type="button" aria-expanded="false">' + T.menu + '</button>'
    + '<a class="st-logo" href="' + href("index") + '"><span class="st-dots" aria-hidden="true"><i style="background:#4285f4"></i><i style="background:#ea4335"></i><i style="background:#fbbc04"></i><i style="background:#34a853"></i></span>They Live in a Sim</a>'
    + '<div class="st-body"><nav>';
  ["index", "live", "sessions", "journal", "chronicle", "rules", "how-they-think", "costs", "docs"].forEach(function (k) {
    h += '<a class="st-l' + (k === actif ? " st-ici" : "") + '" href="' + href(k) + '"' + (k === actif ? ' aria-current="page"' : "") + ">" + T[k] + "</a>";
    if (k === actif) h += '<div class="st-sub" id="st-sub"></div>';
  });
  h += '</nav><div class="st-sep"></div>'
    + '<div class="st-lang">' + (FR ? '<a href="' + autre + '" lang="en" hreflang="en">English</a><b>Français</b>' : '<b>English</b><a href="' + autre + '" lang="fr" hreflang="fr">Français</a>') + "</div>"
    + '<div class="st-sep"></div><a class="st-l" href="https://github.com/Theyliveinasim">' + T.github + "</a>"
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
    if (key === "docs") {
      var p = new URLSearchParams(location.search).get("p") || "README";
      DOCS.forEach(function (d) {
        out += '<a href="?p=' + d[0] + '"' + (d[0] === p ? ' class="st-ici"' : "") + ">" + d[1] + "</a>";
        if (d[0] === p) hs.forEach(function (e, i) { if (!e.id) e.id = "s" + (i + 1); out += '<a class="st-n2" href="#' + e.id + '">' + esc(e.textContent.trim()) + "</a>"; });
      });
    } else {
      hs.forEach(function (e, i) {
        var cible = e.tagName === "SUMMARY" ? e.parentElement : e;
        if (!cible.id) cible.id = "s" + (i + 1);
        var txt = (e.tagName === "SUMMARY" ? (e.querySelector("b,strong,h3") || e) : e).textContent.trim().replace(/\s+/g, " ");
        if (txt.length > 46) txt = txt.slice(0, 44).trim() + "…";
        out += "<a" + (e.tagName === "SUMMARY" ? ' class="st-n2"' : "") + ' href="#' + cible.id + '">' + esc(txt) + "</a>";
      });
    }
    if (out !== vu) { vu = out; sub.innerHTML = out; sub.style.display = out ? "" : "none"; }
  }

  if (document.body) monter(); else document.addEventListener("DOMContentLoaded", monter);
})();
