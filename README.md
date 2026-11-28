# theyliveinasim.com

The website of **They Live in a Sim**, an experiment in which five castaways on an island are each played by a language model, start knowing nothing, and are recorded until the last one dies; and of the platform that grew out of it, which runs any described situation in batches over seeds and models and audits how a team of agents behaved.

Live at <https://theyliveinasim.com> · French version at <https://theyliveinasim.com/fr/>

## What is here

Static files only, served by GitHub Pages from the `main` branch. No build step runs on GitHub.

| Path | What it is |
|---|---|
| `index.html`, `fr/index.html` | The home pages, in English and in French |
| `sessions.html`, `session.html` | Every recorded session: hypothesis, what changed, the story act by act, facts, characters, statistics |
| `journal.html`, `chronicle.html` | Long-form write-ups of two sessions |
| `rules.html` | The rules of the simulated world, generated from its real settings |
| `how-they-think.html` | How a character decides: diagrams and a real prompt |
| `docs.html`, `docs/` | The documentation: getting started, how it works, the experiment, the platform, its use cases and its scenario format, importing a CrewAI or LangGraph team, island use cases, who it is for, roadmap |
| `audit-example.html` | A real audit report written by the platform, as an example |
| `data/`, `fr/data/` | The recorded data of each session, in English (translated) and in French (as recorded) |
| `assets/site.css`, `assets/site.js` | The theme and the single side navigation, shared by every page |

The French pages under `fr/` mirror the English ones. The simulation itself runs in French; the English pages are translated from the recordings with a fixed glossary.

## How it is updated

The session pages, the data and the documentation are generated from the project's private repository by its build script, then committed here. The home pages, the documentation page and the shared assets are edited by hand in this repository.

To preview locally:

```bash
python -m http.server 8000
# then open http://127.0.0.1:8000
```

## Reporting a problem

Found a mistake on the site, a broken link or a mistranslation? Open an issue in this repository.

## Rights

The texts, data and images of this site are © They Live in a Sim contributors. The vendored libraries in `vendor/` keep their own licences (Mermaid and Marked: MIT).
