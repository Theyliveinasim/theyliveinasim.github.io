# Getting started

The simulation runs entirely on your machine. No prompt, answer or game data is sent to a remote service: the model is served locally by Ollama, and the viewer is a small local web server.

In a hurry: install Python 3.12 or newer and Ollama, run `ollama pull qwen2.5:14b`, then `python src/main.py`. The rest of this page explains each step, the flags, and what to do when something goes wrong; common questions are answered in the [FAQ](#faq).

Console messages, the viewer and the prompts are in French. This page quotes the messages you will see and says what they mean.

## Requirements

| What | Detail |
|---|---|
| Python | 3.12 or newer. Standard library only: there is nothing to `pip install` |
| Ollama | Required to play. Not needed to replay a recorded game (`--rejouer`) |
| A model | `qwen2.5:14b` by default (both day and night). `qwen2.5:7b` if you use `--rapide` |
| Hardware | Enough memory to run the model with a context of 10,240 tokens (`num_ctx` in `config.toml`). The comment in `config.toml` reports about 27 tokens per second for `qwen2.5:14b` and about 53 for `qwen2.5:7b` on two 8 GB consumer GPUs |
| A browser | Any recent one |

The project is developed on Windows. The continuous integration runs the engine on Linux with Python 3.12, 3.13 and 3.14.

## Install

```bash
git clone https://github.com/Theyliveinasim/theyliveinasim.git
cd theyliveinasim
```

That is the whole installation of the project itself. For a real game, also install Ollama from <https://ollama.com/download>, then fetch the model:

```bash
ollama pull qwen2.5:14b
```

## Launch a real game, step by step

1. Make sure Ollama is running (its tray icon, or `ollama serve` in a terminal).
2. From the repository root, run:

   ```bash
   python src/main.py
   ```

3. The program checks that Ollama answers and that the model is installed, prints the viewer address and the folder of the game, and opens your browser at <http://127.0.0.1:8765>:

   ```text
   Survie IA — viewer sur ce PC : http://127.0.0.1:8765
   Depuis un autre appareil de la maison : http://<LAN address>:8765
   Dossier de la partie : .../runs/2026-11-28_10h1500_seed42
   Chargement du modèle qwen2.5:14b dans Ollama…
   Modèle prêt en 12.3 s. La simulation démarre.
   ```

4. Watch. The console prints the dialogue and the notable events; the viewer shows everything. You can pause and change the speed (×1 to ×16) from the viewer.
5. The game ends when the last character dies. The program then prints the model statistics, writes the story to `runs/<run>/recit.md`, and prints the command to replay the game. The viewer stays up until you press Ctrl+C.

Pressing Ctrl+C during a game stops it and writes a partial story.

By default a game has no time limit (`jours = 0` in `config.toml`). The games played to the last death so far lasted four to ten simulated days and took roughly three to seven hours each. For a first look, `python src/main.py --jours 1` stops after one simulated day.

## Command-line flags

All flags belong to `src/main.py`. Flag names are French; they are listed here exactly as implemented.

| Flag | Effect |
|---|---|
| `--config FILE` | Use another settings file. Default: `config.toml` at the repository root. The file is copied into the run folder |
| `--factice` | For developers and the automated checks only: an engine test mode with random valid answers and no call to Ollama. Not a way to play or to try the project |
| `--rapide` | Use the model of `[llm.rapide]` (`qwen2.5:7b`) for day-time calls. The night model is unchanged |
| `--modele NAME` | Force this Ollama model for both day and night |
| `--cerveau NAME=PROVIDER[:MODEL]` | Give one character to another model: `--cerveau Léo=claude`, `--cerveau Ysolde=deepseek`, `--cerveau tous=ollama:qwen2.5:7b` for everyone. Repeatable. See [One model per character](#one-model-per-character) |
| `--avec NAMES` | Add characters from `personnages/extra/`: `--avec Anouk,Octave`, or `--avec tous` for all of them |
| `--personnages FOLDER` | Load the cast from another folder instead of `personnages/` |
| `--nom OLD=NEW` | Rename a character for this session: `--nom Léo=Hugo`. Repeatable |
| `--nouveau NAME[,SEX[,AGE]]` | Create one more character: `--nouveau "Zoé,femme,31"`. Its measurements are drawn from its name, so the same name always gives the same body. Repeatable |
| `--langue fr\|en\|es\|de\|it\|pt\|nl` | The language the characters think, speak and write their memories in. The engine's own prompts and event sentences stay in French |
| `--publier [SECONDS]` | Publish the state of the session to the Live page of the website every `SECONDS` seconds (180 by default). Needs the website repository checked out next to this one, and push access to it |
| `--reseau` | Let other devices on the local network watch the session (read-only). Without it the island page is served to this computer only |
| `--salon` | Open the session setup page first: characters, models, island, weather. See [Creating a session](#creating-a-session) |
| `--taille SIZE` | Size of the island: `petite` (16×12), `normale` (20×15), `grande` (28×20), `immense` (36×26), or `WxH` such as `24x18`. An island of another size is always laid out from a seed |
| `--carte aleatoire[:SEED]` | Draw the island from a seed instead of using the map of `config.toml`. Without a seed, the session seed is used |
| `--meteo oui\|non` | Turn the weather on or off for this session |
| `--sans-dieu` | Forbid observer interventions (weather changes and catastrophes from the island page) |
| `--regle SECTION.KEY=VALUE` | Change one setting of `config.toml` for this session: `--regle betes.loup.nombre=0`. Repeatable |
| `--jours N` | Stop after `N` simulated days. Overrides `jours` in `[simulation]`; `0` means until the last death |
| `--seed N` | Random seed. Overrides `seed` in `[simulation]` |
| `--vitesse X` | Starting speed multiplier (the help text suggests 1, 4 or 16). Overrides `vitesse`; the viewer can change it afterwards to 1, 2, 4, 8 or 16 |
| `--port N` | Port of the viewer. Overrides `port` in `[serveur]` (default 8765) |
| `--rejouer FOLDER` | Replay a recorded game from `runs/<folder>` instead of simulating |
| `--sans-navigateur` | Do not open the browser |
| `--quitter-a-la-fin` | Exit when the game is over instead of keeping the viewer up until Ctrl+C |

Examples:

```bash
python src/main.py --rapide --seed 7
python src/main.py --modele llama3.1:8b --jours 2
python src/main.py --config my-variant.toml --port 8770 --sans-navigateur
```

One more script regenerates the story of a recorded game:

```bash
python src/raconter.py runs/<folder>      # writes runs/<folder>/recit.md
```

`--factice` is a tool for developers. It replaces the model by random valid answers so that the automated checks can exercise the engine in seconds. What it shows on screen is noise, not a game; see `CONTRIBUTING.md` in the repository for its use when changing the code.

## Creating a session

The simplest way to start is the setup page:

- Windows: double-click `Launch.bat`;
- macOS and Linux: `./launch.sh`;
- anywhere: `python src/main.py --salon`.

The page opens in the browser and asks, in one screen:

- **Characters.** How many (1 to 16), and for each one a name, sex and age, who plays it (the local model or an online service) and with which model. "Body & memory" opens its measurements: endurance, hunger and thirst per hour, memory budget, notebook size, lucidity, speech, starting gold. A new character left blank gets measurements drawn from its name.
- **The island.** Its size (small, standard, large, huge), whether it is laid out from a seed, the weather, and whether you may intervene on the weather during the session.
- **The session.** Seed, number of days (0 means until the last one dies), starting speed, the local model.
- **API keys**, only if a character is played by an online service. They are kept in memory for this session and never written to disk.

"Start the session" loads the model and switches to the island by itself. Everything chosen is saved in the run folder (`lancement.json`).

Larger islands and larger casts make longer walks and more model calls: a session on a huge island with twelve characters is much slower than the standard one. Only the standard island with five characters has been played with a real model so far.

## Without Python: the Windows program

`tools\build_exe.bat` builds `dist\TheyLiveInASim\TheyLiveInASim.exe` with PyInstaller (`pip install pyinstaller` first). Double-clicking it opens the setup page; the folder carries its own `config.toml`, `personnages\` and `viewer\`, which stay editable, and writes its recordings to `runs\` beside the program. Ollama is still needed for the local model. The Claude provider needs the `anthropic` package, which is not bundled: use the Python version for it.

The program was built and run end to end with the engine test mode (setup page, session, island page). It has not been tried on a machine without Python, nor with a real model.

## Language of the characters

The setup page, or `--langue`, sets the language the characters think and speak in: French, English, Spanish, German, Italian, Portuguese or Dutch. It adds one line to each character's fixed prompt. The engine itself still writes in French: the prompts the model reads, the event sentences of the journal and the island page are French, and the characters answer in the chosen language. A fully translated engine is on the [roadmap](roadmap.md). No real session has been played in another language yet, so how well a model keeps to the language is not known.

## Publishing a session live

`--publier`, or the checkbox on the setup page, streams the running session to the [Live page](https://theyliveinasim.com/live.html) of the website and to its home page. Visitors see the same isometric island as the local page, a few seconds behind, with the events, every character's gauges, thoughts and memories, the milestones of the session and the gauges over time. They cannot pause, speed up or intervene: the Live page has no command at all.

How it works: every three seconds your computer sends what the island page has just received to the relay (`https://live.theyliveinasim.com`, a Cloudflare Worker described in `cloud/relay/`), over an ordinary outgoing HTTPS request. The relay pushes it at once to every visitor over a WebSocket.

What this means for the computer that runs the session:

- it only makes outgoing requests; nothing can connect back to it, and the relay never listens to visitors;
- publishing needs a personal key, given by the owner of the website and revocable. Put it in the `TLIAS_PUBLISH_KEY` environment variable or in the file `.theyliveinasim/publish_key` of your user folder; it is never written into the project;
- API keys of language models, file paths and local settings are never part of the stream;
- everything streamed is public, in the language the characters speak.

Without a key nothing is published. If the relay cannot be reached the session simply continues, and the stream resumes by itself.

## The island page

- **Zoom** with the mouse wheel, the `+` and `−` buttons or keys; **move** the island by dragging it or with the arrow keys; double-click, `0` or the ⤢ button shows the whole island again.
- **Hover** a tile to see what it is and what it allows; **click** it to pin that information.
- **Click a character** to follow it: a ring marks it, a dashed line shows where it is walking, and its sheet opens with gauges, thoughts, bag, memories and opinions of the others.

## The launcher window

A desktop window (`python launcher.py`) offers the same choices without a browser.

The window lists the cast, lets you pick who plays each character (the local model or an online service), tick extra characters, set the number of days, the seed and the speed, and start or stop the session. It shows the console output and a button that opens the island in the browser. It only builds and runs the `src/main.py` command shown at the top of its log, so anything it does can be done from a terminal.

API keys typed in the window are passed to that session through its environment. They are never written to disk.

There is no packaged `.exe` yet: the launcher needs Python installed. Packaging is on the [roadmap](roadmap.md).

## One model per character

By default all characters are played by the local Ollama model, and nothing leaves the machine. Any character can be given to another model:

```bash
python src/main.py --cerveau Léo=claude --cerveau Ysolde=deepseek
python src/main.py --cerveau Bastien=ollama:qwen2.5:7b        # another local model
python src/main.py --cerveau tous=claude:claude-haiku-5-5     # everyone, with a named model
```

The same choice can be written once in a character file, as `"cerveau": "claude"`. The command line wins over the file.

| Provider | What it is | What it needs |
|---|---|---|
| `ollama` | Another local model: `ollama:<model name>` | The model pulled in Ollama |
| `claude` | The Claude API, through the official `anthropic` Python package | `pip install anthropic`, and `ANTHROPIC_API_KEY` in the environment |
| `deepseek` | The DeepSeek API | `DEEPSEEK_API_KEY` in the environment |
| `openai` | Any service that speaks `/chat/completions` | `OPENAI_API_KEY`, and a model name: `openai:<model>` |
| `local` | A local OpenAI-compatible server (LM Studio, llama.cpp, vLLM) | Its address in `config.toml` |

Providers are declared in `config.toml` under `[llm.fournisseurs.*]`; add a section there to use another service. Keys are read from environment variables and are never stored in a file.

What changes with an online service:

- **Privacy and cost.** The prompts of that character are sent to the provider, and every call is billed by it. A full session makes several thousand calls.
- **Output format.** Ollama constrains the answer with a JSON schema. Online services receive the schema inside the prompt instead; the engine reads the answer as JSON and checks it against the schema. An answer outside the schema counts as invalid, exactly as with Ollama.
- **Reproducibility.** The per-call seed is sent only where the provider accepts one. Do not expect two runs to match.
- **Status.** This is new. The OpenAI-compatible path was tested against a local server. The Claude path was written against the SDK documentation and has not yet been run with a real key; a mixed-model session has not been played to the end.

## The world: island, weather and the observer

**A different island for each seed.** `--carte aleatoire` keeps the six places and the same amounts of water, trees, rock, bushes and buildings, but lays them out differently for every seed. `--carte aleatoire:7` fixes the island while the session seed varies. The map of a session is saved in its run folder (`lancement.json`).

**Weather.** Seven kinds of weather follow one another at random: clear, overcast, rain, storm, heat, fog and cold. Weather acts on the physical world only: how fast the body loses water and food, how far one can see, how aggressive the beasts are, how well berries regrow overnight, and rain waters the crops and fills the cisterns. Characters receive plain observations ("it is raining", "the heat is crushing: your throat dries faster") and nothing else. Everything is tunable in `[meteo.types.*]`; `--meteo non` turns it off.

**The observer.** On the island page, the "Intervenir" button lets you change the weather for six hours or trigger an event: a storm, a forest fire, a drought, a spring tide, an invasion of beasts, a season of plenty. That is the whole list. The observer cannot speak to the characters, touch their memory or their bag, or decide anything for them; any other request is refused by the engine. Each intervention is written to the session journal as "voulu par l'observateur" and counted on the page, so a session with interventions is never mistaken for one left alone. `--sans-dieu` disables it.

These options change the conditions of the experiment. The first nine documented sessions were all played on the fixed island, without weather and without interventions; the tenth used an island laid out from a seed, a sixth character and weather: compare new sessions with them accordingly.

## More characters

Add any number of characters with `--nouveau`, and rename anyone with `--nom`:

```bash
python src/main.py --nom Léo=Hugo --nouveau "Zoé,femme,31" --nouveau Karim
```


Three extra characters ship in `personnages/extra/`: Anouk, Octave and Inès. Add them with `--avec Anouk,Octave` or `--avec tous`. A full engine test game with all eight passes, but no real session has been played with more than five: expect a slower game, since every character is one more model call per decision. To write your own, copy a file, change `id`, `nom` and the measurements, and see [Configuration](configuration.md).

## The pages of the viewer

| Address | Page |
|---|---|
| `/` | The live island |
| `/parties` | All sessions |
| `/partie?d=<run folder>` | One session: film, facts, data |
| `/wiki` | Rules and settings, read from the configuration of the running game |
| `/cerveau` | How they think, with the last real prompt of each character |
| `/stats` | Statistics of the current game; `/stats?d=<run folder>` shows those of a recorded one |
| `/journal` | Logbook articles |
| `/histoire` | A written chronicle of one earlier game |

On the live page: a cream bubble is speech, a cloud bubble is a thought that nobody else hears, three dots mean the model is thinking for that character. Click a character to follow it and open its full record (main brain, stored memories, notebook, schedule, opinions of the others).

## Watching from another device (LAN)

By default the island page is served to this computer only. To let other devices on your local network watch:

```bash
python src/main.py --reseau
```

The console prints the address to open, of the form `http://<address of this PC>:8765`. Those devices can look at everything, including the characters' thoughts, but they cannot pause, change the speed, intervene on the weather or create a session: commands are accepted only from this computer. If a device cannot connect, the Windows firewall is the usual cause: allow Python on private networks.

To show a session to people outside your home, publish it instead: see [Publishing a session live](#publishing-a-session-live).

## Replay

Every game records its full viewer stream in `runs/<folder>/flux.jsonl`. To watch it again:

```bash
python src/main.py --rejouer runs/2026-11-26_10h0946_seed42
```

No model is needed. Pause and speed work as in a live game, and long waits (model latency) are shortened. A replay does not create a new run folder.

Note that the `runs/` folder is not part of the repository: you replay the games you have played yourself. The sessions described in [the experiment](the-experiment.md) are summarised there and on the website.

## Troubleshooting

**`Ollama ne répond pas sur http://127.0.0.1:11434`** (Ollama does not answer)
Ollama is not running. Start it (`ollama serve`, or the desktop application) and launch again. If Ollama listens elsewhere, change `base_url` in `[llm]`.

**`Modèle « … » absent d'Ollama. Installe-le avec : ollama pull …`** (model missing)
Run the `ollama pull` command shown. The message also lists the models that are installed; you can use one of them with `--modele`.

**`Port 8765 déjà pris`** (port busy)
Another instance is still running, or another program uses the port. Close the other instance or pass `--port 8770`.

**The model is slow**
- Use `--rapide` (a smaller day model) or `--modele` with a model that fits your hardware.
- `concurrence` in `[llm]` is the number of calls sent at the same time. It should match the `OLLAMA_NUM_PARALLEL` setting of your Ollama server; set it to `1` if your machine cannot serve two requests in parallel.
- `num_ctx` is the same for day and night on purpose: changing it between calls makes Ollama reload the model. Lowering it saves memory, but the day prompt is large (about 7,100 tokens on average and up to about 8,800 in the latest recorded session), so do not lower it without reading [how the context guard works](how-it-works.md#the-context-size-guard).
- The first call loads the model into memory; the program does this warm-up before the game starts and prints how long it took.
- Simulated time waits for the model: the clock does not advance while answers are pending, so a slow model makes a slow game, never a different one.

**A line starting with `[contexte]` appears in the console**
The prompt was estimated as too large and optional blocks were folded before sending. `[contexte] ATTENTION … début coupé` is more serious: the model read far fewer tokens than expected, meaning Ollama truncated the start of the prompt. See [the context-size guard](how-it-works.md#the-context-size-guard).

**Another device cannot open the viewer (Windows)**
Check that `hote` is `"0.0.0.0"`, that both devices are on the same network, and that the Windows firewall allows Python on private networks. Windows normally asks the first time Python opens a port; if the prompt was dismissed, allow it afterwards from an administrator PowerShell:

```powershell
Set-NetFirewallRule -DisplayName "Python" -Action Allow -Profile Private
```

or add an inbound rule for the port:

```powershell
New-NetFirewallRule -DisplayName "They Live in a Sim viewer" -Direction Inbound -Protocol TCP -LocalPort 8765 -Action Allow -Profile Private
```

**Accented characters look wrong in the console**
The program forces UTF-8 output. On an old Windows console, use Windows Terminal or run `chcp 65001` first.

**The game seems frozen at night**
When every living character is asleep, each one sorts its memory with one long model call (about a minute each in the latest recorded session). This is the slowest moment of a day; the viewer shows the night screen until all of them are done.

## FAQ

### What hardware do I need?

A machine that can run the chosen model in Ollama with a context of 10,240 tokens (`[llm] num_ctx`). The sessions described in this documentation ran `qwen2.5:14b` on two consumer GPUs with 8 GB of memory each, at about 27 tokens per second (the figure noted in `config.toml`). No other configuration has been measured by the project. On a smaller machine, use a smaller model (`--modele`, or `--rapide` for `qwen2.5:7b` by day) and set `[llm] concurrence = 1` if it cannot serve two requests at once. Without any suitable hardware you can still replay a recorded game, which needs no model.

### How long does a session take?

Hours. A game runs until the last character dies. On the hardware above, the six sessions played to the end lasted four to ten simulated days and 2.7 to 7.2 hours of real time, which is roughly 35 to 45 minutes per simulated day. A ten-day session made about 3,300 to 4,100 model calls, with a mean of about 7 seconds per call. To bound a run, use `--jours N`. The speed control of the viewer only shortens the pauses between ticks; it cannot make the model answer faster.

### Can I use another model?

Yes: any model served by Ollama that supports structured output. Pull it and pass `--modele NAME` (day and night), or set `modele` in `[llm.jour]` and `[llm.nuit]`. Three cautions. The prompts are in French, so the model must read and write French. The sampling settings in `config.toml` were chosen for the default model. And every session documented so far used `qwen2.5:14b`: with another model you are running a new experiment, and the project has no results to compare it with yet. See [comparing language models](use-cases.md#i1-comparing-models-on-a-long-task).

### Why is the simulation in French?

It was written in French, and the prompts, the characters' speech, the viewer and the code identifiers have stayed that way. This documentation gives the French term wherever you will meet it, with a [glossary](README.md#language). An English or other-language version is a welcome contribution, and comparing languages is a use case of its own: see [multilingual behaviour](roadmap.md).

### Where is my data?

On your disk only, in `runs/<date>_seed<N>/` under the repository folder: one folder per game, made of plain JSON and Markdown files. Nothing is uploaded; the program talks only to Ollama at the address in `[llm] base_url` (your own machine by default) and to browsers that open the viewer. One request does leave the machine: the live page of the viewer asks the browser to load a typeface from Google Fonts. It carries no game data, and without a connection the page falls back to a system font. `runs/` is ignored by git. A long game with full prompts takes several hundred megabytes; delete a folder to delete a game, or set `[llm] prompts_complets = false` to store a hash instead of each prompt. The file formats are described in [reading the recorded data](how-it-works.md#reading-the-recorded-data).

### How do I stop, and can I resume?

- **Pause**: the pause button of the viewer. The clock stops before the next simulated minute and no new model call is sent until you press play.
- **Stop**: Ctrl+C in the terminal. The game ends there and a partial story is written to `recit.md`. Everything recorded so far is kept.
- **Resume**: not possible. A stopped game cannot be continued; start a new one. To leave a long game unattended, let it run: with `--quitter-a-la-fin` the program exits by itself after the last death.

### How do I watch a game again?

```bash
python src/main.py --rejouer runs/<folder>
```

This replays the recorded stream in the viewer, with pause and speed, and needs neither Ollama nor a GPU. The pages `/partie?d=<folder>` and `/stats?d=<folder>` show the film, the counts and the charts of any recorded game while the server runs. See [Replay](#replay).

### The characters do nothing clever. Is something broken?

Probably not. They start knowing nothing, and in ten sessions nobody has yet survived beyond ten days. Check the console for `[contexte] ATTENTION` lines (a truncated prompt) and the end-of-game summary for invalid answers; if both are clean, what you see is the experiment. [The experiment](the-experiment.md) describes what earlier sessions looked like.
