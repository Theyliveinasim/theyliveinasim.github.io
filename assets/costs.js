/* They Live in a Sim — what a session costs with an online model. Shared by costs.html and fr/couts.html.
   Token counts are measured on the three longest recorded sessions; prices were read on the providers' own pricing pages
   on 28 November 2026 and are editable in the table, because they change. */
(function () {
  var FR = /\/fr\//.test(location.pathname);
  var T = FR ? {
    chars: "Personnages", days: "Jours simulés", calls: "Appels par personnage et par jour", inTok: "Tokens lus par appel (prompt)", schema: "Tokens du schéma de réponse, ajoutés pour un modèle en ligne",
    outTok: "Tokens écrits par appel", cache: "Part du prompt servie par le cache", think: "Tokens de raisonnement par appel (modèles qui réfléchissent)",
    provider: "Fournisseur", model: "Modèle", pin: "Lecture $/M", pcache: "Cache $/M", pout: "Écriture $/M", session: "Coût de la partie", day: "Par jour simulé", note: "Remarque",
    total: "Total de la partie", callsT: "appels", inT: "millions de tokens lus", outT: "millions de tokens écrits", local: "Modèle local (Ollama)", localNote: "Aucun appel facturé : l'électricité et le temps de la carte graphique.",
    notes: { peak: "Tarif heures creuses ; le double de 01:00 à 04:00 et de 06:00 à 10:00 UTC en semaine.", think: "Réfléchit toujours : compter des tokens de raisonnement en plus.", nocache: "Pas de prix de cache publié.", promo: "", name: "Nom affiché sur la page de prix ; l'identifiant exact est sur la fiche du modèle." }
  } : {
    chars: "Characters", days: "Simulated days", calls: "Calls per character per day", inTok: "Tokens read per call (prompt)", schema: "Tokens of the answer schema, added for an online model",
    outTok: "Tokens written per call", cache: "Share of the prompt served from cache", think: "Reasoning tokens per call (models that think)",
    provider: "Provider", model: "Model", pin: "Input $/M", pcache: "Cached $/M", pout: "Output $/M", session: "Cost of the session", day: "Per simulated day", note: "Note",
    total: "Session total", callsT: "calls", inT: "million tokens read", outT: "million tokens written", local: "Local model (Ollama)", localNote: "No billed call: electricity and graphics-card time.",
    notes: { peak: "Off-peak rate; double from 01:00 to 04:00 and 06:00 to 10:00 UTC on weekdays.", think: "Always thinks: allow for reasoning tokens on top.", nocache: "No cached price published.", promo: "", name: "Name as shown on the pricing page; the exact id is on the model card." }
  };
  /* provider, model, input, cached input (null = none published), output, note key, thinks */
  var MODELS = [
    ["OpenAI", "gpt-5-nano", 0.05, 0.005, 0.40, "", false],
    ["OpenAI", "gpt-6-luna", 0.10, 0.01, 0.50, "", false],
    ["OpenAI", "gpt-6.1-terra", 1.00, 0.05, 5.00, "", false],
    ["Anthropic", "claude-haiku-5-5", 0.10, 0.01, 0.50, "think", true],
    ["Anthropic", "claude-sonnet-5-5", 2.00, 0.10, 10.00, "think", true],
    ["DeepSeek", "deepseek-flash", 0.15, 0.003, 0.60, "peak", false],
    ["DeepSeek", "deepseek-v4-pro", 0.66, 0.022, 1.98, "peak", false],
    ["Mistral", "Ministral 3 (3B)", 0.10, null, 0.10, "name", false],
    ["Mistral", "Mistral Small 4", 0.15, null, 0.60, "name", false],
    ["Mistral", "Mistral Large 4", 0.70, 0.07, 2.10, "name", false],
    ["Google", "gemini-3.1-flash-lite", 0.25, 0.025, 1.50, "", false],
    ["Google", "gemini-3-flash-preview", 0.50, 0.05, 3.00, "", false]
  ];
  var P = { chars: 5, days: 10, calls: 100, inTok: 6700, schema: 2800, outTok: 100, cache: 0, think: 0 };
  var FIELDS = [["chars", 1, 16, 1], ["days", 1, 60, 1], ["calls", 20, 300, 5], ["inTok", 1000, 20000, 100], ["schema", 0, 8000, 100], ["outTok", 20, 2000, 10], ["cache", 0, 80, 5], ["think", 0, 3000, 50]];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (v) { return "$" + (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)); };
  var box = document.getElementById("calc");
  if (!box) return;
  box.innerHTML = '<div class="cgrid">' + FIELDS.map(function (f) {
    return "<label>" + T[f[0]] + (f[0] === "cache" ? " (%)" : "") + '<input type="number" data-k="' + f[0] + '" min="' + f[1] + '" max="' + f[2] + '" step="' + f[3] + '" value="' + P[f[0]] + '"></label>';
  }).join("") + '</div><p class="ctot" id="ctot"></p><div style="overflow-x:auto"><table id="ctab"></table></div>';
  function draw() {
    var calls = P.chars * P.days * P.calls, inM = calls * (P.inTok + P.schema) / 1e6, outM = calls * P.outTok / 1e6, thinkM = calls * P.think / 1e6;
    document.getElementById("ctot").innerHTML = "<b>" + T.total + ":</b> " + calls.toLocaleString(FR ? "fr" : "en-GB") + " " + T.callsT + " · " + inM.toFixed(1) + " " + T.inT + " · " + outM.toFixed(2) + " " + T.outT;
    var rows = MODELS.map(function (m, i) {
      var part = m[3] === null ? 0 : P.cache / 100, cout = inM * (1 - part) * m[2] + inM * part * (m[3] || 0) + (outM + (m[6] ? thinkM : 0)) * m[4];
      return { m: m, i: i, cout: cout };
    }).sort(function (a, b) { return a.cout - b.cout; });
    var max = rows[rows.length - 1].cout || 1;
    document.getElementById("ctab").innerHTML = "<tr><th>" + T.provider + "</th><th>" + T.model + '</th><th class="n">' + T.pin + '</th><th class="n">' + T.pcache + '</th><th class="n">' + T.pout + "</th><th>" + T.session + '</th><th class="n">' + T.day + "</th><th>" + T.note + "</th></tr>"
      + '<tr><td colspan="2">' + T.local + '</td><td class="n">0</td><td class="n">0</td><td class="n">0</td><td><b>$0</b></td><td class="n">$0</td><td class="mut">' + T.localNote + "</td></tr>"
      + rows.map(function (r) {
        var m = r.m, note = [m[5] ? T.notes[m[5]] : "", m[3] === null && P.cache ? T.notes.nocache : ""].filter(Boolean).join(" ");
        return "<tr><td>" + esc(m[0]) + "</td><td><code>" + esc(m[1]) + '</code></td>'
          + '<td class="n"><input type="number" step="0.001" min="0" data-m="' + r.i + '" data-c="2" value="' + m[2] + '"></td>'
          + '<td class="n">' + (m[3] === null ? "—" : '<input type="number" step="0.001" min="0" data-m="' + r.i + '" data-c="3" value="' + m[3] + '">') + "</td>"
          + '<td class="n"><input type="number" step="0.01" min="0" data-m="' + r.i + '" data-c="4" value="' + m[4] + '"></td>'
          + '<td><div class="cbar"><i style="width:' + Math.max(1, r.cout / max * 100) + '%"></i><b>' + money(r.cout) + "</b></div></td>"
          + '<td class="n">' + money(r.cout / P.days) + '</td><td class="mut">' + esc(note) + "</td></tr>";
      }).join("");
  }
  box.addEventListener("change", function (e) {
    var t = e.target;
    if (t.dataset.k) { P[t.dataset.k] = Math.max(+t.min, Math.min(+t.max, +t.value || 0)); t.value = P[t.dataset.k]; }
    else if (t.dataset.m) MODELS[+t.dataset.m][+t.dataset.c] = Math.max(0, +t.value || 0);
    draw();
  });
  draw();
})();
