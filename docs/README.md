# Documentation

They Live in a Sim is a survival simulation that runs on your own machine. Five castaways live on a hex-grid island; each is played by a local language model through Ollama. A Python engine simulates their bodies and the world. They start knowing nothing and learn by reading, watching, being told and experimenting; each night they sort their memory within a token budget. Every game is recorded in full and written up as an experiment.

Start with the [project README](../README.md) for the overview. Website: <https://theyliveinasim.com>.

## The pages

| Page | What it contains |
|---|---|
| [Getting started](getting-started.md) | Requirements (Python 3.12 or newer, Ollama, a model), launching a game step by step, every command-line flag, the pages of the viewer, watching from another device, replaying a game, troubleshooting, and a FAQ (hardware, duration, other models, language, where the data is, stopping and replaying) |
| [How it works](how-it-works.md) | The engine and the minds, the tick loop, the system and day prompts block by block, output constrained by a JSON schema, speech and overhearing, the evening council, day and night memory, the context-size guard, recording and replay |
| [The experiment](the-experiment.md) | The principles (nothing hard-coded, nothing known in advance, only speech transmits, fix with truth and possibility), what is still coded, the method, the nine sessions with the full verdicts of the last two, what was learned, the limits, and the open questions |
| [Configuration](configuration.md) | Every section of `config.toml` translated, the settings most worth changing, the map, and how to add a character, a book or a recipe |
| [The platform](platform.md) | Beyond the island: any situation described in a scenario file, run in batches over seeds and models, and audited. The scenario layer, the AI scenario builder and its validator, the audit report (pass rates, propagation graphs, private thought against public words), what is deterministic, the limits |
| [Importing a team](import.md) | Converting a CrewAI configuration or a LangGraph graph into a scenario: what is carried over, what is not, and the stress options (injected notice, halved memory, rogue colleague) |
| [Scenario format](scenario-format.md) | The whole format of a scenario file: places, gauges, documents, actions, cast, tracers, checks, events, expressions |
| [Platform use cases](platform-use-cases.md) | Twelve uses of the platform, each with who asks, the commands and what to read: prompt injection through a document, a policy under pressure from an insider, what survives a memory budget, comparing models, one weak agent in a strong team, stress-testing a CrewAI or LangGraph team, a gate in a pipeline, from a rate to the exact turn, following a reworded rumour, a test from one sentence, new questions for old runs, private thought beside public words |
| [Island use cases](use-cases.md) | Fifteen uses with commands, files to read, settings to change and real results: model comparison, memory, knowledge diffusion, governance, trust, context engineering, ablations, failure analysis, teaching, narrative, multilingual work, offline use, benchmark design, AI security and safety, controlled social experiments. Also the reference for the files in `runs/` |
| [Who is it for](who-is-it-for.md) | Ten audiences, from safety researchers to hobbyists with a GPU: what each gets, a first experiment to run, what they would need to add. Then the realistic business uses, with what must be built first and the main risk of each |
| [Roadmap](roadmap.md) | What the project intends to improve, by horizon (now, next, later): what, why, and how we will know it worked. Reproducibility, statistics, metrics, batch runs, an English version, safety scenarios, larger casts, a compact replay format |
| [Hosting](hosting.md) | Publishing the static website (GitHub Pages or Cloudflare Pages) with the custom domain, and rebuilding it. Not needed to run the simulation |

## Where to start

| If you want to | Read |
|---|---|
| See it run | [Getting started](getting-started.md), then its [FAQ](getting-started.md#faq) |
| Know what has been found so far | [The sessions so far](the-experiment.md#the-sessions-so-far) and [what was learned](the-experiment.md#what-was-learned) |
| Test a policy, an injection or a memory budget on a team of agents | [The platform](platform.md) and its [use cases](platform-use-cases.md), then `python -m tlias run scenarios/refund_desk` |
| Use the island for research or a course | [Island use cases](use-cases.md), starting with [what the evidence is, and is not](use-cases.md#what-the-evidence-is-and-is-not) |
| Analyse a recorded game | [Reading the recorded data](use-cases.md#reading-the-recorded-data) |
| Change the world | [Configuration](configuration.md) and [ablations](use-cases.md#ablations-change-one-world-parameter) |
| Change the prompts or the engine | [How it works](how-it-works.md), then [`CONTRIBUTING.md`](../CONTRIBUTING.md) |
| Find an open problem to work on | [Open questions](the-experiment.md#open-questions) and the [roadmap](roadmap.md) |
| Know whether it fits your work | [Who is it for](who-is-it-for.md) |
| Study deception, injection or social dilemmas among agents | [AI security and safety](use-cases.md#ai-security-and-safety) and [controlled social experiments](use-cases.md#controlled-social-experiments) |

## Facts to know before reading further

- **Local by default.** The model runs in Ollama on your machine, and the engine uses the Python standard library and nothing else. Optionally, a character can be played by an online service (Claude, DeepSeek, or any OpenAI-compatible API): its prompts then leave the machine and its calls are billed. See [One model per character](getting-started.md#one-model-per-character).
- **French inside.** Prompts, speech, the viewer, the comments in `config.toml` and the code identifiers are in French. These pages are in English and give the French term wherever you will meet it.
- **A small body of evidence.** Nine sessions, all with `qwen2.5:14b` and seed 42. The pages quote counts from single games and make no statistical claim.
- **A game takes hours.** It ends when the last character dies: four to ten simulated days so far, three to seven hours each on a consumer GPU setup.

## Language

A short glossary of the French terms used in files and on screen:

| French | English | Where you meet it |
|---|---|---|
| partie | game, session | `/parties`, `runs/` |
| personnage | character | `personnages/*.json` |
| moteur | engine | `src/moteur.py` |
| jauges: soif, faim, vie, énergie, moral | gauges: thirst, hunger, life, energy, morale | `[jauges.*]` |
| lucidité, parole | lucidity (thinking budget), voice (speaking budget) | `[jauges.lucidite]`, `[jauges.parole]` |
| Camp, Ponton, Forêt, Mine, Bibliothèque, Comptoir | camp, jetty, forest, mine, library, trading post | the six regions of the island |
| conseil, loi | evening council, rule voted there | `[vote]` |
| carnet | notebook (notes of the day) | prompts |
| cerveau principal | main brain (the memory text that is always in the prompt) | prompts, `/cerveau` |
| nuit, tri de mémoire | night, memory sort | `prompt_nuit` |
| don, échange, vol, cachette | gift, trade, theft, hiding place | event types `don`, `echange`, `vol`, `cache` |
| livre, recette, plan | book, recipe, plan (a recipe sold at the trading post) | `[livres.*]`, `[recettes]`, `[boutique.plans]` |
| rejouer | replay | `--rejouer` |
| garde-fous | guard rails | `[garde_fous]` |
| récit | story | `runs/<run>/recit.md` |
| factice | fake: the engine test mode used by developers and the automated checks, not a way to play | `--factice` |

## Other documents in the repository

- [`CONTRIBUTING.md`](../CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md), [`SECURITY.md`](../SECURITY.md), [`CHANGELOG.md`](../CHANGELOG.md)
- [`SPECIFICATIONS.md`](../SPECIFICATIONS.md): the original design specification, in French. The project has moved away from it in places; where they differ, the code and these pages are right.
