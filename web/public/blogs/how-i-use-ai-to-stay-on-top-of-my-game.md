---
slug: how-i-use-ai-to-stay-on-top-of-my-game
title: How I Use AI Agents to Stay on Top of My Game
authors: SushritPasupuleti
tags: [ai, software-development, codex, tdd, aidlc, homelab, machine-learning, productivity, learning, study-guides, obsidian]
date: 2027-01-02
cover_img_url: /assets/blogs/clones.jpeg
---

> I used to think of AI as autocomplete with a chat window. These days, I use it to help me rebuild a product, keep a homelab running, and learn how mixture-of-experts models work by building one. The trick has been getting more deliberate about the engineering around the AI.

[![How I Use AI to Stay on Top of My Game](/assets/blogs/clones.jpeg)](/assets/blogs/how-i-use-ai-to-stay-on-top-of-my-game)

---

# Weekends Are Short; Side Projects Are Not

Most of my personal development time happens on weekends, which is inconvenient because the project list has not agreed to respect business hours. There is Braggi EMS to rebuild, a homelab to keep alive, local models to poke at, and the small matter of understanding what I shipped. AI helps me fit more of that into a weekend. It does not make the engineering part disappear.

In my earlier post about [using AI without losing the plot](/blogs/sustainable-ai-habits-for-every-engineer), I wrote about letting the tool help without handing over the steering wheel. Same idea, different scale. These days Codex can read the repo instructions, inspect the code, take a slice, run the checks, and bring me back something I can review. That beats asking for “a complete rewrite” and receiving a confident pile of code with the architectural equivalent of a shrug.

The loop I try to follow is pretty simple:

- Define the user outcome and the phase we are in.
- Give Codex the relevant product context, repo instructions, contracts, and open questions.
- Pick one vertical slice and write down how I will accept it.
- Delegate independent tasks to the model that fits; keep coupled work with one owner.
- Run the checks and real flows, inspect the diff and evidence, then accept the slice or feed the gaps back into the plan.

I am less interested in how many lines I can generate than in how much useful work I can understand, test, and still explain next weekend. AI is a master at trying to do something meaningful for you and wrapping it in a perfect bow, but once you peel back the layers, you often find the details that actually matter for correctness and maintainability.

[![xkcd 1513, “Code Quality”: a code review discovers that compiling is not the same as readable, maintainable code](https://imgs.xkcd.com/comics/code_quality.png)](https://xkcd.com/1513/)

> Reviewing vibecoded changes in a nutshell...

## Braggi EMS: First, Figure Out What We Are Building

Braggi EMS is the biggest example. The old system had grown over time, and I wanted a cleaner foundation. This is not a coat of paint and a new logo pretending to be modernization: the `modernization` branch is almost a hundred commits ahead of `main`, with a Go API, PostgreSQL migrations, a Next.js app, shared TypeScript packages, an operational evaluator, and a durable worker. The plan also keeps “implemented” separate from “we have actually accepted this in browser, staging, under load, or production.” That distinction saves me from declaring victory because a local command printed green.

The first useful thing I did was write down what the rebuild actually meant. The plan has dependencies and acceptance gates; the architecture docs spell out the contracts. Firebase verifies who you are, but the API gets role and affiliation scope from database grants. A browser sending `access=admin-pls` does not make it true. Migrations have one history, schema drift gets checked, and imports stage and validate before commit. Those are the fences. Without them an agent can build something that looks plausible and is still very much the wrong thing.

The rebuild has moved in phases, roughly like this:

```mermaid
flowchart LR
    A[Requirements] --> B[Go API, identity and migration foundation]
    B --> C[Scoped data workflows and synthetic test affiliation]
    C --> D[Next.js vertical slices against API contracts]
    D --> E[Search, reports, workers and operational ML]
    E --> F[Recovery, performance and deployment rehearsals]
    F --> G[Browser, staging and release acceptance]
```

First I inventory the legacy workflows and agree on requirements. Then I build the foundation. The diagram is the map; the docs have the street names and all the caveats.

The arrows show the order I am working through, not a claim that every box is done. There is plenty implemented, and still some browser paths, representative performance evidence, staging recovery ownership, business-policy sign-off, and hosted deployment acceptance to close. I keep those open gates visible because “works on my machine” has fooled me before. It is not a deployment strategy.

Passing a unit test does not mean a voter workflow makes sense to a real person. A local deployment rehearsal is not a production launch. I want the docs to say what is true, what evidence backs it up, and what is still a question mark. Codex is a lot less likely to invent the missing product if I put that context where it can find it.

The `modernization` branch is almost a hundred commits ahead of `main`, so I do not ask one model to swallow the whole rebuild in one go. I route bounded work to Luna, Terra, and Sol through Codex. They are ChatGPT models with different strengths, not permanent job titles: Luna is fast and economical for simpler tasks, Sol is a strong everyday coding choice, and Terra is especially useful for visual understanding and computer use. So Luna might trace a small, well-scoped change or help expand a test matrix; Sol might implement a backend or contract slice; Terra can inspect a browser flow or compare screenshots. I still choose the task and define what counts as done. Three copies of the same model making three versions of one feature is a very expensive focus group. A swarm with a map and a traffic controller. Not three raccoons in a server room with write access.

Before I send them off, I give them the plan, dependencies, relevant paths, contracts, checks, and the decisions that are still open. Then I split only the work that can really happen in parallel. One can inspect a migration while another looks at a UI flow, as long as they are not both editing the same boundary. They come back with pieces; I check whether the pieces fit. If a change is tightly coupled, it stays with one owner. Parallel work is great until it creates a merge conflict and a small committee to discuss the merge conflict.

I like vertical slices. One user capability might need a migration, API behavior, generated OpenAPI, a client flow, and tests. I would rather finish that whole path than leave myself a backend PR and a mysterious “wire it up” ticket for next weekend. The repo has Make targets for backend tests, web lint and type checks, browser tests, migration checks, schema contracts, and docs. The commands are there so I and the agents have something real to run, not “seems fine to me.”

This is the loop that keeps the swarm grounded. The plan says what matters; agents take small jobs; tests and screenshots tell us what happened; I review it and either accept the slice, split it, or fix the plan. Then we go around again. An agent can help make the product. It does not get promoted to product manager because I opened another terminal.

```mermaid
flowchart TD
    Plan[Phased product plan] --> Slice[Choose one vertical slice]
    Slice --> Contract[Write behavior and acceptance checks]
    Contract --> Split{Independent work?}
    Split -->|Yes| Agents[Delegate bounded tasks to Luna, Terra and Sol]
    Split -->|No| Lead[Keep the coupled change with one owner]
    Agents --> Tests[Write tests, then implement]
    Lead --> Tests
    Tests --> Evidence[Run checks, browser flows and accessibility review]
    Evidence --> Review[Review diff, outputs, screenshots and artifacts]
    Review --> Decision{Does evidence meet the slice?}
    Decision -->|Yes| Update[Update plan and docs; choose next slice]
    Decision -->|No| Feedback[Record gaps and give agents focused feedback]
    Feedback --> Slice
    Update --> Slice
```

The review is where I catch the parts that look tidy in a diff and weird in the product. I compare the change with the acceptance checks, read the test output, look at screenshots, and ask what edge case we forgot. Too big? Split it. Weak evidence? Run a better check. Wrong requirement? Fix the plan before asking the agents to build the wrong thing more efficiently. Ideally each lap leaves the code and my understanding a little better.

One concrete payoff came from database migration work. A logical restore of migration 101 on PostgreSQL 18.7 reported two schema-drift failures: two polling-snapshot CHECK definitions deparsed differently after restore. The migration history looked fine; the schema contract did not. The tempting shortcut was to loosen the checker. Instead, migration 102 rewrote the equivalent bounds as separate comparisons, kept the strict catalog check, and added regression coverage for both definitions. Fresh, source, and restored databases then passed `migrate -action check`, and a disposable down/up rehearsal preserved the synthetic aggregates. The test caught the assumption that a migration which worked on the source database would necessarily round-trip cleanly. Fixing the SQL and proving the restored schema is clean was better than teaching the checker to look away.

## So, Who Is Actually Managing This Swarm?

The more I use agents, the more I notice that the hard part is not finding work for them. It is making sure all that work adds up to the thing I meant to build. Codex can move quickly and still optimize the wrong behavior, miss the decision I forgot to write down, or make one neat little change that breaks a boundary somewhere else. It cannot read my mind. (And honestly, neither can most humans.)

So I try to put the useful context in front of it before it asks: what the user is trying to do, which phase we are in, the relevant contracts, where the source of truth lives, what is out of scope, and which questions are still unanswered. “Here is the entire repo, good luck” is not context. That is me making the agent play archaeology and hoping it finds the right tomb.

Braggi is full of examples. The agent needs to know that the Go API is the authorization boundary, affiliation and zone scope come from server-side grants, the real client is Next.js, and synthetic test data is not a shortcut for the actual import path. Those details stop it from doing the technically plausible, product-wise cursed thing. When two slices disagree, I reconcile them. When a requirement is fuzzy, I either answer it or mark it as still open. When a test is green but proves the wrong thing, I fix the test. No amount of green pixels can rescue a bad question.

This has made me appreciate the management bits of engineering more. Somebody has to pick what matters first, split the work, see which pieces depend on each other, and give useful feedback when something comes back sideways. The technical side still matters just as much: I need to know where the boundaries are, whether the tests mean anything, and if the slices actually fit together. And the product side is asking a more awkward question: does this solve the problem people have, or did we just make a very polished answer to the wrong question? I can hand off investigation and code. I still own the call.

I plan around the agents’ limits now. If there is domain knowledge hiding in my head, I write it down. If a task crosses a bunch of coupled systems, one person owns the change and the others can investigate without editing. If the prompt would force an agent to invent a product decision, I turn it into a question first. If the context is stale, I point it back at the current plan and code. Less “swarm mode engaged,” more “please read the docs before moving the database.” It works better.

A big part of what makes us unique is our intuition, and our innate understanding of the problem space. AI doesn't have that, it doesn't have the ability to look inside your mind and figure out what you truly want (well, until the brain implants show up at least) so it relies entirely on the context and instructions we provide, as such the biggest bottleneck is getting what's in your head into a form it can understand. This has also been the bottleneck with traditional software engineering for decades now, the vision in your PM's head is only as good as how its broken down into actionable tasks and communicated to the team, who then hopefully build/update their mental model accordingly and work towards the intended outcome.

![Who's the more foolish? The fool, or the fool who follows him? - Obi-Wan Kenobi](/assets/blogs/obi-wan-fool.gif)

> AI by itself is just a tireless junior engineer: it can follow instructions and execute tasks, but it needs guidance, context, and oversight to produce meaningful results. You cannot leave it to figure out the product goals on its own.

## Tests First, Vibes Later

Codex can write code faster than I can review it, so TDD is a useful speed limiter. I try to write down the behavior first, add the test, make the smallest change that passes it, then run the checks that matter. If the feature crosses a boundary, I test the boundary too: denied access, bad input, retries, migrations, and how the client handles the response.

This is where AI can save me time without taking away the interesting part. It can help expand a test matrix, follow an existing test style, and run through the boring variations. In Braggi, that means testing not just “can this request succeed?” but also cross-affiliation and cross-zone denial, invalid input, retry/conflict behavior, and the migration/schema contract where relevant. The API skill even calls out that a compile-only or skipped disposable-database test is not integration evidence. Good, because my database does not accept vibes as a migration strategy.

On the client side, the acceptance path is a complete flow against the Go API contract, with role and zone gating, loading/empty/denied states, responsive layout, and retry or conflict behavior. The production target is the Next.js app; the older prototype is a reference surface. That distinction sounds obvious until an agent finds a button in the prototype and helpfully implements the whole feature in the wrong app. The client skill exists partly to prevent that particular genre of productivity.

I also try to keep changes reviewable. A giant diff makes it hard to tell whether a clever implementation is correct. A small slice with a clear contract and a targeted check is easier to understand, easier to undo, and easier to build on next weekend.

## AIDLC: Write It Down So I Stop Repeating Myself

I have also been leaning into an AI-driven development lifecycle, or AIDLC. In normal-person language: write down what we are trying to do, show Codex the constraints, pick one slice, build it the way the repo expects, check it, and update the docs when something changes. The “write it down” bit is less bureaucratic than it sounds. It is how I avoid explaining the same thing every weekend and how I stop Codex inventing a new house style every Tuesday.

It can feel like paperwork, sure. But the plan, architecture notes, API contracts, agent instructions, and Make targets are also the context I would otherwise have to paste into chat again and again. Repo skills like `ems-api-slice`, `ems-client-slice`, and `ems-import-and-seed` are basically little “remember this before you start” cards for auth, the right client app, and real vs. synthetic data. They do not replace reading the code. They do make it less likely I have to explain, for the fourth time, why the prototype is not the production client.

## The Homelab Has to Work After I Close the Terminal

The [homelab repository](https://github.com/SushritPasupuleti/homelab) has been another fun weekend project. It is a Kubernetes stack for AI, automation, media, and monitoring, with local DNS, HTTPS ingress, and a little control TUI for the stuff I always forget how to do. The request path is intentionally boring: LAN DNS points `*.homelab.home.arpa` at the host, ingress-nginx terminates HTTPS with my local CA, and Kubernetes service DNS takes it from there. Boring is good. I have enough exciting failure modes already.

```mermaid
flowchart LR
    Client[LAN browser or device] --> DNS[AdGuard Home / LAN DNS]
    DNS --> Ingress[Ingress NGINX + local TLS CA]
    Ingress --> AI[Open WebUI / Ollama]
    Ingress --> Lab[Unsloth API + Studio]
    Ingress --> Agent[Hermes + OpenSERP]
    Ingress --> Ops[Prometheus / Grafana / Uptime Kuma]
    Ingress --> Home[Home Assistant + media apps]
    TUI[Homelab Control TUI] --> K8s[Kubernetes API]
    AI --> GPU[NVIDIA GPU when available]
    Lab --> GPU
    Native[vLLM / llama.cpp on host] --> GPU
```

The GPU path is optional, because I do not want the whole lab to fall over just because a GPU is busy or unavailable. Ollama can use NVIDIA when it is there and fall back to CPU; Unsloth has a CPU mode; native vLLM is opt-in, and llama.cpp can serve GGUFs. Models are shared with the Unsloth workspace. My Bubble Tea TUI handles Deployments and StatefulSets, can reset the Unsloth password, and can install or list Ollama models. It is mostly a way to stop Googling my own commands after I have not touched the cluster for three weeks.

The network edge is part of the app. `home.arpa` is local scope, so there is a local root CA and wildcard certificate; each client has to trust that CA for browser warnings to go away. The root key stays in ignored local storage. Persistent data, DNS, ingress, and certificate renewal are documented because “it worked on the node once” is not a runbook. A 404 is often a hostname or route problem; a scary certificate warning can mean the client does not trust the local CA, even when TLS is enabled. There, now the homelab has a troubleshooting section in the blog too.

This is a different beast from a web feature. DNS, certificates, storage, GPUs, and services all get a vote. I use AI to reason through config and troubleshooting, but I still write down how I set it up so future-me does not have to reverse engineer past-me. Getting the cluster to start once is the easy part. Getting it to start again after I have forgotten everything is the actual feature.

I have always liked having a safety net when experimenting with my development environment. With the homelab, that means being explicit about persistent data, keeping private material out of Git, and having a known path for routine operations. The point is to make it easier to try things while still being able to understand and maintain the setup.

## Building an MoE to Learn the Parts

The project that has taught me the most lately is [homebrew-moe](https://github.com/SushritPasupuleti/homebrew-moe). The name is pretty literal: it is my attempt to build a text-only mixture-of-experts model from scratch and learn what all the diagrams in the papers are actually talking about. The repo has the model definitions, parameter accounting, data prep, training, evaluation, and generation. The default design is around 3.8B parameters; I also generate a smaller profile so I can experiment without borrowing a data center.

Here is the shape of the learning loop and the model path:

```mermaid
flowchart TD
    Config[Model YAML] --> Budget[Inspect parameter budget]
    Recipe[Dataset recipe] --> Docs[Capture JSONL documents]
    Docs --> Pack[Tokenize and pack uint16 blocks]
    Budget --> Check[Preflight model, data and device]
    Pack --> Check
    Check --> Train[Train with CUDA, MPS or CPU-safe checks]
    Train --> Weights[Checkpoint]
    Weights --> Eval[Evaluate perplexity]
    Weights --> Generate[Generate samples]

    Tokens[Input token IDs] --> Embed[Token embedding]
    Embed --> Stack[Decoder stack]
    Stack --> Dense[5 dense blocks]
    Stack --> MoE[3 MoE blocks]
    MoE --> Router[Router selects top 2 of 5 experts per token]
    Router --> Experts[Selected expert feed-forward layers]
    Dense --> Logits[Next-token logits]
    Experts --> Logits
```

The top half is the practical path: config and data meet at preflight before I spend accelerator time, then a checkpoint can be evaluated or sampled. The bottom half is the bit I wanted to understand. Five blocks are dense; three use MoE; each router picks two of five experts for a token. “Sparse compute over a larger parameter budget” sounds tidy until you have to implement the router and find out what the numbers mean for memory.

I wanted to build this from scratch because reading about MoE models only gets me so far. Implementing the router, expert layers, data packing, and training path forces me to understand the tradeoffs. Why are only some experts active for each token? How do parameter counts relate to memory? What does the data pipeline actually hand to the model? Those questions become much easier to reason about when I can inspect and change the code.

AI helps me get through unfamiliar bits, but I am trying to learn the system, not just get it to run. I ask for an explanation, make a small test, and then look at what the code is actually doing. There are CPU-safe inspection and parameter checks, config and data tests, and small forward-pass tests. One tiny model test checks that the parameter estimate matches the count, logits have the right shape and finite values, and router losses are scalar. Other tests check CUDA-to-MPS device selection and reject a backend that is not available. Useful evidence, yes. Proof that I trained a good model? Absolutely not.

Memory estimates are another place where it is easy to get overconfident. I can estimate model weights, gradients, and optimizer state. That is not a measured peak-VRAM number. Activations, context length, batch size, checkpointing, and runtime all get involved. I write that down because “the spreadsheet says it fits” is not a very comforting thing to hear while CUDA is running out of memory.

## Getting AI to Teach Me Stuff

I also use AI to make learning less like staring at a wall of definitions and hoping one sticks. I ask for a study guide that shows the problem, breaks it into steps, explains when a technique is useful, and gives me examples that look like something I might actually run into. The part I want is “how do I think about this?” not twelve terms to memorize and immediately forget.

I used that approach for a visual DSA workbook in Obsidian: Two Sum and hash maps, sliding windows, BFS, and 0/1 knapsack. It has worked examples, “when should I use this?” cues, and a few real-world situations so the concepts have somewhere to land. AI helps me draft the structure and examples; I read it back and fix what feels off. A better prompt is “show me the state after each step and why this technique fits” than “give me the answer so I can feel productive for eleven seconds.”

I can also ask for a diagram, a counterexample, or a quiz where the answer does not show up until I have had a guess. That gives me a note I can come back to and makes me do at least some of the thinking. The robot tutor can hold the flash cards; I still have to learn the cards.

## The Bits I Still Have to Do Myself

AI can take a first pass at code, tests, docs, and investigations. It cannot tell me whether the product behavior is actually what I want. I still have to read the diff, trace the important data, question assumptions, and sometimes go run the thing myself. Annoying, I know. Still required.

I try to protect some time for learning too. If I only accept generated code, I might ship faster for a bit and understand less every month. Building the MoE project is one way I am forcing myself to learn the underlying ideas. Writing tests and reviewing migrations help too. Sometimes I ask for an explanation, close the chat, and try the small piece myself.

The best outcome is still a better codebase and a better idea of how it works. Codex helps me use a weekend well. Tests catch me when I get lazy. The notes keep the context around for next time. And the learning part still happens in my head, unfortunately for my token budget.

## I Somehow Built a Blog Platform Too

The portfolio has quietly turned into another project. It is a Next.js site, but blogs start as Markdown, get parsed into routes with metadata and tags, then go through a static export. The RSS feed comes from the same source, and the reading list has its own metadata. A simple `make` command builds the site and refreshes the files GitHub Pages actually serves. Those generated files are checked in, so yes, I review the export too. The site has managed to make me review a website and a copy of the website. Very efficient.

The RSS work is a fun example of remote development. I worked on it through Codex on my Mac mini from my phone while I was out. The phone was the cockpit; the Mac mini did the actual repo work. I read the diffs and checked the test output, screenshots, and build artifacts before pushing things forward. I was away from my laptop, not away from the review. Tiny screen, same suspicious eye.

The blog pipeline can also use AI-generated summaries. If there is a per-post summary file, it becomes the Open Graph description; otherwise the page can use frontmatter or an excerpt. That gives a shared link something better than the first 160 characters of a paragraph. I wrote this post’s summary myself, but the plumbing is there either way.

There is text-to-speech too. Drop a post’s `.wav` into `audio-blogs/` and the static page finds it by slug and renders a player. It tracks progress, seeks, changes volume, skips and rewinds ten seconds, loops, and plays from 0.5× to 2×. The audio is a static asset, so the site does not need to spin up a speech service every time someone hits play. Generate once, serve the file, move on with life.

For accessibility, I use both the DOM and my eyeballs. Playwright checks real flows at desktop and mobile widths, including roles and account behavior. Scanners catch some issues, but I still tab through the page and check focus, activation, escape/close, focus return, and control names. I also check reduced motion and reflow. Then I look at screenshots across sizes and light/dark themes, sometimes with computer vision as a visual regression pass. That finds clipped buttons and weird wrapping. A screenshot cannot tell me if a screen reader gets a useful name, though, so the keyboard and semantic checks stay too. Two different ways to catch me cheating.

I like [xkcd 1319: “Automation”](https://xkcd.com/1319/) as the warning label for this whole setup. The joke is that the automation starts with a tidy time-saving curve and can turn into writing, debugging, rethinking, and ongoing development. I have absolutely built the second graph. The countermeasure is to automate repeated work with explicit checks, keep the pipeline boring, and stop polishing the machine when I should be using it. With AI, if you plan it right, the one polishing the machine (the automation) can just be an agent among the swarm of agents you unleash on your repo with each iteration.

[![xkcd 1319, “Automation”: the theory of saving time with automation beside the reality of debugging and maintaining it](https://imgs.xkcd.com/comics/automation.png)](https://xkcd.com/1319/)


## What I Actually Learned from This

In the earlier [AI habits post](/blogs/sustainable-ai-habits-for-every-engineer), I wrote about picking the right tool, keeping my fundamentals sharp, reading the code AI writes, and occasionally building something without it. I still believe all of that. The difference now is that I can see how much the result depends on the boring human stuff around the model: knowing what problem matters, explaining it clearly, splitting the work, and noticing when the answer is wrong.

I used to think getting good results was mostly about writing a better prompt. It turns out it also helps to know the product well enough to catch when the answer is confidently wrong. I have to decide what to build, give Codex enough context, keep Luna, Terra, and Sol pointed at compatible pieces, and be the person who reads the final diff. That sounds suspiciously like technical leadership and product ownership. The agents just do not get coffee or complain about the Jira board.

The tools help me attempt bigger projects on the weekends, but the goal is still to learn the system instead of collecting generated diffs. In my [2023 post about not becoming an “insert-framework/language” developer](/blogs/stop-being-an-insert-frameworklanguage-developer), I argued that it is useful to understand what your frameworks are doing so you can build or fix the missing piece yourself. Same deal here, except the framework now answers back and occasionally says it has completed all acceptance criteria when it has not.

So I still read the diff, check the evidence, and make sure I can fix the thing if it breaks. I also still want to build something small with the AI tools switched off once in a while, just to check that the muscles are still there. The tools are useful when they help me do more and understand more. If I cannot explain what shipped, I have not become a better engineer; I have just hired a very fast coworker and scheduled a very slow debugging session.

So: let the agents swarm. I’ll keep the map—and the pager.
