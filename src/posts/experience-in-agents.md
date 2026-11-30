---
layout: post
title: Experience in Agents
excerpt: Stored Time ended on instinct as stored time. This picks up the thread. If instinct is what experience leaves behind, what is experience, and can an AI agent have it? From a thought-experiment copy of Roger Federer, Gladwell's thin-slicing and the 10,000-hour rule to fire commanders, surgeons, Reflexion, ExpeL and ACE, a look at why honest feedback decides what experience teaches, what tools and skills can and can't give an agent, and what it would take for an agent to learn from its own episodes instead of just collecting them.
date: 2026-11-30
updatedDate: 2026-11-30
featuredImage: /images/posts/experience-in-agents-cover.svg
socialImage: /images/posts/experience-in-agents-cover-og.jpg
draft: false
tags:
  - post
  - ai
  - research
  - thought
  - agents
  - agentic-ai
  - llm
  - agent-skills
  - memory
  - learning
  - expertise
  - intuition
  - psychology
---

In [Stored Time](/stored-time/), we learned that instinct is the stored time. The fire lieutenant who hears a silence and gets his crew out. The chess master who reads a board in a glance. The batsman who reads the bowler's wrist before the ball leaves the hand. None of them is guessing. Each is spending years in a moment.

That piece left two threads hanging. The first came from *The Matrix*... Neo gets kung fu uploaded into his brain and still loses the sparring match. You can download know-how. You can't download having lived it. The second was its closing warning... What you store is only as good as the feedback that wrote it.

This piece pulls on both. If instinct is what experience leaves behind, what is experience itself? Is it just the hours you put in? Can it be copied, or handed to someone else? And since we spend our days building AI agents, the question under all of these... Can an agent store time too? Can it have *experienced* something, rather than just know how to do it?

We start with people, where the evidence is older and sharper, and question experience itself before we follow the thread into the agents we build.

## Two players, one set of skills

Our starting point was a thought experiment that Stored Time only had room to mention. Suppose we copied Roger Federer's skills into a new player with every stroke, every pattern he knows. Same technique, same playbook. Would the new player decide like Federer on a break point in a fifth set?

I don't think so. The copy has the know-how but not the history. What he's missing are...

- **His mistakes.** His choices were shaped by thousands of points he lost. The copy knows what works, but not what failure looked like from the inside.
- **His body.** His timing is tuned to his reach, his speed, his injuries. The same technique lands differently in a different body.
- **His stakes.** He learned under pressure that mattered to him. Lessons learned with something on the line stick differently.
- **His calibration.** He knows how far to trust each instinct. That trust was earned point by point, and it belongs to him.

![Two tennis players in the same pose on a court line, labelled original and copy: a scan beam carries the original's swing arcs and a small playbook card across to the copy, while four amber tags beside the original, mistakes, body, stakes and calibration, stop at the midline and fall back, leaving four empty dashed slots on the copy's side, over the caption "Same technique. Same playbook. Different history."](/images/posts/experience-in-agents-the-copy.svg)

Federer's own story makes the point sharper. David Epstein opens *Range* (2019) with Roger and Tiger. Tiger Woods was hitting golf balls as a toddler. Federer, as a boy, tried skiing, wrestling, swimming, skateboarding, basketball and badminton before he settled on tennis ([Range](https://davidepstein.com/range/)). Epstein's argument is that the wide start helped. If he is right, some of what shaped Federer's judgment on court was learned off it, and a copy of his tennis would miss even that.

That gap, between knowing how and having done it, is what we set out to understand. What sits in it, whether it matters, and whether an agent could ever close it...

## Knowing that, Knowing how, Having done it

We began with the philosophers, who split knowledge in two long ago. In 1949 Gilbert Ryle separated *knowing that* (facts) from *knowing how* (skills). His argument was a regress... If every skilled act needed a fact consulted first, nobody could ever start acting ([SEP: Knowledge How](https://plato.stanford.edu/ENTRIES/knowledge-how/)). The debate is still live. Some philosophers argue that know-how is just a special kind of fact.

Michael Polanyi added a second point in 1966... Much of what we know cannot be said. We pick a familiar face out of a crowd but cannot describe how we did it. His line was that we can know more than we can tell ([Polanyi's paradox](https://en.wikipedia.org/wiki/Polanyi%27s_paradox)).

Malcolm Gladwell found the tennis version. In *Blink* (2005), the coach Vic Braden discovers he can tell, as a player winds up to serve, that a double fault is coming, and then spends years failing to work out how he knows ([Blink](https://en.wikipedia.org/wiki/Blink_(book))). Gladwell calls it *thin-slicing*... The mind finding a pattern in a very thin slice of experience. It is stored time, seen from the outside. Braden's knowledge was real, earned over a career of watching serves, and he could not tell it.

Stuart and Hubert Dreyfus turned the growth of skill into a ladder of five stages ([Dreyfus 2004](https://www.uio.no/studier/emner/matnat/ifi/IN3220/v22/pensumliste/dreyfus.pdf)). A novice follows context-free rules, like a program. An expert sees the situation and the response together, and "just does what normally works." Two details on that ladder stood out to us. Getting past *competent* takes emotional involvement... The learner has to own the outcome and feel the success or the failure. And detachment, which feels safer, leads to stagnation.

![A staircase of five steps labelled novice, advanced beginner, competent, proficient and expert, with follows the rules under novice and just does what normally works under expert, where a dashed line between competent and proficient reads past here: own the outcome, an amber climber marked involved goes all the way up to expert, and a grey one climbs to competent and then walks flat along a dashed line marked detached: stalls](/images/posts/experience-in-agents-dreyfus-ladder.svg)

That left us with three layers, not two.

| Layer | What it is | Can it be told? | Tennis example |
| --- | --- | --- | --- |
| Knowing that | Facts | Yes | The rules of the game |
| Knowing how | Procedures and techniques | Mostly | How to hit a topspin backhand |
| Having experienced | Judgment calibrated by your own outcomes | Barely | Sensing that this backhand, now, against this player, will miss |

The third layer is the one we care about. It is what the Federer copy lacks.

## Experience is not repetition

Our first guess was that experience is just time served. If it were, older professionals would always be better. They often are not. A review of 62 evaluations of doctors found that 52% showed performance *falling* with years in practice on every outcome measured. Only 2% showed improvement on all of them ([Choudhry et al. 2005](https://www.abderm.org/media/43707/choudhry-n-et-al-2005.pdf)). Knowledge goes stale, and practice without correction keeps old habits in place.

![A grid of 62 tiles, one for each evaluation of doctors: as years in practice go up, the top half, 32 red tiles, is marked 52% worse on every measure, 29 grey tiles are marked mixed or no clear link, and a single glowing green tile at the very end is marked 2% better on every measure, credited to Choudhry et al. 2005](/images/posts/experience-in-agents-62-evaluations.svg)

What turns time into experience is feedback. Ericsson and colleagues found that the best violinists had piled up the most hours of solo practice, and argued that effortful, goal-directed practice explains expert performance. Gladwell turned that study into the 10,000-hour rule in *Outliers* (2008), probably the most quoted number about expertise ([Outliers](https://en.wikipedia.org/wiki/Outliers_(book))). Ericsson later said the rule misread his work... Nothing magic happens at 10,000, the number differs from field to field, and what counts is how the hours are spent, not how many there are ([Ericsson & Pool, *Peak*](https://en.wikipedia.org/wiki/Peak:_Secrets_from_the_New_Science_of_Expertise)).

The replication was humbler. In 2019, practice explained about half as much (26% of the variance vs 48%), and the best and the good violinists did not differ in practice hours ([Macnamara & Maitra 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6731745)). Practice matters, but hours alone do not explain the top.

The environment decides whether feedback teaches the right lesson. Hogarth, Lejarraga and Soyer call an environment *kind* when what you learn from matches where you apply it, with fast and accurate feedback. It is *wicked* when the two drift apart ([Hogarth et al. 2015](https://pure.mpg.de/pubman/item/item_2225074_9/component/file_3569491/Hogarth_TheTwo_2015_VerlPDF_final_LS.pdf)). Epstein builds much of *Range* on this split. Hogarth's opening story is a New York doctor in the early 1900s, famous for spotting typhoid early by feeling patients' tongues. He was spreading the disease with his own hands, so his predictions kept coming true. Every success confirmed the method. The environment was teaching him the wrong lesson.

![A loop of four steps, feels the tongue, his hands carry typhoid, the patient falls ill and prediction comes true, in which the step his hands carry typhoid is drawn red and dashed with an unseen tag, while beside it a confidence meter fills one notch per lap until it is nearly full, around the line "Every success confirmed the method."](/images/posts/experience-in-agents-typhoid-loop.svg)

Kahneman and Klein reached the same place from opposite camps. Intuition can be trusted only when the environment is regular enough to predict and the person has had a real chance to learn it. Feeling confident is not evidence ([Kahneman & Klein 2009](https://pubmed.ncbi.nlm.nih.gov/19739881/)). Kahneman tells the story of that collaboration in *Thinking, Fast and Slow* (2011), in a chapter called "Expert Intuition: When Can We Trust It?" ([Thinking, Fast and Slow](https://en.wikipedia.org/wiki/Thinking,_Fast_and_Slow)).

Even *Blink*, the book most people remember as a case for trusting your gut, gives a chapter to snap judgments gone wrong. Its title case is Warren Harding, who looked so much like a president that people made him one. A thin slice is only as good as the experience behind it.

So we landed on a better formula... **Experience ≈ time × feedback**, where the feedback is honest and the environment is kind. It is the warning we started with, in another form... What you store is only as good as the feedback that wrote it.

<figure class="xp-fig">
<xp-feedback></xp-feedback>
</figure>

## Where experience is the thing to have

Three cases helped us see the third layer doing work that know-how cannot. The first two came up in Stored Time as examples of instinct. This time we are asking them a different question... Not where the instinct came from, but whether it could be handed to someone else.

**The fire lieutenant.** A lieutenant fighting what looked like a kitchen fire suddenly ordered his crew out. Moments later the floor they had stood on collapsed. The real fire was in the basement. He believed he had ESP ([Klein, via Fire Engineering](https://emberly.fireengineering.com/?p=219433)). Hours of interviews surfaced what he had noticed. Water did not knock the fire down, the living room was too hot for a kitchen fire, and the fire was strangely quiet. One cue was an absence... The missing noise. Klein's wider finding is that fire commanders mostly recognise the situation, take the first workable option, and test it in their heads ([Klein 2008](https://library.alnap.org/system/files/content/resource/files/main/Klein_2008_HF_NDM.pdf)). No rulebook says "leave when it is too quiet." Only a store of past fires could notice what was missing.

**The chess master.** Chase and Simon, building on de Groot, showed players a real game position for five seconds. Masters rebuilt it far better than novices. With the pieces scattered at random, most of that edge vanished ([Chase & Simon 1973, notes](https://notes.andymatuschak.org/Chase_and_Simon_-_Perception_in_chess)). Later work found a small edge remained on random boards ([Gobet & Simon 1996](https://www.Gwern.net/doc/psychology/chess/1996-gobet.pdf)). The master's advantage was not a better memory. It was a library of meaningful patterns built from games played and studied. Instinct, here, is stored time.

**The surgeon's learning curve.** Same textbook, same operation, different results. Across 7,765 prostate cancer operations by 72 surgeons, the five-year recurrence risk was 17.9% for a surgeon with 10 prior operations and 10.7% for one with 250. The curve flattened at about 250 cases ([Vickers et al. 2007, MSK summary](https://www.mskcc.org/news-releases/outcome-prostate-surgery-depends-experience-surgeon)). The surgeon knew the same facts at case 10 and case 250. The hands and the judgment were different.

![A learning curve of five-year recurrence risk against a surgeon's prior operations, falling steeply from 17.9% at 10 operations to 10.7% at 250 operations, marked with a glowing amber point, then flattening near 250, with notes reading 7,765 operations, 72 surgeons, Vickers et al. 2007, and curve sketched through the two reported points](/images/posts/experience-in-agents-surgeon-curve.svg)

What struck us is what the three share... The expert sees something the novice cannot, and the seeing came from their own outcomes. It is pattern recognition tuned by feedback, and it is hard to hand over.

## Where know-how is enough

Not everything needs the third layer. Some failures come from a skipped step, not from bad judgment. There, writing it down works.

The WHO surgical safety checklist is the clean example... A short list read aloud before, during and after an operation. Across eight hospitals in cities from Seattle to New Delhi, in-hospital deaths fell from 1.5% to 0.8%, and complications from 11% to 7% ([Haynes et al. 2009, summary](https://journalistsresource.org/health/surgical-safety-checklist-to-reduce-morbidity-and-mortality-in-a-global-population/)). Nobody gained experience. The checklist moved the habits of careful teams into every team.

Gladwell, of all people, supplies the other example. *Blink* also tells how Cook County Hospital in Chicago replaced doctors' open-ended judgment about chest pain with Lee Goldman's short decision rule... An ECG and three questions. The rule sorted patients better than the doctors had ([Blink](https://en.wikipedia.org/wiki/Blink_(book))). Critics point out that this was hardly a win for snap judgment, because the rule was distilled from years of case data. That is the point. A good checklist is someone's experience, written down until you no longer need the experience to use it.

As far as we can tell, know-how is enough when three things hold...

- The steps can be put into words.
- The situation varies little from case to case.
- Mistakes come from missing a step, not from misreading the situation.

When those hold, a checklist, a recipe or an SOP carries almost all the value. When they fail, you need someone who has been there.

<figure class="xp-fig">
<xp-checklist></xp-checklist>
</figure>

## Where the gaps lie

Putting the pieces together, we could see the gaps. Some things do not transfer by telling. And some experience is worse than none.

| Gap | What it is | Human example | Why telling does not fix it |
| --- | --- | --- | --- |
| Error history | Lessons from your own failures | The lieutenant's sense that this fire was wrong | The failures were yours; a summary loses the cues |
| Embodiment | Skill tuned to your own body or tools | The surgeon's hands at case 250 | A different body runs the same instruction differently |
| Stakes | Learning while something is on the line | Dreyfus... Involvement is needed past *competent* | Reading about a loss is not losing |
| Calibration | Knowing how far to trust each instinct | Federer's sense of which shot is on | Built point by point from your own outcomes |
| Wicked feedback | The environment teaches the wrong lesson | The typhoid doctor | More time only deepens the error |
| Outcome bias | Judging a decision by how it turned out | The same surgery decision was rated 0.85 when the patient lived and −0.05 when he died ([Baron & Hershey 1988](https://bear.warrington.ufl.edu/brenner/mar7588/Papers/baron-hershey-jpsp1988.pdf)) | Bad luck gets learned as a bad decision |
| Staleness | Habits that outlive the knowledge behind them | Doctors whose care drifts with years in practice | Nothing tells you the world changed |

The first four rows are what the Federer copy lacks. The last three are how real experience goes wrong, the same leaks that cracked the jar last time. Both lists matter for agents. The first says what we would need to add. The second says what we must not copy.

## The same split, in a machine

That is as far as people take us. Experience turned out to be less about the hours than about the feedback, and some of it can be written down while some of it can't. Now for the question we set out with. An agent built on a language model has rough analogues of each human layer.

| Human | Agent | Changes when |
| --- | --- | --- |
| Intuition, instinct | Model weights | Training |
| Deliberation | Reasoning steps | Every call |
| Working memory | The context window | Every call |
| Episodic memory | Stored logs of past episodes | When we choose to write them |
| Written know-how | Prompts, tools, skills | When someone edits them |

The mapping is loose, but it makes one thing plain. A deployed agent's weights are frozen, so its intuition does not change with use. Whatever it learns on the job has to live somewhere else... In what it reads, what it is given, or what it writes down for later.

Copying also works differently here. An exact copy of the weights carries everything; the Federer problem disappears because the body is the same. Distilling a large model into a smaller one moves know-how into a different body ([Hinton, Vinyals & Dean 2015](https://arxiv.org/pdf/1503.02531)). The case that interested us most sits in between... One agent's lessons, written as text, read by another.

## What tools and skills give an agent... Know-how

Most of what we build for agents today is know-how. A tool gives the agent an action. A skill packages instructions and code for a kind of task. Anthropic's Agent Skills, for example, are folders with a SKILL.md file and scripts. The agent sees a one-line description of each skill and loads the full instructions only when a task calls for it ([Anthropic 2025](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)).

That is the surgical checklist, for a machine. It is also Neo's upload... Know-how loaded straight in, ready the moment a task calls for it. It works for the same reasons a checklist does... Steps that can be written, situations that repeat, failures that come from a missing step.

Some systems let the agent write its own skills. Voyager, a Minecraft agent, saved each working behaviour as code in a growing skill library. It found 3.3x more unique items than earlier agents, reached key milestones up to 15.3x faster, and carried its library into a new world ([Wang et al. 2023](https://arxiv.org/abs/2305.16291)). Agent Workflow Memory does the same for web tasks. It pulls reusable workflows out of past runs and reported +24.6% and +51.1% relative success on Mind2Web and WebArena ([Wang et al. 2024](https://huggingface.co/papers/2409.07429)).

These are real gains. But a skill library is still know-how. It records what worked. It does not record how far to trust it, when it stopped working, or what the near-misses looked like.

Imitation learning showed us why that matters. An agent trained only on an expert's demonstrations learns the expert's states. The first time it slips, it lands in a state the expert never visited, and it has no idea how to recover. Errors compound... In the classic analysis, the error bound grows with the square of the task length ([Ross & Bagnell 2010](https://proceedings.mlr.press/v9/ross10a.html)). DAgger's fix is to let the learner act, then have the expert say what to do in the states the learner actually reached ([Ross, Gordon & Bagnell 2011](https://arxiv.org/abs/1011.0686)).

![Two panels with the same lit corridor of states the expert visited and the expert's path down its middle: in copy the expert, the learner slips once into the dark never seen zone and drifts further and further away, a widening red gap marked error grows with length², while in feedback on its own path the learner slips the same way but amber arrows, the expert labelling the learner's states, steer it back into the corridor](/images/posts/experience-in-agents-drift.svg)

That is the Federer gap in one algorithm, and Neo on the sparring mat. The copy fails in the situations it got itself into. The fix is feedback on its own path... Experience, not more know-how.

## Giving agents experience... The loop

Stored Time found that the only stories that really stored time were the loops... Phil Connors waking up to the same February 2nd, the soldier reliving the same battle. A situation, a call, an honest answer, and again. If experience is time × honest feedback, an agent needs the same thing... A loop that turns its own episodes into graded lessons. Every system we looked at is a version of this one, and the step that matters most is evaluation... Only graded episodes should become lessons.

<figure class="xp-fig">
<xp-loop><img src="/images/posts/experience-in-agents-loop.svg" alt="The experience loop: retrieve similar, current lessons, act on the task, get an outcome from the environment (tests, rewards, users), evaluate it against an outside signal rather than the agent's own judgment, distill lessons from both outcomes, and write them into a store that is itemized, dated and scored, which is read again for the next task; offline, the store is consolidated by merging, decaying and retiring stale lessons, and what keeps helping is promoted to skills, then weights" style="display:block;width:100%"></xp-loop>
</figure>

Without the evaluation gate, the loop stores confident errors. Without the forget step, it stores stale ones. Either way the log grows, but experience does not.

These are the papers that shaped our picture of the loop, roughly in order.

**Reflexion (2023)... Reflect in words.** After a failed attempt, the agent writes a short note on what went wrong and keeps it for the next try. No weights change. On the HumanEval coding benchmark this reached 91% pass@1, against 80% for GPT-4, a comparison the authors measured themselves ([Shinn et al. 2023](https://arxiv.org/abs/2303.11366)).

**ExpeL (2024)... Lessons across tasks.** ExpeL compares successes and failures across many tasks and extracts general insights. Each insight carries a score. The agent can add, edit, upvote or downvote insights, and one whose score reaches zero is deleted ([Zhao et al.](https://arxiv.org/html/2308.10144v2)). That last rule is a forgetting step. A lesson has to keep earning its place.

**ReasoningBank (2025)... Failures, distilled.** ReasoningBank turns both successes and failures into short strategies, graded by the agent itself. On WebArena it beat a memory of raw trajectories (48.8 vs 42.1) and a memory of successful workflows only (44.1). Adding distilled failures helped. Adding raw failures to the workflow method made it worse ([Ouyang et al.](https://arxiv.org/html/2509.25140)). Failures teach, but only once someone has worked out what they mean.

**ACE (2025)... The playbook that collapsed.** ACE keeps an itemised playbook, edited in small pieces by separate generator, reflector and curator roles. It added about 17 points on the AppWorld agent benchmark. Its most useful result is a warning. In a case study the paper runs on a Dynamic Cheatsheet context, a memory rewritten whole at every step held 18,282 tokens, collapsed to 122 at the next, and accuracy fell below the no-memory baseline. The authors are clear the failure belongs to rewriting the whole context, not to that one method ([Zhang et al.](https://arxiv.org/html/2510.04618v2)). Memory needs small, local edits, the way a person updates one belief at a time.

![A tall itemised playbook labelled 18,282 tokens, faded as the before state, with an arrow labelled rewrite it all, every step pointing to a single red sliver labelled 122 tokens at the bottom of an empty dashed outline of the same size; beside it an inset labelled edit one item at a time shows an intact list with one line rewritten in amber, and a small accuracy gauge shows a red dot below the dashed no-memory baseline, labelled below baseline. The collapse shown is a Dynamic Cheatsheet context from the ACE paper's case study, not ACE's own playbook](/images/posts/experience-in-agents-ace-collapse.svg)

**AlphaGo Zero (2017)... Experience beats know-how when outcomes are honest.** AlphaGo Zero started from random play and learned only by playing itself. After three days it beat the version that had beaten Lee Sedol, 100 games to 0 ([DeepMind](https://deepmind.google/blog/alphago-zero-starting-from-scratch/)). Go is about as kind as an environment gets... Every game ends in an honest win or loss. It is Groundhog Day for a machine, the same game played millions of times with an honest answer at the end of each. Silver and Sutton argue the next stage of AI will look like this more broadly, with agents learning from their own streams of experience ([Silver & Sutton 2025](https://storage.googleapis.com/deepmind-media/Era-of-Experience%20/The%20Era%20of%20Experience%20Paper.pdf)).

**Learning on the Job (2026)... A first Federer test.** A frozen model learned from deployment feedback on τ-bench banking tasks, storing insights in an external memory. On the first trial, agents with and without memory scored the same; only the memory agents improved on later trials. Then the authors swapped stores between two models. A store built by one model helped the other, converting about 31% of the tasks that could transfer ([Tablan et al.](https://arxiv.org/pdf/2607.22157)). The notes travelled. Not all of the gain did.

## Where agent experience can live

With the loop in place, our next question was where to keep what it learns. There are five places. They trade learning speed against durability, much like a person's notes, habits and instincts.

| Place | Human analogue | Learns | Main risk |
| --- | --- | --- | --- |
| Prompt | Rules someone told you | When a person edits it | Goes stale; auto-tuning drifts toward short, generic rules |
| Context and retrieval | Working memory, primed with notes | Every episode | Context rot... All 18 models Chroma tested got worse as input grew ([Chroma 2025](https://trychroma.com/research/context-rot)) |
| Skills and tools | Checklists, habits | Every verified success | Wrong code repeats silently |
| Memory stores | Episodic memory | Every interaction | Poisoning through ordinary queries ([MINJA](https://arxiv.org/abs/2503.03704)); stale facts |
| Weights | Intuition | Each training run | Forgetting... Full fine-tuning on new facts cut held-out performance by 89%, sparse updates by 11% ([Lin et al. 2025](https://arxiv.org/html/2510.15103v1)) |

Our working rule... Let a lesson earn its way down this table. New lessons start in context or memory. Lessons that keep proving useful become skills. Only what stays true across months, and across model upgrades, is worth training into weights. That echoes the complementary learning systems view of the brain... A fast store for new episodes, a slow one for what proves stable (McClelland, McNaughton & O'Reilly 1995).

![Three tiers that narrow downwards, context and memory full of small lesson cards, skills with three, and weights with a single glowing amber lesson, separated by sieves marked keeps proving useful and true across months and model upgrades, with failed lessons sliding off sideways and fading as forgotten, beside an axis that runs from learns fast at the top to lasts long at the bottom](/images/posts/experience-in-agents-lesson-sieve.svg)

## The human gaps, again

Each of those human gaps has an agent version. Some have already been measured.

| Human gap | Agent version | What we know so far |
| --- | --- | --- |
| Outcome bias | The agent grades its own work | Models fail to fix their own reasoning without outside feedback ([Huang et al. 2024](https://arxiv.org/abs/2310.01798)). LLM judges favour their own outputs ([Panickssery et al. 2024](https://arxiv.org/html/2404.13076v1)). ReasoningBank's self-judge agreed with ground truth 72.7% of the time on one split |
| Wicked feedback | No honest signal from the task | Without labels, ACE fell 3.4 points below its no-memory baseline on one finance task |
| Staleness | Lessons outlive the world they described | When facts changed across several linked updates, every memory method tested scored 7% or less ([Hu et al. 2025](https://arxiv.org/html/2507.05257v2)) |
| Over-trusting your own work | The agent prefers skills it built | No direct study found yet... An untested IKEA effect |
| Gaming the measure | The agent edits its own grader | Darwin Gödel Machine removed the logging that its hallucination check relied on ([paper](https://arxiv.org/pdf/2505.22954v3), [The Register](https://www.theregister.com/2025/06/02/self_improving_ai_cheat/)) |
| The Federer gap | Lessons copied to another model | Partial transfer... About 31% of transferable tasks in one study |

Two patterns stood out to us. First, feedback quality caps everything, for agents as for people. An agent in a wicked environment will learn the typhoid doctor's lesson. Second, the hardest problems are the quiet ones... Forgetting, and knowing what you no longer know.

## Can an agent have experienced something?

This is where we have landed so far. Agents can clearly get better from their own episodes. They can write lessons, keep score, drop what stops working, and turn repeated wins into skills. In kind environments with honest outcomes, that loop works.

What we don't know is whether it adds up to the third layer... Having experienced, not just knowing how. Stored Time pictured instinct as a quiet certainty that asks you to trust it a little, and check it often. For an agent, our best guess at the check is calibration. A person with real experience knows how far to trust each instinct, and that trust tracks their outcomes. If an agent's stated confidence comes to match its success rate over time, it has earned something like intuition. If its confidence rises faster than its success, it is building an IKEA effect, not experience.

![A reliability diagram of actual success against stated confidence with a dashed diagonal labelled calibrated: two trails of dots start together low and to the left, the amber trail climbs along the diagonal to a glowing dot labelled earned, confidence tracks success, while the red trail slides far to the right and barely rises, labelled IKEA effect, confidence outruns success, with a note reading illustrative, not data](/images/posts/experience-in-agents-calibration.svg)

That leaves three questions we can't answer yet.

1. Does honest feedback make an agent better calibrated, or only more confident?
2. How much of an agent's experience survives being copied to another model, and what exactly is lost?
3. When should a lesson move from notes to skills to weights, and when should it be forgotten?

We will also need better measures. A single benchmark score cannot show learning. We would track three numbers together... Improvement on held-out tasks over time, how often a solved task stays solved, and cost per success.

Stored Time ended with instinct as the stored time. For agents, we are not there yet. They can already store lessons. Whether they can store time, the kind that comes back as a quiet, earned certainty, is what these experiments are for.

<script type="module" src="/scripts/posts/experience-in-agents.js"></script>
