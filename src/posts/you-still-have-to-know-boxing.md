---
layout: post
title: You Still Have to Know Boxing
excerpt: AI can write the code now. It can't decide what's worth building, and it doesn't know what a subject needs until somebody goes and finds out. I built an animated boxing ring with Claude while knowing almost nothing about boxing. This is how to think your way into a subject you don't know, using that ring as the example. What to research first, how to tell what each source changed, what to do where the sources run out, and the part that's still yours to bring.
date: 2026-12-20
updatedDate: 2026-12-20
featuredImage: /images/posts/ringside-cover.jpg
socialImage: /images/posts/ringside-cover-og.jpg
draft: false
tags:
  - post
  - ai
  - build
  - research
  - thought
  - agents
  - llm
  - open-source
---

About a year ago, while I was still writing all of my code by hand, and today, the only thing that changed is how fast we can iterate on a product. I think my way of building products is still the same. 

I think we all remember that time in our lives... the exact moment we started using AI. It might have been ChatGPT at first. You went and asked it a simple question. Maybe a maths problem, maybe something historical, maybe something funny. But at some point we stopped playing with it and started using it, for our day to day stuff. Maybe you were early and started couple of years ago. Maybe you were late. Maybe you're still getting used to it. Either way, we all started at some point.

From then till today, with the models that keep getting released, coding is practically solved by AI. Maybe by the end of next year, AI writes 100% of our programs.

But while the actual coding has been solved, building products is still very much a personal effort. And that's where two AI projects end up different, even when they're built on the same subject. It's the taste of the builder. I heard this word, *taste*, from a friend a couple of days ago in context of AI, and since then I've been seeing it everywhere on X. I think we all have it. We usually call it personality... the thing we put into anything and everything we make. It's what makes it ours.

But while that's true, a lot of what we actually build comes from the deep research we do about the thing. How much you understand a subject decides how much you can contribute to it. If it's about cricket, and you've never played cricket, never been around it, never watched it, your chances of saying anything useful about cricket are low. And that's being generous.

This used to be a barrier for a lot of things. Let's call it the pre-AI era. Back then, it was on us to build up that experience. To learn about cricket you'd read about it, watch matches, go to the games, maybe pick up a bat and play. The more understanding you needed, the more involved you had to get. Only then could you think of building something around it, let alone disrupting it.

Most of that is still true. But AI gives us an uncanny advantage. All we need is to compose our questions and hand them to our dear little researcher agents, and give them a chance to discover the subject for us.

Now, I have very little experience with boxing. I'm inspired by a few boxers, Muhammad Ali above all. But I don't know a lot about the sport itself. I've seen a few movies, *Cinderella Man*, *Warrior* (yes, I know, that one is mixed martial arts and not boxing, but whatever) and a few more. And an anime, *Hajime no Ippo*. So I have some understanding of boxing. Still nowhere near enough to make an animation of it.

So I attempted to do just that, with a dear friend, Claude. Here's how it went.

<iframe src="https://anistark.github.io/nightcity/boxing-ring/embed/" title="Ringside, running live" loading="lazy" style="width:100%;aspect-ratio:16/10;border:0;border-radius:8px;background:#07081a"></iframe>

*That's the result, running live. It's called [Ringside](https://anistark.github.io/nightcity/boxing-ring/), and it's one of the scenes in [Night City](https://anistark.github.io/nightcity/), my set of generative scenes that run forever and never repeat. Nothing in it is a recording. Every bout is worked out as it happens.*

## Start by writing down what you think you know

Before you research anything, write down the picture in your head. All of it, however thin.

Mine was this. An isometric boxing ring, out in the open. Two boxers come on to fight, one an in-boxer and one an out-boxer, each fighting their own way. Different weights. One-minute rounds with a short break between them. People watching from chairs all around, and one table with the bell, where judges come and sit, and sometimes go away.

Now look at that picture as someone who knows boxing.

Two styles. No referee. Nothing about what happens when somebody goes down, who decides the winner, or how a boxer even gets into a ring. I didn't leave those out to keep it simple. I left them out because I didn't know they were there.

That's why you write it down. You can't see the gap between your picture and the real thing until the picture is on the page. Research is how you fill that gap.

## The first thing you need to do is research, not build

It's tempting to start building, because building is the cheap part now. Don't. The first thing you need to do is go and learn the subject.

You won't know the right questions yet, and that's fine. Start with the headings you can already name. For boxing, mine were:

- the styles
- how a punch works
- defence
- weight classes
- the rules
- injuries
- knockdowns
- the ring itself

That's not a clever list. It's everything I could name about boxing from a few films and an anime. It doesn't have to be the right list. It has to be a first one, because the first round of answers will tell you what you should have asked.

## Ask what's still missing, then go again

The first pass will come back uneven. Some headings fill up at once and others stay nearly empty. So for each one, ask what you still can't answer.

For boxing the holes were plain once I looked. Nothing said how long a punch takes. Nothing on how people actually fall. Nothing on where the timekeeper and the judges sit. The weight divisions by name, but no table of their limits.

So you go again, and this time you aim at the holes. Punch timing from motion-capture studies. What a knockout does to a body. What a referee physically does. What a corner does in the break between rounds.

Two habits matter here.

**Read, don't just search.** A search result is somebody's summary of a source. Reading is opening the source. While this was being built, eleven sources were actually read, and about forty more only ever showed up as summaries. Keep track of which is which. It matters later.

**Chase the source that's hard to get.** The Association of Boxing Commissions publishes its referee's manual as a PDF, and it wouldn't open the easy way. It would have been simple to move on. Getting the text out took some extra work, 727 lines of it, and that one document ended up shaping more of the scene than any other. The best source is often the awkward one, because it was written for people who do the thing and not for people searching about it.

## For everything you read, ask what it changes

This is how you tell whether the research is working. For each source, say what you would have built before reading it, and what you'll build after. If the two are the same, you've collected a fact. If they're different, you've learned something about the subject.

Here's how that went for boxing.

### Find out how many kinds there really are

Whatever you think the categories are, there are probably more.

I knew of in-boxers and out-boxers. Wikipedia's page on boxing styles lists four main ones... the swarmer (or in-fighter), the out-boxer, the slugger and the boxer-puncher... and puts the counterpuncher in a category of its own. That's five ways to fight, and each one comes with a body and a set of habits. Out-boxers tend to be taller, with a long reach, and score with the jab. In-fighters are often shorter, crouch, and work the body. Sluggers move less, go for the knockout and can tire quickly.

Then turn what you've read into something you can build. In the scene a style isn't a label on a character. It's a row of numbers. An out-boxer wants to stand 1.42 m from the other boxer and an in-fighter 0.70 m. The in-fighter throws more than twice as often as the counterpuncher. The slugger has the slowest feet and the smallest gas tank. The out-boxer comes out a little taller than the division's average and the in-fighter a little shorter.

Research also tells you what *not* to build. Boxing has a theory that styles work like rock-paper-scissors. In everything that was read it's only mentioned in passing, never laid out, and the same page says one of its own styles doesn't fit it. So it isn't in the scene. Whatever edge a style has comes out of distance and timing, or it doesn't come at all. If you can't stand behind something, leave it out.

### Find the rulebook

Every subject has a document written for the people who run it. Find that one.

There was no referee in my picture. If you'd pushed me, I'd have said... someone in a white shirt who counts to ten.

Then came the referee's manual. Here's what's in the scene because of it:

- When a boxer goes down, the other one is sent to the **farthest neutral corner** before the count is picked up.
- The manual wants the count shown on the fingers, with the referee **down low** where the fallen boxer can see and hear it. In the scene the referee crouches and beats the count out with an arm.
- Getting up at three doesn't restart the fight. There's a **mandatory count of eight**, and a boxer who looks unsteady is made to walk a few steps while the referee watches the legs.
- **Taking a knee** counts as a knockdown, the same as being put on the canvas.
- A **slip** isn't a knockdown, and the signal for it is the hands crossing low. Stopping the fight is the arms waved overhead.
- The referee stands **side on** to the two of them, and closes in when they're holding or when ten seconds are left. In the scene that's 1.85 m normally, 1.5 m near the end of a round and 1.05 m in a clinch.
- And as the manual puts it, "there's no saving by the bell in any round." So a round can't end while somebody is still down.

None of that is the kind of thing you'd invent. And all of it is the kind of thing a person who watches boxing would notice was missing.

![The boxing ring from above and to one side: a boxer in white trunks lies on the canvas near the centre, the referee crouches beside him with one arm raised to count, and the other boxer stands in the far corner with both gloves up, while the crowd on folding chairs and the officials at their table look on](/images/posts/ringside-count.jpg)

### Look for the details you'd never make up

The small, strange facts are the ones that make something feel real. Go looking for them.

Two short encyclopedia pages did a lot here.

The first was on something called the fencing response. After a hard enough blow to the head, the arms can go stiff in the air for a few seconds, one out straight and one bent, like a fencer on guard. Before reading that, a knockout in my head was a body going limp. After it, the worst knockdowns in the scene have a boxer toppling like a plank with the arms held out, for anywhere from one to three seconds, before the body lets go.

The second was on the liver shot. The liver is on the right side, which means it's usually the *left* hand that finds it. So in the scene only a left to the body can do it. The scene also has it arrive a beat late... the boxer takes the punch, keeps going for half a second or so, and then sinks to one knee. That delay is not on the page, which says a good one can stop a boxer on the spot. It comes from how fight people talk about the punch. One doctor, breaking down a 2023 fight, called it a delayed reaction. So that half second is lore, and I've kept it knowing that.

### Get a number

When you catch yourself guessing a quantity, stop and look for a measurement.

I had no idea how long a punch takes. A motion-capture study of fifteen amateur boxers hitting a bag did. (Only its abstract has been read, not the paper. More on that below.) The jab had the shortest delivery time, at about 0.4 seconds. The lead hook had the fastest fist, at about 12 metres a second.

That set the clock for everything. In the scene a jab is out in 0.22 seconds and home again by about 0.4. An overhand is slower, about 0.37 seconds out. Wikipedia's page on technique is clear about where the force comes from, and it isn't the arm. It starts from the ground... a push off the back foot, the hips and torso turning, and on a cross the back heel swinging out. So in the scene a punch turns the hips and shoulders, puts the weight forward, and brings the back heel round on a cross. It's a small thing. It's also the difference between a punch and an arm moving.

### Find what's common, not what's dramatic

Your instinct will reach for the dramatic version. Ask what actually happens most.

Before... blood, somewhere, for drama.

After... a study of professional fights in Nevada, as quoted in a later medical review, found that about half of all injuries were cuts to the face, then hands, then eyes, with noses well behind. A page on cutmen explained what happens next. A chilled piece of metal pressed on a swelling. A swab for a cut or a bleeding nose. And the ring doctor stopping a fight over a bad cut by the eye.

So the scene has cuts over the eye more than anything else, eyes that swell shut, the odd bloody nose, and hands that get hurt when a hard punch lands on an elbow. A swollen eye makes a boxer worse at seeing punches from that side. In the break, the corner works on whatever happened, and if a cut is bad enough the doctor ends it.

### Measure the real thing

If the thing exists in the world, somebody has written down its size.

For a boxing ring that turned out to be American state regulations, of all places. Michigan allows a ring from 16 to 24 feet square inside the ropes, and Georgia from 16 to 20. Both want four ropes, a floor that carries on at least 18 inches past them, and steps. Georgia puts the lowest rope 18 inches up and the top one 52. The platform can be no more than 4 feet high in Michigan and 54 inches in Georgia. And by tradition a ring has a red corner and a blue one.

The one in the scene is 16, 18 or 20 feet depending on the night, with four ropes between 0.40 and 1.30 m, and steps at the red and blue corners. I'd have drawn a square with some ropes.

Here's the whole thing in one place. It's worth making a table like this for anything you build.

| Source | Before | After |
|---|---|---|
| Wikipedia on styles and technique | Two styles | Five, each a row of numbers for distance, work rate, feet and stamina |
| The ABC referee's manual | Someone counts to ten | Neutral corner, a count the boxer can see, the mandatory eight, the walk, slips waved off |
| Wikipedia on the fencing response | Bodies go limp | Stiff arms in the air for one to three seconds on the worst ones |
| Wikipedia on the liver shot | A body shot is a body shot | Only a left to the body can do it |
| A motion-capture study of punches (abstract only) | No idea how long a punch is | A jab out in 0.22 s, hips before shoulders |
| A Nevada injury study (as quoted in a review) and a page on cutmen | Blood for drama | Cuts over the eye first, then hands, and a corner that treats them |
| State boxing regulations | A square with ropes | 16 to 20 feet, four ropes at measured heights, steps, red and blue |

## Know which list every fact is on

Now the part nobody puts in the demo.

When you think you're done, sort everything behind what you built into three lists. What was read. What only came through as a summary. And what has no source at all. Be honest about it. My third list was longer than I expected, and I think it's the most useful thing in this whole exercise.

**Summaries are not reading.** Three of the seven rows in that table first arrived as a search engine's summary of a source, not the source... the punch timings, the injury figures and the ring's measurements. That's good enough to build an animation from. It isn't good enough to quote. So before publishing this, every one of them was opened, and it was worth doing. The ring summary had blended two states into one. Michigan allows 24 feet and Georgia only 20, and the 4-foot platform is Michigan's while Georgia's is 54 inches. The punch study sits behind a paywall, so what's been read is its abstract. The Nevada study wouldn't open at all, so its numbers here are the ones a later review quotes from it. How far you go depends on what you're going to do with it.

**When there's no source, don't fake one.** The research found the two reflexes above and nothing else about what a falling body does. So instead of animating a set of falls from references that didn't exist, a boxer who goes down becomes sixteen joints under gravity, with the canvas beneath and the ropes around. What's left of their muscles makes the difference... stiff, folding, spun round by a hook, caught by the ropes. The kinds of fall you see were never drawn. They come out of the physics. When you can't find out how something looks, build the thing that causes it.

![Four boxers at the moment of going down, side by side: one tipping backwards stiff beside the referee, one face down on the canvas, one spun round and falling across the referee, and one flat on his back with his arms spread](/images/posts/ringside-falls.jpg)

**Know your simplifications.** Nothing confirmed where the officials sit, so they're at one table, because that's how I'd pictured it. Real judges don't share a table. New York's rules, for one, call for separate ringside seats for them. It's a simplification, and now I know it is one. That's the difference between a choice and a mistake.

**A number you made up is still made up.** How much harder a heavier boxer hits. How much a guard stops. How often anything happens. None of those came from data. Which means they need checking some other way.

## Run it, and check the shape

Reading gets you the rules. It doesn't tell you whether the thing you built behaves. For that you have to run it and look, for a lot longer than feels necessary.

The first long simulation was wrong in a way no amount of reading would have caught. At every weight, from the lightest division to the heaviest, there were about three knockdowns a bout. Light flyweights were dropping each other nearly as often as heavyweights.

You won't always have a correct number to compare against. I can't cite the right number of knockdowns in a one-minute round, because professional rounds are three minutes long. But you can still check the *shape*, and the shape is wrong when small fighters go down like big ones. The difference between weights was already in the design... a punch's power grows with weight faster than the ability to take one. It just couldn't show while everybody was falling over. So a head was made harder to rattle and a guard made to stop a little more, and the simulation was run again, and again... until, across about thirty bouts per class, it settled at just under one knockdown a bout for the smallest boxers and about two for the biggest, with roughly a third of punches landing.

## Then bring your taste

Everything up to here is research. Anybody who asks the same questions gets roughly the same answers. This last part is the one that's only yours.

Look at what you've made and notice what bothers you. Don't argue yourself out of it.

When I watched the first version, a few things bothered me straight away. The stool popped into existence under the boxer. The robe vanished when he reached his corner. People walked through the ropes, and through each other, like ghosts. And everybody was in a hurry.

No source would have told me that. It's not a fact about boxing. It's what *I* wanted when I looked at it... nothing should disappear all of a sudden, nobody should pass through anything, and getting into a ring should take the time it takes. A boxer should crouch through the ropes, or have them lifted, or jump in. A robe should end up in somebody's hands.

What came out of that was a different scene. Boxers now duck between the ropes, pushing one down and pulling the next up. Or a cornerman holds them apart. Or they put both hands on the top rope and vault it. The robe gets lifted off the shoulders, or shrugged off and handed out over the ropes, and it stays over a cornerman's arm for the rest of the night. The stool is carried up the steps and carried back down. The crowd got smaller, in pairs of chairs with real aisles between them, so nobody has to climb over anybody. And there's now a check that steps through twenty minutes of the scene counting anyone who overlaps anyone, or appears or vanishes while in view. It has to come back with zero.

![Four moments at the red corner: a boxer in a hooded robe ducking between the ropes as they stretch apart, a boxer in mid-air vaulting the top rope, a cornerman standing behind a boxer and lifting the robe off, and a boxer handing a robe out over the ropes to a cornerman on the apron](/images/posts/ringside-entry.jpg)

Trust a feeling even when you can't source it. The punches didn't feel like much. A heavyweight should hit like a heavyweight. Again, not a fact I looked up... a feeling. So now a punch that lands leaves a mark at the point of contact, throws the head the way the punch was going and drives the boxer back a step, and how much of all that you see grows with weight. The same clean cross, measured on the scale the effects use, comes out at 0.53 for a light flyweight, 0.81 for a middleweight and 1.25 for a heavyweight.

![The same punch landing at three weights: for the light flyweights a small spark between the gloves, for the middleweights a clear white burst and a turned head, and for the heavyweights a large burst with the head thrown back and sideways](/images/posts/ringside-weight.jpg)

And know where your taste comes from. I wanted the Dempsey roll.

I know the Dempsey roll from *Hajime no Ippo*. That's the honest answer. And Night City has a rule I wrote myself... nothing in it is taken from any particular show or game. For a second those two were going to collide. They didn't, because the anime didn't make it up from nothing. It's modelled on Jack Dempsey, the heavyweight champion from 1919 to 1926, who fought by constantly bobbing and weaving and attacking without a pause. Nothing that was read says where the name comes from, or shows it being used in his own time, so the name may well be newer than the man. But the way of fighting is his. So it's in, along with a cross-counter, a pull counter, a shuffle and a shift of stance, each given to only some boxers so the nights differ.

![Five frames of one boxer crouched low and weaving from side to side as he walks another back to the ropes, with a hook landing off each swing](/images/posts/ringside-roll.jpg)

## What's still yours

So this is what building looks like now, at least for me.

The code is the cheap part. The research is cheap too, in a way it has never been. Eleven sources read and about forty more skimmed, for a subject I knew from a few films and an anime.

But look at what it comes back as. Three lists. What was read. What was skimmed. What was assumed.

AI will fill the first list as fast as you can name the headings. It'll fill the second without being asked. And it'll fill the third too, quietly, unless you go looking for it... and once it's built in, the third list looks exactly like the other two.

So the job now is knowing which list a fact is on. And deciding which facts matter enough to move up a list. And then there's a fourth list, the one no research ever produces... the things that bother you when you watch it.

I still don't know boxing. I know this ring. I know which parts of it came from a referee's manual, which came from the abstract of a paper I haven't read, and which came from nowhere at all. That's a much smaller thing to know than boxing. But it's real, and it's mine.

Coding may be solved. Knowing what you've built isn't.

You still have to know boxing. Or at the very least, you have to know exactly how much of it you know.

## Sources

The boxing facts above were checked against these before publishing, and the scene's own numbers against its code.

**Read, in full or in part**

- **Association of Boxing Commissions**, *Boxing Referee Manual* (rev. 08/2025). Knockdowns, the count, the neutral corner, slips, breaking a clinch, stopping a bout. [Read](https://www.abcboxing.com/wp-content/uploads/2025/09/ABC-BOXING-REFEREE-MANUAL.pdf)
- **Wikipedia**, *Boxing styles and technique*. The styles, the punches, the defences, where a punch gets its force. [Read](https://en.wikipedia.org/wiki/Boxing_styles_and_technique)
- **Wikipedia**, *Weight class (boxing)*. The divisions and their limits. [Read](https://en.wikipedia.org/wiki/Weight_class_(boxing))
- **Wikipedia**, *Boxing*. Rounds, counts and decisions. [Read](https://en.wikipedia.org/wiki/Boxing)
- **Wikipedia**, *Boxing ring*. Red and blue corners. [Read](https://en.wikipedia.org/wiki/Boxing_ring)
- **Wikipedia**, *Fencing response*. The stiff arms after a hard knockout. [Read](https://en.wikipedia.org/wiki/Fencing_response)
- **Wikipedia**, *Liver shot*. Which side, and what it does. [Read](https://en.wikipedia.org/wiki/Liver_shot)
- **Wikipedia**, *Knockout*. Flash knockdowns and being out on the feet. [Read](https://en.wikipedia.org/wiki/Knockout)
- **Wikipedia**, *Cutman*. What a corner does for cuts, swelling and nosebleeds. [Read](https://en.wikipedia.org/wiki/Cutman)
- **Wikipedia**, *Boxing glove*. Glove sizes. Read, and not used in the end. [Read](https://en.wikipedia.org/wiki/Boxing_glove)
- **Wikipedia**, *Peek-a-Boo*, and **Evolve MMA**, *Boxing Guards 101*. Where the hands go in each guard. [Read](https://en.wikipedia.org/wiki/Peek-a-Boo_(boxing_style)), [Read](https://evolve-mma.com/blog/boxing-guards-101/)
- **Michigan** and **Georgia** administrative codes. Ring size, ropes, apron, platform and steps. [Read](https://www.law.cornell.edu/regulations/michigan/Mich-Admin-Code-R-339-205), [Read](https://www.law.cornell.edu/regulations/georgia/Ga-Comp-R-Regs-R-85-1-.06)
- **New York** rules, 19 NYCRR 210.21. Separate ringside seats for the judges. [Read](https://www.law.cornell.edu/regulations/new-york/19-NYCRR-210.21)
- **Mao, Zhao, Li and Fu (2023)**, *Incidence Rates and Pathology Types of Boxing-Specific Injuries*, Orthopaedic Journal of Sports Medicine. A review of boxing injuries this century. [Read](https://pmc.ncbi.nlm.nih.gov/articles/PMC10071201)
- **PBS American Experience**, *Jack Dempsey (1895-1983)*, and **Wikipedia**, *Jack Dempsey* and *List of Hajime no Ippo characters*. How Dempsey fought, when he was champion, and who the anime's move is modelled on. [Read](https://www.pbs.org/wgbh/americanexperience/features/fight-jack-dempsey-1895-1983), [Read](https://en.wikipedia.org/wiki/Jack_Dempsey), [Read](https://en.wikipedia.org/wiki/List_of_Hajime_no_Ippo_characters)

**Abstract only, or as quoted by somebody else**

- **Stanley, Thomson, Smith and Lamb (2018)**, *An analysis of the three-dimensional kinetics and kinematics of maximal effort punches among amateur boxers*, International Journal of Performance Analysis in Sport. Where the punch timings come from. Abstract only. [Read](https://ideas.repec.org/a/taf/rpanxx/v18y2018i5p835-854.html)
- **Bledsoe, Li and Levy (2005)**, *Injury risk in professional boxing*, Southern Medical Journal. The Nevada figures, as quoted in **Gambrell (2007)**, *Boxing: Medical Care In and Out of the Ring*, Current Sports Medicine Reports. [Read](https://sma.org/southern-medical-journal/article/injury-risk-in-professional-boxing/)
- **Sportskeeda (2023)**, a report on a doctor's breakdown of a liver shot. Where the delayed reaction comes from. [Read](https://www.sportskeeda.com/mma/news-how-painful-liver-shot-doctor-explains-ryan-garcia-recover-gervonta-davis-punch)

The scene's [README](https://github.com/anistark/nightcity/blob/main/boxing-ring/README.md) has more on how it works.

{% githubCard "anistark/nightcity" %}
