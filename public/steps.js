/* The Launch Kit's steps: questions, finish lines and tool guides.
   Edit the words freely. Keep each step's "id" unchanged so saved progress still lines up. */
window.KIT_THINGS = [
  { id: "flagship", name: "Your Dreamy $500 Offer", short: "Dreamy $500 Offer", when: "Friday night" },
  { id: "fastwin", name: "Your Delicious Magnet", short: "Delicious Magnet", when: "Saturday" },
  { id: "adset", name: "Your Disruptive Ad", short: "Disruptive Ad", when: "Sunday · live by Day 7" },
];

window.KIT_STEPS = [
  {
    n: 1, thing: "flagship", title: "Decide your number",
    why: "A goal without a number is a wish. A number with a plan is a decision.",
    questions: [
      { id: "goal", label: "What do you want this business to bring in over the next 12 months?", type: "text", placeholder: "e.g. $60,000" },
      { id: "price", label: "Your Dreamy $500 Offer price", type: "text", placeholder: "e.g. $500, or your own number" },
      { id: "live", label: "How do you want to live because of it?", type: "textarea", placeholder: "More time with my girls, a home that feels like mine, freedom from asking permission…" },
      { id: "hours", label: "How many hours a week can you honestly give it?", type: "text", placeholder: "e.g. 8 hours, mostly evenings" },
    ],
    draftLabel: "Do my Millionheir math",
    done: ["I saved my income goal", "I know my weekly sales target", "I wrote down how I want to live"],
  },
  {
    n: 2, thing: "flagship", title: "Define your dream client",
    why: "You can't be magnetic to everybody. The more specific you are, the faster the right woman recognizes herself.",
    questions: [
      { id: "who", label: "Who do you help? Describe her like a friend, not a market.", type: "textarea", placeholder: "Homeschooling moms with little ones who feel behind…" },
      { id: "struggle", label: "What keeps her up at night?", type: "textarea" },
      { id: "tried", label: "What has she already tried that didn't work?", type: "textarea" },
      { id: "wants", label: "What does she secretly want but hasn't said out loud?", type: "textarea" },
    ],
    draftLabel: "Build her profile",
    done: ["I can describe her in one sentence", "Her frustrations and desires sound like her, not like a brochure"],
  },
  {
    n: 3, thing: "flagship", title: "Name your Dreamy $500 Offer", anchor: true,
    why: "This is one of two steps everything else points back to. Name it, promise it and price it.",
    questions: [
      { id: "result", label: "What result do you help her get, start to finish?", type: "textarea", placeholder: "She goes from… to…" },
      { id: "atm", label: "Did the free Millionheir's ATM give you an offer idea you love? Paste it here.", type: "textarea", placeholder: "Optional" },
      { id: "format", label: "How would you deliver it?", type: "select", options: ["Not sure yet", "Online course", "Group coaching", "1:1 coaching", "Membership", "Done-for-you service", "Course + coaching"] },
    ],
    draftLabel: "Give me 5 bestseller names",
    done: ["My offer has a name", "It has a one-line promise", "It has a price"],
  },
  {
    n: 4, thing: "flagship", title: "Outline your Dreamy $500 Offer",
    why: "You're not building the program this weekend. You're mapping it, so you can sell it with certainty.",
    questions: [
      { id: "chosen", label: "Which name did you choose? Edit it however you like.", type: "text" },
      { id: "steps", label: "Walk me through how you'd take a client from where she is to where she wants to be.", type: "textarea", placeholder: "First we… then… finally…" },
    ],
    draftLabel: "Outline my modules",
    done: ["I have 3–5 modules", "Each module has a clear outcome", "I noticed which module gives the quickest visible result"],
  },
  {
    n: 5, thing: "fastwin", title: "Pick your Delicious Magnet", anchor: true,
    why: "Your Delicious Magnet is a small, irresistible piece of your Dreamy $500 Offer she can buy today and use this week. Small offer, big job.",
    questions: [
      { id: "quickest", label: "Which module gives her the quickest visible result?", type: "textarea" },
      { id: "formatPref", label: "What format would you enjoy making?", type: "select", options: ["Let the app suggest", "Checklist", "Template", "Short guide (PDF)", "Mini video training", "Workbook"] },
    ],
    draftLabel: "Give me 3 Delicious Magnet ideas",
    done: ["I chose one Delicious Magnet", "Its name makes the result obvious"],
  },
  {
    n: 6, thing: "fastwin", title: "Create your Delicious Magnet",
    why: "Done is better than perfect. She doesn't need a masterpiece. She needs a quick result from someone she trusts.",
    questions: [
      { id: "fastwinName", label: "Your Delicious Magnet's name and format", type: "text", placeholder: "e.g. The 15-Minute Homeschool Morning (checklist + guide)" },
      { id: "knowhow", label: "Explain how you get this result, like you're telling a friend over coffee. Add your stories and little tricks.", type: "textarea" },
    ],
    draftLabel: "Draft my Delicious Magnet",
    done: ["I added my own stories and examples", "I designed it in Canva or recorded it", "It's saved as a PDF or video, ready to deliver"],
  },
  {
    n: 7, thing: "fastwin", title: "Price your Delicious Magnet",
    why: "This price isn't a statement about your worth. It's a doorway.",
    questions: [
      { id: "pricePref", label: "Which price feels right?", type: "select", options: ["Help me decide", "$27", "$37", "$47"] },
      { id: "bump", label: "Would you like an order bump (a small add-on at checkout)?", type: "select", options: ["Yes, suggest one", "No, keep it simple"] },
    ],
    draftLabel: "Recommend my price",
    done: ["My price is set", "I decided on an order bump (or no bump)"],
  },
  {
    n: 8, thing: "fastwin", title: "Map her beliefs and objections",
    why: "When you answer her doubts before she says them out loud, buying from you starts to feel obvious.",
    questions: [
      { id: "doubts", label: "What might make her hesitate to buy?", type: "textarea", placeholder: "She's been burned before, she thinks she's too busy…" },
      { id: "proof", label: "Any stories, results or proof you can share? Only real ones.", type: "textarea", placeholder: "Your own story, a client win, a before-and-after…" },
    ],
    draftLabel: "Map her beliefs and objections",
    done: ["I kept at least 3 beliefs", "I kept at least 3 objections with answers"],
  },
  {
    n: 9, thing: "fastwin", title: "Write your sales page",
    why: "This is where your Delicious Magnet gets its stage. Read it out loud, and change any line that sounds like a brochure.",
    questions: [
      { id: "story", label: "A short version of your story she should hear", type: "textarea" },
      { id: "guarantee", label: "Your refund promise, if you offer one", type: "text", placeholder: "e.g. 14-day refund, no questions asked" },
    ],
    draftLabel: "Write my sales page",
    preview: true,
    tool: "salespage",
    done: ["I read it out loud", "Every claim on it is true", "I built it in my tool"],
  },
  {
    n: 10, thing: "fastwin", title: "Checkout, delivery and emails",
    why: "This is the step that makes your business work while you're making dinner.",
    questions: [
      { id: "delivery", label: "How will she receive her Delicious Magnet?", type: "select", options: ["Download link (PDF)", "Video link", "Course area in my tool", "Not sure yet"] },
    ],
    draftLabel: "Write my 5 emails",
    tool: "checkout",
    done: ["Payment is connected", "My Delicious Magnet is uploaded", "My 5 emails are loaded", "I made a test purchase and got my own emails"],
  },
  {
    n: 11, thing: "adset", title: "Write your 12 posts",
    why: "When she sees your ad, she'll tap your profile next. Give her something to find.",
    questions: [
      { id: "platform", label: "Where will your ad run?", type: "select", options: ["Instagram", "Facebook", "Instagram and Facebook", "TikTok"] },
      { id: "moments", label: "A few real moments from your life or work you'd be comfortable sharing", type: "textarea", placeholder: "Optional" },
    ],
    draftLabel: "Write my 12 posts",
    done: ["At least 6 posts are live or scheduled"],
  },
  {
    n: 12, thing: "adset", title: "Your Disruptive Ad",
    why: "Your hook is everything. It has to sound like something she's thought to herself at 11 o'clock at night.",
    questions: [
      { id: "adStyle", label: "Which ad will you make first?", type: "select", options: ["Talking-to-camera video", "Image ad", "Both"] },
    ],
    draftLabel: "Write my disruptive ad",
    done: ["I picked my hook", "I recorded or designed one ad", "I read the caption out loud"],
  },
  {
    n: 13, thing: "adset", title: "Set up your ad and DM automation",
    why: "Some data is better than none. Start with what you have, and let one automation turn interest into clicks.",
    questions: [
      { id: "budget", label: "Your daily ad budget", type: "select", options: ["$5 a day", "$10 a day", "$20 a day", "$50 a day"] },
      { id: "keyword", label: "A one-word comment keyword (or let the app pick)", type: "text", placeholder: "e.g. WIN" },
    ],
    draftLabel: "Build my ad checklist and DM",
    tool: "ads",
    done: ["My ad is in review", "My keyword DM sent me a test message"],
  },
  {
    n: 14, thing: "adset", title: "Go live",
    why: "Watch your numbers, not your nerves. Ads need a few days to learn.",
    questions: [
      { id: "launchDay", label: "Your launch day", type: "text", placeholder: "e.g. Monday" },
    ],
    draftLabel: "Build my launch plan and tracker",
    done: ["My ad is running", "I'm checking my numbers once a day"],
  },
];

window.KIT_BRAND = {
  vibes: ["warm", "bold", "elegant", "playful", "calm", "fierce", "polished", "earthy"],
  colors: [
    { id: "power-red", name: "Power Red", bg: "#FFFFFF", text: "#111111", accent: "#C81818", soft: "#F2F2F2" },
    { id: "champagne", name: "Champagne Luxe", bg: "#FAF7F2", text: "#2B211C", accent: "#9C7A3C", soft: "#EFE6DA" },
    { id: "emerald", name: "Emerald Wealth", bg: "#FFFFFF", text: "#0F2A22", accent: "#1F6B4F", soft: "#E6EFE9" },
    { id: "blush", name: "Blush Boss", bg: "#FFF8F6", text: "#2A1E22", accent: "#B23A63", soft: "#F5DDE3" },
    { id: "navy", name: "Navy Prestige", bg: "#F7F8FA", text: "#0E1A2B", accent: "#2F5DA8", soft: "#E3E9F3" },
    { id: "terracotta", name: "Terracotta Glow", bg: "#FFF9F2", text: "#2B1B12", accent: "#B8532A", soft: "#F6E2D0" },
  ],
  fonts: [
    { id: "editorial", name: "Editorial Luxe", head: "Playfair Display", body: "Montserrat", feel: "Magazine cover, polished authority" },
    { id: "soft", name: "Soft Heiress", head: "Cormorant Garamond", body: "Lato", feel: "Quiet luxury, graceful, airy" },
    { id: "bold", name: "Bold Modern", head: "Bodoni Moda", body: "Inter", feel: "High contrast, fashion-forward" },
    { id: "warm", name: "Warm and Welcoming", head: "DM Serif Display", body: "DM Sans", feel: "Friendly expert, easy to trust" },
    { id: "clean", name: "Clean Confidence", head: "Poppins", body: "Poppins", feel: "Simple, modern, no-fuss" },
    { id: "mentor", name: "Classic Mentor", head: "Lora", body: "Open Sans", feel: "Thoughtful, timeless" },
  ],
};

/* "Do it in your tool" guides. Menu names inside each tool can change, so these stay general. */
window.KIT_TOOLS = {
  systeme: {
    name: "Systeme.io (free plan)",
    salespage: [
      "Create your free Systeme.io account and connect Stripe or PayPal in your payment settings.",
      "Create a new funnel for selling a product, and pick a sales page template you like.",
      "Set your brand colors and fonts from your design sheet, then paste each block of your sales page into the matching section.",
      "Add your Delicious Magnet as a product at your price, and attach it to the order form.",
      "Preview it on your phone and read it out loud one more time.",
    ],
    checkout: [
      "On the thank-you page (or in your delivery email), add the download link or access to your Delicious Magnet.",
      "Create an email campaign with your 5 emails, spaced one day apart.",
      "Add an automation: when someone buys, add them to that campaign.",
      "Buy your own product to test it. Check the delivery and your first email, then refund yourself if you want.",
    ],
    ads: [],
  },
  stan: {
    name: "Stan Store",
    salespage: [
      "In your Stan Store, add a new product for a digital download or course.",
      "Paste your headline, description, bullets and FAQ into the product page.",
      "Upload your Delicious Magnet file or video, and set your price.",
      "Preview it on your phone and read it out loud one more time.",
    ],
    checkout: [
      "Stan delivers your product automatically after checkout.",
      "Email flows come with Stan's Creator Pro plan. Load your 5 emails as a flow, one day apart, or use a free email tool for them.",
      "Buy your own product to test it. Check the delivery and your first email.",
    ],
    ads: [],
  },
  ads: [
    "Open Meta Ads Manager and create a campaign with the Sales or Traffic goal.",
    "Set your daily budget and your audience (women, your dream client's age range and interests).",
    "Upload your ad, paste your caption, and send it to your sales page link.",
    "In your comment-to-DM tool, set your keyword so commenters automatically get your link.",
    "Submit for review, then comment your keyword on your own post to test the DM.",
  ],
};
