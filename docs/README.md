# Documentation

How to run and change the two tools. What they are for is in [use cases](use-cases.md); what has been found is on [the website](https://theyliveinasim.com).

| I want to | Read |
|---|---|
| Know what I can do with it | [Use cases](use-cases.md) |
| Run a test on a team of agents | [The platform guide](platform.md) |
| Write a scenario | [Scenario format](scenario-format.md) |
| Import a CrewAI or LangGraph team | [Importing a team](import.md) |
| Run an island session | [Run the island](getting-started.md) |
| Change the island's world | [Island settings](configuration.md) |
| Understand the island engine, its prompts and the files it records | [Island internals and data](how-it-works.md) |
| Know the method, the verdict of each session and the limits | [Method and limits](the-experiment.md) |
| Know what comes next | [Roadmap](roadmap.md) |

Both tools need Python 3.12 or newer and nothing else, and use a local model through Ollama by default. The platform is in English (`tlias/`); the island simulation is in French (`src/`), with the glossary below.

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
