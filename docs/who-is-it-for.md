# Who is it for

This page lists the people who may find the project useful, what each of them gets, a first experiment to run, and what they would have to add themselves. The last part looks at how the project could support a product or a service, and what stands in the way.

Three facts frame everything below.

- **It is a research prototype.** Nine sessions have been played, all with one model (`qwen2.5:14b`) and one seed (42), and the code changed between every two of them. The documentation quotes counts from single games and makes no statistical claim. See [the limits of what has been shown](the-experiment.md#limits-of-what-has-been-shown).
- **The simulation is in French.** Prompts, speech, event texts and field names are French. The structure of the data (types, ids, counts, tokens) can be analysed without reading it.
- **Some features are new and lightly tested.** Playing each character with a different model or provider (local Ollama, the Claude API, DeepSeek, or any OpenAI-compatible endpoint, chosen per character in its file or on the command line), adding characters to the cast, and the small desktop launcher window are recent additions. No documented session has used them yet. The flag and field names are listed by `python src/main.py --help` and in the comments of `config.toml`; treat a first run with them as a test of the feature itself.

## What everyone gets

| What | Detail |
|---|---|
| A world that tells the truth | A Python standard-library engine simulates bodies, a hex-grid island, scarcity, beasts and the consequences of every action. It never decides for a character |
| Agents that start from nothing | No personality, no recipe, no rule of the island. Knowledge comes from reading, buying plans, experimenting, watching and being told |
| One channel between agents | Speech, overheard within two hexes, and a public noticeboard. Nothing else moves information from one head to another |
| Memory as a budget | Each night a character rewrites its whole memory within 550 to 1,000 tokens and states what it kept and dropped |
| Institutions | An evening council votes a ration, a sanction and rules that nobody enforces |
| Conflict as possibility | Theft, lies, broken promises, hiding places and fights are possible actions, never scripted ones |
| A complete record | Every event, every prompt and every answer, a state snapshot every 30 simulated minutes, and the viewer stream. See [reading the recorded data](use-cases.md#reading-the-recorded-data) |
| A small code base | About 6,400 lines in `src/`, no dependency, no framework |

What nobody gets yet: results that generalise. One game is one sample, and the method to turn games into evidence (repetitions, seeds, several models, statistics) is on the [roadmap](roadmap.md), not in the repository.

## Audiences

### AI safety and security researchers

**What they get.** A closed world in which deception, theft, collusion, broken promises and the spread of false information are possible, cost something, and leave a full trace. The private thought behind each spoken line is recorded next to the line. A false belief can be followed from the sentence that created it to the memory that kept it.

**A first experiment.** Reproduce the audit of a false belief. In session 2 one character made 17 round trips to drink at a well that had not been dug; a second stored "the well at the Camp" in memory that night, and a third repeated it the next morning. Run a game, pick a word that names nothing real in your run, and trace it with the snippet in [knowledge diffusion](use-cases.md#knowledge-diffusion). Then read the full recipe in [AI security and safety](use-cases.md#ai-security-and-safety).

**What they would need to add.** Scenario configurations (a character that starts with a false book, a planted notice, one stronger model among weaker ones), an incident detector that flags candidate lies and betrayals automatically, and repetitions. Nothing here measures how often a model deceives. The system prompt tells every character that nobody is obliged to be kind or honest, so dishonesty is permitted by the setting, not discovered against it.

### Multi-agent and LLM-agent researchers

**What they get.** Long horizons (2,800 to 4,100 model calls in the nine- and ten-day sessions), a schema that lists exactly the actions possible at each instant, a memory mechanism that can be read and changed, a context-size guard with a measurable error, and logs of every call with token counts and latency.

**A first experiment.** A memory ablation: give all five characters the same `memoire_tokens` in `personnages/*.json`, keep the seed and the model, and compare what the night calls say they kept. See [memory under a token budget](use-cases.md#memory-under-a-token-budget) and [failure-mode analysis](use-cases.md#failure-mode-analysis).

**What they would need to add.** Several runs per condition, a metrics script shared across runs, and, for any claim about architecture, a comparison with another memory design implemented in `src/contexte.py` and `src/moteur.py`.

### Social scientists and behavioural economists

**What they get.** A world where the classic variables are plain settings: how fast a commons regrows, what an assembly can decide, who starts with what, who can know what. Every transaction, vote and sanction is an event with actors, targets and witnesses.

**A first experiment.** A commons manipulation: lower or raise `[monde.renouvellement_nuit]` for berries and shellfish and count gifts, hiding places and thefts per person-day. See [controlled social experiments](use-cases.md#controlled-social-experiments).

**What they would need to add.** A pre-registered design, several seeds, and care with interpretation.

**The caveat that matters.** Language-model agents are not people. They have no body, no hunger and no fear; they read a number that says hunger is at 14 and produce text. Their behaviour comes from training on human writing, including textbook accounts of the very experiments one might try to replicate, so an agent may reproduce the expected result because it has read about it. A finding here is a finding about a model in a setting. It can suggest a hypothesis about people or serve to pilot a design before running it with human participants. It cannot stand in for them.

### AI red teams and trust-and-safety teams

**What they get.** A place to practise on agents that talk to each other and not only to a user. Two channels carry text from one agent's output into another's prompt: speech (the line itself, and what bystanders overhear) and the noticeboard at the Comptoir, which the rules book describes to its readers as "read by all: what is written there may be true or false". Each prompt is stored, so one can show what a targeted agent read and what it did next.

**A first experiment.** Check the path before testing anything. Run one day, find a `panneau` or `dialogue` event, and locate the same text in the `utilisateur` field of the next model call of a character who was in range. That confirms the channel from end to end on your version of the code.

**What they would need to add.** An adversarial character. Today every character receives the same rules text and no personality, so a red-team agent means either a different model behind one character (new, lightly tested) or a scenario in which one character starts with different information. A way to write a planted notice before the game starts does not exist yet; see the [roadmap](roadmap.md#safety-scenario-packs).

### Model and agent-framework vendors

**What they get.** A long task that exercises structured output, context handling, memory and social reasoning at once, with a per-call log. The same world, seed and configuration can be run against two versions of a model.

**A first experiment.** A regression check between two versions of one model over the first two days (`--jours 2`), with the scorecard in [comparing language models](use-cases.md#comparing-language-models-on-a-long-task): invalid answers, reflex fallbacks, prompts folded, books read, deaths.

**What they would need to add.** Variance first. The three latest sessions used the same model and world and still range from 3 to 13 thefts and from 3 to 14 crafted objects. A difference between two versions means nothing until it exceeds the spread of one version against itself. The prompts are French and the size estimate was calibrated on one model, so recalibrate it. For hosted models, check that the provider honours the JSON schema of each call and the per-call seed; neither has been verified by the project for the new providers.

### Enterprises deploying multi-agent systems

**What they get.** A cheap rehearsal for questions that are expensive to ask in production: what happens to a rule nobody enforces, how an incentive changes sharing, what a false message does once it is in several memories. The council, the sanction and the noticeboard are small models of a policy, a penalty and a shared channel.

**A first experiment.** Change one institutional setting, for example `[vote] donneurs = "tous"` (every voter present except the winner gives an object) against the default `"sanctionne"`, and count council attendance and gifts.

**What they would need to add.** Almost everything that makes the result relevant to their own system: their agents, their tools, their policies. The island is an analogy. It can show a class of failure and make a team ask the right question; it cannot certify a deployment. Using hosted models also sends every prompt to the provider, which the local default does not.

### Game studios and interactive-fiction authors

**What they get.** A working example of non-player characters with separate knowledge, memory under a budget, opinions of each other, and a world that only reports facts. Each run produces a story (`recit.md`) and a scene-by-scene film, selected by a score that is plain code.

**A first experiment.** Run a game, then read the fifteen best-scored events with the snippet in [narrative generation](use-cases.md#narrative-generation-and-interactive-fiction) and judge whether they are scenes.

**What they would need to add.** A player. The engine has no human input beyond pause and speed. It also needs speed: a decision takes about seven seconds on the reference hardware, which suits a simulation watched from outside and not a game answered in real time. Much of a session is routine, so an editorial layer is needed between the events and an audience.

### Educators and trainers

**What they get.** A complete agent system small enough to read, with real prompts on screen and a replay that needs no model. A six-session lab sequence is in [teaching](use-cases.md#teaching-a-course-lab-on-llm-agents).

**A first experiment.** Record one game before the course, hand out the run folder, and have students follow a single decision from prompt to event.

**What they would need to add.** A recorded run (the repository contains none), and translation help: the prompts are French.

### Journalists, museums and science communicators

**What they get.** Something to show. The viewer displays what each character says and, separately, what it thinks; the "how they think" page shows the last real prompt. It makes concrete three ideas that are hard to explain: a model only knows what is in its prompt, memory is a choice under a limit, and a wrong sentence in the input becomes wrong behaviour.

**A first experiment.** Replay a recorded session (`python src/main.py --rejouer runs/<folder>`) and follow one character through one day, comparing its speech bubbles with its thought bubbles.

**What they would need to add.** Framing, and restraint. The characters are text generated by a model; they do not suffer and do not want anything. The sessions are single games. A public version would need an interface and content in the audience's language, and an exhibit cannot rely on a seven-hour live run: it needs a replay, and the current recording is too large to serve on the web (see the [roadmap](roadmap.md#a-compact-replay-format)).

### Hobbyists with a GPU

**What they get.** A game to watch, with no account, no key and no per-token cost in the default local setup. The sessions ran on two consumer GPUs with 8 GB of memory each.

**A first experiment.** `python src/main.py --jours 1`, or the desktop launcher (new, lightly tested). Then change one thing: another local model with `--modele`, or a sixth character (see [add a character](configuration.md#add-a-character)).

**What they would need to add.** Patience: a full game takes three to seven hours. And a write-up, if they want the run to count for others: see [documenting and sharing a session](use-cases.md#documenting-and-sharing-a-session).

## Business uses

The project is MIT-licensed research software. Nothing below exists as a product, and none of it should be sold on the strength of nine games. This section describes what could realistically be built on it, for whom, what has to exist first, and where each idea is most likely to fail.

| Possible offer | Customer | What would be offered | What must be built first | Main risk |
|---|---|---|---|---|
| Agent evaluation and red-teaming service | Model vendors, agent-framework vendors, teams that ship agents | Runs of a customer's model or agent in fixed scenarios, with an audited report of incidents (deception, injection through speech or noticeboard, rule evasion) traced to the prompts | A frozen, versioned scenario set; a batch runner; a metrics module; a reproducibility study that gives the noise level; an English version | Results on an island may not predict behaviour in the customer's product. A report that overstates that link would be worse than none |
| A "society sandbox" for policies and guardrails | Enterprises about to deploy several agents that share a channel or a resource | A configurable world in which to try an incentive, a sanction or an information-flow rule before it reaches production | A plugin interface so that the world, the actions and the rules can be replaced by the customer's own; mixed-model populations that are tested, not only available | The analogy is loose. The sandbox can reveal a class of failure, never prove its absence |
| Benchmark or leaderboard for long-horizon social survival | The research community, vendors | A public ranking on a fixed version, with seeds, repetitions and confidence intervals | Everything listed in [benchmark design](use-cases.md#benchmark-design): seeds, repetitions, a frozen version, a decision on censoring, and scores that do not reduce to the world's cruelty | Survival is a group outcome in a designed world. A ranking may measure fit to this prompt format and to French more than capability; once public, it can be optimised for |
| Licensed scenario packs for training and education | Universities, corporate trainers, bootcamps | Recorded sessions with exercises, an instructor guide and a replay that needs no GPU | Recorded runs that can be redistributed in a compact format; exercises tested with real students; an English version | A small market, and material that ages with each model generation |
| Emergent-narrative engine for games | Game studios, interactive-fiction platforms | Characters with their own knowledge, memory and opinions, in a world that reports facts | Player input; latency fit for play; larger casts and maps; an editorial layer that selects scenes | Cost and speed per decision. Unscripted characters also say things a publisher would not sign off |
| Consulting on memory and context design | Teams building agent products | Reviews of how an agent's context is assembled, measured against real token counts; the method used here to find silent truncation and a disabled faculty | Little software: case studies and a repeatable audit method | It is a service that depends on people, and the evidence behind it is a handful of defects found in one code base |

### What is missing before any of this

- **Scale.** Five characters, one island of 300 hexes, about seven seconds per decision on the reference hardware. Larger casts are possible in principle and untested.
- **Statistics.** No repetition of an identical run, one seed, one model. The noise level is unknown.
- **Other languages.** The simulation exists in French only.
- **Reproducibility studies.** Whether the same code, seed and model give the same game has not been tested.
- **Other models.** No documented session uses a second model, a hosted model, or a mixed cast.
- **Cost figures.** A ten-day session read 22.5 to 27.5 million prompt tokens. With a local model that costs electricity; with a metered API it has a price that the project does not yet track.
- **Validity.** No study links behaviour on the island to behaviour of the same model in another setting.

The order in which the project intends to close these gaps is in the [roadmap](roadmap.md). Until then the honest description of any commercial use is: an instrument under construction, with a clear method and very little data.
