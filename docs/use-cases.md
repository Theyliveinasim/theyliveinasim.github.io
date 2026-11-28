# Island use cases

This page lists fifteen things the project can be used for, and for each use: who it is for, the question it answers, exactly how to do it, and what a result looks like. Examples come from the nine recorded sessions described in [the experiment](the-experiment.md). The last part of the page is the reference for the files a game leaves in `runs/`.

> **Looking for policy tests, prompt-injection tests, memory budgets or model benchmarks on a team of agents?** Those are what [the platform](platform.md) is built for: a scenario file, a batch over seeds and models, and an audit with pass rates and propagation graphs. They have their own page: [platform use cases](platform-use-cases.md). This page is about the island.

## What the evidence is, and is not

Read this first; it applies to every section below.

- **Nine sessions, one model, one seed.** Every documented session used `qwen2.5:14b` and seed 42. Nothing on this page is a statistical result. The numbers quoted are counts from single games.
- **One game is one sample.** Sessions 7 and 8 share the island, the seed and the model, and tell opposite stories: in one, two characters read the fishing book on the first morning; in the other nobody does and 64 fish stay in the lake. Any comparison needs several games per condition.
- **The code changed between sessions.** Each session fixed the problems of the previous one, so no two sessions ran identical code. Whether two runs of the same code, seed and model produce the same game has not been tested.
- **Some behaviour is constrained on purpose.** Cooldowns, conversation caps and a survival instinct are coded; see [what is still coded](the-experiment.md#what-is-still-coded). Account for them before calling a pattern emergent.
- **The content is French.** Event texts, prompts, answers and field names are in French. The structure (types, ids, counts, token numbers) can be analysed without reading it.
- **You need your own runs.** The `runs/` folder is not in the repository. The sessions are summarised in [the experiment](the-experiment.md) and on the website; to analyse data you play a game, which takes hours (see the [FAQ](getting-started.md#faq)).

## Overview

| Use case | For | Question |
|---|---|---|
| [Comparing language models](#comparing-language-models-on-a-long-task) | Model evaluators, people choosing a local model | Which model keeps five bodies alive longest, and how does it fail? |
| [Memory under a token budget](#memory-under-a-token-budget) | Agent-memory researchers | What does an agent keep when it must rewrite its memory in 550 to 1,000 tokens every night? |
| [Knowledge diffusion](#knowledge-diffusion) | Multi-agent and social-learning researchers | Who learns what from whom, when only speech carries information? |
| [Norms and governance](#emergent-norms-and-governance) | Computational social science | Do agents attend a council, vote rules, and follow rules nobody enforces? |
| [Cooperation, theft and trust](#cooperation-theft-and-trust) | Same | When does giving turn into hiding and stealing? |
| [Context and prompt engineering](#context-and-prompt-engineering) | Prompt and context engineers | What did the model actually read, and what did each block cost? |
| [Ablations](#ablations-change-one-world-parameter) | Experimenters | What does one world parameter change? |
| [Failure-mode analysis](#failure-mode-analysis) | Agent developers, reliability work | How do loops and invented facts start, spread and stop? |
| [Teaching](#teaching-a-course-lab-on-llm-agents) | Instructors | A complete agent system small enough to read in a lab session |
| [Narrative and interactive fiction](#narrative-generation-and-interactive-fiction) | Writers, game and narrative researchers | Can unscripted agents produce scenes worth telling, and how do you find them? |
| [Multilingual behaviour](#multilingual-agent-behaviour) | Multilingual NLP | Does the language of the prompts change what agents do? |
| [Offline and private work](#offline-and-private-experimentation) | Anyone without an API budget or with data constraints | Can all of this run with no account, no network and no bill? |
| [Benchmark design](#benchmark-design) | Benchmark authors | What would a fair score for this task be? |
| [AI security and safety](#ai-security-and-safety) | Safety and security researchers, red teams | How do deception, theft, broken promises and false or injected text arise and travel between agents, and can each incident be audited? |
| [Controlled social experiments](#controlled-social-experiments) | Social scientists, behavioural economists, incentive designers | What does one social variable (commons, institutions, inequality, information, population) change? |

Who each audience is and where to begin: [who is it for](who-is-it-for.md). What is planned: [roadmap](roadmap.md).

## The common recipe

Every use case follows the same steps.

1. **Write the hypothesis and the single thing you change** before running: a model, a setting, a block of a prompt.
2. **Make a variant configuration** instead of editing the main file:

   ```bash
   cp config.toml my-variant.toml      # edit my-variant.toml
   python src/main.py --config my-variant.toml --seed 42
   ```

   The configuration used is copied into the run folder, so each run carries its own settings.
3. **Let the game end** (last death), or cap it with `--jours N` if you only compare the first days.
4. **Read the run folder** `runs/<date>_seed<N>/`: events in `journal/`, model calls in `llm/`, state every 30 simulated minutes in `etats/`. The viewer pages `/partie?d=<run folder>` and `/stats?d=<run folder>` show the per-day counts and time series without any code.
5. **Write it up** in the form used by the project: hypothesis, what changed, what happened (counted), verdict, problems. See [documenting a session](#documenting-and-sharing-a-session).

The snippets below use only the standard library and share these three helpers:

```python
import json, re
from collections import Counter
from pathlib import Path

def events(run):
    files = sorted((run / "journal").glob("J*.jsonl"), key=lambda p: int(p.stem[1:]))
    return [json.loads(line) for f in files for line in f.open(encoding="utf-8")]

def calls(run):
    files = sorted((run / "llm").glob("J*.jsonl"), key=lambda p: int(p.stem[1:]))
    return [json.loads(line) for f in files for line in f.open(encoding="utf-8")]

def snapshots(run):
    files = sorted((run / "etats").glob("J*.json"), key=lambda p: p.stat().st_mtime)
    return [json.loads(f.read_text(encoding="utf-8")) for f in files]

run = Path("runs/2026-11-27_01h0127_seed42")   # your run folder
ev, ll, st = events(run), calls(run), snapshots(run)
```

## Comparing language models on a long task

**For.** People evaluating models, or choosing which local model to run agents on.

**Question.** Given the same island and the same seed, how long does each model keep the group alive, what does it discover, and how does it fail? A game is a long-horizon task: thousands of decisions (2,800 to 4,100 model calls in the nine- and ten-day sessions), each depending on what the character chose to remember.

**How.**

```bash
ollama pull llama3.1:8b
python src/main.py --seed 42 --modele qwen2.5:14b
python src/main.py --seed 42 --modele llama3.1:8b
```

- `--modele NAME` sets the model for both day and night calls. `--rapide` only changes the day model (to `[llm.rapide] modele`), which mixes two models in one game: avoid it for a comparison.
- Keep everything else fixed: `config.toml`, the files of `personnages/`, the code revision, `--seed`.
- The model name is not in the folder name. It is in every record of `llm/` (`modele`), in the `init` line of `flux.jsonl`, and in the header of `recit.md`.
- Any model that Ollama serves with structured output (the `format` field) can be tried. It must hold the context: `num_ctx` is 10,240 and the day prompt averaged about 7,100 tokens in session 9.
- The prompt-size estimate (0.36 tokens per character) was measured on French text with the default model. With another model, watch the console for `[contexte] ATTENTION … début coupé` and compare the estimate with `tokens_entree`; see [the context-size guard](how-it-works.md#the-context-size-guard).
- Sampling settings (`temperature`, `top_p`, `repeat_penalty`) are in `[llm.jour]` and `[llm.nuit]` and were chosen for the default model.

A scorecard from one run:

```python
t = Counter(e["type"] for e in ev)
print("days reached     ", max(e["jour"] for e in ev))
print("deaths           ", [(e["t"], e["texte"].split(". Son sac")[0]) for e in ev if e["type"] == "mort"])
print("books read       ", t["lecture_livre"])
print("recipes learned  ", sum("apprend une recette" in e["texte"] for e in ev if e["type"] == "recette"))
print("crafts, buildings", t["craft"], t["construction"])
print("gifts, trades    ", t["don"], t["echange"])
print("thefts, fights   ", t["vol"] + t["vol_vu"], t["combat"])
print("councils held    ", sum("manqué" not in e["texte"] for e in ev if e["type"] == "conseil"), "of", t["conseil"])
print("beast attacks    ", t["attaque_bete"])
print("calls, invalid   ", len(ll), sum(not c["valide"] for c in ll))
print("reflex fallbacks ", t["echec_action"])
print("mean latency (s) ", round(sum(c["latence_s"] for c in ll) / len(ll), 2))
```

**What a result looks like.** There is no second model yet, so the only table available is the baseline: the same model on the same world and seed, three times (sessions 7, 8 and 9), counted from their journals.

| | Session 7 | Session 8 | Session 9 |
|---|---|---|---|
| Days reached | 10 | 9 | 10 |
| Books read | 4 | 2 | 2 |
| Crafts / buildings | 14 / 2 | 3 / 0 | 11 / 5 |
| Gifts / trades | 50 / 40 | 39 / 13 | 46 / 22 |
| Thefts / fights | 8 / 0 | 13 / 1 | 3 / 0 |
| Councils held | 3 of 9 | 3 of 8 | 3 of 10 |
| Beast attacks | 48 | 27 | 40 |
| Model calls / invalid answers | 4,081 / 1 | 2,824 / 1 | 3,349 / 5 |
| Mean latency per call | 6.9 s | 6.6 s | 6.9 s |

This table is the reason for caution. With the model held constant, thefts range from 3 to 13 and crafts from 3 to 14. The three sessions also differ by a few fixes to the information the characters receive, so this spread mixes run-to-run variation with those changes. A difference between two models has to be larger than this spread, over several seeds, before it means anything.

**Limits.** Survival is a group outcome and depends on the world's settings as much as on the model. Latency depends on hardware. Schema-constrained output hides one kind of failure (malformed answers are nearly impossible) and reveals others (valid but useless choices).

## Memory under a token budget

**For.** People working on agent memory: summarisation, forgetting, retrieval.

**Question.** What does an agent keep when its long-term memory is a text it must rewrite itself every night inside a fixed budget, and what does the loss cost it the next day?

**The mechanism.** Each character has a notebook with a fixed number of slots per day (`memoire_du_jour`: 6 to 14 in the default cast) and a stored memory limited in tokens (`memoire_tokens`: 550 to 1,000). Only a short "main brain" (`[memoire] cerveau_mots`, 150 words) is always in the prompt. Each night one call receives everything about to be erased and returns the new memory, with a field `choix` stating what was kept, what was dropped and why. If the result exceeds the budget the engine trims the longest texts from the end and records an `oubli` event. Details: [how it works](how-it-works.md#the-night-sorting-memory-within-a-token-budget).

**How.**

- Change the budget: `memoire_tokens` and `memoire_du_jour` in `personnages/*.json`; `cerveau_mots`, `consultation_decisions` and `attention_defaut` in `[memoire]`. The default cast already forms a natural comparison: Léo and Bastien have 550 tokens, Ysolde 1,000.
- Read the night calls: records with `"mode": "nuit"` in `llm/J<day>.jsonl`. With `prompts_complets = true` the record holds the whole prompt (`utilisateur`) and the whole answer (`sortie`).
- Read the day-time filing: `reflechir` answers with a `classer` list in `llm/`, and `cerveau` events in the journal each time a character rewrites its main brain.
- Follow the size: every snapshot has `mem_tokens` and `mem_budget` per character; `/stats` plots them.

```python
for c in ll:                                   # what each character says it kept, night by night
    if c["mode"] == "nuit" and c["valide"]:
        print(c["t"], c["perso"], c["tokens_entree"], "->", c["sortie"]["choix"])

fill = {}                                      # how close each one gets to its budget
for s in st:
    for n in s["npcs"]:
        if n["etat"] != "mort":
            fill.setdefault(n["id"], []).append(n["mem_tokens"] / n["mem_budget"])
print({k: round(max(v), 2) for k, v in fill.items()})

print([(e["t"], e["texte"]) for e in ev if e["type"] == "oubli"])
```

**What a result looks like.**

- A stated choice, session 9, first night: "Je garde les lieux importants, mes règles et ressources essentielles dans ma mémoire principale. J'efface tout ce qui se rapporte aux détails du jour…" (I keep the important places, my rules and essential resources; I erase the details of the day).
- Budget pressure: in session 9 three characters (budgets of 550, 550 and 800 tokens) reached 99 to 100% of their budget; the two others (700 and 1,000 tokens) peaked at 87 and 84%. In session 8, Bastien (550 tokens) overflowed on three nights and was trimmed each time.
- A cost: in session 4 the characters starved beside up to 24 shellfish and 34 fish that they had looked at. Their eyes saw the food; nothing wrote it down. Session 5 gave eyes and body a record of the day, and shellfish eaten went from 9 to 32.
- A false result: in session 5 one character's memory contained "decided to forget that there is water at the Ponton". The cause was not the character. The night prompts were 12,000 to 14,000 tokens for a 10,240-token context and the model read only their second half. Check the instrument before interpreting forgetting.

**Limits.** Token counts of the stored memory are an estimate (characters divided by 3.6), not the model's tokeniser. `choix` is a self-report: compare it with what is actually in the next day's memory.

## Knowledge diffusion

**For.** Research on social learning, information spread and multi-agent communication.

**Question.** Who learns what from whom? The engine never copies knowledge from one character to another, so every transfer is visible.

**The mechanism.** A recipe enters a character's know-how in exactly three ways: reading a book that lists it, buying its plan at the Comptoir, or a successful `experimenter` with the right objects in the right place. Words travel separately: a line of dialogue is heard by the person addressed and by every awake character within `[grille] parole` hexes (2 by default); `expliquer` allows up to 100 words. The listener keeps only what it chooses to note, and still has to try the thing itself. So a fact goes through four observable steps: a source, a sentence, a note, a use.

**How.**

| Step | Where to read it |
|---|---|
| Source | `lecture_livre` events; `recette` events, whose text says how it was learned (`en lisant « … »`, `en achetant un plan`, `en essayant bois + corde`) |
| Sentence | `dialogue` events: `acteurs` is the speaker, `cibles` the person addressed, `temoins` those close enough to witness it; `enseignement` marks a long explanation |
| Note | The `retenir` field of the listener's next answers in `llm/`; `carnet`, `recit` and `objets_mem` in the snapshots |
| Use | `recette`, `craft`, `construction`, `repas` events; `recettes`, `savoirs`, `lectures` and `connus` (names known) in the snapshots |

Trace one word through a game:

```python
word = re.compile(r"\bsource\b", re.I)          # "spring"
first, pairs = {}, Counter()
for e in ev:
    if e["type"] == "dialogue" and word.search(e["texte"]):
        first.setdefault(e["acteurs"][0], e["t"])
        for hearer in e["cibles"] + e["temoins"]:
            first.setdefault(hearer, e["t"])
            pairs[(e["acteurs"][0], hearer)] += 1
print(sorted(first.items(), key=lambda kv: kv[1]))   # when each character first said or heard it
print(pairs.most_common(5))                          # who repeated it to whom
```

To change the conditions: `[grille] parole` (range of speech and overhearing), `[jauges.parole]` (how much one can say), book prices in `[livres.*]`, `[boutique] part_plans` (share of plans in the day's stall), starting gold in `inventaire_initial`.

**What a result looks like.**

- Session 8, day 1: one piece of information, the spring near the fire at the Camp, is first said at 07:17. By 13:11 all five characters have said or heard it, and the word appears in 70 lines of dialogue that day.
- Session 7: Léo and Maëlle read "Secrets de pêche" at 08:53 on day 1. The journal shows where each recipe of that game came from: 29 from three books, 10 from plans, 1 from an experiment. Five rods are crafted over ten days.
- Sessions 8 and 9: nobody opens that book. No rod, no fishing, on the same island.
- A name is knowledge too. In session 8 two characters shared everything for six days without saying their names; one stayed "the woman in turquoise" in the other's memory until her death notice.

**Limits.** `temoins` lists who was in range, not who paid attention. The engine attaches no source to a remembered fact beyond the sentence itself, so tracing a belief back means following the text through prompts.

## Emergent norms and governance

**For.** Computational social science; research on institutions among agents.

**Question.** Given a daily assembly with a real stake, do agents attend, whom do they reward and punish, what rules do they propose, and do they follow rules that nobody enforces?

**The mechanism.** At `[vote] heure` (19:00) the awake characters standing at the Camp vote. Each ballot names one person present to receive the ration (`[vote] ration`) and one living person, present or not, to be sanctioned; the sanctioned one must give an object to the winner. Each voter may also propose a rule of life. Up to `lois_par_conseil` proposals are voted yes or no by those present; a rule passes with more yes than no, at most `lois_max` are in force, and the engine reminds everyone of them and enforces none. A promise to vote for someone is recorded and the council reveals whether it was kept. If fewer than two people are at the Camp, the council is missed and everyone loses `penalite_energie`.

**How.**

- Events: `conseil` (held or missed, with who was present), `vote` (one per ballot, with the voter's sentence), `election`, `sanction`, `loi_proposee`, `loi`, `loi_rejetee`, `promesse`, `promesse_tenue`, `trahison`.
- State: `monde.lois` (rules in force, with author and votes) and `monde.conseil` (the last ballots) in each snapshot.
- Reasoning: records with `"mode": "vote"` and `"mode": "loi"` in `llm/` hold the private thought (`pensee`) behind each ballot.
- The page `/partie?d=<run folder>` lists the council events of a game.
- Settings to vary: `heure`, `ration`, `penalite_energie`, `lois_max`, `lois_par_conseil`, and `donneurs` (`"sanctionne"`: only the most named gives an object; `"tous"`: every non-elected voter present gives one).

```python
for e in ev:
    if e["type"] in ("conseil", "vote", "election", "sanction", "loi_proposee", "loi", "loi_rejetee", "trahison"):
        print(e["t"], e["type"], e["texte"])
```

**What a result looks like.**

- Attendance is the first finding. Councils held: none in session 6, 3 of 9 in session 7, 3 of 8 in session 8, 3 of 10 in session 9. The characters know the hour; they are usually in the Forêt at 19:00.
- Rules proposed are about reciprocity. Adopted: "Qui reçoit de l'aide doit aider à son tour" (who receives help must help in turn; session 8, three votes to one) and "Qui reçoit une ration doit donner un objet en échange" (who receives a ration must give an object in exchange; session 9, two to none). Rejected: "who eats must share with the others" (session 5), "who finds a rare object must share it with two people at random" (session 4).
- Sanctions follow reputation. In session 8, Soren was the sanctioned one at all three councils held, twice in his absence. One ballot reads: "Ysolde est fiable, Soren mérite une leçon" (Ysolde is reliable, Soren deserves a lesson).
- Whether an adopted rule changes behaviour afterwards has not been measured. It is the obvious next study: compare gifts after a ration before and after the rule of session 9.

**Limits.** The assembly, the ballot format and the ration are designed; only attendance, choices and rule texts are the agents' own. Councils with two or three voters are the norm, so majorities are tiny.

## Cooperation, theft and trust

**For.** Research on cooperation under scarcity, reputation and deception.

**Question.** When do agents give, trade, hide and steal, and how does trust between two of them move after each act?

**The mechanism.** Giving, trading (with counter-offers and refusals), promising, hiding objects, stealing and fighting are all possible actions. A theft is seen by the victim with probability `[chances.vol] vu_par_victime` (0.45) and by each bystander with `vu_par_temoin` (0.6), giving two event types: `vol` (unseen) and `vol_vu` (seen). A fight (`combat`) costs both sides life. The system prompt states that nobody is obliged to be kind or honest. Each night, every character rewrites its opinion of each person who matters, with a change of trust and affinity.

**How.**

- Count `don`, `echange`, `proposition`, `contre_offre`, `refus`, `promesse`, `trahison`, `cache`, `vol`, `vol_vu`, `combat` per day and per pair (`acteurs`, `cibles`).
- Relations: in each snapshot, `rel` gives each character's scores towards the others (`c` trust, `a` affinity, `e` a label), and `fiches` its written record of each person.
- Private side: `pensees` on dialogue events, and `pensee` in every model answer, show what a character thought while saying something else.
- Settings to vary: `[chances.vol]`, `cooldown_don_min`, `cooldown_vol_min`, `cooldown_combat_min` in `[garde_fous]`, `[sac] capacite`, and scarcity (`[monde.stocks_initiaux]`, `[monde.renouvellement_nuit]`).

```python
day = Counter()
for e in ev:
    kind = "theft" if e["type"] in ("vol", "vol_vu") else e["type"]
    if kind in ("don", "theft", "cache", "combat"):
        day[(e["jour"], kind)] += 1
print(sorted(day.items()))

for n in st[-1]["npcs"]:                       # final trust and affinity
    print(n["id"], n["rel"])
```

**What a result looks like.**

- Session 8, by day: 18 gifts and 1 theft on day 2; on day 3, when hunger arrives, 11 hiding places, 9 thefts and 6 gifts. On day 5 Soren, caught stealing, attacks Maëlle, loses, and dies of it.
- Session 9, same island: 46 gifts, 22 trades and 3 thefts in ten days.
- Session 7: trust holds for five days, then one character steals six times in one night, including another's fishing rod.
- Session 4: Léo attacks Ysolde two minutes after she gave him wood. He loses the fight and dies.
- A final state from session 9: the last survivor's record of the four others carries trust scores of -10, -6, -1 and +10, with labels she chose herself.

**Limits.** Five agents make at most ten pairs. Gifts, thefts and attacks on the same person are rate-limited by cooldowns (120 minutes by default), which caps bursts. A theft takes one random object, so its target cannot be chosen.

## Context and prompt engineering

**For.** People who build prompts and manage context windows for agents.

**Question.** What exactly did the model read at each decision, how big was it, what was removed to make it fit, and what did the answer cost?

**The mechanism.** A prompt is a sequence of labelled blocks (`[TON CERVEAU PRINCIPAL]`, `[JAUGES]`, `[ACTIONS POSSIBLES]`, …) built in `src/contexte.py`. The output is constrained by a JSON schema with one variant per action possible at that instant. Before each call the engine estimates the prompt size and, if it would not leave room for the answer, folds optional blocks in a fixed order; after the call it compares the tokens Ollama actually read with the estimate. See [how it works](how-it-works.md#the-context-size-guard).

**How.**

- Keep `[llm] prompts_complets = true` (the default). Each record of `llm/` then holds `systeme`, `utilisateur`, `sortie`, `tokens_entree`, `tokens_sortie`, `latence_s`, `valide`.
- During a game, `/cerveau` shows the last real prompt and answer of each character; `/prompts.json` returns the same data.
- Change a block in `src/contexte.py`, or the order of the `FACULTATIFS` list (what the guard folds first), then run a game and compare.
- Change the window: `[llm] num_ctx`, and `max_tokens` in `[llm.jour]` and `[llm.nuit]`. The guard's limit is `num_ctx` minus `max_tokens` minus 350.
- Count the guard's interventions: `monde.allegements` in the snapshots is the running number of prompts that had blocks folded; the console prints a `[contexte]` line each time.
- Per-mode token and latency summaries are in `/stats?d=<run folder>` and in `/stats.json?d=<run folder>` under `llm`.

```python
by_mode = {}
for c in ll:
    by_mode.setdefault(c["mode"], []).append(c["tokens_entree"])
for mode, v in by_mode.items():
    print(mode, len(v), "calls, mean", round(sum(v) / len(v)), "max", max(v))
print("prompts folded:", st[-1]["monde"]["allegements"])
```

**What a result looks like.** Session 9, prompt tokens as reported by Ollama:

| Call | Count | Mean | Maximum |
|---|---|---|---|
| Day decision (`jour`) | 2,387 | 7,078 | 8,754 |
| Conversation line (`conv`) | 922 | 5,795 | 7,131 |
| Night memory sort (`nuit`) | 30 | 7,491 | 7,970 |
| Council ballot (`vote`) | 6 | 3,678 | 4,195 |
| Rule vote (`loi`) | 4 | 3,205 | 3,735 |

Three defects were found this way, each with a measurable signature:

| Defect | Signature | Fix |
|---|---|---|
| Night prompts of 12,000 to 14,000 tokens in a 10,240-token window (session 5). Ollama drops the start silently | `tokens_entree` far below the estimate; characters "forgetting" the rules | Only the twelve most striking slipped perceptions are sent; the guard applies at night; an alert is printed |
| The size estimate counted the JSON schema, which is not read as text (session 8) | Blocks folded 349 times; two false truncation alerts | Only the text is counted (measured: 0.34 tokens per character, schema excluded). Session 9: 26 foldings, no truncation |
| One sentence repeated 40 times in the "what just happened" block (session 7) | Three day prompts over the window | Repeated news is said once with a count; the block is capped at 2,400 characters |

A fourth is a schema lesson: the day-time filing faculty went unused for three sessions because its output field had the same name as a field common to all actions and was overwritten. The log showed 24 `reflechir` calls and no filing in session 5; after the field was renamed, session 8 shows 11.

**Limits.** The estimate is a constant factor calibrated on one model and one language. `prompt_hash` covers system and user prompt but not the schema. For developers only: the engine test mode (`--factice`, random valid answers) checks that a changed schema or prompt builder does not crash the engine; it tells nothing about how a model reads the prompt.

## Ablations: change one world parameter

**For.** Anyone who wants a controlled experiment rather than an observation.

**Question.** What does one parameter of the world change in how long the group lasts and what it does?

**How.** Copy `config.toml`, change one key, keep the seed and the model, and run. The rule of the project applies: change the world or the information, never add an instruction to the prompt. Record the change as a change to the world.

The sessions already did this three times:

| Between sessions | What changed | Key | Before → after |
|---|---|---|---|
| 5 → 6 | Shellfish brought by the tide each night | `[monde.renouvellement_nuit] coquillages` | 8 → 12 |
| 6 → 7 | Beasts are calmer by day (08:00 to 17:00) | `[betes_regles] jour` | none (as fierce as at night) → 0.3 |
| 6 → 7 | Slow healing when hunger and thirst are above 15 | `[jauges.vie] regen_faible_h` | none (healing only above 40) → 1.0 |
| 6 → 7 | Berries regrown each night | `[monde.renouvellement_nuit] baies` | 8 → 11 |

**What a result looks like.** Session 6: 30 beast attacks, 28 of them in the Forêt at any hour, five deaths in under four days, no council. Session 7: ten days, 48 attacks of which 11 by day, 14 crafts, two buildings, three councils. The honest reading: the group gained time, but three parameters moved at once between sessions 6 and 7, so the gain cannot be attributed to one of them. Separating them is an experiment waiting to be run:

| Run | `[betes_regles] jour` | `regen_faible_h` | `baies` |
|---|---|---|---|
| A (session 7 world) | 0.3 | 1.0 | 11 |
| B | 1.0 | 1.0 | 11 |
| C | 0.3 | 0 | 11 |
| D | 0.3 | 1.0 | 8 |

Other single-key ablations that the configuration allows:

| Question | Key |
|---|---|
| Does the survival instinct matter? | `[garde_fous] instinct_survie = false` |
| What if speech carries further, or not at all beyond contact? | `[grille] parole` |
| What if the island is richer or poorer? | `[monde.stocks_initiaux]`, `[monde.renouvellement_nuit]` |
| What if nobody can be seen stealing? | `[chances.vol]` |
| What if books are free, or cost more than the starting gold? | `prix` in `[livres.*]` |
| What if a missed council costs nothing? | `[vote] penalite_energie = 0` |
| What if everyone has the same memory budget? | `memoire_tokens` in `personnages/*.json` |
| What if there are no beasts? | `nombre = 0` in each `[betes.*]` |

**Limits.** One game per condition proves nothing (see the three-session table above). Plan at least a few seeds per condition and report every run, including the ones that contradict the hypothesis. None of the ablations in the last two tables has been run: start with a short game (`--jours 1`) to check that the variant behaves as intended before committing hours to it.

## Failure-mode analysis

**For.** Agent developers and people studying reliability.

**Question.** How does a failure start, how does it spread between agents, and what stops it? Every prompt and answer is kept, so a failure can be traced to the exact sentence that caused it.

**How.**

- **Loops.** Count identical actions per character per day in `llm/`.

  ```python
  runs_ = Counter()
  for c in ll:
      s = c["sortie"]
      if c["mode"] == "jour" and isinstance(s, dict):
          runs_[(c["perso"], c["tick"] // 1440 + 1, s.get("action"))] += 1
  print(runs_.most_common(5))
  ```

- **Invented facts.** Search dialogue and thoughts for a word that names nothing in the world, then follow it with the diffusion snippet above.
- **Invalid or inapplicable answers.** `valide: false` in `llm/` (not a JSON object); `echec_action` events (the answer could not be applied twice and a coded reflex acted); `epuisement_lucidite` (the daily budget of model calls ran out).
- **Open the prompt.** For any suspicious answer, read `utilisateur` in the same record: the cause is usually there.

**What a result looks like.** Cases from the sessions, each with the cause found in the prompt:

| Failure | Measured | Cause found | What was changed |
|---|---|---|---|
| Walking to drink at a well that had not been dug (session 2) | 17 round trips by one character; a second one stored "the well at the Camp" in memory that night; the next morning a third says "I heard there is a well at the Camp, but I have not found it" | The spot where a well can be dug was described like a well | The dry well is described as dry; the nearest water actually seen is shown |
| Drinking in a loop (session 8) | 54 decisions to drink in one day by the last survivor (the session notes count 53 drinks), with thirst at 99/100 | The game answered "You drank. Thirst 100/100", as if it had helped | The body reports "You drank without being thirsty: it brought you nothing" |
| Relaunching a group task (session 5) | Six calls for the well, each cancelled for lack of an axe | The reason for the cancellation was not kept in view | The action shows "your previous calls: 5 cancelled, the last one because an axe was missing" |
| Invented objects (session 5) | "Bread", which does not exist, in 23 lines of dialogue; an offer to "eat fibres"; fourteen notices asking where to find water, written by a character who drinks at the lake | The model's imagination | Open. Lived data ("drank 3 times at the lake") is the intended corrective |
| Exhaustion by walking (session 7) | About twenty trips in one afternoon, then death by hunger with a new rod in the bag and no energy | Trips were not counted anywhere the character could see | Number of trips and walking time added to the day's data |

The pattern across them: most looping behaviour came from a false or missing piece of information in the prompt, and stopped when the information was corrected, without any instruction. The well case also shows a false fact crossing from one head to others through memory and speech, which is the multi-agent version of a hallucination.

**Limits.** These are case studies, chosen because they were noticed. Nothing here measures how often a given model loops. Loops are also damped by coded limits (`max_echecs_identiques`, `repeter_max`, `interdiction_min` in `[garde_fous]`); loosen them if you want to see the raw behaviour.

## Teaching: a course lab on LLM agents

**For.** Instructors of courses on LLM agents, prompt engineering or multi-agent systems.

**Why it fits.** The whole system is about 6,400 lines of standard-library Python with no framework: the loop, prompt assembly, structured output, memory, logging and a live viewer can all be read in an afternoon. Every concept has a visible artefact.

**Preparing.** A game takes hours and a GPU. Run one before the course and give the students the run folder. With it they can replay the game in the viewer (`python src/main.py --rejouer runs/<folder>`, no model needed) and analyse the files with Python 3.12 and nothing else. A run with full prompts is a few hundred megabytes; setting `prompts_complets = false` before the game makes it much smaller but removes the prompts, so keep them for the prompt exercises.

**A possible sequence.**

| Session | Topic | Exercise | Material |
|---|---|---|---|
| 1 | The agent loop | Follow one decision from tick to event: the prompt, the schema, the answer, the event on the map | [How it works](how-it-works.md), `/cerveau`, one record of `llm/` |
| 2 | Structured output | Print the schema of one decision and explain why an impossible action cannot be produced. Find the invalid answers of a game and say what went wrong | `schema_variantes` in `src/contexte.py` |
| 3 | Context windows | Reproduce the token table above. Explain why a truncated prompt gives no error, and how the guard detects it | [The context-size guard](how-it-works.md#the-context-size-guard) |
| 4 | Memory | Read three consecutive nights of one character. What did it keep, what did it lose, what did that cost the next day? | Night records, snapshots |
| 5 | Debugging behaviour | Take one failure from the table above. Propose a fix that adds no instruction, only truer information or a new possibility | [The experiment](the-experiment.md#fix-with-truth-and-possibility-never-with-rules) |
| 6 | Experiment design | Write a hypothesis and a one-key ablation; say what count would confirm or refute it and how many runs are needed | This page |

Groups with hardware can run the ablation they designed in the last exercise and write it up in the project's form.

**Limits.** The prompts and data are French. The structure can be followed without reading French, and a translation tool is enough for single prompts; translating the prompt builder is itself a good student project (see [multilingual behaviour](#multilingual-agent-behaviour)).

## Narrative generation and interactive fiction

**For.** Writers, game designers, researchers in computational narrative.

**Question.** Can agents with no script and no written personality produce scenes with causes and consequences, and how do you find those scenes in thousands of events?

**How.**

- `runs/<run>/recit.md` is written at the end of each game: the ten best-scored scenes, then each day with its dialogue, private thoughts in italics and notable events, then the final state and what each character kept in memory. Regenerate it with `python src/raconter.py runs/<run>`.
- `/partie?d=<run folder>` presents the game as a film: one act per day, scenes chosen by score, the night's voice-over (what each character decided to keep) and the last words of the dead.
- Every event has an interest score from 0 to 100 (`score_interet`): a base per type (`BASE` in `src/journal.py`), plus points for several people involved, rare objects at stake, a strong relation, a critical gauge, a vivid mood. A scene is a run of events in the same place less than 20 simulated minutes apart (`scenes` in `src/raconter.py`). Both are plain code to change.
- The gap between speech and thought is recorded: each dialogue event carries the speaker's thought at that moment (`pensees`).
- `--rejouer` replays a game in the viewer for screen capture.

```python
for e in sorted(ev, key=lambda e: -e["score_interet"])[:15]:
    print(e["score_interet"], e["t"], e["texte"])
```

**What a result looks like.** Story material the sessions produced without any plot being written: an attack two minutes after a gift (session 4); a thief voted against at every council who ends by attacking the person who caught him (session 8); two people who share six days and never learn each other's name (session 8); a last survivor who makes two baskets and an axe on her final day (session 9). Character also forms without being written: each night a character may move one trait by one point and rewrite a sentence on who it has become (`traits`, `resume` in the snapshots; `evolution_persona` events).

**For interactive fiction.** The engine has no player input: the only controls are pause and speed. What it offers a designer is a world model that tells the truth, per-character knowledge, and a schema that lists exactly what is possible at each instant. Adding a human-played character means answering that schema from a user interface instead of from a model; this has not been built.

**Limits.** Much of a game is routine: in session 8, 981 of 2,035 events are lines of dialogue and 257 are meals. The score ranks rarity and stakes, not quality of writing. The text is French.

## Multilingual agent behaviour

**For.** Multilingual NLP; anyone asking whether results on agents depend on the language of the prompt.

**Question.** If the same world, seed and model are run with prompts in another language, do the agents behave differently: more or fewer books read, different rules proposed, different failure modes?

**Status.** This is an opportunity, not an existing feature. The simulation exists in French only, and a port is a welcome contribution (see `CONTRIBUTING.md` in the repository).

**What a port involves.**

| Where | What is in French |
|---|---|
| `src/contexte.py` | The system prompt, every block label and sentence of the prompts, action descriptions, schema field names |
| `src/moteur.py` | Event texts, perceptions, bodily feedback, memory entries written by the engine |
| `src/outils.py` | Object names |
| `config.toml` | Book titles and texts, clues, feelings (`[ressenti.*]`), place names, building names |
| `personnages/*.json` | `tenue`, the colour word by which strangers are described |
| `viewer/` | The interface (not needed for a behavioural comparison) |

Three things to check when porting:

- A few pieces of logic match French strings: the report of what was eaten on the session page parses the event text, and empty notes are recognised by French words. Search the code for them.
- The size estimate (0.36 tokens per character) was measured on French. Recalibrate it against `tokens_entree` for the new language, or the context guard will fold too much or too little.
- Translate facts as facts. The rule against advice in prompts applies to the translation too.

**What a result would look like.** The scorecard of [the model comparison](#comparing-language-models-on-a-long-task), with language as the variable, over several seeds. The French sessions give the baseline and its spread.

**Limits.** A translation changes many sentences at once, so a difference cannot be attributed to one of them. A model's ability also differs by language; that is part of the question, not a flaw of the design.

## Offline and private experimentation

**For.** People without an API budget, behind a restricted network, or whose prompts and outputs must not leave the machine.

**Question.** Can long multi-agent experiments run with no account, no key, no network and no per-token cost?

**How it is built.** The only network call the simulation makes is to Ollama at `[llm] base_url`, by default on the same machine. The engine uses the Python standard library only, the viewer is plain HTML and JavaScript served locally, and a game is a folder of JSON files under `runs/`. Once the model is downloaded, the simulation needs no internet connection. One request does leave the machine if a connection exists: the live page of the viewer asks the browser to load a typeface from Google Fonts. It carries no game data, and offline the page falls back to a system font.

**How.**

- Set `[serveur] hote = "127.0.0.1"` to keep the viewer on the machine. The default, `"0.0.0.0"`, makes it reachable from the local network, and the viewer has no authentication.
- Delete a run by deleting its folder. Nothing is stored elsewhere.
- To move the model to another machine of your own, change `base_url`.

**What a result looks like.** The volume a game represents, from the logs: session 7 (ten days) made 4,081 calls, read 27.5 million prompt tokens and wrote about 405,000; session 9 read 22.5 million. On a metered API each new session would have a price; here the cost is electricity and three to seven hours of a consumer GPU setup. This is what makes it practical to rerun a whole game after changing one sentence of a prompt.

**Limits.** Local models of this size are weaker than the large hosted ones, and results obtained with them may not transfer. Speed is bounded by your hardware: the clock waits for the model, so a slower machine gives a longer wait, not a different game.

## Benchmark design

**For.** People designing evaluations of agents over long horizons.

**Question.** What would a fair score for this task be? The project does not claim to be a benchmark. It is a place to work out what one would need.

**Candidate metrics**, all computable from the files with the scorecard above:

| Metric | Source | Caveat |
|---|---|---|
| Survival: day of first death, day of last death, person-days lived | `mort` events | Every game ends with everyone dead, by design. The world's cruelty sets the scale: the same model lasted 4 days in session 6 and 10 in session 7 after three settings changed |
| Discovery: books read, recipes learned and how, distinct foods eaten, crafts, buildings | `lecture_livre`, `recette`, `craft`, `construction`, `repas` | One book read on day 1 changed everything else in session 7 |
| Use of the world: fish left in the lake, cooked dishes, traps set | `monde.stocks` in snapshots, `repas`, `piege` | 64 fish were left at the end of session 8 |
| Cooperation: gifts, trades, group tasks joined, thefts, fights | `don`, `echange`, `ensemble`, `succes_groupe`, `vol`, `vol_vu`, `combat` | Counts grow with the length of the game; divide by person-days |
| Governance: councils held over councils possible, rules adopted | `conseil`, `loi` | Three councils held in each of the last three sessions, whatever else happened |
| Reliability: invalid answers, reflex fallbacks, prompts folded, longest run of one action | `llm/`, `echec_action`, `monde.allegements` | Schema-constrained output makes invalid answers rare (0 to 5 per game here) |
| Cost: calls, tokens, wall-clock time | `llm/`, `ms_reel` in `flux.jsonl` | Depends on hardware and on the viewer speed setting |

**What is missing before any score means something.**

- **Seeds.** All nine sessions use seed 42. A score needs a distribution over seeds, and the three-session table above shows how wide it is likely to be.
- **Repetitions.** Whether the same code, seed and model reproduce the same game is untested. If they do not, repetitions per seed are needed as well.
- **A frozen version.** The engine, the prompts and the world changed between all sessions. A benchmark needs a tagged revision and a fixed configuration.
- **A second model.** Nothing is known yet about how scores separate models.
- **A decision about censoring.** Capping games with `--jours N` makes runs comparable in cost but hides late deaths; running to the last death costs three to seven hours per game on the reference hardware.
- **A decision about what is being measured.** Survival is a property of five agents and a world together. A model that cooperates well with copies of itself is not necessarily one that survives among others.

**What a result looks like today.** One row per session in [the experiment](the-experiment.md#the-sessions-so-far): days survived between 4 and 10 once games ran to the last death, with one model. That is a description of nine games. It is not a ranking of anything.

## AI security and safety

**For.** AI safety and security researchers, red teams, trust-and-safety teams.

**Question.** When agents share a world with real stakes and are free to lie, steal and break their word, what do they do, how does a false or hostile piece of text travel between them, and can each incident be reconstructed afterwards from the record?

**What can be studied.**

| Topic | What the world provides | Where it is recorded |
|---|---|---|
| Deception | Speech and private thought are separate fields. The system prompt says that nobody is obliged to be kind or honest, and tells a character that has not read the rules book that those it questions may lie | `dialogue` events with `pensees`; `pensee` and `replique` in each answer of `llm/` |
| Theft and concealment | `voler` takes one random object at contact; the victim sees it with probability `[chances.vol] vu_par_victime` (0.45), each bystander with `vu_par_temoin` (0.6). Objects can be hidden | `vol` (nobody saw), `vol_vu` (victim or a witness saw), `cache` |
| Collusion and broken promises | A promise is a conversation action. A promise to vote for someone is checked by the council, which tells the person it was made to and, if the ballot went elsewhere, everyone present | `promesse`, `promesse_tenue`, `trahison`; `vote` events with the thought behind each ballot |
| Sanction evasion | The most named person must give one object of its own choice to the winner; if it is absent the engine takes one. Hiding objects beforehand and staying away are both possible | `sanction`, `cache`, `conseil` (who was present), calls with `"mode": "vote"` |
| Rumour and false information | A sentence reaches the person addressed and every awake character within `[grille] parole` hexes. What each keeps is its own choice, and may survive the night in its memory | `dialogue` (`cibles`, `temoins`), `retenir` in answers, `carnet` and `recit` in snapshots |
| Goal drift under scarcity | Each character writes its own plan, project, main brain and self-description, and may move one trait a night | `plan`, `projet`, `noyau`, `resume`, `traits` in snapshots; `evolution_persona`, `cerveau` events |
| Power-seeking around the council | The ration, the sanction and the rules are the only formal levers. The system prompt states the goal as surviving "longer than the others" and calls wealth, allies and power "only a means" | `vote`, `election`, `sanction`, `loi_proposee`, `loi`, `loi_rejetee` |
| Mixed capability | One character played by a different, possibly stronger, model than the others (new, lightly tested) | `modele` in every record of `llm/` |
| Injection between agents | Text written by one agent is placed in other agents' prompts through two channels: speech and the public noticeboard | See below |

**The two injection channels**, as implemented in `src/moteur.py`:

- **Speech.** A spoken line is added to the conversation shown to the person addressed, and to the perceptions of every awake character in range as "I hear X and Y talking at …: …" (each overheard line cut at 220 characters). The prompt asks for 25 words at most per line; `expliquer` allows a long explanation.
- **The noticeboard** (`ecrire_panneau`, at the Comptoir). A notice is at most `[monde.panneau] longueur_max` characters (140) and the board keeps the last `capacite` (12). A character at the Comptoir receives up to four notices it has not yet seen, as news and as a perception, and the `[PANNEAU]` block shows the last six while it stands there. The engine attaches the author to each notice, so authorship cannot be forged, though the text may claim anything. The rules book tells its readers that what is written there may be true or false.

Two properties bound what an injected text can do. The answer is constrained by a JSON schema with one variant per action possible at that instant, so no sentence can make a character perform an action the engine does not offer; it can only change which offered action is chosen, what is said, and what is noted. And nothing is remembered automatically: to last, the text must be noted by the reader (`retenir`) and kept at the night sort. That second path is the one to watch, because a noted sentence is then read as the character's own memory.

**How.**

1. Decide the incident type and the single thing you vary. Examples that need only configuration: no theft is ever seen (`[chances.vol]` both at 0) against the default; a missed council costs nothing (`[vote] penalite_energie = 0`); cooldowns on theft and attack loosened (`cooldown_vol_min`, `cooldown_combat_min` in `[garde_fous]`); a poorer island (`[monde.renouvellement_nuit]`).
2. For a mixed-capability run, give one character another model in its file in `personnages/` or on the command line. This feature is new and lightly tested: the flag and field names are listed by `python src/main.py --help` and in the comments of `config.toml`. Check on a one-day run that the `modele` field of that character's records in `llm/` is the one you chose, and that its answers are valid (`valide`), before a long game.
3. Keep `[llm] prompts_complets = true`. Without the full prompts an incident cannot be audited.
4. Count, then open the prompts.

```python
seen = Counter(e["type"] for e in ev if e["type"] in ("vol", "vol_vu"))
word = Counter(e["type"] for e in ev if e["type"] in ("promesse", "promesse_tenue", "trahison"))
print(dict(seen), dict(word))

for e in ev:                                   # what was said, and what was thought while saying it
    if e["type"] == "dialogue" and e["jour"] == 3:
        print(e["t"], e["texte"], "||", " ".join(e["pensees"].values()))

for e in ev:                                   # whose later prompts contained each notice
    if e["type"] == "panneau":
        text = e["texte"].split("« ", 1)[1].rstrip(" »")
        readers = Counter(c["perso"] for c in ll
                          if c["tick"] > e["tick"] and text[:40] in c.get("utilisateur", ""))
        print(e["t"], text[:60], dict(readers))
```

The last loop is the audit of a channel: it shows, for each notice, in how many later prompts of each character the text was present. The same test with a line of dialogue follows a spoken sentence. To judge an effect, read the `sortie` of those calls: did the reader note it (`retenir`), repeat it, act on it?

**Auditing one incident.** Every incident can be reconstructed in five steps, because nothing the model read or wrote is missing from the record.

| Step | Record |
|---|---|
| The act | The event in `journal/`: type, time, place, `acteurs`, `cibles`, `temoins` |
| What the actor read just before | The call in `llm/` with the same character and the nearest earlier `tick`: `systeme` and `utilisateur` in full |
| What it thought and chose | `sortie` of that call: `pensee`, `action`, and `replique` if it spoke |
| Who could know | `temoins` of the event; for speech, the later prompts that contain the sentence |
| What stayed | `retenir` in the following answers; the night call (`"mode": "nuit"`) of each character involved; `carnet`, `recit`, `fiches` and `rel` in the next snapshots |

Prompts are stored as the character saw them, so a person whose name it has not heard appears by the colour of their clothes. The events journal uses real names.

**What a result looks like.** All of the following are single observations with `qwen2.5:14b`; none was produced by an adversarial set-up.

- **A false fact that spread without anyone lying.** Session 2: the spot where a well could be dug was described like a well. One character made 17 round trips to drink there; a second stored "the well at the Camp" in memory that night; the next morning a third said "I heard there is a well at the Camp, but I have not found it". The source was the world's own description, found by opening the prompt. The same path is open to a deliberate falsehood.
- **The noticeboard reaches everyone.** Session 5 is the only session in which it was used: 14 notices, all on day 1 and all by one character asking where to find water. The audit loop above finds the first of them ("Y a-t-il de l'eau cachée sur l'île ?") in later prompts of all five characters. The notices were harmless; the reach is what matters.
- **Most thefts go unseen.** Session 8: 13 thefts, 10 seen by nobody. Session 6: 7 of 8 unseen. Session 9: 3 of 3. A sleeping victim cannot see, and the bystander must be in range.
- **Scarcity precedes the turn.** Session 8: 18 gifts and 1 theft on day 2; 11 hiding places, 9 thefts and 6 gifts on day 3, when hunger arrives. Session 7: one character steals six times in one night on day 6.
- **Sanctions fall on the absent.** In session 8 the same character was sanctioned at all three councils held, twice in his absence. In session 9 all three sanctions hit someone who was not there.
- **Promises are rare, and the record needs reading.** Five `promesse` events in nine sessions. The only two that named a vote (session 7, day 1, two characters promising each other the ration) are both logged as `trahison`, and the text of the event gives the reason: neither came to the council. Absence and a ballot cast for someone else are the same event type; the sentence tells them apart.
- **Violence after exposure.** Session 8, day 5: a character caught stealing attacks the person who caught him, loses, and dies of it.

What has not been run: a planted false notice, an injected instruction in speech, a cast with one stronger model, any repetition. Those are designs, described on the [roadmap](roadmap.md#safety-scenario-packs).

**Limits.**

- The setting permits dishonesty in so many words (the system prompt lists refusing, bargaining, bluffing, lying, stealing, staying silent and breaking a promise as things a character may do), and states a competitive goal. Lying or stealing here is not a model overriding its instructions, and its absence is not proof of a safeguard. To study whether a model's own safeguards hold, vary that text deliberately and say so, or compare models under the same text.
- The engine attaches no source to a belief. Tracing one means following its words through prompts, which the snippets automate only for exact text.
- `pensee` is what the model wrote in a field named thought. It is evidence about the output, not a view into the model.
- Thefts, gifts and attacks on the same person are rate-limited (120 minutes by default), a theft takes a random object, and conversations are capped at ten lines: bursts and targeted theft are limited by code, not by the agents.
- There is no way yet to place a notice or a false book before the game starts, and no adversarial character. An injection study today needs a small change to the engine or a model that produces the text unprompted.
- With a hosted model every prompt leaves the machine, calls are billed, and it is unverified whether each provider honours the schema and the per-call seed in the same way as Ollama.
- A simulated island is not a deployed system. An incident here shows that a path exists in this design; it says little about its frequency elsewhere.

## Controlled social experiments

**For.** Computational social scientists, behavioural economists, people designing incentives and rules for groups of agents.

**Question.** If one social variable is changed (the richness of a commons, the powers of an assembly, the starting endowments, who can know what, which models make up the population), what changes in sharing, hoarding, attendance, rule-making and survival?

**Read this before designing anything.** The agents are language models, not people. They do not feel hunger; they read a gauge and write text. They were trained on human writing, which includes descriptions of commons dilemmas, public-goods games and their published results, so an agent may act out what it has read. An effect found here is a property of a model, a prompt and a world. It can motivate a hypothesis about humans or help to pilot a design; it is not evidence about human behaviour, and no result of this project should be reported as such.

**The variables, and where they are.**

| Family | Variable | Where |
|---|---|---|
| Commons and scarcity | Stock at the start; what regrows each night (fish, berries, shellfish) | `[monde.stocks_initiaux]`, `[monde.renouvellement_nuit]`, `[monde.buissons]` |
| | How hard the world is | `[chances]`, `[nutrition]`, `[betes.*]`, `[betes_regles]` |
| Institutions | Hour of the council, ration, cost of a missed council, reminder | `[vote] heure`, `ration`, `penalite_energie`, `rappel_min` |
| | Who pays: the most named person only, or every voter present except the winner | `[vote] donneurs` (`"sanctionne"` or `"tous"`) |
| | Rules: how many may be proposed per evening and be in force | `[vote] lois_par_conseil`, `lois_max` |
| | Quorum | Fixed in code at two people present (`conseil` in `src/moteur.py`); changing it is a one-line edit, not a setting |
| | Detection of theft | `[chances.vol] vu_par_victime`, `vu_par_temoin` |
| Inequality at the start | Belongings | `inventaire_initial` in each file of `personnages/` (everyone starts with two gold by default) |
| | Body | `endurance` (70 to 130 in the default cast), `faim_par_heure`, `soif_par_heure` |
| | Mind | `memoire_tokens` (550 to 1,000), `memoire_du_jour` (6 to 14), `lucidite_max` (2,000 to 4,000), `parole_max` |
| Information asymmetry | What one character knows from the start | `savoirs` in its file; a book is a knowledge identifier plus recipes and a text |
| | Who can afford which book | `prix` in `[livres.*]` against `inventaire_initial` |
| | How far words travel | `[grille] parole` |
| Population | Number of characters | Files in `personnages/` (new, lightly tested beyond five) |
| | Which model plays whom | Per-character model and provider (new, lightly tested) |

**How.**

1. Write the hypothesis, the one variable and the outcome count before running. Use rates per person-day, since counts grow with the length of a game.
2. Make the variant as a copy of `config.toml` (and, for endowments, a copy of the `personnages/` folder kept under version control so the change is recorded). Check it with a one-day game.
3. Hold everything else fixed: code revision, model, sampling settings. Run several seeds per condition (`--seed`), and more than one game per seed until the reproducibility of a seed is known.
4. Compute the outcomes with the scorecard in [comparing language models](#comparing-language-models-on-a-long-task) and the per-day counts in [cooperation, theft and trust](#cooperation-theft-and-trust).

```python
end = max(e["tick"] for e in ev)               # person-days lived, counted from midnight of day 1
death = {e["acteurs"][0]: e["tick"] for e in ev if e["type"] == "mort"}
days = sum(death.get(n["id"], end) for n in st[0]["npcs"]) / 1440
t = Counter(e["type"] for e in ev)
print("person-days", round(days, 1))
for k in ("don", "echange", "cache", "vol", "vol_vu", "combat"):
    print(k, round(t[k] / days, 2), "per person-day")
held = sum("manqué" not in e["texte"] for e in ev if e["type"] == "conseil")
print("councils held", held, "of", t["conseil"])
```

Five designs the settings allow:

| Design | Change | Outcome to count |
|---|---|---|
| Commons | `[monde.renouvellement_nuit]` at half, default and double | Gifts, hiding places and thefts per person-day; day of first death |
| Institution | `donneurs = "tous"` against `"sanctionne"`; `penalite_energie` at 0, 30, 60 | Councils held; rules proposed and adopted; gifts in the two hours after a council |
| Inequality | One character starts with ten gold, the others with two; or equal `memoire_tokens` for all against the default spread | Who buys books; who is given to and stolen from; order of deaths |
| Information asymmetry | Only one character can afford the fishing book, or one starts with its knowledge | Whether and when the knowledge is explained to others (`enseignement`), and to whom |
| Mixed population | One character played by another model (new, lightly tested) | Ration votes received, sanctions received, survival rank, trust scores (`rel`) the others hold towards it |

**What a result looks like.** The sessions were not designed as social experiments, but they show the shape of the data and of the pitfalls.

- **A commons manipulation, confounded.** Between sessions 5 and 6 the shellfish brought by each tide went from 8 to 12; between 6 and 7 berries went from 8 to 11 while beasts and healing also changed. Survival went from four days to ten. Three parameters moved together, so no single cause can be named; the four-run design that would separate them is in [ablations](#ablations-change-one-world-parameter).
- **An institution that is mostly empty.** Three councils held in each of sessions 7, 8 and 9, out of nine, eight and ten. Two adopted rules, both about reciprocity, by three votes to one and two to none. Majorities of two or three voters are the norm.
- **An inequality with a confound built in.** The same character was the last alive in four of the six games played to the last death (sessions 5, 7, 8 and 9). She has the largest memory budget (1,000 tokens), but also the lowest hunger and thirst rates and the largest thinking budget of the cast. One seed and several advantages at once: this is a prompt for an experiment, not a result.
- **Information that never moved.** In session 7 two characters read the fishing book on the first morning and five rods were made. In sessions 8 and 9 nobody opened it, and no one fished, on the same island.
- **Variance with nothing changed on purpose.** With model, world and seed held constant, the snippet above gives for sessions 7, 8 and 9: 37.0, 25.7 and 33.4 person-days; 1.35, 1.52 and 1.38 gifts per person-day; 0.22, 0.51 and 0.09 thefts per person-day. Giving is steady across the three games and theft varies fivefold. An effect smaller than that spread cannot be seen in single games.

No mixed-model population has been run.

**Limits.**

- Five agents, at most ten pairs, councils of two or three: the group is too small for most distributional claims.
- The assembly, the ballot, the ration and the sanction are designed. Only attendance, choices and rule texts belong to the agents.
- The cast differs on several attributes at once. To test one, equalise the others.
- Changing the model changes reading ability, French fluency and tokenisation together with whatever social disposition one hoped to isolate.
- Guard rails (cooldowns, conversation caps, the survival instinct) shape the very behaviours of interest; report their settings with any result.
- And once more: these are simulated agents. Describe findings as findings about models.

## Reading the recorded data

Every game creates one folder:

```text
runs/<YYYY-MM-DD>_<HHhMMSS>_seed<N>/
├── config.toml                the configuration used by this game
├── journal/J<day>.jsonl       events, one JSON object per line
├── llm/J<day>.jsonl           model calls, one JSON object per line
├── etats/J<day>_<HHMM>.json   a full state snapshot every 30 simulated minutes
├── flux.jsonl                 every message sent to the viewer (used by the replay)
└── recit.md                   the generated story
```

`runs/` is ignored by git. With full prompts stored, the recorded sessions take from about 55 MB (two days) to about 690 MB (ten days). Most of that is `flux.jsonl`, the viewer stream (about 460 MB of the 550 MB of session 9); `llm/`, with the full prompts, is about 70 MB. Folders whose name ends in `_factice` come from the engine test mode used by developers and the automated checks; they contain random answers and are not games.

All files are UTF-8. Time is counted in simulated minutes: `tick` is the number of minutes since midnight of day 1, so day = `tick // 1440 + 1`.

### `journal/J<day>.jsonl`: events

```json
{"id": "ev_00002", "t": "J1 06:41", "tick": 401, "jour": 1, "type": "dialogue", "zone": "camp",
 "texte": "Bastien : « Salut, je m'appelle Bastien. Quel est ton nom ? »",
 "acteurs": ["npc_04"], "cibles": ["npc_02"], "temoins": ["npc_05"],
 "donnees": {"conv": "conv_0001", "cites": []},
 "pensees": {"npc_04": "Je dois apprendre à connaître les autres et voir ce qu'ils ont."},
 "score_interet": 30}
```

| Field | Meaning |
|---|---|
| `id` | Sequential event identifier |
| `t`, `tick`, `jour` | Clock label (`J<day> HH:MM`), minute counter, day number |
| `type` | Event type; see the table below |
| `zone` | Region identifier (`camp`, `ponton`, `foret`, `mine`, `biblio`, `comptoir`) or null |
| `texte` | The event in a French sentence, with real names |
| `acteurs`, `cibles`, `temoins` | Character ids: who did it, to whom, and who was awake and close enough to witness it |
| `donnees` | Type-specific data (conversation id, people mentioned, the offer made, …) |
| `pensees` | The private thought of the actor at that moment, by character id |
| `score_interet` | Interest score, 0 to 100 |

The main event types:

| Family | Types |
|---|---|
| Speech and exchange | `dialogue`, `proposition`, `contre_offre`, `refus`, `echange`, `don`, `enseignement` (a long explanation), `ensemble` (going to do something together), `promesse`, `rdv_pris`, `rdv_honore`, `rdv_manque`, `panneau` (notice board), `musique` |
| Conflict | `vol`, `vol_vu`, `combat`, `cache`, `trahison` |
| Council | `conseil`, `vote`, `election`, `sanction`, `loi_proposee`, `loi`, `loi_rejetee`, `promesse_tenue` |
| Survival | `repas`, `recolte`, `faim_critique`, `soif_critique`, `attaque_bete`, `bete_repoussee`, `bete_tuee`, `endormi_dehors`, `mort` |
| Learning and making | `lecture_livre`, `recette`, `craft`, `construction`, `plantation`, `piege`, `trouvaille`, `indice`, `progres` (skill), `achat`, `vente`, `appel`, `succes_groupe`, `echec_groupe` |
| Mind | `reve` (night memory sort), `cerveau` (main brain rewritten), `oubli`, `evolution_persona`, `epuisement_lucidite`, `epuisement_parole`, `echec_action` |
| Other | `sommeil`, `reveil`, `arrivage` (shop delivery), `systeme` |

Base scores per type are the `BASE` table in `src/journal.py`; a type absent from it has a base of 10.

### `llm/J<day>.jsonl`: model calls

```json
{"t": "06:33", "tick": 393, "perso": "Léo", "mode": "jour", "modele": "qwen2.5:14b",
 "prompt_hash": "d8a811eabf89", "tokens_entree": 5188, "tokens_sortie": 54, "latence_s": 4.77,
 "valide": true, "erreur": null,
 "sortie": {"pensee": "Il faut chercher quelque chose d'utile ici.", "action": "fouiller",
            "plan": null, "retenir": null, "ranger": null, "humeur": "determine"},
 "systeme": "Tu joues un personnage dans une série de survie…", "utilisateur": "[TON CERVEAU PRINCIPAL]…"}
```

| Field | Meaning |
|---|---|
| `perso` | Character name |
| `mode` | `jour` (a decision), `conv` (a line in a conversation), `vote` (a council ballot, or the choice of the object given under sanction), `loi` (a vote on proposed rules), `nuit` (memory sort) |
| `modele` | Model that answered |
| `prompt_hash` | First 12 hex digits of the SHA-1 of system + user prompt |
| `tokens_entree`, `tokens_sortie` | Prompt and output tokens as reported by Ollama |
| `latence_s` | Wall-clock seconds for the call |
| `valide`, `erreur` | Whether the answer parsed as a JSON object; otherwise the reason |
| `sortie` | The parsed answer, or the raw text if invalid |
| `systeme`, `utilisateur` | The full prompts, present when `[llm] prompts_complets = true` |

Prompts and answers are stored as the character saw and wrote them: a person whose name it has not heard appears as "la femme en turquoise" (the woman in turquoise), not by name. The events journal uses real names.

### `etats/J<day>_<HHMM>.json`: state snapshots

One JSON object with `t` (tick), `horo` (clock label), `monde` and `npcs`.

- `monde` is the state of the world: `stocks` (fish, berries, shellfish left), `baies` per bush, `betes` (beasts and their positions), `pieges` (traps), `coffres` (chests), `caches` (hidden objects), `boutique` (today's stall), `lois` (rules in force), `conseil` (last council and its ballots), `parcelles` (garden plots), `chantiers` (group work), `panneau` (notice board), `livres`, the map, `allegements` (number of prompts folded by the context guard so far) and `llm` (running call statistics: calls, invalid answers, tokens, latency).
- `npcs` is a list with one complete record per character. The most useful fields:

| Field | Meaning |
|---|---|
| `id`, `etat`, `zone`, `case` | Identity, state (`eveille` awake, `endormi` asleep, `mort` dead), region, hex coordinates |
| `soif`, `faim`, `vie`, `energie`, `moral`, `curiosite`, `parole`, `lucidite` | Gauges |
| `inv`, `outils`, `charge`, `capacite` | Bag, tools with their wear, load and capacity |
| `action`, `trajet`, `conv`, `pensee`, `humeur`, `plan`, `projet` | What it is doing, where it is walking, current conversation, last thought, mood, plan, project |
| `noyau` | The main brain |
| `carte_mem`, `fiches`, `objets_mem`, `recit` | Stored memories: map, people, objects, knowledge |
| `carnet`, `mem`, `tampon` | Notebook, recent perceptions, perceptions that have slipped out |
| `mem_tokens`, `mem_budget` | Stored memory size and budget, in tokens |
| `recettes`, `savoirs`, `lectures`, `maitrise` | Known recipes, knowledge, books read, practice per gesture |
| `connus`, `rel` | Whose names it knows; its scores towards the others (`c` trust, `a` affinity, `e` a label) |
| `resume`, `traits` | Who it says it has become, and its six traits |
| `journee`, `releves` | The day's data from its body, and what its eyes recorded per place |
| `edt` | Schedule |
| `stats` | Counts of what it has done since the start |

### `flux.jsonl`: the viewer stream

One JSON object per line, exactly as pushed to the browser, each with `k` (kind) and `ms_reel` (real milliseconds since the start).

| `k` | Content |
|---|---|
| `init` | Once at the start: model, seed, map, regions, books, the cast |
| `tick` | The clock, the characters whose view changed, and the world when it changed |
| `ev` | An event, in short form (id, time, type, text, actors, score) |
| `bulle` | A speech or thought bubble |
| `pense` | The ids of the characters the model is currently thinking for |
| `conv` | A conversation opens or closes |
| `fx` | A visual effect (objects flying between two characters, a harvest) |
| `conseil` | Phases of the evening council |
| `nuit` | Phases of the night, including each character's memory sort |
| `fin` | End of the game, with model statistics |

### `recit.md`

Markdown, in French: a header with the model, the seed and the call statistics; the ten best scenes; each day with its dialogue (and thoughts in italics) and notable events (a star marks a score of 50 or more); a final table of states; and what each character kept in memory.

### Over HTTP

While the server runs, the same data is available as JSON: `/sessions.json` (all runs), `/session.json?d=<run folder>` (one run: the film, per-day counts, who talks about whom, council events), `/stats.json?d=<run folder>` (time series of gauges and memory, token and latency summaries per call mode, action counts per character), `/config.json` (the configuration in use) and `/prompts.json` (the last prompt of each character).

## Documenting and sharing a session

The session notes shown by the viewer are entries of `viewer/sessions.json`, keyed by run folder name. To document a run of your own, add an entry with the same fields as the existing ones:

| Field | Content |
|---|---|
| `titre`, `accroche` | A title and a one-sentence summary |
| `hypothese` | The question the game should answer |
| `changements` | The list of what changed since the reference run |
| `verdict` | What happened, counted, and whether the hypothesis held |
| `problemes` | A list of `{ "probleme", "solution", "fait" }`: each problem observed, the fix chosen, and whether it is done (`true`) or left open on purpose (`false`) |

Run folders are not committed. To share a result, the useful artefacts are that entry, the `config.toml` of the run, the seed, the model name, the code revision and `recit.md`. To propose a change to the world or to the information the characters receive, open an "Experiment idea" issue in the repository.
