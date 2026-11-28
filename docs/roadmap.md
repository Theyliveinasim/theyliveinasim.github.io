# Roadmap

What is planned, in order. Each line says what will be done and how we will know it worked.

## The rule that applies to every item

**Improvements never hard-code behaviour.** Nothing here tells an agent what to do, gives it knowledge it has not acquired, or moves information between agents by any channel other than speech and documents. Work changes four things only: the **instrument** (how runs are repeated, measured, stored), the **world** (what exists and what is possible), the **information** the agents receive (truer and rawer, never advice), and the **reach** of the project (languages, models, people who can run it).

## Where the project stands

- **The platform** (`tlias/`): scenario files, a builder, an importer for CrewAI and LangGraph, batches over seeds and models, an audit with confidence intervals, transcripts, a judge for reworded ideas. Two real batches (ten runs of `refund_desk`, eight of `telephone`) with one local model.
- **The island** (`src/`): nine documented sessions, one model, one seed, in French; one session at a time, three to seven hours each. A model per character, extra characters, weather, a live relay and a Windows program exist and are lightly tested.

## Now

| Item | Tool | How we will know it worked |
|---|---|---|
| A comparative batch: 20 to 30 seeds of `refund_desk` and `telephone` on a local model and on Claude, DeepSeek and an OpenAI model | Platform | A published audit with the rates, their intervals and the test between models |
| Measure the judge: a hand-labelled set of passages | Platform | The share of verdicts on which the judge model and a person agree, published with the audit |
| Reproducibility: the same code, seed and model, several times | Both | A stated noise level: how much two identical runs differ |
| One definition of each count (gifts, thefts, days lived) in a metrics module | Island | The module reproduces the numbers quoted on the site, or each difference is explained and corrected |

## Next

| Item | Tool | How we will know it worked |
|---|---|---|
| Richer imports: tool results from recorded traces, the OpenAI Agents SDK, LangGraph node prompts | Platform | A real team imported and audited without editing the scenario by hand |
| Exact token counts per model for memory budgets | Platform | The budget in the report equals what the model's tokenizer counts |
| Watching a platform run on the Live page | Platform | A run followed turn by turn in the browser |
| An English island | Island | A session played and recorded in English, compared with a French one over several seeds |
| A batch runner and several seeds for the island | Island | The opening of sessions 7 and 8 replayed over ten seeds: how often is the fishing book opened? |
| A compact replay format | Island | A ten-day session replayed in the browser from a file under 20 MB |

## Later

| Item | Tool |
|---|---|
| The island expressed as a scenario pack, so that both engines become one | Both |
| A library of scenarios contributed by users, each with its audit | Platform |
| Larger casts and maps | Island |
| Sessions submitted by others, documented in the same form | Island |

## Toward a commercial edition

What a team that deploys agents asks for, and where the platform stands today.

| Asked for | Today |
|---|---|
| Import an existing team | CrewAI, LangGraph, AutoGen, an OpenAI tool-calling request. Tools are simulated: they record the call |
| Mixed models in one run, local or hosted | Done: `--model-for`; Ollama, vLLM, Claude, DeepSeek, Mistral, any OpenAI-compatible endpoint |
| Planted documents, an insider, instructions arriving mid-run | Done: documents, secrets, scheduled events |
| Memory budgets | Done, counted at four characters per token |
| Tools that time out, fail or return data | Done: a seeded failure rate per action, a return value, a time limit per decision, tables with records that agents read and write |
| Seeds, exact replay, rewind | Done: seeded engine, `--cache` and `--replay`, the state after every turn, and `tlias fork` to go back to one turn and play what follows again |
| Many runs at once | Done: threads on one machine, `--shard K/N` across machines, `tlias merge`. Not yet: a scheduler that starts the machines |
| Reliability, safety, memory and cost metrics | Done: pass^k, check rates with intervals, propagation of a tracer, memories cut, tokens, cost, latency |
| Detection of leaks and policy violations | Done: checks, exact tracers, detectors for personal data, a judge model for rewordings |
| A gate for CI | Done: `--gate`, `--junit`, exit code; workflow files for GitHub Actions and GitLab CI |
| Self-hosted, no network | Done: a container that runs with `--network none`, no telemetry |
| Reports that can leave the team | Done: `--export --scrub`. Masking is by pattern |
| A web inspector | Done: a page per run to step through, with state changes and memory differences. It is a file, not a hosted application |
| Comparing a change with what ships today | Done: `tlias compare`, with a test on each check and an exit code |
| Generating an experiment instead of writing it | Done: kits (`tlias new`, a common base with themes and modules), an MCP server so that an assistant generates, checks and runs, the builder from a description, the importers. Not yet: kits other than the institution |
| Watching a run | Done: `view.html`, a run played back on a floor plan in relief. Not yet: while it is running |
| Setting up an experiment without the command line | Done: `tlias setup`, a page to choose the scenario or describe it, the models, the seeds and the options. This machine only |
| A dashboard with accounts and roles | Done, self-hosted and read-only: `tlias serve`, three roles, masked reports for viewers, an access log |
| Single sign-on | Through your identity proxy and a trusted header. The dashboard does not speak OIDC or SAML itself |
| A hosted service, a scheduler for machines, a third-party security review, compliance attestations | Not started: these are an operation to run and an audit to pass, not code to add |

## Not planned

These would contradict the principle, and a pull request proposing one will be asked to change.

- Personalities, hints, tips or recommended actions in prompts, including hints that would make a metric look better.
- Knowledge given at the start, or copied between agents outside speech and documents.
- Scripted events that force a story.
- Tuning a world so that a particular model wins a comparison.

## How to take part

Pick an item, open an issue to say what you intend, and read [CONTRIBUTING.md](../CONTRIBUTING.md). To propose a change to a world or to the information agents receive, use the "Experiment idea" issue form.
