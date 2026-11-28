# How it works

This page describes the architecture as it is implemented. File and function names are French, as in the code; each is translated the first time it appears.

## Two layers

| Layer | Where | What it does |
|---|---|---|
| The engine (`moteur`) | `src/moteur.py`, `src/carte.py` | Plain code, no model call. Runs the clock, the map, the bodies, the stock of the island, the beasts, the traps, rotting food, and applies the consequences of every action |
| The minds | `src/contexte.py` (prompts and schemas), `src/llm.py` (Ollama client) | One model call per decision, per line of conversation, per council ballot, per vote on proposed rules, and one per character each night. The model chooses; the engine checks and applies |

Around them: `src/journal.py` records everything, `src/serveur.py` serves the viewer and pushes the live stream, `src/sessions.py`, `src/stats.py` and `src/raconter.py` turn a recorded game into pages, charts and a story.

There is no database and no external dependency. A game is a folder of JSON files.

## The tick loop

One tick is one simulated minute (`Simulation.tick` in `src/moteur.py`). In order, each tick:

1. advances the clock and the world (shop delivery at opening time, group work in progress);
2. moves the beasts;
3. for each living, awake character: updates the gauges (thirst, hunger, energy, morale, life), advances its current action or walk, and checks its schedule; sleeping characters are woken when their time comes;
4. holds the evening council if it is the hour (`[vote] heure`, 19:00 by default);
5. collects the model calls that are due: the next line of each open conversation, and a decision for each character that is free and whose next decision time has come;
6. sends those calls (in parallel, up to `[llm] concurrence`), **waits for all the answers**, and applies them;
7. forces sleep at the hour of collapse (`heure_endormissement_force`, 02:00);
8. every 60 minutes rots food and fills traps; every 30 minutes writes a state snapshot;
9. ends the game if nobody is alive, or runs the night if every living character is asleep.

Because the engine waits for pending answers before the next tick, simulated time does not depend on the speed of the model. The seed sent to the model for each call is derived from the game seed, the character, the tick, the kind of call and the attempt number, so a given seed and model start from the same world and the same draws. Whether a whole game then repeats exactly has not been tested: no two recorded sessions ran identical code.

Real-time pacing is separate: after each tick the loop sleeps so that one simulated minute lasts `ms_par_minute` milliseconds divided by the viewer speed.

```mermaid
flowchart TD
    T["Tick: one simulated minute"] --> W["Engine updates the world:<br/>gauges, movement, beasts, rot, traps"]
    W --> F{"Is a character free to act,<br/>or is it its turn to speak?"}
    F -- no --> T
    F -- yes --> A["Engine lists the actions<br/>possible right now"]
    A --> P["Prompt: what the character<br/>sees, feels and has noted"]
    A --> S["JSON schema: one variant<br/>per possible action"]
    P --> G["Context-size guard:<br/>fold optional blocks if too large"]
    G --> M["Local model through Ollama<br/>(output constrained by the schema)"]
    S --> M
    M --> V{"Can the engine<br/>apply the answer?"}
    V -- "no: one retry with the reason" --> P
    V -- "still no: coded reflex" --> E
    V -- yes --> E["Engine applies the action:<br/>events, speech, overhearing"]
    E --> R["Recorded: journal, model log,<br/>snapshots, viewer stream"]
    R --> T
    T -. "everyone asleep" .-> N["Night: each character rewrites<br/>its memory within a token budget"]
    N -. "new day" .-> T
```

## The system prompt

The system prompt (`systeme` in `src/contexte.py`) is the stable part, placed first so that Ollama can reuse its prefix cache:

- a fixed text: you are this character, your goal is to survive as long as possible, what a body knows (thirst and hunger kill, work costs energy), how the map, speech, the bag and the four memories work, and the answer format;
- unless the character has read the book "Règles de l'île" (rules of the island): a paragraph saying that it does **not** know the rules and how it may learn them;
- its identity: a name, a sex, an age, an appearance, and a few body measurements (tires quickly or not, gets thirsty or hungry quickly or not);
- the full text of every book it has read, forever;
- what the island has made of it so far: a short self-description and six traits that the character itself adjusts each night. On day one this is empty, and the prompt says so.

A character does not know anyone's name until it has been said within earshot. Until then, prompts and schemas are rewritten through its eyes: an unknown person is "the man in red", "the woman in purple" (`anonymiser`), and the answer is mapped back to real names.

## The day prompt

`prompt_jour` builds the user message for a decision. It is a sequence of labelled blocks, in this order:

| Block (French label) | Content |
|---|---|
| `[TON CERVEAU PRINCIPAL]` | The main brain: the only memory text always present. The character writes it itself |
| `[TES MÉMOIRES RANGÉES]` | An index of the four stored memories (map, people, objects, knowledge). Their content is not shown, except what concerns this place, the people in sight and the objects carried. The action `consulter` reopens one for a few decisions |
| `[TON EMPLOI DU TEMPS]` | The schedule it set for itself last night, and appointments it accepted |
| `[COMPTOIR]`, `[PANNEAU]` | The trading post's stall (if it chose to keep that block) and the public notice board (when standing there) |
| `[TON CARNET DU JOUR]` | The notes it chose to write today, with the count against its limit |
| `[CE QUE TU AS VU ET ENTENDU RÉCEMMENT]` | The last few things seen and heard. They fade unless noted |
| `[TES DERNIÈRES ACTIONS]` | Its last five actions |
| `[CE QUE TES YEUX ONT RELEVÉ AUJOURD'HUI]` | What its eyes recorded place by place, as human estimates ("about twenty shellfish on the shore") |
| `[TA JOURNÉE, EN DONNÉES]` | What its body recorded today: meals and hunger gained, drinks, time per place, trips, objects obtained, bites |
| `[HORLOGE]`, `[LIEU]`, `[JAUGES]` | Time, what is visible within range (with coordinates), who is in sight, and the gauges |
| `[TA CONSOMMATION ET TES RÉSERVES]`, `[CE QUE TU PEUX ATTEINDRE]`, `[TON PROJET]`, `[À QUOI ÇA SERT]`, `[CE QUE TU IGNORES ENCORE]` | Optional blocks: consumption and reserves, what its known recipes make reachable, its project, what its objects are for, what it does not know yet |
| `[TON SAC]`, `[TON PLAN]` | Bag and current plan |
| `[REPLIÉ]` | The names of the blocks currently folded away |
| `[CE QUI VIENT DE SE PASSER]` | The trigger: what just happened to it since its last decision |
| `[ACTIONS POSSIBLES]` | The list of actions possible at this instant, each with its parameters |

A character cannot keep everything in view. Among the optional blocks it chooses which ones stay unfolded (four at most), by using the action `reflechir` (think) or during the night. The defaults are in `[memoire] attention_defaut`.

The trigger and the instruction come last, because that is what small models follow best.

The day prompt is large: in session 9 it averaged about 7,100 tokens and peaked at about 8,800, for a context of 10,240. This is why the [context-size guard](#the-context-size-guard) exists.

A conversation uses a similar prompt (`prompt_conv`) with the person in front, the last ten lines, any pending offer, and conversation actions: speak, accept, refuse, offer a trade, offer an appointment, offer to go and do something together, give, explain at length, promise, conclude.

## Output constrained by a JSON schema

Every call passes a JSON schema to Ollama (the `format` field of `/api/chat`), so the model can only produce an answer of that shape.

For a decision, the schema is built by `schema_variantes`: an `anyOf` with **one variant per action that is possible right now**. Each variant fixes `action` to a constant and carries only that action's parameters, with enumerations taken from the real situation: the people actually present, the places actually reachable, the objects actually in the bag. An impossible action cannot be generated, and no tokens are spent on empty fields.

Every variant has the same frame:

| Field | Meaning |
|---|---|
| `pensee` | Inner monologue, first field so that the model reasons before choosing. Nobody else hears it |
| `action` | The chosen action (a constant in each variant), followed by its own parameters |
| `plan` | A new plan for the coming hours, or null |
| `retenir` | One new fact to write in the notebook, or null. Nothing is remembered automatically |
| `ranger` | Which stored memory that fact belongs to: `carte`, `gens`, `objets`, `savoir`, or null |
| `humeur` | Mood, from a fixed list |

The engine still validates the answer (`appliquer`). If it cannot be applied, the character is asked once more with an `[ERREUR]` block explaining why (`[llm] relances`), and if that fails too it acts by a coded reflex for this turn.

Each call costs the character some *lucidité* (lucidity), in proportion to the tokens produced. A character that has spent its daily lucidity runs on reflexes until the night: a short coded routine (drink, eat, go to the council, go to sleep, otherwise gather). This is a budget on model calls per character per day, set in each character file and in `[jauges.lucidite]`.

## Speech and overhearing

Speech is the only way information passes between characters.

- Two characters can talk when they are within `[grille] parole` hexes of each other (2 by default). Giving, trading and stealing need contact (1 hex).
- Every line spoken in a conversation is also heard by any awake character within the same range (`entendre`). The listener receives a perception ("I hear X and Y talking at the camp: …"), flagged when its own name is mentioned.
- What a listener keeps is its own decision, through `retenir`.
- A name becomes known to those in earshot when its owner says it.
- A book's text enters only the reader's prompt. To pass it on, the reader must explain it in its own words (`expliquer`, up to 100 words), truthfully or not.
- An explanation gives the listener words, not a skill. In the code a recipe is acquired in three ways only: reading a book that lists it, buying its plan, or a successful `experimenter` with the right objects in the right place. Someone who was told a recipe still has to try it.
- Watching someone cook, craft or build leaves a perception of what was used and where, and a little practice of the gesture. The recipe itself is not learned until the watcher tries it.
- Speaking costs *parole* (voice), a gauge that refills over time and caps how much one character can say.

## The evening council

At `[vote] heure` (19:00 by default) the engine holds the council (`conseil` in `src/moteur.py`) with the awake characters standing at the Camp.

- With fewer than two people present, the council is missed and every living character loses `penalite_energie` points of energy.
- Otherwise each person present answers one call (`schema_vote`): a thought, one person present to receive the evening ration, one living person (present or absent) to sanction, a sentence said aloud, and optionally the text of a rule to propose.
- The person with the most votes receives the ration (`[vote] ration`); a tie is broken at random. The most sanctioned person must give the winner one object, which it chooses itself in a further call; if it is absent the engine takes one. With `donneurs = "tous"`, every person present except the winner gives an object instead.
- Up to `lois_par_conseil` proposed rules are then voted yes or no by those present. A rule with more yes than no enters the list of rules in force (`lois_max` at most; the oldest drops out).
- Rules are reminded to everyone and enforced by nobody.
- A promise made in conversation can name the person the speaker will vote for. The council compares it with the ballot, tells the person who received the promise, and, if it was broken, everyone present.

## Memory during the day

A character has four kinds of memory.

| Memory | Lifetime |
|---|---|
| Recent perceptions (`memoire`) | A short rolling list. Older ones slip into a buffer that is no longer shown |
| The notebook (`carnet`) | What it chose to note today with `retenir`. Limited to `memoire_du_jour` notes per character (6 to 14 in the default cast). When full, the oldest note is erased, and the character is told |
| The stored memories: map, people, objects, knowledge | Persistent, but mostly out of sight. Measured in tokens against the character's budget |
| The main brain (`cerveau principal`) | Persistent and always in the prompt. 150 words at most by default |

During the day, `reflechir` can also file up to four things straight into the stored memories (field `classer`).

Besides what it chooses to note, the body keeps measurements without being asked: what a food restored the last time it ate it, what a job cost in energy, how many attempts succeeded with or without a tool. These go into the objects memory as plain facts from its own experience.

## The night: sorting memory within a token budget

As soon as a character falls asleep, one long call (`prompt_nuit`) asks it to sort its memory. It receives everything that will be erased on waking: the notebook, what is still in its head, the twelve most striking perceptions among those that had already slipped out, the day's data from its body and eyes, and its current stored memories. It must answer with:

- its map memory, one entry per place, with coordinates;
- up to four notes on objects;
- its knowledge memory in five sections: rules understood, my belongings, projects, lessons, what I want to know;
- a rewritten record for each person who matters, with a change of trust and affinity;
- its new main brain;
- a project and the blocks it wants unfolded tomorrow;
- at most one trait moving by one point, and a sentence on who it has become;
- **what it decided to keep, what it decided to forget, and why**;
- tomorrow's schedule and its waking time.

The whole stored memory must fit in the character's budget (`memoire_tokens` in its file: 550 to 1,000 tokens in the default cast). The prompt states the budget and the current size. If the answer exceeds the budget, the engine trims the longest texts from their end until it fits, and records an `oubli` (forgetting) event. What is not written that night is lost.

The engine also discards night answers that are unreadable (for example a model drifting into another script) and asks once more.

When every living character is asleep and has sorted, the world turns: stocks renew, some hidden objects reappear, traps and cisterns fill, food rots, beasts may attack those who sleep without shelter, and the clock jumps to the first waking time.

## The context-size guard

Ollama silently drops the **start** of a prompt that exceeds the context window. Here the start holds the rules and the memory, so a truncated prompt produces a character that has lost its mind without any error. This happened: for a whole session the night prompts were 12,000 to 14,000 tokens for a context of 10,240, and the model read only the second half (see [the experiment](the-experiment.md)).

The guard is in `Simulation.demander`:

1. The size is estimated from the text actually read by the model: characters of the system prompt and user message multiplied by 0.36. The JSON schema is not counted, because it constrains the output and is not read as text. The factor suits French prompts with the default model (the session notes report 0.34 tokens per character measured); check it again if you change the model or the language.
2. The limit is `num_ctx` minus the maximum output tokens for that kind of call, minus a margin of 350. With the default settings that is 9,570 tokens for a day call and 8,090 for a night call.
3. If the estimate exceeds the limit, optional blocks are folded in a fixed order, least useful first (`alleger` and the `FACULTATIFS` list in `src/contexte.py`), until it fits. The console prints a `[contexte]` line.
4. After the call, the number of prompt tokens reported by Ollama is compared with the estimate. If the model read much less than expected (under 60% of an estimate above 3,000 tokens), the console prints `[contexte] ATTENTION … début coupé`: the start was cut anyway.

The number of prompts folded so far is saved in every state snapshot (`monde.allegements`). It was 349 in session 8, when the estimate still counted the schema, and 26 in session 9.

Two further protections keep prompts small: repeated news is said once with a count ("× 40") and the "what just happened" block is capped; and at night only the twelve most striking slipped perceptions are included.

## Engine test mode

This part concerns developers only. `Factice` in `src/llm.py` implements the same interface as the Ollama client. For each call it walks the schema and draws a random valid value for every field, with a bias towards social actions so that the screen fills with bubbles. The continuous integration uses it (`--factice`) to exercise the engine, every schema, the recording and the viewer without a GPU, and contributors run it before sending a change. It is not a model of behaviour, not a demonstration and not a way to try the project: what it produces is noise.

## Recording, live stream and replay

`Journal` writes four things into the run folder as the game goes: scored events, every model call, state snapshots, and the exact stream of messages sent to the viewer. The formats are described in [use cases](use-cases.md#reading-the-recorded-data).

The server (`src/serveur.py`) is a `ThreadingHTTPServer` from the standard library. It serves the pages of `viewer/`, a few JSON endpoints (`/sessions.json`, `/session.json?d=`, `/stats.json`, `/config.json`, `/prompts.json`), a Server-Sent Events stream at `/events`, and accepts `POST /control` for pause, play and speed. A viewer that connects mid-game first receives the full current state, then the live stream.

A replay (`--rejouer`) reads `flux.jsonl` and re-emits it with the recorded timing, compressed where the model was slow.
