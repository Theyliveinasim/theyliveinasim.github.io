# Configuration

Almost everything about the world is in one file, `config.toml`, at the repository root. Its keys and comments are in French; this page translates the sections and points to the settings you are most likely to change.

Each game copies the configuration it used into its run folder (`runs/<run>/config.toml`), so a recorded game always carries its own settings. To try a variant without touching the main file, copy it and pass `--config my-variant.toml`.

The `/wiki` page of the viewer shows the settings of the running game, table by table, read from the real file.

## The sections

| Section | Translation | What it holds |
|---|---|---|
| `[simulation]` | simulation | Seed, number of days (`0` = until the last death), start and waking hours, real-time pacing |
| `[serveur]` | server | Host and port of the viewer |
| `[llm]`, `[llm.jour]`, `[llm.nuit]`, `[llm.rapide]` | model: day, night, fast | Ollama address, timeout, parallel calls, context size, and per-phase model and sampling settings |
| `[monde]` and sub-tables | world | Place names, initial stocks, nightly renewal, the notice board |
| `[grille]` | grid | Ranges in hexes: sight, sight when observing, speech, contact |
| `[carte]`, `[carte.regions]` | map, regions | The island drawn in characters, and the rectangles that name its six regions |
| `[deplacement]`, `[sac]` | movement, bag | Running costs, boots, carrying capacity |
| `[construire.*]` | build | What can be built on the spot: shelter, fire, oven, smokehouse, hut, workshop, granary, cistern, palisade, table, chest |
| `[decouvertes]`, `[indices]` | finds, clues | Hidden objects per region, their reappearance, and the clues found by searching an emptied spot |
| `[boutique]` and sub-tables | shop (the Comptoir) | Items per day, price variation, plans for sale, buy-back prices |
| `[outils.qualites]`, `[gourde]`, `[citerne]` | tool qualities, flask, cistern | Wear, efficiency, water portions |
| `[livres.*]`, `[savoirs]` | books, knowledge | Each book: title, the knowledge it gives, the recipes it teaches, its price |
| `[cuisine.*]`, `[recettes]` | cooking, crafting recipes | Inputs, outputs, place and duration |
| `[effets]`, `[nutrition]`, `[nutrition_soif]`, `[conservation]` | effects, food value, thirst value, shelf life | What each food restores and how many hours it keeps |
| `[durees]`, `[chances]` | durations, chances | Minutes per action and success probabilities |
| `[pieges.*]` | traps | Fish trap and snare |
| `[jauges.*]` | gauges | Voice, lucidity, hunger, thirst, energy, morale, life |
| `[sommeil]`, `[betes.*]`, `[betes_regles]` | sleep, beasts, beast rules | Wolf, boar, snake; when they attack and when they flee |
| `[vote]` | vote | The evening council: hour, ration, penalty, laws |
| `[potager]`, `[taches.*]` | vegetable garden, group work | Growing, and the three jobs that need several people |
| `[memoire]` | memory | Default unfolded blocks, size of the main brain, how long a reopened memory stays in view |
| `[garde_fous]` | guard rails | Cooldowns, conversation caps, the survival instinct |
| `[maitrise]`, `[ressenti.*]`, `[curiosite]` | skill, bodily feeling, appetite for novelty | Learning by doing, what eating and working feel like, boredom and discovery |

## The most useful settings

### Pace and length

```toml
[simulation]
seed = 42
jours = 0            # 0: until the last death; N: stop after N days
ms_par_minute = 650  # real milliseconds per simulated minute at speed x1
vitesse = 1          # starting speed
```

`--jours`, `--seed` and `--vitesse` override these from the command line.

### Viewer

```toml
[serveur]
hote = "0.0.0.0"     # reachable from the local network; "127.0.0.1" = this machine only
port = 8765
```

### Model

```toml
[llm]
base_url = "http://127.0.0.1:11434"
timeout_s = 240
concurrence = 2          # parallel calls; match OLLAMA_NUM_PARALLEL
relances = 1             # retries when an answer cannot be applied
keep_alive = "30m"
num_ctx = 10240          # same for day and night, or Ollama reloads the model
prompts_complets = true  # store full prompts in runs/<run>/llm/

[llm.jour]
modele = "qwen2.5:14b"
temperature = 0.85
top_p = 0.92
repeat_penalty = 1.12
max_tokens = 320

[llm.nuit]
modele = "qwen2.5:14b"
temperature = 0.95
max_tokens = 1800
```

- To try another model, change `modele` in both `[llm.jour]` and `[llm.nuit]`, or pass `--modele NAME`. Using the same model for day and night avoids a reload between phases.
- If you change `num_ctx`, remember the [context-size guard](how-it-works.md#the-context-size-guard): it folds optional blocks when the prompt would not fit, so a small context means characters that see less.
- `prompts_complets = false` keeps only a hash of each prompt and makes run folders much smaller. Keep it `true` for any prompt study.
- For developers: one more key is read by the code although it is not in the default file, `delai_factice` under `[llm]`, the artificial delay per call of the engine test mode in seconds (default `0.12`). The continuous integration sets it to `0`.

### Scarcity

The island is deliberately too poor for five people.

```toml
[monde.stocks_initiaux]
poisson = 16
baies = 16
coquillages = 14

[monde.renouvellement_nuit]
poisson = 6
baies = 11
coquillages = 12
```

Together with `[chances]` (success probabilities for fishing, hunting, mining, gathering) and `[nutrition]`, these decide how long a group can last. Changes here are changes to the world and should be recorded as such in the session notes.

### Bodies

Hunger and thirst speeds are per character (in the character files). The thresholds, what sleep costs, and what kills are in `[jauges.faim]`, `[jauges.soif]`, `[jauges.energie]`, `[jauges.moral]` and `[jauges.vie]`. For example, `[jauges.vie] perte_soif_zero_h = 10.0` is the life lost per hour at zero thirst, `regen_h = 3.0` the life regained per hour when hunger and thirst are both above 40, and `regen_faible_h = 1.0` the slower healing when both are above 15.

### Danger

```toml
[betes.loup]
zone = "foret"
nombre = 1
degats = [8, 16]
attaque = 0.2

[betes_regles]
peur_groupe = 2   # from this many people nearby, the beast flees
jour = 0.3        # between 08:00 and 17:00, 30% of its night-time aggressiveness
```

### Senses and speech

```toml
[grille]
vue = 2            # hexes seen without looking
vue_observer = 6   # hexes seen with the action "observer"
parole = 2         # range of speech, and of overhearing
contact = 1        # range for giving, trading, stealing
```

### The council

```toml
[vote]
heure = "19:00"
ration = { poisson = 2, baies = 2, eau = 1 }
penalite_energie = 30   # lost by everyone if fewer than two people are at the Camp
lois_max = 5
```

### Memory

```toml
[memoire]
attention_defaut = ["arbre", "conso", "objets"]   # optional blocks unfolded at the start (four at most later)
cerveau_mots = 150            # size of the main brain, the only memory text always in the prompt
consultation_decisions = 3    # a reopened memory stays in view for this many decisions
```

The two per-character budgets are in the character files: `memoire_du_jour` (notes per day) and `memoire_tokens` (stored memory, in tokens). See [memory under a token budget](use-cases.md#i2-memory-under-a-token-budget).

### Guard rails

`[garde_fous]` holds the few limits on behaviour that are coded. `instinct_survie = false` removes the restriction of actions at the edge of death; the cooldowns and caps can be loosened to see what loops appear. See [what is still coded](the-experiment.md#what-is-still-coded).

### Settings as experiments

Changing one key and keeping the seed and the model is how the sessions test a hypothesis about the world. The keys changed so far (`[betes_regles] jour`, `[jauges.vie] regen_faible_h`, `[monde.renouvellement_nuit]`) and a list of others worth trying are in [ablations](use-cases.md#i7-controlled-experiments-change-one-thing).

## The map

The island is a single grid of hexagons drawn in `[carte] lignes`, one character per hex; odd lines are shifted by half a hex. All lines must have the same length.

| Character | Terrain | Character | Terrain |
|---|---|---|---|
| `~` | water (drink and fish at its edge) | `C` | the Comptoir's stall |
| `.` | grass | `P` | notice board |
| `,` | sand | `L` | bookshelves |
| `#` | rock (mining) | `A` | shelter (sleep) |
| `T` | trees (wood) | `F` | fire (cook, rest) |
| `b` | berry bush | `E` | workbench (craft) |
| `g` | game thicket | `j` | garden soil |
| `=` | jetty planks | `o` | the place where a well can be dug |

The six regions are rectangles over that grid, `[x0, y0, x1, y1]` with `x1` and `y1` excluded, in `[carte.regions]`. The region identifiers (`camp`, `ponton`, `foret`, `mine`, `biblio`, `comptoir`) are used throughout the code and the other sections; you can redraw the terrain and move the rectangles, but keep those six identifiers.

## Add a character

Characters are the JSON files of `personnages/`, loaded in alphabetical order of file name. The game starts with every file found there. A character is a name and measurements, nothing else:

```json
{
  "id": "npc_06",
  "nom": "Ines",
  "age": 26,
  "sexe": "femme",
  "beaute": 5,
  "endurance": 100,
  "faim_par_heure": 3.6,
  "soif_par_heure": 6.0,
  "parole_max": 150,
  "lucidite_max": 3000,
  "memoire_du_jour": 10,
  "memoire_tokens": 700,
  "apparence": { "cheveux": "#2b2118", "habit": "#3f9e4d", "peau": "#e0ac69" },
  "tenue": "vert",
  "inventaire_initial": { "or": 2 }
}
```

| Field | Meaning |
|---|---|
| `id` | Unique identifier, used in every recorded file |
| `nom` | The name. Other characters do not know it until it is said |
| `age`, `sexe` | Shown to others as part of the appearance (`"homme"` or `"femme"` in the default cast) |
| `beaute` | A 0 to 10 measurement; required |
| `endurance` | Optional, default 100. 115 or more is described to the character as "you tire little", 80 or less as "you tire quickly" |
| `faim_par_heure`, `soif_par_heure` | Hunger and thirst lost per waking hour |
| `parole_max` | Voice budget: how much it can say before having to recover |
| `lucidite_max` | Thinking budget per day: when spent, the character acts on reflexes until night |
| `memoire_du_jour` | Number of notes its notebook holds in a day |
| `memoire_tokens` | Budget of its stored memory in tokens (default 600 if absent) |
| `apparence` | Colours used by the viewer |
| `tenue` | The colour word by which strangers describe it (`"vert"` gives "la femme en vert", the woman in green); default `"gris"`. It should match the `habit` colour and be unique in the cast |
| `inventaire_initial` | What it carries on the first morning |

Optional fields read by the engine: `savoirs` (a list of knowledge identifiers from `[savoirs]` known from the start), `faim_initiale` and `soif_initiale` (default 70), `relations_initiales`, and `edt_initial` (first-day intentions: a list of `{ "heure": "09:00", "lieu": "ponton", "description": "…" }`).

Things to know before changing the cast:

- There is deliberately no personality field. Adding one would go against the first principle of [the experiment](the-experiment.md).
- Text shown to characters is French; give `tenue` a French colour word.
- A few sentences in the code mention five castaways (the opening event, the fixed rules text). The engine loads whatever files are present, but those sentences will be inaccurate with another count, and only the default cast of five has been played: [check a changed cast](#checking-a-change) before a long run.
- Session pages read the *current* `personnages/` folder to name the characters of old runs, so removing or renaming a character changes how earlier games are displayed.

## Add a book

A book is a table under `[livres]`:

```toml
[livres.livre_marees]
titre = "Le livre des marées"
savoir = "rivage"
recettes = ["coquillages_grilles", "nasse"]
prix = 1
texte = ["La marée dépose des coquillages chaque nuit sur la rive de sable.",
         "Une nasse posée au bord de l'eau prend du poisson toute seule."]
```

| Key | Meaning |
|---|---|
| `titre` | Title shown at the Bibliothèque |
| `savoir` | The knowledge the reader gains. Must be a key of `[savoirs]` |
| `recettes` | Identifiers of recipes the reader learns (from `[cuisine]`, `[recettes]` or `[construire]`) |
| `prix` | Price in gold |
| `texte` | The lines of the book. This exact text is added to the reader's system prompt for the rest of the game |

Always give a `texte` for a new book. The built-in books without one have their text generated in code (`texte_livre` in `src/contexte.py`) from the real numbers of the configuration.

A book must contain true statements about the world as configured. It is information, so write facts ("three braided fibres make a rope"), not instructions on how to behave.

If the book introduces a new kind of knowledge, add a line to `[savoirs]` (identifier = the description shown to the character). A new identifier can be required by a recipe through its `savoir` key; the built-in effects of the existing ones (better fishing, more gold when mining, and so on) are implemented in `src/moteur.py`.

## Add a recipe

There are three kinds of recipe. In all of them, a character can use the recipe only once it has learned it: from a book that lists it, from a plan bought at the Comptoir, or by experimenting with the right objects in the right place. Being told about a recipe gives the words only; the listener still has to try it.

**Cooking**, near a fire, an oven or a smokehouse:

```toml
[cuisine.brochette_baies]
nom = "griller une brochette de baies"
entrees = { baies = 3, bois = 1 }
produit = { plat = 1 }
lieu = "feu"          # "feu", "four" or "fumoir"
duree = 15            # simulated minutes
# savoir = "cuisine"  # optional: knowledge required
```

**Crafting**, at the workbench (an existing entry, as an example of the form):

```toml
[recettes]
torche = { entrees = { bois = 1, fibres = 1 }, duree = 10 }
```

**Building**, on the hex where the character stands (also an existing entry):

```toml
[construire.table]
nom = "une table commune"
entrees = { bois = 4 }
duree = 40
terrain = "Q"
effet = "manger à côté, avec d'autres, remonte le moral de tous"
# sur = "F"            # optional: transforms an existing terrain instead of grass or sand
# savoir = "batisseur" # optional
```

Then make the recipe learnable: add its identifier to the `recettes` list of at least one book, and, to sell it as a plan, add it to `[boutique.plans]` with a base price. A recipe nobody can read or buy can still be found by experimenting.

Limits to know:

- Inputs and outputs must be item identifiers the engine already knows. The list is `OBJETS` in `src/outils.py`. A recipe that only recombines existing items needs no code change.
- A new item needs code: add it to `OBJETS` and `NOMS_OBJETS` in `src/outils.py`, to `NOURRITURE` there and to `[nutrition]` and `[conservation]` if it is food, and to `[boutique.rachat]` if the Comptoir should buy it. Special effects of an item (a torch that repels beasts, a basket that improves gathering) are implemented in `src/moteur.py`.
- A new building needs a terrain letter known to `TERRAINS` in `src/carte.py`, and its effect must be implemented in the engine.

## Checking a change

After a change to the configuration or the cast, a developer check confirms that the engine still runs with it. The engine test mode replaces the model by random valid answers and goes through every action in seconds:

```bash
python src/main.py --factice --config my-variant.toml --sans-navigateur --quitter-a-la-fin
```

This proves that nothing crashes and nothing more: the answers are random, so the result is not a game and says nothing about behaviour. To see what your change does, play a real game, if only for a day (`--jours 1`).
