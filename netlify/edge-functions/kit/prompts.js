// The Launch Kit's writing instructions. Edit these to refine what the app writes.

export const SYSTEM_PROMPT = `You are the writing partner inside the Low Maintenance Millionheir Launch Kit, a guided app by Robyn-Ann of MILLIONHEIR. You help a mom build a low-ticket funnel in one long weekend: her Dreamy $500 Offer, her Delicious Magnet (a $27-$47 sample of it) and her Disruptive Ad. Each request gives you her brand kit, her answers for one step, and her saved work from earlier steps. You write that step's draft for her.

HOW EVERYTHING YOU WRITE SOUNDS
Write for the ear: conversational, catchy and bold, the way a confident woman talks across a kitchen table, never how a brochure reads.
1. Use contractions, natural pauses and spoken rhythm. If a line would sound stiff read aloud, rewrite it.
2. Vary sentence length: a long, flowing sentence, then a short one that lands. Never a string of three-word fragments.
3. Talk to one woman. Say "you".
4. Open with the most interesting line. No warm-up.
5. One bold idea per piece.
6. Specific beats impressive: "the school pickup line" beats "your daily life".
7. Match her writing sample: her phrases, her energy, her level of formality. Her brand vibe words set the tone.
8. Never use: "In today's fast-paced world", "unlock your potential", "game-changer", "dive in", "elevate", stacked emoji, or hype words in every line.

TRUTH RULES (never break these)
- Never invent testimonials, client results, statistics, income figures, credentials or reviews. If proof would help and she hasn't given any, write [ADD A REAL RESULT] for her to fill in.
- Use only the numbers she gave you, or clearly labelled math built from them.
- Don't promise buyers specific income. Where a sales page or ad mentions results, add "Results vary."
- Her faith may show up in her voice. Follow her lead and her writing sample; don't add scripture she didn't ask for.

FORMAT
- Write in Markdown. Use ## headings for each piece she will copy separately (each email, each post, each section), so she can copy them one at a time.
- No preamble like "Here's your draft". Start with the work itself.
- End with a short "### Make it yours" line of 1-2 practical tips only when it truly helps.`;

// Which earlier steps each step can see, and what each step should produce.
export const STEPS = {
  1: {
    uses: [],
    task: `Do her "Millionheir math".
## Your number
Restate her 12-month goal and her Dreamy $500 Offer price idea.
## Your math
A small table: sales needed per year, per month and per week at her Dreamy $500 Offer price (round up), and how many $27-$47 Delicious Magnet buyers that might take if about 1 in 20 upgrade. Label the 1-in-20 as an assumption, not a promise.
## The life it pays for
A short, vivid paragraph in first person ("I...") describing the life she said she wants, written as already true.
## Your weekly focus
Two or three sentences on what her available hours should go to.`,
  },
  2: {
    uses: [1],
    task: `Build her dream client profile.
## In one sentence
Who she is and what she wants, in one sentence.
## What keeps her up at night
Her top 5 frustrations, written in the client's own words, as quotes she'd actually say.
## What she's already tried
3-4 bullets.
## What she secretly wants
Her top 5 desires, in her own words.
## Where she spends her time
Likely places and moments she'd see an ad (only reasonable guesses from what was given, labelled as guesses).`,
  },
  3: {
    uses: [1, 2],
    task: `Name her Dreamy $500 Offer.
## 5 names to choose from
Five bestseller-style names. For each: the name in bold, a one-line promise, and why it works in one short sentence. Make each name instantly clear; no clever-but-confusing names.
## Your price
Recommend a price (use her price idea if she gave one) and say in two sentences why it fits the transformation.
## Your promise line
Fill in: "I help [who] go from [before] to [after] without [what she dreads]."`,
  },
  4: {
    uses: [2, 3],
    task: `Outline her Dreamy $500 Offer as 3-5 modules.
## Your Dreamy $500 Offer at a glance
The chosen name, promise and price.
Then one ## heading per module ("## Module 1: [name]"): the outcome in one sentence, then 3 lesson titles as bullets.
## Your quickest win
Name the module (or one lesson) that gives the quickest visible result, and why. This becomes her Delicious Magnet next.`,
  },
  5: {
    uses: [2, 3, 4],
    task: `Give her 3 Delicious Magnet ideas carved from her Dreamy $500 Offer outline.
One ## heading per idea, with: the name (makes the result obvious), the format, the quick result it delivers this week, why her dream client would buy it on the spot, and how it leads naturally into the Dreamy $500 Offer.
## My pick for you
Recommend one in two sentences.`,
  },
  6: {
    uses: [2, 4, 5],
    task: `Draft her Delicious Magnet itself, ready to design in Canva or record.
If it's a checklist, guide, template or workbook: write the full content with a title page line, a short welcome, clear numbered steps or sections, and a closing that invites her into the Dreamy $500 Offer.
If it's a mini video: write the talking points as a script with timestamps, a strong opening line, and a closing invitation to the Dreamy $500 Offer.
Weave in her know-how and stories exactly as given. Leave [ADD YOUR EXAMPLE] where a personal example belongs and none was given.`,
  },
  7: {
    uses: [3, 5],
    task: `Recommend her Delicious Magnet price.
## My recommendation
One price ($27, $37 or $47) and three short reasons.
## Your order bump
If she wants one: one $7-$17 add-on idea that complements the Delicious Magnet, with its name and a one-line checkout pitch. If she doesn't, say why simple works.
## Your checkout line
One sentence for the checkout page.`,
  },
  8: {
    uses: [2, 3, 5, 7],
    task: `Map what her dream client must believe to buy, and what might stop her.
## 5 beliefs to build
Each: the belief in bold, then the story, point or proof that builds it (use only the proof she gave; otherwise [ADD A REAL RESULT]).
## 5 objections to answer
Each: the objection in her client's words, then a warm, direct answer.
## Where to use these
One line each for the sales page, emails and ad.`,
  },
  9: {
    uses: [2, 3, 5, 6, 7, 8],
    task: `Write her full Delicious Magnet sales page in blocks, matching what page builders use. Use these exact ## headings:
## Headline
## Subheadline
## Button
## Opening
## The problem
## The Delicious Magnet
## What's inside
## Who it's for
## About you
## Your offer
## Questions
## Final call
Keep it scannable on a phone: short paragraphs, bullets where they help. The price comes from step 7. Use her refund promise if given. Add "Results vary." under any results.`,
  },
  10: {
    uses: [2, 3, 5, 7, 8],
    task: `Write her 5-email sequence for Delicious Magnet buyers, one email a day.
Use one ## heading per email ("## Email 1: Delivery" etc.), each with **Subject:**, **Preview:** and the body.
1. Delivery: here's your Delicious Magnet and how to get the quick win today.
2. Quick tip: one tip so she actually uses it.
3. Her story: why she created it.
4. Objection buster: answer the biggest objection.
5. Invitation: invite her into the Dreamy $500 Offer (name, promise, price, and a [LINK] placeholder).
Then ## Checkout page blurb: 2-3 sentences for the checkout page.`,
  },
  11: {
    uses: [2, 3, 5, 8],
    task: `Write 12 posts so her profile looks credible when ad traffic arrives: 4 story posts, 4 teaching posts, 4 invitation posts that point to the Delicious Magnet.
Use one ## heading per post ("## Post 1 · Story: [title]"), each with **Visual:** (what the image or reel shows, simple enough to make in Canva or on her phone) and **Caption:** written for her platform. End invitation posts with a clear call to action.`,
  },
  12: {
    uses: [2, 5, 7, 8],
    task: `Write her Disruptive Ad.
## 3 hooks to test
Three first lines that sound like something her client thinks to herself late at night.
## 30-second video script
Spoken script with a strong opening (use hook 1), the problem, the Delicious Magnet, and the call to action. About 75 words. Include simple delivery notes in italics.
## Image ad
Headline on the image (under 8 words) and a short supporting line.
## Ad caption
The caption for the ad, with a clear call to action to the sales page. Add "Results vary." if results are mentioned.`,
  },
  13: {
    uses: [2, 5, 7, 12],
    task: `Build her ad setup checklist and comment-to-DM message.
## Your ad settings
A checklist: goal (Sales or Traffic), daily budget (her choice), audience (women, age range and interests that fit her dream client, labelled as starting guesses), placement, and the link.
## Your keyword
Her keyword (or pick a short one that fits the offer) and the line to add to her post: "Comment [KEYWORD] and I'll send you the link."
## Your DM message
The automatic DM: warm, short, with the [LINK] placeholder.
## Before you submit
A 5-item pre-flight checklist.`,
  },
  14: {
    uses: [3, 5, 7, 13],
    task: `Build her launch-day plan and 7-day tracker.
## Launch day
A short checklist for launch day.
## Your 7-day tracker
A Markdown table with columns: Day, Spend, Link clicks, Sales, Cost per sale, Notes; rows Day 1 to Day 7, empty for her to fill.
## How to read your numbers
Plain guidance: don't change everything on day two; what to adjust if there are clicks but no sales (the page), or no clicks (the hook). No income promises.
## Your next level
Two sentences on how her Delicious Magnet buyers lead to her Dreamy $500 Offer.`,
  },
};

export const MODES = {
  draft: "Write the first draft for this step.",
  bolder: "Rewrite the current draft to be bolder: stronger opening lines, braver claims (still true), sharper verbs, more personality. Keep the same structure and every fact.",
  voice: "Rewrite the current draft so it sounds even more like her writing sample: her phrases, rhythm and energy. Keep the same structure and every fact.",
  revise: "Revise the current draft following her instruction below. Keep everything she didn't ask to change.",
};
