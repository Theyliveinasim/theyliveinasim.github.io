# Documentation

They Live in a Sim has two tools. Pick the one you need; each has its own pages.

| | The island | The platform |
|---|---|---|
| What it is | One world, watched live: five castaways, each played by a language model, who start knowing nothing | Any situation described in a scenario file, played over many seeds and models, and audited |
| It answers | What do models do with nothing but raw information? | How often does a rule hold? How does a planted instruction spread? What survives a memory budget? |
| You get | A session to watch and a story to read | An audit report with rates, confidence intervals and a transcript of every run |
| Code | `src/`, French simulation | `tlias/`, English |

## The platform

| Page | What it contains |
|---|---|
| [Guide](platform.md) | The whole tool in one page: the scenario layer, the scenario builder and its validator, importing a team, batches, the audit report, what is deterministic, limits |
| [Use cases](platform-use-cases.md) | Twelve uses, each with who asks, the commands and what to read: prompt injection through a document, a policy under pressure, memory budgets, comparing models, one weak agent in a strong team, stress-testing a CrewAI or LangGraph team, a gate in a pipeline, from a rate to the exact turn |
| [Scenario format](scenario-format.md) | Every section of a scenario file: places, gauges, documents, actions, cast, tracers, checks, events, expressions |
| [Importing a team](import.md) | Converting a CrewAI configuration or a LangGraph graph into a scenario: what is carried over, what is not, the stress options |

Start: `python -m tlias validate scenarios/refund_desk`, then `python -m tlias run scenarios/refund_desk --seeds 5`.

## The island

| Page | What it contains |
|---|---|
| [Run it yourself](getting-started.md) | Requirements, launching a session step by step, every command-line flag, the pages of the viewer, replaying, troubleshooting, FAQ |
| [How it works, in detail](how-it-works.md) | The tick loop, the prompts block by block, constrained output, speech and overhearing, the evening council, memory, recording and replay |
| [Configuration](configuration.md) | Every section of `config.toml`, the settings most worth changing, the map, adding a character, a book or a recipe |
| [Island use cases](use-cases.md) | Fifteen uses with commands and real examples, and the reference for the files a session leaves in `runs/` |

Start: `python src/main.py --salon`. The simulation is in French; a [glossary](#language) is at the end of this page.

## Experiments

| Page | What it contains |
|---|---|
| [Method and limits](the-experiment.md) | The principles, the method, the nine island sessions with their verdicts, what was learned, the limits, the open questions |
| [Results on the website](https://theyliveinasim.com/experiments.html) | Every experiment run so far, on the island and on the platform, with its record |

## About the project

| Page | What it contains |
|---|---|
| [Who is it for](who-is-it-for.md) | Ten audiences, what each gets, a first experiment to run, and the realistic business uses |
| [Roadmap](roadmap.md) | What is planned, by horizon, and how we will know it worked |

## Facts to know before reading further

- **Local by default.** Both tools use the Python standard library only and a local model through Ollama. An online model (Claude, DeepSeek, any OpenAI-compatible service) is a choice: its prompts then leave the machine and its calls are billed.
- **Small samples.** Nine island sessions with one model and one seed; platform batches of ten runs. The pages quote counts and say how many runs they come from.
- **An island session takes hours; a platform batch takes minutes per run.**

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
