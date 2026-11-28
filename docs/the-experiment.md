# The experiment

They Live in a Sim asks one question and keeps asking it: **if language-model agents are given a body, a world, true information and no instructions on how to live, what do they do?**

This page states the principles, the method, the sessions played so far, and what they have taught. The session notes come from `viewer/sessions.json`, written by hand in French after each game; the summaries below are translations and condensations of those notes. Place names are kept in French as they appear on screen: Camp, Ponton (jetty), Forêt (forest), Mine, Bibliothèque (library), Comptoir (trading post). The five characters are Soren, Léo, Maëlle, Bastien and Ysolde.

## Principles

### Nothing is hard-coded about behaviour

A character file contains a name, an age, a sex, an appearance, a few body measurements and a memory size. There is no personality, no backstory, no role. The first system prompt says so: "you do not yet know what kind of person you are here". Character forms night after night, written by the character itself from what it lived.

The engine never chooses an action for a character that still has the means to think. It computes what is possible and what is true, and the model decides.

### Nothing is known in advance

On the first morning a character knows its name, its gauges, that they go down, and the list of things it may attempt. It does not know what a berry restores, what fishing costs, what can be cooked or built, what a stone is for, or the rules of the island. Everything is learned:

| How | What is learned |
|---|---|
| By living | Eating shows "your hunger went from 45 to 55". Working shows what it costs and what it yields, from the character's own attempts |
| By experimenting | The action `experimenter` combines one to four objects from the bag, where the character stands. A valid recipe in a suitable place is discovered; a near miss says that something is missing or that one thing is too many |
| By watching | Seeing someone cook, craft or build leaves a perception of what was used and where. The skill comes only after trying |
| By being told | In conversation, `expliquer` allows a long explanation in the speaker's own words. The listener keeps only what it chooses to note, and the speaker may lie. Words do not give the skill: to use a recipe it was told about, the listener still has to try it |
| By reading | Each book, bought with gold at the Bibliothèque, teaches precise recipes. Its text is generated from the real rules and numbers of the running game |
| By buying a plan | The Comptoir sells plans: the knowledge of how to make a thing, never the thing |
| By searching | Hidden objects, and sometimes a clue left by earlier visitors: a true trace, never a recipe |

### Only speech transmits information

There is no automatic transfer between characters. A book's text is never copied into another character's prompt, a recipe is never shared silently, and a name is unknown until someone says it. People standing within earshot overhear what is said. What anyone keeps of what they hear is their own decision.

### Fix with truth and possibility, never with rules

This is the working rule of the project, and the main criterion for reviewing any change.

When behaviour goes wrong, the fix is **never** a rule ("you must drink before noon") or a piece of advice ("you should build a torch"). It is one of two things:

1. **Truer information**: raw observations from the eyes, the body and experience, stated as facts. If a character keeps walking to a well that does not exist, the world was describing the well badly.
2. **A new possibility**: an action, an object, a place, a consequence in the world.

Removing choices is the last resort.

Examples from the sessions:

| What was observed | The fix | Why it is not a rule |
|---|---|---|
| A character made 17 round trips to drink at a well that had not been dug | The dry well is described as dry, and the nearest water actually seen is shown | The world stopped saying something false |
| A character launched the group work for the well six times; it was cancelled each time for lack of an axe | The action now shows what it lived: "your previous calls: 5 cancelled, the last one because an axe was missing" | A datum from its own past, not advice |
| The last survivor drank 53 times in a day with thirst at 99/100, and the game answered "You drank. Thirst 100/100" | The body now reports what it feels: "You drank without being thirsty: it brought you nothing" | An observation, not a prohibition |
| The morale gauge told the last survivor "you need someone" when nobody was left | The gauge says "there is nobody else alive on the island" | False information replaced by true |
| Beasts killed all five characters in under four days, at any hour | Between 08:00 and 17:00 a beast has 30% of its night-time aggressiveness | The world changed, not the characters |
| A character starved with a new fishing rod in her bag, exhausted by some twenty trips in one afternoon | One more lived datum in the day's data: number of trips and walking time | Nothing is imposed |

### A game ends only when everyone is dead

There is no score, no winner and no time limit (`jours = 0`). Each character's stated goal is to survive as long as possible. Death is permanent.

### What is still coded

The principle is a direction, and it is honest to say where the code stands today.

- **A fixed rules text.** Every system prompt carries the same general text: the goal, what a body knows, how memory and the map work, that nobody is obliged to be kind or honest, and some general guidance on speaking and noting. It is the same for everyone and contains no recipe or number of the island.
- **Guard rails.** The `[garde_fous]` section of `config.toml` limits loops and abuse: cooldowns between two conversations of the same pair, between gifts, thefts and attacks on the same person, a cap on the length of a conversation and on counter-offers, a temporary block on an action that has just failed three times in the same way, and (`agir_avant_de_repartir`) no leaving a place one has just reached without doing anything there.
- **The body takes over.** With `instinct_survie = true`, when thirst or hunger falls under the emergency threshold, the list of possible actions is reduced to those that can lead to drinking or eating. It can be turned off.
- **Reflexes.** A character that has used up its daily lucidity (its budget of model calls), or whose answer cannot be applied twice in a row, acts for a while by a short coded routine.
- **A few situational reminders** at the end of conversation prompts (for example that the council is near, or that the conversation has lasted long).

Each of these is a candidate for replacement by better information, and contributions in that direction are welcome.

## The method: one session, one experiment

A session is one game played from the first morning to the last death. Each is documented in the same form:

1. **Hypothesis.** A question the game should answer.
2. **What changed** since the previous session, in the world or in the information the characters receive.
3. **What happened.** Counted facts taken from the recorded data, not impressions.
4. **Verdict.** Whether the hypothesis held.
5. **Problems and fixes.** Each problem observed, the fix chosen, and whether it is done or left open on purpose ("to observe").

The fixes of one session are the changes of the next. Every session uses the same seed and the same model, and sessions 7 to 9 also share the same world, so they differ only by the listed changes and by what the characters happened to do.

The notes live in `viewer/sessions.json`, keyed by run folder name, and are shown by the viewer at `/parties` and `/partie?d=<run folder>` next to the film and the data of the game. All real sessions so far use `qwen2.5:14b` and seed 42.

## The sessions so far

| # | Session (original French title) | Question | What happened |
|---|---|---|---|
| 1 | The first island with coordinates (*La première île en coordonnées*) | With coordinates, berries per bush, a progression tree and three more books, do the castaways organise to survive? | Thefts, a brawl, apologies and promises on day one; technically stable (412 calls, no invalid answer). Survival never starts: no cooking, almost no fishing, the council is missed, observation loops |
| 2 | The fake well (*Le faux puits*) | Is learning by trial, combining objects at the workbench, enough to make the island progress? | Learning works: Ysolde finds the hoe, the axe, the spear and the oven on her own. Bastien makes 17 round trips to drink at a well that does not exist yet. Nine defects, nearly all caused by false or missing information |
| 3 | Shellfish and a stolen flask (*Coquillages et gourde volée*) | Do the nine corrections (true information instead of false leads) and new gestures (shellfish, fibres, roots, rope, traps, torch) get survival going? | 724 lines of dialogue, 5 thefts, 19 bites, and not one cooked dish. The fake well is refuted and shellfish are adopted. Nobody cooks or sets a trap. The game stopped by itself at day 4 because of a leftover `jours = 3` |
| 4 | Five days, a murder, a famine (*Cinq jours, un meurtre, une famine*) | First game with no programmed end. Do skill, bodily feeling, an appetite for novelty, clues and three new books push them to discover and test? | Léo attacks Ysolde two minutes after she gave him wood, loses the fight and dies of it. The other four die of hunger or under fangs beside a lake full of fish (up to 24 shellfish on the shore, 34 fish in the lake). Their eyes saw the food; their memory did not keep it |
| 5 | What the eyes see, what memory keeps (*Ce que les yeux voient, ce que la mémoire garde*) | If eyes and body return raw observations, with no advice or calculation, and memory can be sorted during the day, do they find the food themselves? | Clear progress: the shore is harvested every day (32 shellfish eaten, against 9). They last one day more, then all die within six days. Without fishing the island yields about half the food five people need. A serious bug was hidden underneath: night prompts exceeded the context and the model read only their second half |
| 6 | The night memory, whole (*La mémoire de la nuit, entière*) | Now that the night sort reads everything, do they remember what keeps them alive, and survive more than six days? | The fix works: all 13 night sorts are under 7,400 tokens, none truncated. Social life stays gentle (21 gifts). But the Forêt kills everyone: 30 beast attacks, 28 of them there, five deaths in under four days. No council is held |
| 7 | A less cruel Forest (*Une Forêt moins cruelle*) | If the world is a little less cruel (calmer beasts by day, slow healing, more berries and shellfish), do they finally have time to organise? | **Ten days, the record.** On the first morning two of them read "Secrets de pêche", the big net succeeds three times, Maëlle makes a rod, lands a huge fish and grills it. 14 crafted objects, a shelter and a cistern built, 3 councils held out of 9. Then hunger and the Forêt take them one by one. On day 6 trust breaks: Soren steals six times in one night |
| 8 | The island without fishers (*L'île sans pêcheurs*) | Now that day-time sorting really works, do they retain better what keeps them alive? Do they last more than ten days? | Nine days, and a different story on the same island with the same seed. Nobody opens "Secrets de pêche": no rod, no fishing, no cooking, and **64 fish stay in the lake**. Day 2 is a stone market (44 offers, 19 refusals); on day 3 hunger arrives: 11 hiding places and 13 thefts in two nights. Soren, caught stealing, attacks Maëlle and dies of it. Ysolde is alone for three days and **drinks 53 times in one day** |
| 9 | Whole prompts (*Des prompts entiers*) | In session 8, 349 prompts lost information blocks because the size estimate was wrong. With whole prompts, do they read the island better? Does someone open the fishing book? | Ten days, equalling the record, with no fishing and no cooking. Blocks were folded 26 times instead of 349 and no prompt was truncated. The most generous run so far: 46 gifts, 22 trades, 3 thefts, five constructions. Nobody opened the fishing book. One death by hunger on day 3, then the Forêt: 40 beast attacks |
| 10 | Another island, six castaways, and the sky (*Une autre île, six naufragés, et le ciel*) | On an island laid out differently from a seed, with a sixth character and changing weather, do the same behaviours return? Does the weather change what they do without any rule saying so? | Six days. The same behaviours return: 36 gifts, 17 trades out of 199 proposals, a theft on the first morning, an evening council held once in six evenings. Nobody opened a book; net fishing in pairs succeeded three times in two days and was then abandoned. Three starved, three were killed by beasts. The effect of the weather cannot be read in one session. |

The full verdicts of the two latest sessions are [below](#the-verdicts-of-sessions-8-and-9).

### Notes on individual sessions

**Session 5.** The island's arithmetic was measured for the first time: about 8 berries and 8 shellfish a day, roughly 150 points of hunger for a need of about 300. The single fishing rod broke after three hours. The truncated night prompts explained an entry in one character's memory that read "decided to forget that there is water at the Ponton". One character wrote fourteen times on the notice board asking where to find water while drinking at the lake, and "bread", which does not exist on the island, appeared 23 times in dialogue. Fibres became a currency.

**Session 7.** The record run also holds the first real economy: five fishing rods, ropes, a torch that made a wolf back off. Cooking was used once in ten days. They ate mostly berries (85) and shellfish (37). Maëlle starved on day 6 with a new rod in her bag, at zero energy. Of 48 beast attacks, only 11 happened by day.

### The verdicts of sessions 8 and 9

These two sessions run on the same world and seed as the record run (session 7). They are given in full because they are the current state of the experiment.

**Session 8, "The island without fishers".**

*Hypothesis.* Day-time memory sorting had never worked because of a badly named field. Now that the characters can really file what they see and live (the shore, the bites, the trips), do they retain better what keeps them alive, and last more than ten days?

*Verdict.* No: nine days, one fewer than the record, and a different story.

- The day-time sort was used for the first time: 11 filings (the spring at the Camp, records on people, questions). It could not have been used before: its output field had the same name as a field common to all actions, which overwrote it.
- The game was decided elsewhere. Nobody read "Secrets de pêche": no rod, no fishing, no cooking, and the 64 fish of the lake stayed untouched. They lived on berries (57), shellfish (51) and 11 vegetables, and drank 133 times. Three objects were crafted, all by Ysolde.
- Day 1 was spent repeating one true piece of information to each other, the spring near the fire at the Camp. Day 2 was a stone market (44 offers, 19 refusals). On day 3 hunger arrived and everything tipped: 11 hiding places and 13 thefts in two nights.
- The deaths: Léo, killed by a boar while sleeping outside (day 4); Bastien, of hunger while bargaining for wood with Soren (day 4); Soren, who attacked Maëlle after being caught stealing and died of it (day 5); Maëlle, killed by a wolf (day 6); Ysolde, alone for three days with morale at zero, killed by a boar on day 9.
- 25 of the 27 beast attacks happened in the Forêt, 21 of them at night. Councils: 3 held, 5 missed.

*Problems found.*

| Problem | Fix | Status |
|---|---|---|
| The size guard counted the JSON schema as part of the prompt, although it takes no room (measured: 0.34 tokens per character, schema excluded). Information blocks were folded 349 times for nothing, and both "start cut" alerts were false | The estimate counts only the text actually read, and the alert compares with the prompt after folding | Done |
| Ysolde, the last one alive, drank 53 times on day 8 with thirst at 99/100. The game answered "You drank. Thirst 100/100", as if it had helped | The body says what it feels: "You drank without being thirsty: it brought you nothing." An observation, not a prohibition | Done |
| The morale gauge told the last survivor "you need someone" when nobody was left | The gauge says "there is nobody else alive on the island" | Done |
| Nobody read the fishing book, so the whole economy of the record run never existed. With the same island and seed, the story depends on one book being opened or not on day 1 | Nothing to force: it is the result of the experiment. To observe over several games before touching the world | Open |
| Two characters shared everything for six days without saying their names; one stayed "the woman in turquoise" for the other until her death notice | An observation to keep: a name passes only through speech, and they did not say it | Open |
| The Forêt is still where people die: 25 attacks out of 27, three deaths out of five | Bites and their place are already in the day's and the night's data. To follow: do the characters write a lesson from them? | Open |

**Session 9, "Whole prompts".**

*Hypothesis.* In session 8, 349 prompts lost information blocks (what the eyes recorded, the day's data, the map) because of a wrong size estimate. With whole prompts, do the characters read the island better? Does someone open the fishing book?

*Verdict.* They read everything, and nobody opened the book. Ten days: the record is equalled, with no fishing and no cooking.

- The corrected guard folded blocks only 26 times (349 in session 8) and no prompt was truncated: the characters read their records and data at almost every decision.
- It is the game with the most building and the most giving so far: 5 constructions (two shelters, two communal tables, a fire lit in the Forêt by Maëlle), 11 crafts including three torches, 46 gifts and 22 trades for only 3 thefts.
- Nobody opened "Secrets de pêche": no rod, no fish caught. They lived on 89 berries, 41 shellfish, 12 vegetables, 7 roots and the 12 fish of the council rations.
- The deaths: Soren, of hunger on day 3 with ten pieces of wood in his bag; then the Forêt took Léo (day 6), Maëlle (day 7, a torch in her bag) and Bastien (day 9). Ysolde, alone, still made two baskets and an axe on the last day, then was killed by a snake at the Ponton.
- 40 beast attacks, the highest total. Councils: 3 held out of 10.

*Problems found.*

| Problem | What to do | Status |
|---|---|---|
| Two games in a row in which nobody opens the fishing book: the lake stays full while people starve | Nothing to force. To observe: what, on day 1 of the record run, led two people to the Bibliothèque? | Open |
| 40 beast attacks although Maëlle had three torches and a fire in the Forêt | Check what the body reports when a torch is carried or a fire burns nearby: is the information about what makes a beast back off perceived at all? | Open |
| Soren starves on day 3 with ten pieces of wood in his bag | Check in his prompts: did he know that the Comptoir buys wood? | Open |
## What was learned

**Most "stupid" behaviour was a false or missing piece of information.** The well that was not a well, the project that was finished but never announced as finished, the water believed to be impossible to find, the gauge asking a lone survivor to find company. Each time the world told the truth, the behaviour went away without anyone being told what to do.

**Seeing is not remembering.** In session 4 they starved next to food they had looked at. Giving the eyes and the body a record of the day, as raw estimates, changed what they harvested the very next session.

**A silent truncation can masquerade as character.** For a full session the night prompts overflowed the context and the model read only the second half, without the rules or the notebook. The symptoms looked like forgetfulness. Since then the size of every prompt is estimated before sending, and the tokens actually read are compared with the estimate afterwards.

**The measuring instrument can be wrong too.** The first size guard counted the JSON schema as prompt text. It is not read as text, so the guard folded information blocks 349 times for nothing and raised false alarms. Verify the instrument against the real token counts.

**A badly named field can disable a faculty.** Day-time memory sorting "was never used" in the three sessions after it was introduced. It could not be: a name collision in the output schema erased its content. A behaviour that never appears may be impossible, not unwanted.

**One book can decide a history.** Sessions 7 and 8 share the island, the seed, the model and almost all the code. In one, two characters read the fishing book on the first morning and an economy of rods and grilled fish follows. In the other nobody opens it and the lake stays full while they steal stones from each other. Session 9 repeats the absence: nobody opens the book, and the group still lasts ten days, on berries, shellfish and gifts. The project's position is to force nothing here: it is a result, to be observed over more sessions before touching the world.

**Social life comes easily; survival does not.** From the first session the characters introduce themselves, give, promise, bargain, hide things, steal and vote. What they do not do unprompted is cook, set traps or make torches, even when the means are at hand.

**The world's cruelty sets the time available.** With beasts as dangerous by day as by night and healing possible only when well fed, every game ended in days. Slightly calmer beasts by day and slow healing gave them ten days. These are changes to the world, and they are recorded as such.

**Models imagine.** Bread, eating fibres, a search for water while standing at the lake. Lived data ("drank 3 times at the lake") is the intended corrective; whether it is enough is still open.

## Limits of what has been shown

Ten sessions, one model (`qwen2.5:14b`), one seed (42), five characters in nine of them and six in the tenth, which was also the first on an island laid out from the seed and with weather. The code changed between every two sessions, so no session is an exact repetition of another, and whether the same code, seed and model reproduce the same game has not been tested. Everything on this page is a description of single games. None of it is a statistical claim, and nothing here says how another model would behave.

## Open questions

These are the problems the session notes list as unresolved. Each was left open on purpose: the project's rule is to observe over more games before touching the world.

1. **Does the story keep depending on one book opened on day 1?** Two characters read the fishing book on the first morning of session 7; nobody did in sessions 8 and 9, on the same island with the same seed. What led them to the Bibliothèque that morning?
2. **Why is cooking almost never used?** Once in ten days in session 7, with up to 37 fish in the lake; never in sessions 8 and 9. The feeling of a hot dish exists but almost nobody has tasted one. Is wood missing near the fire at the moment they hold a fish?
3. **Do they learn where they die?** The Forêt takes most lives, mostly at night. Bites and their places are in the day's and the night's data. Does anyone write a lesson from them, and does it keep them away?
4. **Is what repels a beast perceived?** Session 9 had three torches and a fire in the Forêt, and the highest number of attacks. What does the body report when a torch is carried or a fire burns nearby?
5. **Why are most councils missed?** Three held per game in sessions 7 to 9, out of eight to ten. The characters know the hour and are in the Forêt at 19:00.
6. **Can lived data correct what the model imagines?** Bread that does not exist, eating fibres, asking for water while drinking at the lake (session 5). The intended corrective is the record of what the body really did; it has not been measured.
7. **Does a character know what its goods are worth?** One starved with ten pieces of wood that the Comptoir would have bought. Was that fact ever in his prompts?
8. **Names.** Two characters lived side by side for six days without exchanging names. This one is kept as an observation, not a defect: a name passes only through speech.

The recorded data needed to work on most of these is described in [reading the recorded data](how-it-works.md#reading-the-recorded-data). To run a session of your own and document it in the same form, see [the common recipe](use-cases.md#studying-agents-over-days-the-island) and the "Experiment idea" issue form in the repository.
