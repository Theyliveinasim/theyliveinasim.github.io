/* They Live in a Sim — sessions being played right now. Shared by live.html and fr/direct.html.
   A running session, started with the "publish live" option, pushes a snapshot to live/ every few minutes. */
(function () {
  var FR = /\/fr\//.test(location.pathname), B = FR ? "../" : "";
  var T = FR ? {
    none: "Aucune partie n'est publiée en ce moment.", how: "Une partie apparaît ici quand elle est lancée avec l'option « publier en direct ».",
    running: "en cours", over: "terminée", stale: "sans nouvelles", alive: "en vie", day: "jour", updated: "mis à jour", ago: "il y a", min: "min", h: "h", d: "j",
    thinks: "pense", events: "Derniers événements", people: "Les personnages", island: "L'île", back: "Toutes les parties publiées", played: "joué par", refresh: "Cette page se rafraîchit toute seule chaque minute.",
    dead: "mort", asleep: "dort", g: { soif: "soif", faim: "faim", vie: "vie", energie: "énergie", moral: "moral" }, fr: "La partie est montrée dans sa langue d'origine."
  } : {
    none: "No session is being published at the moment.", how: "A session appears here when it is started with the “publish live” option.",
    running: "running", over: "finished", stale: "no news", alive: "alive", day: "day", updated: "updated", ago: "", min: "min ago", h: "h ago", d: "d ago",
    thinks: "thinks", events: "Latest events", people: "The characters", island: "The island", back: "All published sessions", played: "played by", refresh: "This page refreshes by itself every minute.",
    dead: "dead", asleep: "asleep", g: { soif: "thirst", faim: "hunger", vie: "life", energie: "energy", moral: "morale" }, fr: "The session is shown in its original language."
  };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var box = document.getElementById("live");
  if (!box) return;
  var id = new URLSearchParams(location.search).get("d");
  function age(iso) { var m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); var txt = m < 90 ? m + " " + T.min : m < 2880 ? Math.round(m / 60) + " " + T.h : Math.round(m / 1440) + " " + T.d; return { m: m, txt: (T.ago ? T.ago + " " : "") + txt }; }
  function etat(x) { var a = age(x.maj); return x.fini ? ["over", T.over] : a.m > 20 ? ["stale", T.stale] : ["run", T.running]; }
  var COL = { "~": "#8ab4f8", ".": "#b7e1a1", ",": "#fde293", "#": "#bdc1c6", "T": "#34a853", "b": "#81c995", "g": "#a8dab5", "=": "#c8a27a" };
  function carte(s) {
    var L = s.carte || [], w = (L[0] || "").length, h = L.length, r = 9, hw = Math.sqrt(3) * r, W = hw * (w + .5) + 4, H = r * 1.5 * h + r * .5 + 4, out = "";
    var pos = function (x, y) { return [2 + hw * (x + .5 * (y & 1)) + hw / 2, 2 + r * (1.5 * y + 1)]; };
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var p = pos(x, y), pts = [];
      for (var i = 0; i < 6; i++) { var a = Math.PI / 180 * (60 * i - 90); pts.push((p[0] + r * Math.cos(a)).toFixed(1) + "," + (p[1] + r * Math.sin(a)).toFixed(1)); }
      out += '<polygon points="' + pts.join(" ") + '" fill="' + (COL[L[y][x]] || "#e6c9a8") + '" stroke="#fff" stroke-width=".6"/>';
    }
    (s.persos || []).forEach(function (c) {
      if (!c.case) return; var p = pos(c.case[0], c.case[1]);
      out += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5.5" fill="' + esc(c.etat === "mort" ? "#5f6368" : c.habit || "#1a73e8") + '" stroke="#202124" stroke-width="1.2"><title>' + esc(c.nom) + "</title></circle>";
    });
    return '<svg viewBox="0 0 ' + W.toFixed(0) + " " + H.toFixed(0) + '" role="img" aria-label="' + T.island + '" style="width:100%;height:auto;max-width:720px">' + out + "</svg>";
  }
  function liste(L) {
    if (!L.length) { box.innerHTML = '<p class="lead">' + T.none + "</p><p>" + T.how + "</p>"; return; }
    box.innerHTML = '<table><tr><th></th><th>Session</th><th>' + (FR ? "Heure du jeu" : "Game time") + "</th><th>" + T.alive + "</th><th>" + (FR ? "Modèle" : "Model") + "</th><th>" + T.updated + "</th></tr>" + L.map(function (x) {
      var e = etat(x);
      return '<tr><td><span class="pill ' + e[0] + '">' + e[1] + '</span></td><td><a href="?d=' + encodeURIComponent(x.id) + '">' + esc(x.id) + "</a></td><td>" + esc(x.horo) + "</td><td>" + x.vivants + " / " + x.persos + "</td><td>" + esc(x.modele) + "</td><td>" + age(x.maj).txt + "</td></tr>";
    }).join("") + '</table><p class="mut">' + T.refresh + "</p>";
  }
  function une(s) {
    var e = etat(s);
    box.innerHTML = '<p><a href="' + location.pathname.split("/").pop() + '">← ' + T.back + '</a></p><p><span class="pill ' + e[0] + '">' + e[1] + "</span> <b>" + esc(s.horo) + "</b>"
      + (s.meteo && s.meteo.temps ? " · " + esc((s.meteo.icone || "") + " " + (s.meteo.nom || s.meteo.temps)) : "") + " · " + esc(s.modele) + " · " + T.updated + " " + age(s.maj).txt + "</p>"
      + '<div class="lgrid"><div><h3>' + T.island + "</h3>" + carte(s) + "</div><div><h3>" + T.people + "</h3>" + (s.persos || []).map(function (c) {
        var st = c.etat === "mort" ? T.dead : c.etat !== "eveille" ? T.asleep : esc(c.action || "");
        return '<div class="pc' + (c.etat === "mort" ? " mort" : "") + '"><b><i style="background:' + esc(c.habit || "#1a73e8") + '"></i>' + esc(c.nom) + "</b> <small>" + st + " · " + esc((s.noms_zones || {})[c.zone] || c.zone || "") + "</small>"
          + '<div class="gs">' + ["soif", "faim", "vie", "energie", "moral"].map(function (k) { return "<span>" + T.g[k] + " <u><b style=\"width:" + Math.max(0, Math.min(100, c[k])) + '%"></b></u></span>'; }).join("") + "</div>"
          + (c.pensee ? "<q>" + esc(c.pensee) + "</q>" : "") + "</div>";
      }).join("") + "</div></div><h3>" + T.events + "</h3><table>" + (s.evenements || []).slice().reverse().map(function (v) {
        return '<tr><td class="n">' + esc(v.horo) + "</td><td>" + (v.fort ? "<b>" + esc(v.texte) + "</b>" : esc(v.texte)) + "</td></tr>";
      }).join("") + '</table><p class="mut">' + T.fr + " " + T.refresh + "</p>";
  }
  function charger() {
    var api = (window.TLIAS_LIVE_API || "").replace(/\/$/, "");
    var u = api ? api + "/live" + (id ? "/" + encodeURIComponent(id) : "") : B + "live/" + (id ? encodeURIComponent(id) + ".json" : "index.json") + "?t=" + Date.now();
    fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { id ? une(d) : liste(d); }).catch(function () { if (!id) liste([]); else box.innerHTML = "<p>" + T.none + "</p>"; });
  }
  charger(); setInterval(charger, 60000);
})();
