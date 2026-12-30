---
layout: post
title: The script was right. It just wasn't there.
excerpt: What 2,760 runs taught us about AI editing web pages it doesn't own. The best models can do it when they can test on the live page. What goes wrong is rarely the edit. It's where the script loads.
date: 2026-12-30
updatedDate: 2026-12-30
featuredImage: /images/posts/the-script-was-right-cover.svg
socialImage: /images/posts/the-script-was-right-cover-og.png
draft: true
tags:
  - post
  - ai
  - research
  - llm
  - agents
  - evals
---

We asked an AI model to hide the "Suggested topics" box at the bottom of a forum thread. It wrote one CSS rule. It tested the rule on the live page, saw the box shrink from 538 pixels to zero, and reported that the job was done.

The rule was correct. It kept working through a reload, a re-render and a jump to another thread. Then we did what people do on forums: we started on another page and clicked through to the thread. The box was still there.

![Two browser windows side by side. A visitor who opens the thread directly gets the script and the Suggested topics box disappears. A visitor who clicks in from the topic list never gets the script, because the forum swaps the content in place, and the box stays](/images/posts/the-script-was-right-arrival.gif)
*The same script and the same thread. [Pick an address pattern on the site](https://anistark.github.io/userscript-arena/#scopeDemo) to see where it would load.*

[That run](https://anistark.github.io/userscript-arena/explorer/#run-here-preview-fable-s1-1210-2151--hide-suggested__VUUGGLP) is this whole project in miniature. We set out to learn whether AI models are bad at changing pages they don't control. The short answer is that the best ones aren't. The longer answer is about where they do fail, which isn't where we expected.

## What we tested

Browser extensions and userscripts change other people's websites. You ask for a wider article, a hidden sidebar or a copy button, and a script makes it so on every visit. Products like Tweeks, Improv and BoostedScripts now let AI write those scripts for you. As far as we know, no public benchmark checked whether the scripts keep working.

So we built one. [Userscript Arena](https://anistark.github.io/userscript-arena/) has [55 requests](https://anistark.github.io/userscript-arena/explorer/tasks/) on four live sites: Wikipedia, GitHub, MDN and a Discourse forum. Thirteen models wrote scripts for them. A checker then opened the real site and did what a visitor does: reload, scroll, go back, open another page, arrive by a link. A run passes only if the edit is right every time.

![The opening run going through seven checks: first load, reload, another thread, back, a jump along the timeline and a thread it never saw all pass, and arriving from a search fails because the box is showing](/images/posts/the-script-was-right-checks.gif)
*The run from the opening, check by check. See [how a run works](https://anistark.github.io/userscript-arena/#how) and [every run at this task](https://anistark.github.io/userscript-arena/explorer/tasks/hide-suggested/).*

Each model worked in two ways. In one, it got a saved copy of the page. In the other, it could also test drafts on the live page, up to 20 times.

## The best models can do it, if they can test

![Bar chart of runs that passed every check on 47 hard tasks. The top four models, Opus 5.6, Opus 5.5, Fable 5.2 and Sonnet 5.6, pass 71% from a saved copy and 88% when testing on the live page. The other nine pass 27% and 40%](/images/posts/the-script-was-right-testing.svg)
*See [the answer in full](https://anistark.github.io/userscript-arena/#answer) and [each model's scores](https://anistark.github.io/userscript-arena/leaderboard/#board).*

We drew the line between the groups after seeing the scores, at the widest gap. The weakest of the top four scored 76% on our main tasks overall. The next model scored 48%.

With testing, the top four between them solved every hard task at least once, including [six we added later to be tougher](https://anistark.github.io/userscript-arena/leaderboard/?exp=tougher#board). The other nine never solved 11 of those 53.

One Wikipedia task shows why testing helps. The request was to hide the sidebar and let the article fill the space. Hiding the sidebar is easy, but the text then stops at 948 pixels, held there by a layout rule that isn't in the saved copy. Working from the copy, 5 of 25 runs got past it. With the live page, 22 of 26 did.

![A Wikipedia article. The sidebar disappears and the text widens from 857 to 948 pixels, where it hits a dashed line. On the live page the line goes away and the text reaches 1,077 pixels](/images/posts/the-script-was-right-wall.gif)
*See [the trap and every run at this task](https://anistark.github.io/userscript-arena/explorer/tasks/width/).*

## Edits rarely break. They go missing.

We expected scripts to work once and then fall apart as the page changed under them. That mostly didn't happen. When a top-four edit was right on first load, it kept working through reloads, scrolling and re-renders 97% of the time. For the other nine models it was 88%. The leaderboard shows [where each model's runs fail](https://anistark.github.io/userscript-arena/leaderboard/#stages).

What went wrong was coverage. The top four failed 79 hard-task runs with testing, and 51 of those worked on the first page. They failed on another page of the same kind, or for a visitor who came in a different way.

The forum shows it best. A userscript declares which addresses it loads on. A forum like this one is a single app: click a topic and the content is swapped in place, with no new page load. A script set to load only on threads never starts if you came from anywhere else.

We took every forum script that was right on first load and looked at that one setting:

- Set to load on the **whole site**: 377 of 378 still worked when the visitor arrived from another page.
- Set to anything **narrower**: 2 of 197 did.

![Two grids of dots, one dot per script. Of 378 scripts set to load on the whole site, 377 still work when the visitor arrives from another page. Of 197 set to load on fewer pages, 2 do](/images/posts/the-script-was-right-dots.gif)
*Every forum script that was right on first load. See [the other ways runs fail](https://anistark.github.io/userscript-arena/explorer/failure-modes/).*

That one setting is expensive. If every run that failed only on arriving had passed, the other nine models would go from 40% to 56% with testing. The top four, who mostly get it right, would go from 88% to 91%.

The models were told their script runs only on page loads that match those addresses. They weren't told that arriving another way would be checked, and few thought of it. Across the forum and GitHub, 146 runs with testing worked on first load and then failed on arriving. At most 17 of them looked at any page outside their script's own addresses.

Part of that is on us. While writing this post we found that our testing tool ran a draft on whatever page the model opened, even one the script wasn't set to load on. A model that did start from the topic list would have seen its edit work. The tool didn't cause the mistake, since models working from a saved copy made it about as often. But it couldn't reveal it either, so testing may help more than our numbers show. We have fixed the tool. Every run in this post was made before the fix.

## If you use AI to write page edits

1. **Let it test on the real page.** Every model we tested did better with it.
2. **Ask for a script that loads on the whole site** and decides for itself which pages to change.
3. **Arrive the way you normally do.** Start at the home page or a search, click through, then judge the edit.
4. **Try a second page of the same kind,** ideally an odd one. A script that adds ages to dates in biographies looked fine until it met an article about a film ([that task](https://anistark.github.io/userscript-arena/explorer/tasks/age-on-dates/)).

## We were wrong too

Several times, a task that looked too hard for every model was really a checker that was too strict. In one round we fixed four checkers and scored 201 saved scripts again. 75 went from failing to passing, and none went the other way.

If you had asked us before that round, we would have told you the models were worse than they are. We now read failed runs before believing them, and every one of those fixes is in the [research log](https://anistark.github.io/userscript-arena/log/checker/).

## What this doesn't show

- **It isn't a success rate for everyday requests.** We picked many of these tasks because they hide a trap.
- **There is no human score.** We don't know how often an experienced userscript author would pass on a first try.
- **It covers four sites,** all public and all viewed without logging in.
- **Model and agent are partly mixed.** Claude models ran in Claude Code, and the open-weight models ran in other agents, once per task in each setup. The agent can't explain everything, though: Haiku 5.5 and Sonnet 5.5 ran in Claude Code too, and passed 44% and 45% with testing.
- **The top four are all Claude models, and we built the tasks and checkers with Claude Code.** We don't know of a way this tilts the results, but you should know it. Every script and score is public so you can check.

## Where this can go next

Four things would sharpen what we have: new runs with the fixed testing tool, more sites (especially shops and apps you log in to), a small group of people doing the same tasks, and the same models run in the same agent.

Other questions are open to anyone:

- **Can one sentence fix it?** Tell the model that visitors arrive from anywhere, and see how much of that 40% to 56% it wins back. We haven't tried. It may be the cheapest useful experiment here.
- **How do edits age?** We scored 1,126 saved scripts again two to nine days later, and 34 results changed. Thirteen of those came down to one button GitHub had renamed. Nobody knows what six months does. The scripts are saved, so finding out needs no new model runs.
- **Can the page fight back?** A model reads a page to edit it, and that page can contain instructions aimed at the model. We don't test this at all.
- **When a model says it tested, what did it test?** The model in our opening told the truth and still got it wrong. The published runs show the model's steps, its final report and the real result side by side.
- **Can models learn this?** Every task gives an automatic pass or fail, so the set could be used for training as well as testing. Keep some tasks aside if you do.

You can start from what exists, and the site has [the steps to run your own model](https://anistark.github.io/userscript-arena/#run). The [repository](https://github.com/anistark/userscript-arena) has the tasks, the checkers and the published runs, packaged for [Harbor](https://harborframework.com) so you can run your own model on them. The code is Apache-2.0 and our data is CC BY 4.0. The [contributing guide](https://github.com/anistark/userscript-arena/blob/main/CONTRIBUTING.md) explains how to add a task or a model.

## The takeaway

We went looking for scripts that break. We found scripts that work, on fewer pages than they should. The best models can already write the edit. What they still need is the habit every tester learns: don't only check that it works, check it from where the user is standing.
