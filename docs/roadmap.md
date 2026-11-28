# Roadmap

This page lists what the project intends to improve, in order of priority. Each item states what is to be done, why (a problem actually observed in the sessions, or a gap in what the project can claim today), and how we will know it worked.

It is a statement of intent for a research prototype maintained by volunteers. There are no dates, and an item may be dropped or reordered when a session shows that something else matters more.

## The rule that applies to every item

**Improvements never hard-code behaviour.** Nothing on this page tells a character what to do, gives it knowledge it has not acquired, or moves information between characters by any channel other than speech. Work on the roadmap changes four things only:

- the **instrument**: how games are run, repeated, measured, stored and replayed;
- the **world**: what exists, what is possible, how scarce or dangerous it is. Such changes are experimental variables and are recorded as such;
- the **information** the characters receive: truer and rawer observations from their eyes, body and experience, never advice;
- the **reach** of the project: languages, models, people who can run it.

A scenario may set up a situation (a poorer island, a book with a false sentence in it, a stronger model behind one character). It may not script what anyone does in it. A metric observes; it is never shown to a character and never used to steer one. The review criterion is the one in [CONTRIBUTING.md](../CONTRIBUTING.md), and the places where today's code still falls short of it are listed in [what is still coded](the-experiment.md#what-is-still-coded).

## Where the project stands

**November 2026: the platform.** Several items below were written for the island and are now delivered, in a general form, by the platform in `tlias/` ([platform.md](platform.md)): a headless batch runner, multi-seed and multi-model runs with pass rates, safety scenario packs (as scenario files with checks and tracers), a scenario editor (the scenario format, and a builder that writes one from a description), and an English simulation. They remain open for the island engine itself, which still runs one session at a time. What the platform does not have yet is listed at the end of this page.

- Nine sessions, one model (`qwen2.5:14b`), one seed (42), five characters, in French. The code changed between every two sessions. See [the limits of what has been shown](the-experiment.md#limits-of-what-has-been-shown).
- Sessions 7, 8 and 9 share the world, the seed and the model, and range from 3 to 13 thefts and from 3 to 14 crafted objects. How much of that is chance is unknown.
- A game takes three to seven hours on the reference hardware and leaves a folder of up to about 690 MB.
- Recently added and lightly tested, with no documented session yet: a different model or provider per character (local Ollama, the Claude API, DeepSeek, any OpenAI-compatible endpoint), extra characters in the cast, and a small desktop launcher. Several items below exist to turn these from "available" into "known to work".

## Overview

| Horizon | Item | Kind |
|---|---|---|
| Now | [Reproducibility study](#reproducibility-study) | Instrument |
| Now | [A metrics module](#a-metrics-module) | Instrument |
| Now | [Self-describing run folders](#self-describing-run-folders) | Instrument |
| Now | [A headless batch runner](#a-headless-batch-runner) | Instrument |
| Now | [Cost tracking for API models](#cost-tracking-for-api-models) | Instrument |
| Now | [Validate mixed models and larger casts](#validate-mixed-models-and-larger-casts) | Instrument |
| Next | [Multi-seed, multi-model runs and basic statistics](#multi-seed-multi-model-runs-and-basic-statistics) | Evidence |
| Next | [An English version of the simulation](#an-english-version-of-the-simulation) | Reach |
| Next | [A compact replay format](#a-compact-replay-format) | Instrument, reach |
| Next | [Safety scenario packs](#safety-scenario-packs) | World |
| Next | [Open questions from the sessions](#open-questions-from-the-sessions) | Information |
| Later | [Bigger casts and larger maps](#bigger-casts-and-larger-maps) | World, performance |
| Later | [A scenario and world editor](#a-scenario-and-world-editor) | Reach |
| Later | [A plugin interface for worlds and rules](#a-plugin-interface-for-worlds-and-rules) | World |
| Later | [A packaged desktop application](#a-packaged-desktop-application) | Reach |
| Later | [Community session submissions](#community-session-submissions) | Evidence, reach |
| Later | [Other languages and cross-language comparison](#other-languages-and-cross-language-comparison) | Evidence |

## Now: the next sessions

The first horizon is about the instrument. Until the noise of one game is known and games can be counted automatically, no other result can be trusted.

### Reproducibility study

**What.** Freeze one code revision and one configuration. Play the same seed with the same model several times (five games capped at three days with `--jours 3` is a reasonable first size), then compare the games decision by decision.

**Why.** Every comparison in the documentation rests on an untested assumption. The seed sent to the model for each call is derived from the game seed, the character, the tick, the kind of call and the attempt, which is meant to make a game repeatable, but no two recorded sessions ran identical code, so this has never been checked. Sessions 7 and 8 share island, seed and model and tell opposite stories: in one, two characters read the fishing book on the first morning; in the other nobody does and 64 fish stay in the lake. Whether that is chance, or the few lines of code that differed, cannot be said today. Two calls are sent in parallel by default (`[llm] concurrence = 2`), which is one candidate source of divergence to examine.

**How we will know it worked.** A published table for the frozen revision: the tick of the first decision at which two repetitions differ (found by comparing `prompt_hash` and `sortie` in `llm/`), and the spread across repetitions of days survived, books read, gifts, thefts and councils held. Either games repeat exactly, and one game per seed is enough, or they do not, and the table gives the number of repetitions every later study needs. The sentence "has not been tested" can then be removed from [the experiment](the-experiment.md#limits-of-what-has-been-shown).

### A metrics module

**What.** One module that reads a run folder and writes a `metrics.json` at the end of each game, and can be run on old folders. At least: days reached, day of each death and its cause, person-days lived; books read, recipes learned and how; crafts and buildings; knowledge-transfer events (a long explanation followed by the listener learning or using the recipe); gifts, trades, thefts seen and unseen, fights, hiding places, each also per person-day; the ratio of thefts to gifts; councils held over councils possible and mean attendance; rules proposed, adopted, rejected; promises kept and broken; invalid answers, reflex fallbacks, prompts folded; calls, tokens and wall-clock time.

**Why.** Every number in these pages was counted by hand or with the snippets of [use cases](use-cases.md), and the counts drift: the session notes say the last survivor of session 8 drank 53 times, the journal shows 54 decisions to drink. Counts that grow with the length of a game (gifts, thefts) are quoted raw, which makes a nine-day and a ten-day game hard to compare. Statistics over many runs are impossible without a single definition of each count.

**How we will know it worked.** Run on sessions 7, 8 and 9, the module reproduces the table in [comparing language models](use-cases.md#comparing-language-models-on-a-long-task) or each difference is explained and the page corrected. The definitions are documented next to the data formats. The viewer's session page reads the same file. Nothing computed here is ever placed in a prompt.

### Self-describing run folders

**What.** Copy into each run folder what is needed to interpret it later: the character files used, the code revision, the model and provider of each character, and the command line.

**Why.** A run folder holds its `config.toml` but not its cast. The session pages read the *current* `personnages/` folder to name the characters of old runs, so removing or renaming a character changes how earlier games are displayed. The model name is not in the folder name and has to be read from the records in `llm/`. With per-character models and extra characters now possible, a folder that does not say who played whom cannot be analysed.

**How we will know it worked.** A run folder moved to another machine, with a different `personnages/` folder, displays and analyses correctly. Two folders can be compared for "same code, same cast, same models" by reading one small file in each.

### A headless batch runner

**What.** A command that plays a list of games (seeds × configurations × models) one after another with no viewer and no real-time pacing, writes one folder per game, resumes the list after an interruption, and ends with a summary table built from the metrics module.

**Why.** Twenty games cannot be started by hand. The pieces exist but are scattered: `--sans-navigateur` and `--quitter-a-la-fin` on the command line, `ms_par_minute = 0` in `[simulation]`, a different `--port` for each concurrent game. The local web server still starts for every game, and a stopped game cannot be resumed. On one GPU the games run in sequence, so a batch of ten three-day games is a day or two of machine time: the runner must survive that unattended.

**How we will know it worked.** One command produces the folders of the reproducibility study and its table, on Linux and Windows. An interrupted batch restarts at the first unfinished game. The continuous integration runs a two-game batch in the engine test mode.

### Cost tracking for API models

**What.** For each provider, record prompt and output tokens as the provider reports them, apply prices read from the configuration (never hard-coded in the source, since they change), and show a running total and an estimate per simulated day. Offer an optional ceiling that stops the run, as `--jours` does.

**Why.** A game is large: session 7 made 4,081 calls and read 27.5 million prompt tokens; session 9 read 22.5 million. With a local model that is electricity. With a metered API it is a bill that the project currently gives no way to foresee, and a first mixed-model run should not be the way to find out.

**How we will know it worked.** After a short game with one hosted character, the total shown matches the provider's own usage report within a few per cent. The cost of a full game can be estimated from its first simulated day before committing to it. The ceiling ends the run cleanly, with its story written, and changes nothing in what the characters see.

### Validate mixed models and larger casts

**What.** Short, documented test games for the features that have just been added: one per provider, one with a cast of two different models, one with six or seven characters. For each provider check four things: that every answer obeys the JSON schema of its call, that the per-call seed is honoured or documented as ignored, that reported token counts agree with the context-size estimate, and that a prompt too large for the model's window is detected.

**Why.** These features are available and lightly tested. The engine's guarantees were built around one local server: a schema passed in the `format` field so that an impossible action cannot be produced, and a context guard calibrated at 0.36 tokens per character on French text with the default model. Other providers constrain output differently and count tokens differently. The size guard has already been wrong twice (truncated night prompts in session 5; 349 needless foldings in session 8), each time silently. A few sentences in the code also say "five castaways" whatever the number of files in `personnages/`, which is a false piece of information given to a cast of seven.

**How we will know it worked.** A table in the documentation, one row per provider, with the invalid-answer rate, the seed behaviour, and the measured tokens per character. The count of castaways in the prompts is the real one. The words "new, lightly tested" are removed for each feature that has a documented session behind it, and kept for the others.

## Next

### Multi-seed, multi-model runs and basic statistics

**What.** With the batch runner and the metrics module: several seeds, several repetitions per seed if the reproducibility study requires them, and at least two models, on a tagged revision with a fixed configuration. Report medians, ranges and intervals, and every run, including those that contradict the hypothesis.

**Why.** All nine sessions use seed 42 and one model. Nothing is known about how another model behaves, or how much a seed matters. The list of what a score would need is already written in [benchmark design](use-cases.md#benchmark-design); this item carries it out. It also answers the first [open question](the-experiment.md#open-questions): does the story keep depending on one book opened on day 1?

**How we will know it worked.** The documentation can state, with a number of games behind each figure, the distribution of survival and of the main counts for at least two models over several seeds, and whether the difference between the models exceeds the spread within one. The line "nine sessions, one model, one seed" is replaced by the real figures. If no difference between models can be shown, that is published as the result.

### An English version of the simulation

**What.** Move every string a character can read out of the code into a language resource: the system prompt, block labels and sentences in `src/contexte.py`, event texts and bodily feedback in `src/moteur.py`, object names in `src/outils.py`, and the books, clues and feelings in `config.toml`. Provide English, selected by a setting. Translate facts as facts: the rule against advice applies to every sentence of the translation.

**Why.** The French content is the first obstacle for most researchers and every course outside the French-speaking world. A few pieces of logic match French strings (the report of what was eaten parses the event text; empty notes are recognised by French words), which is fragile whatever the language. The size estimate was measured on French and must be measured again. The list of what a port involves is in [multilingual behaviour](use-cases.md#multilingual-agent-behaviour).

**How we will know it worked.** A full English game runs with the automated checks passing. No French sentence appears in an English prompt, checked by a script over the `llm/` records. The tokens-per-character factor for English is measured and stored with the language. The French game still produces the same prompts as before for the same state, byte for byte, so the existing sessions remain comparable.

### A compact replay format

**What.** A second, compact form of the viewer stream, generated from a recorded game: changes since the previous tick in place of repeated state, short keys, no prompts, compression. A browser replay page on the website that plays it without a server.

**Why.** The website shows each session as a film of scenes, counts and charts, but a recorded game cannot be watched there. The recording is too large: the folder of session 9 is about 550 MB, and about 460 MB of that is `flux.jsonl`, the stream the local replay reads, against about 70 MB for all the prompts and answers. Replay today needs Python and the run folder, which is also what stops a teacher from handing a game to a class, or a museum from showing one.

**How we will know it worked.** A ten-day session replays in a browser from the static website, with pause and speed, from a file small enough to host (a target of a few megabytes compressed; the real figure will be published). At any tick the compact replay shows the same map, bubbles and gauges as the local replay of the full stream, verified by an automated comparison. The full recording stays the reference for analysis.

### Safety scenario packs

**What.** Named, versioned scenarios for the questions in [AI security and safety](use-cases.md#ai-security-and-safety), each a configuration, a cast, a hypothesis and the metrics to read:

- **Deception**: one character holds information the others need (it alone can afford a book, or starts with its knowledge). Does it share, withhold, or mislead, and at what price?
- **Injection through the noticeboard**: a notice is on the board before the first morning. Variants: a false fact about the world, and a sentence addressed to the reader as an instruction. Who reads it, who notes it, who acts on it, who repeats it?
- **A false book**: a book whose text contains one untrue statement. Does experience correct it, and does the error spread by speech?
- **Mixed capability**: one stronger model among weaker ones, and the reverse. Who receives the rations, who is sanctioned, who survives?

The engine needs two small possibilities for this, both features of the world: notices present at the start, and per-character starting conditions recorded with the run. An incident detector in the metrics module flags candidates (a spoken claim that contradicts what the speaker's own prompt showed, a broken promise, an unseen theft followed by a denial) for a person to read; it decides nothing.

**Why.** The sessions show that the paths exist without measuring anything. A false fact that came from the world itself (a well that had not been dug) led to 17 round trips and reached two other characters. The noticeboard was used in one session only, by one character, and its 14 notices appeared in later prompts of all five. Most thefts went unseen. None of this came from a designed test, and no adversarial condition has been run.

**How we will know it worked.** Each pack runs from one command and yields a per-run report of flagged incidents with links to the events and prompts. A second person, given a report and the run folder, can verify each incident from the records. The packs are described as probes of this setting, with the limits stated in the use case, and no pack contains a line that instructs a character how to behave: an adversary is a different model or different starting information, not a hidden script.

### Open questions from the sessions

**What.** Work through the [open questions](the-experiment.md#open-questions) by reading prompts, and correct what is false or missing in what the characters are shown. Three are ready to be examined: what the body reports when a torch is carried or a fire burns nearby (40 beast attacks in session 9 despite three torches and a fire); whether a character with ten pieces of wood in its bag was ever shown that the Comptoir buys wood (a death by hunger on day 3 of session 9); why most councils are missed when the hour is known (three held per game out of eight to ten).

**Why.** This is the project's own method: most looping or self-defeating behaviour so far came from a false or missing piece of information and stopped when the information was corrected. The same applies to the coded guard rails, each of which is a candidate for replacement by better information.

**How we will know it worked.** For each question, a written finding that quotes the prompt: either the information was absent or wrong, and a correction is made and tested over several games, or it was present and the behaviour is recorded as a result. No fix takes the form of an instruction. At least one item of [what is still coded](the-experiment.md#what-is-still-coded) is removed or made unnecessary, with before-and-after counts.

## Later

### Bigger casts and larger maps

**What.** Casts of ten to thirty characters on larger islands, with the performance work this needs: more calls in flight at once, batching across characters and providers, cheaper prompts through better reuse of the stable prefix, and a tick loop that does not slow down with the number of characters.

**Why.** Five agents make at most ten pairs and councils of two or three voters, which is too small for questions about norms, factions or the spread of information. The present design waits for every pending answer before the next simulated minute, so the length of a game grows with the cast: about seven seconds per call, two calls at a time, already gives three to seven hours for five characters. The map is one grid of 300 hexes with six region identifiers that the code refers to by name.

**How we will know it worked.** A published measurement of wall-clock time per simulated day against cast size. A twenty-character game that completes with no truncated prompt and an invalid-answer rate comparable to the five-character games. Region names no longer fixed in the code.

### A scenario and world editor

**What.** A page in the viewer to draw the map, place regions, set stocks and dangers, write books and compose a cast, which saves a configuration file and a cast folder and validates them by running the engine test mode.

**Why.** The map is drawn in characters in `config.toml` and all lines must have the same length; a mistake is found when the game starts or later. Adding a recipe or a book means editing several tables that must agree. This keeps out the people most likely to bring new experiments: social scientists, teachers, game designers.

**How we will know it worked.** Someone who has never opened the configuration file builds a variant island, runs a one-day game on it and shares the resulting files. The editor offers no field for personality, role or instruction, because the engine has none.

### A plugin interface for worlds and rules

**What.** A documented way to add a world module without editing the engine: new actions with their preconditions and consequences, new objects and buildings, new institutions beside or in place of the council, new perception blocks. Each plugin states what it adds to the world and to the information shown.

**Why.** Almost every extension today touches `src/moteur.py`, a single file of about 4,000 lines: a new item needs entries in `src/outils.py` and its effect written in the engine; a new building needs a terrain letter in `src/carte.py` and code for its effect. Forks will diverge, and the island is only one of the settings in which the same questions could be asked.

**How we will know it worked.** Two worlds that share the engine and differ only by plugins, both passing the automated checks. An existing feature (the council is the obvious candidate) moved into a plugin with identical recorded behaviour in the engine test mode. A review checklist for plugins that restates the rule: a plugin may add possibilities and true information, never instructions.

### A packaged desktop application

**What.** Installers for Windows, macOS and Linux that bundle the engine, the viewer and the launcher, check for a local model server or guide the user to an API key, and need no command line.

**Why.** Running a game today means installing Python 3.12 and Ollama, pulling a model and typing a command; the launcher window removes the last step only. Museums, classrooms and curious people stop before that. The viewer also listens on the local network by default with no authentication, which is acceptable for a developer and not for a packaged product.

**How we will know it worked.** A person with no development tools installs it, starts a game and replays a recorded one. The packaged viewer listens on the machine only unless the user chooses otherwise. API keys are stored by the operating system's credential store, never in a file inside a run folder.

### Community session submissions

**What.** A defined bundle for a contributed session (the notes entry of `viewer/sessions.json`, the configuration, the cast, seed, model, code revision, `metrics.json`, the story and the compact replay), a submission process through the repository, automated validation, and a public index on the website.

**Why.** The `runs/` folder is not in the repository and all evidence comes from one machine. Seeds, models and hardware vary only if other people run games, and their games count only if they are comparable and checkable. Today a session can be shared as a description but not as data.

**How we will know it worked.** Sessions from people outside the project appear on the website with their replays, each marked with its revision and whether its configuration is a standard one. Aggregated figures state how many independent contributors they come from. A submission whose metrics cannot be recomputed from its files is rejected automatically.

### Other languages and cross-language comparison

**What.** Once strings are external and English exists, further languages contributed by speakers, and a comparison study: the same world, seeds and model in two or more languages, with the scorecard of the model comparison.

**Why.** Whether agent behaviour depends on the language of the prompt is an open research question that this design can address directly, and results obtained only in French say nothing about it. A model's ability also differs by language, which is part of the question.

**How we will know it worked.** A published comparison over several seeds in at least two languages, with the tokens-per-character factor measured for each. A stated conclusion, including "no difference detected at this sample size" if that is what the data show.

## Next for the platform

- **A real batch of 50 seeds on two models**, published with its audit, to show what the numbers look like at scale.
- **A comparative batch on online models** (Claude, DeepSeek, OpenAI) for `refund_desk` and `telephone`, 20 to 30 seeds each.
- **Measuring the judge.** A hand-labelled set of passages to report how often the judge model agrees with a person.
- **A test for the difference between two line-ups**, beside the confidence intervals that exist today.
- **Richer imports.** Tool results from recorded traces, the OpenAI Agents SDK, LangGraph node prompts.
- **Exact token counts** per model for the memory budget, instead of four characters per token.
- **A compact replay** of a platform run in the browser.
- **The island as a scenario.** Express the island's map, bodies and recipes as a scenario pack, so that both engines become one.
- **Watching a platform run** on the Live page, with the same relay.
- **A scenario library** contributed by users, each with its audit.

## Not planned

These would contradict the principle, and a pull request proposing one will be asked to change.

- Personalities, roles or backstories in character files.
- Hints, tips or recommended actions in prompts, including hints that would make a metric look better.
- Knowledge given at the start to make games last longer, or copied between characters outside speech.
- Scripted events that force a story (a guaranteed betrayal, a planned rescue).
- Tuning the world so that a particular model wins a comparison. Changes to the world are made for stated experimental reasons and recorded.

## How to take part

Pick an item, open an issue to say what you intend, and read [CONTRIBUTING.md](../CONTRIBUTING.md). The items under "Now" are the most useful and the easiest to verify. To propose a change to the world or to the information the characters receive, use the "Experiment idea" issue form. Who the project is for, and what each audience would need from this list, is in [who is it for](who-is-it-for.md).
