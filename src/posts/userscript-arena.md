---
layout: post
title: The script was right. It just wasn't there.
excerpt: Independent research on AI editing web pages it doesn't own, and what 2,760 runs taught me. The best models can do it when they can test on the live page. What goes wrong is rarely the edit. It's where the script loads.
date: 2027-01-01
updatedDate: 2027-01-01
featuredImage: /images/posts/userscript-arena-cover.svg
socialImage: /images/posts/userscript-arena-cover-og.png
draft: false
tags:
  - post
  - ai
  - research
  - llm
  - agents
  - evals
---

I asked an AI model to hide the "Suggested topics" box at the bottom of a forum thread. It wrote one CSS rule. It tested the rule on the live page, saw the box shrink from 538 pixels to zero, and reported that the job was done.

The rule was correct. It kept working through a reload, a re-render and a jump to another thread. Then I had it checked the way people actually use a forum: start on another page, and click through to the thread.

The box was still there.

![Two browser windows side by side. A visitor who opens the thread directly gets the script and the Suggested topics box disappears. A visitor who clicks in from the topic list never gets the script, because the forum swaps the content in place, and the box stays](/images/posts/userscript-arena-arrival.gif)
*The same script and the same thread. [Pick an address pattern on the site](https://anistark.github.io/userscript-arena/#scopeDemo) to see where it would load.*

[That run](https://anistark.github.io/userscript-arena/explorer/#run-here-preview-fable-s1-1210-2151--hide-suggested__VUUGGLP) is this whole project in miniature. The model didn't write bad code, and it didn't lie about testing. It got the edit right and still left me looking at the box.

I started out with a simple question: are AI models bad at changing pages they don't control? I expected yes. I thought I'd find scripts that work once and fall apart as the page moves under them. The best models turned out to be good at this. Where they do fail isn't where I was looking.

## What I tested

Browser extensions and userscripts change other people's websites. You ask for a wider article, a hidden sidebar or a copy button, and a script makes it so on every visit. Products like [Tweeks](https://www.tweeks.io/), [Improv](https://chromewebstore.google.com/detail/fjegfnolfbbhbekpchkdccpmanjemjbh) and [BoostedScripts](https://addons.mozilla.org/en-GB/firefox/addon/boostedscripts) now let AI write those scripts for you.

So does anyone check that the scripts keep working? I went looking. [WebGen-Bench](https://arxiv.org/abs/2505.03733), [Vision2Web](https://arxiv.org/abs/2603.26648) and [WebCompass](https://arxiv.org/abs/2604.18224) test building or editing your own site. [WebArena](https://arxiv.org/abs/2307.13854) and [MacroBench](https://arxiv.org/abs/2510.04363) test using or automating a site. The closest work I found has a model change someone else's live page, [to fix accessibility problems](https://arxiv.org/abs/2608.24913) or [to help people through a complicated interface](https://arxiv.org/abs/2604.14668). Those papers ask whether the change helps. I didn't find a public benchmark that asks whether it's still there after you reload, or when you arrive another way.

So I built one. It's called [Userscript Arena](https://anistark.github.io/userscript-arena/), and [v1.0.0 is out now](https://github.com/anistark/userscript-arena/releases/tag/v1.0.0). It has [55 requests](https://anistark.github.io/userscript-arena/explorer/tasks/) on four live sites: Wikipedia, GitHub, MDN and a Discourse forum. Thirteen models wrote scripts for them. A checker then opened the real site and did what a visitor does: reload, scroll, go back, open another page, arrive by a link. A run passes only if the edit is right every time.

**This is independent research.** I designed it, built it with Claude Code and ran it myself. It hasn't been peer reviewed, so the tasks, the checkers and every published run are open for you to check. The numbers in this post are the ones in v1.0.0. The site will move on as I add runs, but that release won't.

![The opening run going through seven checks: first load, reload, another thread, back, a jump along the timeline and a thread it never saw all pass, and arriving from a search fails because the box is showing](/images/posts/userscript-arena-checks.gif)
*The run from the opening, check by check. See [how a run works](https://anistark.github.io/userscript-arena/#how) and [every run at this task](https://anistark.github.io/userscript-arena/explorer/tasks/hide-suggested/).*

Each model worked in two ways. In one, it got a saved copy of the page and nothing else. In the other, it could also test drafts on the live page, up to 20 times.

## The best models can do it, if they can test

![Bar chart of runs that passed every check on 47 hard tasks. The top four models, Opus 5.6, Opus 5.5, Fable 5.2 and Sonnet 5.6, pass 71% from a saved copy and 88% when testing on the live page. The other nine pass 27% and 40%](/images/posts/userscript-arena-testing.svg)
*See [the answer in full](https://anistark.github.io/userscript-arena/#answer) and [each model's scores](https://anistark.github.io/userscript-arena/leaderboard/#board).*

I drew the line between the groups after seeing the scores, at the widest gap. The weakest of the top four scored 76% on the main tasks overall. The next model scored 48%.

With testing, the top four between them solved every hard task at least once, including [six I added later to be tougher](https://anistark.github.io/userscript-arena/leaderboard/?exp=tougher#board). The other nine never solved 11 of those 53.

One Wikipedia task shows why testing helps. The request was to hide the sidebar and let the article fill the space. Hiding the sidebar is the easy part. The text then stops at 948 pixels, held there by a layout rule that isn't in the saved copy. Working from the copy, 5 of 25 runs got past it. With the live page, 22 of 26 did.

![A Wikipedia article. The sidebar disappears and the text widens from 857 to 948 pixels, where it hits a dashed line. On the live page the line goes away and the text reaches 1,077 pixels](/images/posts/userscript-arena-wall.gif)
*See [the trap and every run at this task](https://anistark.github.io/userscript-arena/explorer/tasks/width/).*

## Edits rarely break. They go missing.

This is where I expected to see scripts fall apart. Mostly, they didn't. When a top-four edit was right on first load, it kept working through reloads, scrolling and re-renders 97% of the time. For the other nine models it was 88%. The leaderboard shows [where each model's runs fail](https://anistark.github.io/userscript-arena/leaderboard/#stages).

What went wrong was coverage. The top four failed 79 hard-task runs with testing, and 51 of those worked on the first page. They failed on another page of the same kind, or for a visitor who came in a different way.

Which brings me back to that box.

A userscript declares which addresses it loads on. The model set its script to load on threads, which sounds exactly right. But this forum is a single app: click a topic and the content is [swapped in place](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState), with no new page load. The browser only starts a script [on a real page load](https://violentmonkey.github.io/api/matching/). Come from anywhere else on the forum, and the script never starts.

Userscript authors know this one well. Violentmonkey, a userscript manager, has a section about it in its docs, and the advice is to load on the whole site. So I took every forum script that was right on first load and looked at that one setting:

- Set to load on the **whole site**: 377 of 378 still worked when the visitor arrived from another page.
- Set to anything **narrower**: 2 of 197 did.

![Two grids of dots, one dot per script. Of 378 scripts set to load on the whole site, 377 still work when the visitor arrives from another page. Of 197 set to load on fewer pages, 2 do](/images/posts/userscript-arena-dots.gif)
*Every forum script that was right on first load. See [the other ways runs fail](https://anistark.github.io/userscript-arena/explorer/failure-modes/).*

That one setting is expensive. If every run that failed only on arriving had passed, the other nine models would go from 40% to 56% with testing. The top four, who mostly get it right, would go from 88% to 91%.

The models were told their script runs only on page loads that match those addresses. They weren't told that arriving another way would be checked, and few thought of it. Across the forum and GitHub, 146 runs with testing worked on first load and then failed on arriving. At most 17 of them looked at any page outside their script's own addresses.

My own testing tool couldn't have shown them the mistake either. I'll come to that.

## If you use AI to write page edits

1. **Let it test on the real page.** Every model I tested did better with it.
2. **Ask for a script that loads on the whole site** and decides for itself which pages to change.
3. **Arrive the way you normally do.** Start at the home page or a search, click through, then judge the edit.
4. **Try a second page of the same kind,** ideally an odd one. A script that adds ages to dates in biographies looked fine until it met an article about a film ([that task](https://anistark.github.io/userscript-arena/explorer/tasks/age-on-dates/)).

## I was wrong too

**My checkers were too strict.** Several times, a task that looked too hard for every model was really a checker turning down good answers. In one round I fixed four checkers and scored 201 saved scripts again. 75 went from failing to passing, and none went the other way. Another round, on three other tasks, cut both ways: 34 went up and 13 went down.

If you had asked me before those fixes, I would have told you the models were worse than they are. It's a known trap. When OpenAI [had people go through SWE-bench](https://openai.com/index/introducing-swe-bench-verified/), it also found tests that turn down correct solutions. I now read failed runs before believing them, and every one of my fixes is in the [research log](https://anistark.github.io/userscript-arena/log/checker/).

**My testing tool had a blind spot.** I found this one while writing this post. The tool ran a draft on whatever page the model opened, even one the script wasn't set to load on. A model that did start from the topic list would have seen its edit work. The tool didn't cause the mistake, since models working from a saved copy made it about as often. But it couldn't reveal it either, so testing may help more than my numbers show. The fix is in v1.0.0, but every run in this post was made before it, so new runs with testing aren't fully comparable with these.

## What this doesn't show

- **It isn't a success rate for everyday requests.** I picked many of these tasks because they hide a trap.
- **There is no human score.** I don't know how often an experienced userscript author would pass on a first try.
- **It covers four sites,** all public and all viewed without logging in.
- **Model and agent are partly mixed.** Claude models ran in Claude Code, and the open-weight models ran in other agents, once per task in each setup. The agent can't explain everything, though: Haiku 5.5 and Sonnet 5.5 ran in Claude Code too, and passed 44% and 45% with testing.
- **The top four are all Claude models, and I built the tasks and checkers with Claude Code.** I don't know of a way this tilts the results, but you should know it. Every script and score is public so you can check.

## Where this can go next

Four things would sharpen what I have: new runs with the fixed testing tool, more sites (especially shops and apps you log in to), a small group of people doing the same tasks, and the same models run in the same agent.

Other questions are open to anyone:

- **Can one sentence fix it?** Tell the model that visitors arrive from anywhere, and see how much of that 40% to 56% it wins back. I haven't tried. It may be the cheapest useful experiment here.
- **How do edits age?** I scored 1,126 saved scripts again two to nine days later, and 34 results changed. Thirteen of those came down to one button GitHub had renamed. Nobody knows what six months does. The scripts are saved, so finding out needs no new model runs.
- **Can the page fight back?** A model reads a page to edit it, and that page can contain [instructions aimed at the model](https://arxiv.org/abs/2302.12173). I don't test this at all.
- **When a model says it tested, what did it test?** The model in my opening told the truth and still got it wrong. The published runs show the model's steps, its final report and the real result side by side.
- **Can models learn this?** Every task gives an automatic pass or fail, so the set could be used for training as well as testing. Keep some tasks aside if you do.

You can start from what exists, and the site has [the steps to run your own model](https://anistark.github.io/userscript-arena/#run). [Userscript Arena v1.0.0](https://github.com/anistark/userscript-arena/releases/tag/v1.0.0) has the tasks, the checkers and the published runs, packaged for [Harbor](https://harborframework.com) so you can run your own model on them. It also has 21 newer tasks that I haven't run enough models on to publish. The code is Apache-2.0 and the data is CC BY 4.0. The [contributing guide](https://github.com/anistark/userscript-arena/blob/main/CONTRIBUTING.md) explains how to add a task or a model.

## The takeaway

I went looking for scripts that break. I found scripts that work, on fewer pages than they should.

The model that hid my box did almost everything right. It wrote the rule, tested it on the live page and told me the truth about what it saw. It just never walked in through the front door. That's the habit every tester learns, and the one these models still need: don't only check that it works, check it from where the user is standing.

## References

1. Anirudha. _Userscript Arena: a benchmark for AI models that edit web pages they don't own._ v1.0.0, 2026. [github.com](https://github.com/anistark/userscript-arena/releases/tag/v1.0.0)
2. Violentmonkey. _Matching: Matching SPA sites like fb, github, twitter, youtube._ [violentmonkey.github.io](https://violentmonkey.github.io/api/matching/)
3. MDN Web Docs. _History: pushState() method._ [developer.mozilla.org](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState)
4. Wanscher, Lorensen, Shafiq, Moghaddam, Alipour. _From Blind Edits to Verified Repair: Building Trustworthy User-Side LLM Agents for Web Accessibility._ 2026. [arXiv:2608.24913](https://arxiv.org/abs/2608.24913)
5. Hao, Selvakumaran, Sun, Wang. _Beyond Chat and Clicks: GUI Agents for In-Situ Assistance via Live Interface Transformation._ 2026. [arXiv:2604.14668](https://arxiv.org/abs/2604.14668)
6. Lu et al. _WebGen-Bench: Evaluating LLMs on Generating Interactive and Functional Websites from Scratch._ 2025. [arXiv:2505.03733](https://arxiv.org/abs/2505.03733)
7. He et al. _Vision2Web: A Hierarchical Benchmark for Visual Website Development with Agent Verification._ 2026. [arXiv:2603.26648](https://arxiv.org/abs/2603.26648)
8. Lei et al. _WebCompass: Towards Multimodal Web Coding Evaluation for Code Language Models._ 2026. [arXiv:2604.18224](https://arxiv.org/abs/2604.18224)
9. Zhou et al. _WebArena: A Realistic Web Environment for Building Autonomous Agents._ 2023. [arXiv:2307.13854](https://arxiv.org/abs/2307.13854)
10. Kim, Kim. _MacroBench: A Novel Testbed for Web Automation Scripts via Large Language Models._ 2025. [arXiv:2510.04363](https://arxiv.org/abs/2510.04363)
11. OpenAI. _Introducing SWE-bench Verified._ 2024. [openai.com](https://openai.com/index/introducing-swe-bench-verified/)
12. Greshake, Abdelnabi, Mishra, Endres, Holz, Fritz. _Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection._ 2023. [arXiv:2302.12173](https://arxiv.org/abs/2302.12173)
13. Harbor Framework Team. _Harbor: A framework for evaluating and optimizing agents and models in container environments._ 2026. [doi:10.5281/zenodo.20953922](https://doi.org/10.5281/zenodo.20953922)
